#!/usr/bin/env node

// Repository contract fixtures follow the policy under test. Published-policy
// consumers are verified separately; publication cannot be a prerequisite for
// testing the change that produces the next policy.
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { materializePolicySurface } from "../packages/compiler/src/policy-surface-materializer.mjs";
import { generateComponentProxies } from "../packages/compiler/src/component-proxy-generator.mjs";
import { installNativeExtension, writeGeneratedProject } from "../packages/cli/src/generate.mjs";
import { inspectDefoldProject } from "../packages/cli/src/project.mjs";
import { installConfiguredProjectWebTransport } from "../packages/cli/src/cli.mjs";
import {
  writeProjectDmSdkCallSymbolIndex,
  writeProjectResourceSymbols,
  writeProjectRouteSymbolIndex,
} from "../packages/cli/src/resource-symbols.mjs";
import { loadResolvedPolicy } from "./check-defold-revision-matrix.mjs";

const repositoryRoot = path.resolve(import.meta.dirname, "..");

export async function prepareFixtureSurface(projectRoot, cacheHome) {
  const { manifest, resolved } = await loadResolvedPolicy(repositoryRoot);
  const lock = JSON.parse(await readFile(path.join(projectRoot, "deherm.lock"), "utf8"));
  const surface = await materializePolicySurface(resolved, {
    outputRoot: path.join(cacheHome, "surfaces", manifest.defoldRevision),
    outputBoundary: cacheHome,
    artifacts: lock.artifacts,
  });
  return { surface, env: { ...process.env, DEHERM_CACHE_HOME: cacheHome, DEHERM_OFFLINE: "1" } };
}

export async function main() {
  const projectRoot = path.join(repositoryRoot, "examples/war-battles-online/defold");
  const cacheHome = await mkdtemp(path.join(tmpdir(), "deherm-release-fixture-"));
  try {
    const { env } = await prepareFixtureSurface(projectRoot, cacheHome);
    await installNativeExtension(projectRoot);
    await installConfiguredProjectWebTransport(projectRoot, {
      force: true,
      artifactCacheRoot: path.join(cacheHome, "webtransport-artifacts"),
    });
    const inventory = await inspectDefoldProject({ project: projectRoot });
    const output = await writeGeneratedProject(inventory, ".deherm", { force: true, env });
    await installNativeExtension(projectRoot, { force: true, surfaceRepositoryRoot: output.surfaceRepositoryRoot });
    await generateComponentProxies({ projectRoot, outputRoot: projectRoot, componentPolicy: output.componentPolicy });
    await writeProjectResourceSymbols(projectRoot, output.root);
    await writeProjectRouteSymbolIndex(output.root);
    await writeProjectDmSdkCallSymbolIndex(output.root);
    console.log(`Prepared repository policy fixture for ${output.defoldRevision}`);
  } finally {
    await rm(cacheHome, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
