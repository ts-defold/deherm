import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { generate, loadInputs } from "../scripts/generate-script-opaque-record-blockers.mjs";
import { renderScriptOpaqueRecordBlockersOutput } from "../packages/compiler/src/script-opaque-record-blockers-output-emitter.mjs";
const root = new URL("../", import.meta.url);
test("opaque records have exact source-pinned ownership blockers", async () => {
  execFileSync(process.execPath, ["scripts/generate-script-opaque-record-blockers.mjs", "--check"], {
    cwd: root,
    stdio: "pipe",
  });
  const report = JSON.parse(
    await readFile(new URL("packages/bindings/generated/defold-script-opaque-record-blockers.json", root), "utf8"),
  );
  assert.equal(report.routeCount, 2);
  assert.equal(report.candidateCount, 0);
  assert.match(report.coverageClaim, /command queue/);
  assert.deepEqual(report.routes.map(({ id }) => id).toSorted(), [
    "script:render.dispatch_compute",
    "script:render.draw",
  ]);
});
test("opaque blocker package emitter reproduces the snapshot and rejects unsafe facts", async () => {
  const facts = JSON.parse(
    await readFile(
      new URL("packages/bindings/generated/defold-script-opaque-record-blockers-recipe-facts.json", root),
      "utf8",
    ),
  );
  const target = await readFile(new URL("packages/sdk/src/generated/script/opaque-record-blockers.ts", root), "utf8");
  assert.equal(renderScriptOpaqueRecordBlockersOutput(facts), target);
  assert.throws(
    () => renderScriptOpaqueRecordBlockersOutput({ ...facts, routes: [...facts.routes, facts.routes[0]] }),
    /not unique and ordered/,
  );
  assert.throws(
    () => renderScriptOpaqueRecordBlockersOutput({ ...facts, kind: "unknown" }),
    /Unsupported opaque-record blocker recipe facts/,
  );
});
test("opaque blocker generator reports stale evidence and reports partial optimization coverage", async () => {
  const inputs = await loadInputs();
  const stale = new Map(inputs.sourceTexts);
  const [path, text] = stale.entries().next().value;
  stale.set(path, `${text}\n`);
  assert.doesNotThrow(() => generate({ ...inputs, sourceTexts: stale }));
  const incomplete = JSON.parse(inputs.policyText);
  const omitted = incomplete.routes.pop();
  const result = generate({ ...inputs, policyText: JSON.stringify(incomplete) }).report;
  assert.equal(result.routeCount, incomplete.routes.length);
  assert.equal(
    result.routes.some(({ id }) => id === omitted.id),
    false,
  );
  assert.deepEqual(result.routes.map(({ id }) => id).sort(), incomplete.routes.map(({ id }) => id).sort());
});
