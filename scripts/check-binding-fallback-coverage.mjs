#!/usr/bin/env node
// Audit source-derived inventories, rather than a historical list of families.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { materializeDmSdkUsages } from "../packages/compiler/src/dmsdk-universal-materializer.mjs";
import {
  generateBindingLoweringPlan,
  loadBindingLoweringInputs,
} from "../packages/compiler/src/generate-binding-lowering-plan.mjs";

export function auditFallbackCoverage(plan, catalog) {
  assert.equal(plan.defoldRevision, catalog.defoldRevision, "fallback audit cannot join different SDK revisions");
  const families = new Map();
  const projections = [];
  const ids = new Set();
  for (const unit of plan.units) {
    assert.ok(!ids.has(unit.identity.id), `duplicate lowering identity: ${unit.identity.id}`);
    ids.add(unit.identity.id);
    const lanes = plan.tables.implementationSets[unit.implementationSet];
    assert.ok(lanes?.length > 0, `${unit.identity.id}: missing lowering implementation`);
    const base = unit.identity.surface === "script" ? "script-universal-value" : "dmsdk-universal";
    if (lanes.every(({ lane }) => lane === "script-projection-only")) {
      projections.push(unit.identity.id);
      continue;
    }
    assert.equal(lanes.filter(({ lane }) => lane === base).length, 1, `${unit.identity.id}: missing unique ${base}`);
    for (const { lane } of lanes) families.set(lane, (families.get(lane) ?? 0) + 1);
  }
  assert.deepEqual(
    catalog.recipes.map(({ declarationId }) => declarationId).sort(),
    plan.units
      .filter(({ identity }) => identity.surface === "dmsdk")
      .map(({ identity }) => identity.id)
      .sort(),
    "dmSDK catalog and lowering surface disagree",
  );
  const selected = catalog.recipes.filter(({ preferredLowering }) => preferredLowering.state === "generated-adapter");
  const adapters = new Map();
  for (const recipe of selected) {
    assert.ok(ids.has(recipe.declarationId), `adapter outside authoritative surface: ${recipe.declarationId}`);
    assert.ok(recipe.fallback?.requirements, `${recipe.declarationId}: missing universal requirements`);
    const family = recipe.preferredLowering.family;
    adapters.set(family, (adapters.get(family) ?? 0) + 1);
  }
  // This is controlled fixture storage, NOT an automatic waiver of a real
  // caller's pointer lifetime, record-layout, ownership or callback obligations.
  const usages = selected.map((recipe) => {
    const fact = { reason: "universal fallback audit fixture", evidence: "fixture owns call storage and lifetime" };
    const acknowledgements = { generatedAdapterBypass: fact };
    for (const requirement of recipe.fallback.requirements) {
      acknowledgements[requirement.replace(/-([a-z])/gu, (_, letter) => letter.toUpperCase())] = fact;
    }
    return { declarationId: recipe.declarationId, acknowledgements };
  });
  const generated = materializeDmSdkUsages(usages, { catalog, catalogSha256: catalog.sourceHashes.catalog });
  return {
    report: {
      revision: catalog.defoldRevision,
      loweringFamilies: Object.fromEntries([...families].sort()),
      concreteAdapterFamilies: Object.fromEntries([...adapters].sort()),
      compileTimeProjections: projections,
      adapterFallbacksMaterialized: usages.length,
      evidence: "inventory-and-materialization; no engine invocation",
    },
    generated,
  };
}

export async function checkFallbackCoverage(
  workspace,
  { compile = false, compiler = process.env.CXX ?? "clang++" } = {},
) {
  const inputs = await loadBindingLoweringInputs(workspace);
  const catalog = JSON.parse(inputs.dmsdkUniversal);
  const { report, generated } = auditFallbackCoverage(generateBindingLoweringPlan(inputs), catalog);
  if (!compile) return report;
  const directory = await mkdtemp(path.join(tmpdir(), "deherm-fallback-audit-"));
  try {
    const source = path.join(directory, "universal.cpp");
    await writeFile(source, generated.source);
    const sdk = path.join(workspace, "upstream/extender/server/app/sdk", catalog.defoldRevision, "defoldsdk");
    const include = [
      path.join(workspace, "defold/defold_hermes/include"),
      ...["sdk/include", "include", "ext/include"].map((part) => path.join(sdk, part)),
    ];
    execFileSync(
      compiler,
      [
        "-std=c++17",
        "-Wno-deprecated-declarations",
        ...include.map((directory) => `-I${directory}`),
        "-fsyntax-only",
        source,
      ],
      { stdio: "pipe" },
    );
    return {
      ...report,
      compilation: "passed",
      evidence: "inventory, materialization and SDK syntax compilation; no engine invocation",
    };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  assert.ok(
    args.every((arg) => arg === "--compile" || arg.startsWith("--workspace=")),
    "usage: check-binding-fallback-coverage.mjs [--compile] [--workspace=PATH]",
  );
  const workspace = path.resolve(
    args.find((arg) => arg.startsWith("--workspace="))?.slice(12) ?? path.join(import.meta.dirname, ".."),
  );
  console.log(JSON.stringify(await checkFallbackCoverage(workspace, { compile: args.includes("--compile") }), null, 2));
}
