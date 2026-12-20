#!/usr/bin/env node
// Exercise unchanged published graphs with this package, without SDK/source
// downloads or republication. Retain only small receipts between revisions.
import assert from "node:assert/strict";
import { appendFile, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { readPolicyLocator, resolvePublishedPolicy } from "../packages/cli/src/policy-client.mjs";
import { verifyMaterializedSurfaceRoot } from "../packages/cli/src/defold-surface.mjs";
import { materializePolicySurface } from "../packages/compiler/src/policy-surface-materializer.mjs";
import { POLICY_EMITTER_IDENTITY } from "../packages/compiler/src/policy-emitter-identity.mjs";

const { version: packageVersion } = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const cacheHome = path.resolve(process.argv[2] ?? path.join(tmpdir(), "deherm-published-emitter-check"));
const index = await readPolicyLocator();
const response = await fetch(`${index.base.url}/${index.base.layoutVersion}/index/manifest.json`);
assert.ok(response.ok, `published manifest HTTP ${response.status}`);
const manifest = await response.json();
assert.ok(Array.isArray(manifest.entries) && manifest.entries.length > 0, "published manifest has no revisions");
await mkdir(cacheHome, { recursive: true });
const receiptPath = path.join(cacheHome, "emitter-compatibility.ndjson");
let failed = 0;
for (const entry of manifest.entries) {
  const outputRoot = await mkdtemp(path.join(cacheHome, "surface-"));
  const receipt = { revision: entry.defoldRevision, emitter: POLICY_EMITTER_IDENTITY };
  try {
    const resolved = await resolvePublishedPolicy(entry.defoldRevision, {
      index,
      cacheHome,
      packageVersion,
      materializeImpl: false,
    });
    receipt.policyRoot = resolved.entry.policyRoot;
    const generated = await materializePolicySurface(resolved, { outputRoot });
    const verified = await verifyMaterializedSurfaceRoot(outputRoot, entry.defoldRevision);
    assert.ok(verified.ok, verified.error);
    assert.equal(generated.descriptor.policyRoot, resolved.entry.policyRoot);
    receipt.status = "passed";
  } catch (error) {
    receipt.status = "failed";
    receipt.error = error.message;
    failed += 1;
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
  await appendFile(receiptPath, `${JSON.stringify(receipt)}\n`);
  console.log(JSON.stringify(receipt));
}
console.log(JSON.stringify({ revisions: manifest.entries.length, failed, receiptPath }));
if (failed) process.exitCode = 1;
