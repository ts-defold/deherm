import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";

import * as fc from "fast-check";
import { transformSync } from "esbuild";

import {
  generateBindingLoweringPlan,
  genericImplementationLaneDefinitions,
  loadBindingLoweringInputs,
} from "../packages/compiler/src/generate-binding-lowering-plan.mjs";
import { renderTypescript } from "../packages/compiler/src/static-hermes-typed-native-bridge-output-emitter.mjs";
import { auditFallbackCoverage } from "../scripts/check-binding-fallback-coverage.mjs";

const root = path.resolve(import.meta.dirname, "..");
const inputs = await loadBindingLoweringInputs(root);
const baseline = generateBindingLoweringPlan(inputs);
const baselineUnits = new Map(baseline.units.map((unit) => [unit.identity.id, unit]));
const runOptions = {
  seed: Number(process.env.FC_SEED ?? 0xdef01d),
  numRuns: Number(process.env.FC_RUNS ?? 30),
  ...(process.env.FC_PATH ? { path: process.env.FC_PATH } : {}),
};

const laneInputs = [
  ...genericImplementationLaneDefinitions,
  {
    input: "scriptHandleLowering",
    lane: "script-handle-lowering",
    collection: "routes",
    countPath: ["coverage", "selectedRoutes"],
  },
  {
    input: "dmsdkCStringValue",
    lane: "dmsdk-cstring-value",
    collection: "declarations",
    countPath: ["coverage", "candidates"],
  },
  {
    input: "dmsdkBorrowedHandle",
    lane: "dmsdk-borrowed-handle",
    collection: "declarations",
    countPath: ["coverage", "candidates"],
  },
];
const cases = laneInputs.flatMap((definition) => {
  const report = JSON.parse(inputs[definition.input]);
  return report[definition.collection].map(({ id }) => ({ input: definition.input, id }));
});

function implementations(plan, unit) {
  return plan.tables.implementationSets[unit.implementationSet];
}

function implementationMeaning(lanes) {
  return lanes.map(({ reportRow: _row, ...lane }) => lane);
}

function backendMeaning(plan, unit, target) {
  const backend = unit.backends[target];
  return {
    selection: backend.selection,
    blockers: plan.tables.blockerSets[backend.blockerSet],
    program: plan.tables.marshallingPrograms[backend.marshallingProgram],
  };
}

function withdrawSpecialization({ input, id }, allForRoute) {
  const changed = { ...inputs };
  for (const definition of laneInputs) {
    if (!allForRoute && definition.input !== input) continue;
    const report = JSON.parse(inputs[definition.input]);
    report[definition.collection] = report[definition.collection].filter((entry) => entry.id !== id);
    const parent = definition.countPath.slice(0, -1).reduce((value, key) => value[key], report);
    parent[definition.countPath.at(-1)] = report[definition.collection].length;
    if (definition.input === "dmsdkBorrowedHandle") {
      report.coverage.generated = report.declarations.filter(
        ({ disposition }) => disposition === "generated-provider-boundary",
      ).length;
      report.coverage.blocked = report.coverage.candidates - report.coverage.generated;
    }
    changed[definition.input] = JSON.stringify(report);
  }
  return generateBindingLoweringPlan(changed);
}

test("every inventoried family retains a materializable universal fallback", () => {
  const catalog = JSON.parse(inputs.dmsdkUniversal);
  const { report } = auditFallbackCoverage(baseline, catalog);
  assert.ok(report.adapterFallbacksMaterialized > 0);
  const broken = structuredClone(baseline);
  const index = broken.tables.implementationSets.findIndex((lanes) =>
    lanes.some(({ lane }) => lane === "script-scalar-dispatch"),
  );
  broken.tables.implementationSets[index] = broken.tables.implementationSets[index].filter(
    ({ lane }) => lane !== "script-universal-value",
  );
  assert.throws(() => auditFallbackCoverage(broken, catalog), /missing unique script-universal-value/u);
});

test("withdrawing any specialization preserves its universal route and unrelated implementations", async () => {
  const examples = laneInputs.flatMap(({ input }) => {
    const entry = cases.find((entry) => entry.input === input);
    return entry
      ? [
          [entry, false],
          [entry, true],
        ]
      : [];
  });
  await fc.assert(
    fc.property(fc.constantFrom(...cases), fc.boolean(), (change, allForRoute) => {
      const plan = withdrawSpecialization(change, allForRoute);
      assert.deepEqual(
        plan.units.map(({ identity }) => identity),
        baseline.units.map(({ identity }) => identity),
      );
      for (const unit of plan.units) {
        const original = baselineUnits.get(unit.identity.id);
        const lanes = implementations(plan, unit);
        if (unit.identity.id === change.id) {
          const base = unit.identity.surface === "script" ? "script-universal-value" : "dmsdk-universal";
          assert.equal(lanes.filter(({ lane }) => lane === base).length, 1, `${change.input}/${change.id}`);
          assert.equal(
            lanes.some(({ lane }) => lane === laneInputs.find(({ input }) => input === change.input).lane),
            false,
          );
          if (unit.identity.surface === "script") {
            for (const target of ["dynamicHermesJsi", "browserWasmHost"]) {
              assert.equal(
                unit.backends[target].selection,
                original.backends[target].selection,
                `${change.id}/${target}`,
              );
            }
          }
        } else {
          assert.deepEqual(
            implementationMeaning(lanes),
            implementationMeaning(implementations(baseline, original)),
            unit.identity.id,
          );
          for (const target of plan.targetOrder) {
            assert.deepEqual(
              backendMeaning(plan, unit, target),
              backendMeaning(baseline, original, target),
              `${unit.identity.id}/${target}`,
            );
          }
        }
      }
    }),
    { ...runOptions, examples },
  );
});

const universalSource = await readFile(
  path.join(root, "packages/static-hermes/src/generated/script-universal-value.ts"),
  "utf8",
);

function typedHost(claimedStableIds, maximumArgumentCount = 4) {
  const calls = { host: [], native: [], acquire: 0, release: 0, arguments: [] };
  const cells = [];
  const engineError = new Error("property-native-engine-error");
  const context = {
    exports: {},
    module: { exports: {} },
    __defoldScriptBridgeV1: {
      call: (id, args) => {
        calls.host.push({ id, args });
        return "host-result";
      },
    },
    $SHBuiltin: {
      extern_c:
        (_options, declaration) =>
        (...args) => {
          if (declaration.name.includes("acquire")) calls.acquire += 1;
          if (declaration.name.includes("release")) calls.release += 1;
          const kind = declaration.name.match(/_push_(number|boolean|string|null)$/u)?.[1];
          if (kind) {
            cells.push({ kind, value: kind === "string" ? Array(args[1]).fill(0) : (args[1] ?? null) });
            return cells.length - 1;
          }
          if (declaration.name.endsWith("_push_handle")) {
            cells.push({ kind: "handle", value: args.slice(1) });
            return cells.length - 1;
          }
          if (declaration.name.endsWith("_write_string_byte")) cells[args[1]].value[args[2]] = args[3];
          if (declaration.name.endsWith("_set_argument")) calls.arguments[args[1]] = cells[args[2]];
          if (declaration.name.includes("dispatch")) {
            calls.native.push(args);
            throw engineError;
          }
          return /acquire|set_argument|set_entry|write_/.test(declaration.name) ? 1 : 0;
        },
    },
  };
  const bridge = renderTypescript({
    schemaVersion: 1,
    claimedStableIds: [...claimedStableIds].sort((a, b) => a - b),
    maximumArgumentCount,
  });
  const source = transformSync(`${universalSource}\n${bridge}`, {
    loader: "ts",
    target: "es2022",
    format: "cjs",
  }).code;
  vm.runInNewContext(source, context);
  return { calls, engineError, call: context.__defoldScriptBridgeV1.call };
}

test("Static Hermes sends unclaimed IDs and unsupported values to the host without native dispatch", async () => {
  await fc.assert(
    fc.property(fc.integer({ min: 1, max: 0xffffffff }), fc.array(fc.jsonValue(), { maxLength: 6 }), (id, args) => {
      const host = typedHost([]);
      assert.equal(host.call(id, args), "host-result");
      assert.equal(host.calls.native.length, 0);
      assert.deepEqual(host.calls.host, [{ id, args }]);
      assert.equal(host.calls.host[0].args, args);
      const claimed = typedHost([id]);
      const callbacks = [() => undefined];
      assert.equal(claimed.call(id, callbacks), "host-result");
      assert.equal(claimed.calls.native.length, 0);
      assert.equal(claimed.calls.host[0].args, callbacks);
      const overflow = Array(5).fill(0);
      assert.equal(claimed.call(id, overflow), "host-result");
      assert.equal(claimed.calls.host[1].args, overflow);
      assert.equal(claimed.calls.acquire, 0);
    }),
    runOptions,
  );
});

test("Static Hermes never retries an engine failure through the host fallback", async () => {
  await fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 0xffffffff }),
      fc.array(fc.oneof(fc.integer(), fc.boolean(), fc.string({ maxLength: 24 }), fc.constant(null)), { maxLength: 4 }),
      (id, args) => {
        const host = typedHost([id]);
        assert.throws(
          () => host.call(id, args),
          (error) => error === host.engineError,
        );
        assert.equal(host.calls.native.length, 1);
        assert.deepEqual(host.calls.native[0], [1, id, args.length]);
        assert.deepEqual(
          host.calls.arguments,
          args.map((value) => ({
            kind: value === null ? "null" : typeof value,
            value:
              typeof value === "string"
                ? [...new TextEncoder().encode(value)]
                : typeof value === "boolean"
                  ? Number(value)
                  : value,
          })),
        );
        assert.equal(host.calls.host.length, 0);
        assert.equal(host.calls.acquire, 1);
        assert.equal(host.calls.release, 1);
      },
    ),
    runOptions,
  );
});

test("Static Hermes preserves unsigned hashes and declines out-of-domain bigints instead of truncating them", async () => {
  await fc.assert(
    fc.property(
      fc.oneof(
        fc.bigInt({ min: -(1n << 128n), max: -1n }),
        fc.bigInt({ min: 0n, max: (1n << 64n) - 1n }),
        fc.bigInt({ min: 1n << 64n, max: 1n << 128n }),
      ),
      (value) => {
        const host = typedHost([1]);
        const args = [value];
        if (value < 0n || value >= 1n << 64n) {
          assert.equal(host.call(1, args), "host-result");
          assert.equal(host.calls.host[0].args, args);
          assert.equal(host.calls.acquire, 0);
        } else {
          assert.throws(
            () => host.call(1, args),
            (error) => error === host.engineError,
          );
          assert.deepEqual(host.calls.arguments, [
            { kind: "handle", value: [1, 0, 0, Number(value & 0xffffffffn), Number(value >> 32n)] },
          ]);
          assert.equal(host.calls.host.length, 0);
          assert.equal(host.calls.release, 1);
        }
      },
    ),
    { ...runOptions, examples: [[0n], [(1n << 64n) - 1n], [-1n], [1n << 64n]] },
  );
});
