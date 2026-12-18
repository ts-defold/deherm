import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  generateScriptCallbackLifecycle,
  loadScriptCallbackLifecycleInputs,
  selectReviewedCallbackRoutes,
} from "../scripts/generate-script-callback-lifecycle.mjs";
import { renderScriptCallbackLifecycleOutputs } from "../packages/compiler/src/script-callback-lifecycle-output-emitter.mjs";
import { stableBindingId } from "../scripts/lib/binding-identity.mjs";
import { classifyScriptBindings } from "../scripts/classify-script-bindings.mjs";

const root = new URL("../", import.meta.url);

test("package callback-lifecycle emitter reproduces generated artifacts byte-for-byte", async () => {
  const [factsText, header, source, target] = await Promise.all([
    readFile(new URL("packages/bindings/generated/defold-script-callback-lifecycle-recipe-facts.json", root), "utf8"),
    readFile(
      new URL("defold/defold_hermes/include/defold_hermes/generated_script_callback_lifecycle.hpp", root),
      "utf8",
    ),
    readFile(new URL("defold/defold_hermes/src/generated_script_callback_lifecycle.cpp", root), "utf8"),
    readFile(new URL("packages/sdk/src/generated/script/callback-lifecycle.ts", root), "utf8"),
  ]);
  const outputs = renderScriptCallbackLifecycleOutputs(JSON.parse(factsText));
  assert.equal(outputs.header, header);
  assert.equal(outputs.source, source);
  assert.equal(outputs.target, target);
});

test("callback lifecycle generator covers the exact classified family with bounded support", async () => {
  execFileSync(process.execPath, ["scripts/generate-script-callback-lifecycle.mjs", "--check"], {
    cwd: root,
    stdio: "pipe",
  });
  const report = JSON.parse(
    await readFile(new URL("packages/bindings/generated/defold-script-callback-lifecycle.json", root), "utf8"),
  );
  assert.equal(report.routeCount, 25);
  assert.equal(report.registryEligibleRouteCount, 23);
  assert.equal(report.higherOrderClosureRouteCount, 2);
  assert.deepEqual(report.lifetimeCounts, {
    "higher-order-closure": 2,
    "one-shot": 14,
    "persistent-replaceable": 5,
    "terminal-event": 4,
  });
  assert.equal(new Set(report.routes.map(({ id }) => id)).size, 25);
  assert.equal(new Set(report.routes.map(({ stableId }) => stableId)).size, 25);
  assert.equal(
    report.routes.every(({ id, stableId }) => stableId === stableBindingId(id)),
    true,
  );
  assert.equal(
    report.routes
      .filter(({ lifetime }) => lifetime === "higher-order-closure")
      .every(({ registryEligible }) => !registryEligible),
    true,
  );
  assert.match(report.coverageClaim, /no route-specific engine callback adapter/);
  assert.match(report.targetSupport.nativeDynamicHermes, /metadata-only/);
  assert.match(report.inputEvidence.aggregateInputSha256, /^[0-9a-f]{64}$/);
});

test("callback lifecycle generation reports source drift but rejects census and callback-shape drift", async () => {
  const inputs = await loadScriptCallbackLifecycleInputs();
  const staleSource = structuredClone(inputs);
  const [path, text] = staleSource.sourceTexts.entries().next().value;
  staleSource.sourceTexts.set(path, `${text}\n`);
  assert.doesNotThrow(() => generateScriptCallbackLifecycle(staleSource));

  const missingPolicy = structuredClone(inputs);
  const policy = JSON.parse(missingPolicy.policyText);
  policy.routes.pop();
  missingPolicy.policyText = JSON.stringify(policy);
  assert.throws(() => generateScriptCallbackLifecycle(missingPolicy), /route count is stale/);

  const shapeDrift = structuredClone(inputs);
  const patterns = JSON.parse(shapeDrift.patternsText);
  patterns.bindings
    .find(({ id }) => id === "script:go.animate")
    .parameterCodecs.find(({ name }) => name === "complete_function").codecs = ["nil"];
  shapeDrift.patternsText = JSON.stringify(patterns);
  assert.throws(() => generateScriptCallbackLifecycle(shapeDrift), /callback-coded/);
});

test("callback lifecycle route anchors fail closed normally and withdraw only during declared historical derivation", async () => {
  const inputs = await loadScriptCallbackLifecycleInputs();
  const policy = JSON.parse(inputs.policyText);
  const route = policy.routes.find(({ id }) => id === "script:collectionproxy.load");
  const texts = new Map(inputs.sourceTexts);
  const evidence = route.evidence[0];
  texts.set(evidence.path, texts.get(evidence.path).replace(evidence.anchors[0], "historical name"));

  assert.throws(() => selectReviewedCallbackRoutes(policy, texts, new Set(), {}), /reviewed source anchor/);
  const historical = selectReviewedCallbackRoutes(policy, texts, new Set(), {
    DEHERM_DERIVED_REVISION: "3206f699aaff89f357c9d549050b8453e080c5d2",
    DEHERM_REVISION_AUDIT: "/dev/null",
  });
  assert.equal(
    historical.some(({ id }) => id === route.id),
    false,
  );
  assert.equal(historical.length, policy.routes.length - 1);
});

test("callback reviews follow authoritative API removal, reclassification and parameter names", async (t) => {
  const inputs = await loadScriptCallbackLifecycleInputs();
  const original = generateScriptCallbackLifecycle(inputs);
  const route = original.routes.find(({ id }) => id === "script:collectionproxy.load");
  const auditRoot = await mkdtemp(join(tmpdir(), "deherm-callback-evolution-"));
  t.after(() => rm(auditRoot, { recursive: true, force: true }));
  const env = {
    DEHERM_DERIVED_REVISION: JSON.parse(inputs.irText).defoldRevision,
    DEHERM_REVISION_AUDIT: join(auditRoot, "audit.ndjson"),
  };
  for (const change of ["removed", "reclassified", "renamed", "retyped"]) {
    const changed = structuredClone(inputs);
    const ir = JSON.parse(changed.irText);
    const fn = ir.functions.find(({ id }) => id === route.id);
    if (change === "removed") {
      ir.functions = ir.functions.filter(({ id }) => id !== route.id);
      ir.counts.functions = ir.functions.length;
    } else if (change === "reclassified") {
      fn.parameters.find(({ rawName }) => rawName === route.callbackParameter).rawType = "number";
    } else if (change === "renamed") {
      fn.parameters.find(({ rawName }) => rawName === route.callbackParameter).rawName = "renamed_callback";
    } else {
      const parameter = fn.parameters.find(({ rawName }) => rawName === route.callbackParameter);
      fn.parameters.push({ ...parameter, rawName: "new_callback" });
      parameter.rawType = "number";
    }
    changed.irText = JSON.stringify(ir);
    changed.patternsText = JSON.stringify(classifyScriptBindings(ir, changed.irText));
    assert.throws(() => generateScriptCallbackLifecycle(changed), /upstream-route-|reviewed-callback-parameter-absent/);
    changed.env = env;
    const result = generateScriptCallbackLifecycle(changed);
    assert.deepEqual(
      result.routes,
      original.routes.filter(({ id }) => id !== route.id),
      change,
    );
  }
  const malformed = structuredClone(inputs);
  malformed.env = env;
  const brokenPatterns = JSON.parse(malformed.patternsText);
  brokenPatterns.bindings = brokenPatterns.bindings.filter(({ id }) => id !== route.id);
  malformed.patternsText = JSON.stringify(brokenPatterns);
  assert.throws(() => generateScriptCallbackLifecycle(malformed), /IR\/pattern presence differs/);
  const inconsistent = structuredClone(inputs);
  inconsistent.env = env;
  const inconsistentPatterns = JSON.parse(inconsistent.patternsText);
  const inconsistentRoute = inconsistentPatterns.bindings.find(({ id }) => id === route.id);
  inconsistentRoute.loweringFamily = "scalar";
  inconsistentRoute.parameterCodecs.find(({ name }) => name === route.callbackParameter).rawType = "number";
  inconsistent.patternsText = JSON.stringify(inconsistentPatterns);
  assert.throws(() => generateScriptCallbackLifecycle(inconsistent), /shape differs from pinned IR/);
});

test("generated native route table and TypeScript surface remain metadata-only", async () => {
  const [header, source, target] = await Promise.all([
    readFile(
      new URL("defold/defold_hermes/include/defold_hermes/generated_script_callback_lifecycle.hpp", root),
      "utf8",
    ),
    readFile(new URL("defold/defold_hermes/src/generated_script_callback_lifecycle.cpp", root), "utf8"),
    readFile(new URL("packages/sdk/src/generated/script/callback-lifecycle.ts", root), "utf8"),
  ]);
  assert.match(header, /kRouteCount = 25/);
  assert.match(header, /registryEligible/);
  assert.match(source, /Lifetime::kPersistentReplaceable/);
  assert.match(source, /find\(uint32_t stableId\)/);
  assert.match(target, /scriptCallbackLifecycleRouteCount = 25/);
  assert.match(target, /Metadata only/);
  assert.doesNotMatch(target, /new Function|eval\(/);
});

test("native callback lifecycle registry proves release, terminal, replacement, reentrancy, and teardown rules", async () => {
  const directory = await mkdtemp(join(tmpdir(), "deherm-callback-lifecycle-"));
  try {
    const executable = join(directory, "script-callback-lifecycle-test");
    execFileSync(
      process.env.CXX || "clang++",
      [
        "-std=c++17",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-pedantic",
        "-Idefold/defold_hermes/include",
        "native/script_callback_lifecycle_test.cpp",
        "defold/defold_hermes/src/callback_lifecycle_registry.cpp",
        "defold/defold_hermes/src/generated_script_callback_lifecycle.cpp",
        "-o",
        executable,
      ],
      { cwd: root, stdio: "pipe" },
    );
    assert.equal(
      execFileSync(executable, [], { encoding: "utf8" }).trim(),
      "script-callback-lifecycle:ok allocations:0",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
