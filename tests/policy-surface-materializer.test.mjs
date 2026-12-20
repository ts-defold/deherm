import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import * as fc from "fast-check";

import {
  materializePolicySurface,
  projectArtifactsForToolchain,
  policySurfaceRealizationIdentity,
  renderScriptSdk,
  renderScriptUrlTargetSupportRecipe,
} from "../packages/compiler/src/policy-surface-materializer.mjs";
import { nativeArtifactCompatibility } from "../packages/compiler/src/defold-toolchain-pins.mjs";
import { resolveDefoldSurface, verifyMaterializedSurfaceRoot } from "../packages/cli/src/defold-surface.mjs";
import { publishPolicySurface } from "../packages/cli/src/policy-client.mjs";
import {
  BINDING_LOWERING_RECIPE_CAPABILITY,
  BINDING_LOWERING_RECIPE_EMITTER,
  BINDING_LOWERING_RECIPE_NAME,
} from "../packages/compiler/src/binding-lowering-plan-recipe.mjs";
import {
  LOCALLY_RENDERED_OUTPUT_INPUTS,
  LOCALLY_RENDERED_OUTPUT_RECIPES,
  DMSDK_BORROWED_HANDLE_RECIPE,
  DMSDK_ARENA_CSTRING_RECIPE,
  DMSDK_BOUNDED_RECIPE,
  DMSDK_CSTRING_VALUE_RECIPE,
  DMSDK_ENUM_VALUE_RECIPE,
  DMSDK_HASH_STATE_RECIPE,
  DMSDK_NAMED_SCALAR_RECIPE,
  DMSDK_SCALAR_RECIPE,
  DMSDK_SCRATCH_SCALAR_OUT_RECIPE,
  SCRIPT_BINDING_DESCRIPTOR_RECIPE,
  SCRIPT_SCALAR_RECIPE,
  SCRIPT_UNIVERSAL_VALUE_RECIPE,
  SCRIPT_VALUE_BINDING_RECIPE,
  STABLE_OUTPUT_RECIPE,
  STABLE_REVISION_OUTPUTS,
  generateRevisionOutput,
  revisionOutputContract,
} from "../packages/compiler/src/revision-output-emitter.mjs";
import {
  createDmSdkUniversalRecipeFacts,
  DMSDK_UNIVERSAL_RECIPE_FACTS_NAME,
  emitDmSdkUniversalReport,
} from "../packages/compiler/src/dmsdk-universal-recipe-facts.mjs";
import { sealObject } from "../packages/compiler/src/api-policy.mjs";
import { LUA_BRIDGE_FACTS } from "../packages/compiler/src/lua-bridge-output-emitter.mjs";
import {
  SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1,
  SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2,
} from "../packages/compiler/src/sdk/support-sdk.mjs";
import { discoverCompilerSurfaceOutputs } from "../scripts/generate-api-policy.mjs";
import { loadResolvedPolicy } from "../scripts/check-defold-revision-matrix.mjs";
import { compilerEmitterIdentity, POLICY_EMITTER_IDENTITY } from "../packages/compiler/src/policy-emitter-identity.mjs";

const repositoryRoot = path.resolve(import.meta.dirname, "..");
const oldPipelineFixture = JSON.parse(
  await readFile(
    path.join(repositoryRoot, "tests", "fixtures", "policy-surface-old-pipeline", "manifest.json"),
    "utf8",
  ),
);

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

test("script binary type facts survive withdrawal of their optimized Lua route", async () => {
  const generated = path.join(repositoryRoot, "packages", "bindings", "generated");
  const document = async (name) => JSON.parse(await readFile(path.join(generated, name), "utf8"));
  const [ir, documentation, handles, constants, valueTail] = await Promise.all(
    [
      "defold-script-api-ir.json",
      "defold-script-sdk-documentation.json",
      "defold-script-handle-lowering.json",
      "defold-script-constant-lowering.json",
      "defold-script-value-tail-bindings.json",
    ].map(document),
  );
  const withoutSpecialization = {
    ...valueTail,
    bindings: valueTail.bindings.filter(({ id }) => id !== "script:gui.set_texture_data"),
  };
  const realized = renderScriptSdk(ir, documentation, handles, constants, withoutSpecialization)["script/types.ts"];
  const generatedTypes = await readFile(
    path.join(repositoryRoot, "packages/sdk/src/generated/script/types.ts"),
    "utf8",
  );
  // Git may materialize tracked text with CRLF on Windows. This assertion is
  // about the projected TypeScript content; site parity below stays byte-exact.
  assert.equal(realized.replace(/\r\n/gu, "\n"), generatedTypes.replace(/\r\n/gu, "\n"));
  assert.match(realized, /buffer: Uint8Array \| ArrayBuffer/u);
});

test("published URL target-support recipes remain byte-compatible across recipe versions", async () => {
  const report = JSON.parse(
    await readFile(
      path.join(repositoryRoot, "packages", "bindings", "generated", "defold-script-url-address-classification.json"),
      "utf8",
    ),
  );
  const legacyRecipeInput = {
    routeCount: report.optimizedRouteCount,
    targetSupport: report.targetSupport,
  };
  assert.equal(
    sha256(renderScriptUrlTargetSupportRecipe(SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1, legacyRecipeInput)),
    "adcb06373ce840e950f532a49e49eacda85a567998aa96a8dfbdd2c32f1f4a1b",
  );
  const countedRecipeInput = {
    ...legacyRecipeInput,
    universalFallbackRouteCount: report.universalFallbackRouteCount,
  };
  assert.equal(
    sha256(renderScriptUrlTargetSupportRecipe(SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1, countedRecipeInput)),
    "2ecbbb9dbd99069feeff111bea8f8525ea510dcf3906c2226120e1b4c8900395",
  );
  assert.equal(
    sha256(renderScriptUrlTargetSupportRecipe(SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2, countedRecipeInput)),
    "2ecbbb9dbd99069feeff111bea8f8525ea510dcf3906c2226120e1b4c8900395",
  );
  assert.throws(
    () => renderScriptUrlTargetSupportRecipe(SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2, legacyRecipeInput),
    /recipe is invalid/u,
  );
});

test("an unavailable compatible native build cannot suppress SDK materialization", () => {
  const toolchain = {
    pins: {
      ANDROID_NDK_VERSION: "25b",
      ANDROID_NDK_API_VERSION: "19",
      ANDROID_64_NDK_API_VERSION: "21",
      ANDROID_TARGET_API_LEVEL: "36",
      VERSION_IPHONEOS_MIN: "15.0",
      VERSION_MACOSX_MIN: "12.0",
    },
    targetMatrix: { targets: [{ target: "arm64-osx", kind: "bundle" }] },
  };
  const artifacts = {
    schemaVersion: 2,
    kind: "deherm.policy.artifacts",
    defoldRevision: "1".repeat(40),
    artifacts: {
      "hermes-host": { assets: { "darwin-arm64": "host.tar.gz" } },
      "native-artifacts": {
        assets: { "arm64-osx": "native.tar.gz" },
        contents: { "arm64-osx": ["libhermes.a"] },
        integrity: { "arm64-osx": { asset: "native.tar.gz.integrity.json" } },
        compatibility: { kind: "deherm.native-artifact-compatibility", sha256: "0".repeat(64) },
      },
    },
  };
  const pending = projectArtifactsForToolchain(artifacts, toolchain);
  assert.equal(pending.nativeStatus, "pending-compatible-build");
  assert.deepEqual(pending.artifacts.artifacts["native-artifacts"].assets, {});
  assert.deepEqual(pending.artifacts.artifacts["native-artifacts"].integrity, {});
  assert.deepEqual(pending.artifacts.artifacts["hermes-host"], artifacts.artifacts["hermes-host"]);
  assert.deepEqual(
    pending.artifacts.artifacts["native-artifacts"].availability.expectedCompatibility,
    nativeArtifactCompatibility(toolchain),
  );

  const readyArtifacts = structuredClone(artifacts);
  readyArtifacts.artifacts["native-artifacts"].compatibility = nativeArtifactCompatibility(toolchain);
  const ready = projectArtifactsForToolchain(readyArtifacts, toolchain);
  assert.equal(ready.nativeStatus, "ready");
  assert.equal(ready.artifacts, readyArtifacts, "an exact mapping must remain byte-identical");
});

async function currentResolvedPolicy() {
  return (await loadResolvedPolicy(repositoryRoot)).resolved;
}

test("realization identity follows compiler code rather than upstream versions or generated fixtures", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "deherm-emitter-identity-"));
  await writeFile(path.join(root, "emitter.mjs"), "export const shape = 1;\n");
  const original = compilerEmitterIdentity(root);
  await mkdir(path.join(root, "generated"));
  await writeFile(path.join(root, "generated", "revision.mjs"), "export const defold = 30;\n");
  assert.equal(compilerEmitterIdentity(root), original);
  await writeFile(path.join(root, "emitter.mjs"), "export const shape = 1;\r\n");
  assert.equal(compilerEmitterIdentity(root), original);
  await writeFile(path.join(root, "emitter.mjs"), "export const shape = 2;\n");
  assert.notEqual(compilerEmitterIdentity(root), original);
  const policy = await currentResolvedPolicy();
  const realization = policySurfaceRealizationIdentity({ entry: policy.entry, packageVersion: "0.1.0" });
  assert.equal(realization.compiler.emitter, POLICY_EMITTER_IDENTITY);
});

test("published recipe inputs survive emitter changes in SDK and native output without republishing policy", async () => {
  const resolved = structuredClone(await currentResolvedPolicy());
  const compiler = resolved.objects.get("@compiler");
  for (const records of [compiler.value.sdk.entries, compiler.value.outputs.entries]) {
    for (const record of Object.values(records)) {
      if (record.mode === "render-and-verify") assert.equal(Object.hasOwn(record, "sha256"), false);
    }
  }
  const previousEmitter = sha256("// Output from an earlier compatible compiler implementation\n");
  const sdkPath = "script/runtime.ts";
  const nativePath = "packages/static-hermes/src/generated/script-typed-native-bridge.ts";
  compiler.value.sdk.entries[sdkPath].sha256 = previousEmitter;
  compiler.value.outputs.entries[nativePath].sha256 = previousEmitter;
  resolved.policy.subtrees["@compiler"] = sealObject(compiler.value).hash;
  resolved.entry.policyRoot = sealObject(resolved.policy).hash;
  const policyRoot = resolved.entry.policyRoot;
  const outputRoot = await mkdtemp(path.join(tmpdir(), "deherm-emitter-evolution-"));
  const result = await materializePolicySurface(resolved, { outputRoot });
  assert.equal(result.descriptor.policyRoot, policyRoot);
  assert.notEqual(result.descriptor.sdk[sdkPath].sha256, previousEmitter);
  assert.notEqual(result.descriptor.outputs[nativePath].sha256, previousEmitter);
  assert.equal(compiler.value.outputs.entries[nativePath].sha256, previousEmitter);
  const verified = await verifyMaterializedSurfaceRoot(outputRoot, resolved.revision);
  assert.ok(verified.ok, verified.error);
  await writeFile(path.join(outputRoot, "sdk/generated", sdkPath), "accidentally edited output\n");
  assert.equal((await verifyMaterializedSurfaceRoot(outputRoot, resolved.revision)).ok, false);
});

test("an authenticated policy realizes an unseen enum group without source snapshots or a Defold checkout", async () => {
  const resolved = structuredClone(await currentResolvedPolicy());
  const compilerEntry = resolved.objects.get("@compiler");
  const compiler = compilerEntry.value;
  const documentKey = compiler.documents.entries["defold-dmsdk-enum-value-recipe-facts.json"].object;
  const document = resolved.objects.get(documentKey);
  const originalGroup = document.value.value.entries[0].group.name;
  for (const entry of document.value.value.entries) {
    if (entry.group.name === originalGroup) entry.group.name = "unseen_future_module";
  }
  const oldPath = `defold/defold_hermes/src/generated_dmsdk_enum_value_${originalGroup}.cpp`;
  const newPath = "defold/defold_hermes/src/generated_dmsdk_enum_value_unseen_future_module.cpp";
  compiler.outputs.entries[newPath] = compiler.outputs.entries[oldPath];
  delete compiler.outputs.entries[oldPath];
  compiler.realizationRecipes.outputs[newPath] = DMSDK_ENUM_VALUE_RECIPE;
  delete compiler.realizationRecipes.outputs[oldPath];
  const sealedDocument = sealObject(document.value);
  document.digest = sealedDocument.hash;
  resolved.policy.subtrees[documentKey] = sealedDocument.hash;
  const sealedCompiler = sealObject(compiler);
  compilerEntry.digest = sealedCompiler.hash;
  resolved.policy.subtrees["@compiler"] = sealedCompiler.hash;
  resolved.entry.policyRoot = sealObject(resolved.policy).hash;
  const outputRoot = await mkdtemp(path.join(tmpdir(), "deherm-policy-new-enum-group-"));
  const materialized = await materializePolicySurface(resolved, { outputRoot });
  const source = await readFile(path.join(outputRoot, "repository", newPath), "utf8");
  assert.equal(sha256(source), materialized.descriptor.outputs[newPath].sha256);
  assert.equal(compiler.outputs.entries[newPath].sha256, undefined);
  assert.equal(materialized.descriptor.outputs[newPath].mode, "render-and-verify");
  assert.equal(materialized.descriptor.outputs[oldPath], undefined);
  const verified = await verifyMaterializedSurfaceRoot(outputRoot, resolved.revision);
  assert.ok(verified.ok, verified.error);
});

function withLegacyUrlTargetSupportPolicy(current) {
  const legacy = structuredClone(current);
  const compilerEntry = legacy.objects.get("@compiler");
  const compiler = compilerEntry.value;
  const relative = "script/url-target-support.ts";
  const record = compiler.sdk.entries[relative];
  compiler.realizationRecipes.sdk[relative] = SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1;
  record.recipe = SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1;
  delete record.recipeInput.universalFallbackRouteCount;
  record.sha256 = "adcb06373ce840e950f532a49e49eacda85a567998aa96a8dfbdd2c32f1f4a1b";
  const sealedCompiler = sealObject(compiler);
  compilerEntry.digest = sealedCompiler.hash;
  legacy.policy.subtrees["@compiler"] = sealedCompiler.hash;
  legacy.policy.realizer.minimumPackageVersion = "0.0.0";
  legacy.policy.realizer.requiredCapabilities = legacy.policy.realizer.requiredCapabilities
    .map((capability) =>
      capability === SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2 ? SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1 : capability,
    )
    .sort();
  const sealedRoot = sealObject(legacy.policy);
  legacy.entry.policyRoot = sealedRoot.hash;
  return legacy;
}

function withLegacyStableTemplatePolicy(current) {
  const legacy = structuredClone(current);
  const compilerEntry = legacy.objects.get("@compiler");
  const compiler = compilerEntry.value;
  const paths = Object.keys(compiler.outputs.entries).filter((relative) =>
    [
      "generated_dmsdk_borrowed_handle_jsi.hpp",
      "generated_dmsdk_cstring_value_jsi.hpp",
      "generated_dmsdk_enum_value_jsi.hpp",
      "generated_dmsdk_named_scalar_jsi.hpp",
      "generated_dmsdk_named_scalar_runtime.h",
      "generated_dmsdk_scalar_jsi.hpp",
      "generated_dmsdk_scratch_scalar_out_jsi.hpp",
      "generated_dmsdk_named_scalar_jsi.cpp",
      "dmsdk-borrowed-handle.ts",
      "dmsdk-cstring-value.ts",
      "dmsdk-scratch-scalar-out.ts",
    ].some((suffix) => relative.endsWith(suffix)),
  );
  assert.equal(paths.length, 11);
  for (const relative of paths) {
    compiler.realizationRecipes.outputs[relative] = STABLE_OUTPUT_RECIPE;
    compiler.outputs.entries[relative].recipe = STABLE_OUTPUT_RECIPE;
    compiler.outputs.entries[relative].inputs = [];
  }
  const sealedCompiler = sealObject(compiler);
  compilerEntry.digest = sealedCompiler.hash;
  legacy.policy.subtrees["@compiler"] = sealedCompiler.hash;
  legacy.policy.realizer.requiredCapabilities = [
    ...new Set([...legacy.policy.realizer.requiredCapabilities, STABLE_OUTPUT_RECIPE]),
  ].sort();
  const sealedRoot = sealObject(legacy.policy);
  legacy.entry.policyRoot = sealedRoot.hash;
  return legacy;
}

test("a content-addressed legacy v1 URL policy graph still resolves and materializes", async () => {
  const legacy = withLegacyUrlTargetSupportPolicy(await currentResolvedPolicy());
  const cacheRoot = await mkdtemp(path.join(tmpdir(), "deherm-legacy-url-policy-test-"));
  const outputRoot = path.join(cacheRoot, "surfaces", legacy.revision);
  const materialized = await materializePolicySurface(legacy, { outputRoot });
  const source = await readFile(path.join(outputRoot, "sdk", "generated", "script", "url-target-support.ts"));
  assert.equal(sha256(source), "adcb06373ce840e950f532a49e49eacda85a567998aa96a8dfbdd2c32f1f4a1b");
  assert.equal(materialized.descriptor.sdk["script/url-target-support.ts"].mode, "render-and-verify");
  assert.equal(materialized.descriptor.policyRoot, legacy.entry.policyRoot);
});

test("legacy stable-template policies delegate to family emitters without duplicate templates", async () => {
  const legacy = withLegacyStableTemplatePolicy(await currentResolvedPolicy());
  const cacheRoot = await mkdtemp(path.join(tmpdir(), "deherm-legacy-stable-output-test-"));
  const outputRoot = path.join(cacheRoot, "surfaces", legacy.revision);
  const materialized = await materializePolicySurface(legacy, { outputRoot });
  assert.equal(
    Object.values(materialized.descriptor.outputs).filter(({ recipe }) => recipe === STABLE_OUTPUT_RECIPE).length,
    11,
  );
  for (const [relative, record] of Object.entries(materialized.descriptor.outputs)) {
    if (record.recipe !== STABLE_OUTPUT_RECIPE) continue;
    const bytes = await readFile(path.join(outputRoot, "repository", relative));
    assert.equal(bytes.length, oldPipelineFixture.outputs[relative].bytes, `${relative} legacy byte count changed`);
    assert.equal(sha256(bytes), oldPipelineFixture.outputs[relative].sha256, `${relative} legacy bytes changed`);
  }
});

test("authenticated policy materializes the complete generated SDK without a Defold tree", async () => {
  const policy = await currentResolvedPolicy();
  const cacheRoot = await mkdtemp(path.join(tmpdir(), "deherm-policy-surface-test-"));
  const outputRoot = path.join(cacheRoot, "surfaces", policy.revision);
  const first = await materializePolicySurface(policy, { outputRoot });
  assert.equal(first.descriptor.documents.length, 52);
  assert.equal(first.descriptor.schemaVersion, 2);
  assert.match(first.descriptor.policyRoot, /^[0-9a-f]{64}$/u);
  assert.match(first.descriptor.compilerObjectSha256, /^[0-9a-f]{64}$/u);
  for (const name of [
    "defold-script-binding-patterns.json",
    "defold-dmsdk-binding-patterns.json",
    "defold-script-real-engine-probes.json",
    "defold-script-value-binding-recipe-facts.json",
  ]) {
    assert.ok(first.descriptor.documents.includes(name), `materialized conformance input is missing ${name}`);
  }
  assert.equal(Object.keys(first.descriptor.sdk).length, 28);
  const compiler = policy.objects.get("@compiler");
  assert.equal(
    compiler.value.realizationRecipes.sdk["script/url-target-support.ts"],
    SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2,
  );
  assert.deepEqual(compiler.value.sdk.entries["script/types.ts"].inputs, [
    "defold-script-api-ir.json",
    "defold-script-sdk-documentation.json",
    "defold-script-handle-lowering.json",
    "defold-script-value-tail-bindings.json",
  ]);
  assert.deepEqual(compiler.value.sdk.entries["script/modules.ts"].inputs, [
    "defold-script-api-ir.json",
    "defold-script-constant-lowering.json",
  ]);
  assert.deepEqual(compiler.value.sdk.entries["dmsdk/types.ts"].inputs, [
    "defold-sdk-ir.json",
    "defold-dmsdk-sdk-documentation.json",
  ]);
  assert.deepEqual(compiler.value.sdk.entries["dmsdk/scalar.ts"].inputs, ["defold-dmsdk-scalar-recipe-facts.json"]);
  for (const [relative, fact] of Object.entries({
    "dmsdk/borrowed-handle.ts": "defold-dmsdk-borrowed-handle-recipe-facts.json",
    "dmsdk/cstring-value.ts": "defold-dmsdk-cstring-value-recipe-facts.json",
    "dmsdk/enum-value.ts": "defold-dmsdk-enum-value-recipe-facts.json",
    "dmsdk/scratch-scalar-out.ts": "defold-dmsdk-scratch-scalar-out-recipe-facts.json",
  })) {
    assert.deepEqual(compiler.value.sdk.entries[relative].inputs, [fact]);
  }

  assert.ok(
    policy.policy.realizer.requiredCapabilities.includes(BINDING_LOWERING_RECIPE_CAPABILITY),
    "policy root must advertise the package lowering-recipe interpreter it requires",
  );
  assert.ok(
    Buffer.byteLength(JSON.stringify(compiler.value)) < 5_000_000,
    "the compiler manifest must stay below the 5 MB transfer budget",
  );
  const documentEntries = compiler.value.documents.entries;
  assert.ok(documentEntries[BINDING_LOWERING_RECIPE_NAME], "policy must carry compact lowering recipe facts");
  assert.ok(
    first.descriptor.documents.includes(BINDING_LOWERING_RECIPE_NAME),
    "materialized surfaces must retain authenticated lowering recipe facts for cache verification",
  );
  assert.equal(
    documentEntries["defold-binding-lowering-plan.json"],
    undefined,
    "policy must not copy the derived lowering plan",
  );
  assert.equal(
    documentEntries["defold-binding-lowering-plan.sentinel.json"],
    undefined,
    "policy must not copy checkout cache metadata",
  );
  const recipeObject = policy.objects.get(documentEntries[BINDING_LOWERING_RECIPE_NAME].object);
  assert.ok(
    Buffer.byteLength(JSON.stringify(recipeObject.value)) < 3_000_000,
    "authenticated lowering recipe facts must stay below 3 MB",
  );
  const universalRecipeEntry = documentEntries[DMSDK_UNIVERSAL_RECIPE_FACTS_NAME];
  assert.ok(universalRecipeEntry, "policy must carry compact dmSDK universal recipe facts");
  assert.ok(
    first.descriptor.documents.includes(DMSDK_UNIVERSAL_RECIPE_FACTS_NAME),
    "materialized surfaces must retain authenticated universal recipe facts",
  );
  assert.equal(
    documentEntries["defold-dmsdk-universal-bindings.json"],
    undefined,
    "policy must not copy the derived dmSDK universal report",
  );
  const universalRecipeObject = policy.objects.get(universalRecipeEntry.object);
  assert.ok(
    Buffer.byteLength(JSON.stringify(universalRecipeObject.value)) < 1_100_000,
    "authenticated dmSDK universal recipe facts must stay below 1.1 MB",
  );

  const rendered = Object.entries(first.descriptor.sdk)
    .filter(([, record]) => record.mode === "render-and-verify")
    .map(([name]) => name)
    .sort();
  const snapshots = Object.entries(first.descriptor.sdk)
    .filter(([, record]) => record.mode === "authenticated-compatibility-source")
    .map(([name]) => name)
    .sort();
  assert.equal(rendered.length, 28);
  assert.deepEqual(snapshots, [], "every SDK output must be rebuilt by a package-owned emitter");
  const bytesByMode = { rendered: 0, snapshots: 0 };

  for (const relative of Object.keys(first.descriptor.sdk)) {
    const actual = await readFile(path.join(outputRoot, "sdk", "generated", relative));
    const expected = oldPipelineFixture.files[relative];
    assert.ok(expected, `${relative} is absent from the frozen source-pipeline golden`);
    assert.equal(actual.length, expected.bytes, `${relative} byte count drifted from the old pipeline`);
    assert.equal(sha256(actual), expected.sha256, `${relative} drifted from the old pipeline`);
    bytesByMode[first.descriptor.sdk[relative].mode === "render-and-verify" ? "rendered" : "snapshots"] +=
      actual.length;
  }
  const scriptTypes = await readFile(path.join(outputRoot, "sdk", "generated", "script", "types.ts"), "utf8");
  assert.match(
    scriptTypes,
    /buffer: Uint8Array \| ArrayBuffer/,
    "policy-only materialization must preserve the source-proven counted-byte carrier",
  );
  assert.deepEqual(
    bytesByMode,
    {
      rendered: Object.values(oldPipelineFixture.files).reduce((total, file) => total + file.bytes, 0),
      snapshots: 0,
    },
    "the package-owned SDK emitters must reproduce the complete frozen SDK without snapshots",
  );

  const expectedOutputs = await discoverCompilerSurfaceOutputs();
  assert.deepEqual(
    Object.keys(first.descriptor.outputs).sort(),
    expectedOutputs,
    "policy output manifest must own every revision-generated ABI, Static Hermes, native, and browser file",
  );
  const renderedOutputs = Object.entries(first.descriptor.outputs)
    .filter(([, record]) => record.mode === "render-and-verify")
    .map(([name]) => name)
    .sort();
  assert.deepEqual(
    renderedOutputs,
    expectedOutputs.filter((relative) => revisionOutputContract(relative)).sort(),
    "package-owned revision-output emitters changed without updating their explicit inventory",
  );
  assert.equal(
    Object.values(LOCALLY_RENDERED_OUTPUT_RECIPES).filter((recipe) => recipe === STABLE_OUTPUT_RECIPE).length,
    0,
    "current policies must use family emitters rather than the legacy stable-template dialect",
  );
  assert.deepEqual(
    Object.entries(first.descriptor.outputs)
      .filter(([, record]) => record.mode === "authenticated-compatibility-source")
      .map(([name]) => name),
    [],
    "every repository output must be rebuilt by a package-owned emitter",
  );
  const universalOutputs = Object.keys(LOCALLY_RENDERED_OUTPUT_RECIPES)
    .filter((relative) => LOCALLY_RENDERED_OUTPUT_RECIPES[relative] === SCRIPT_UNIVERSAL_VALUE_RECIPE)
    .sort();
  assert.equal(universalOutputs.length, 8);
  for (const relative of universalOutputs) {
    assert.deepEqual(
      LOCALLY_RENDERED_OUTPUT_INPUTS[relative],
      ["defold-script-universal-value-bindings.json", "defold-value-layouts.json"],
      `${relative} must render from the authenticated universal-value and layout documents`,
    );
    assert.equal(first.descriptor.outputs[relative].mode, "render-and-verify");
  }
  const descriptorOutput = "defold/defold_hermes/include/defold_hermes/generated_script_binding_descriptors.hpp";
  assert.equal(LOCALLY_RENDERED_OUTPUT_RECIPES[descriptorOutput], SCRIPT_BINDING_DESCRIPTOR_RECIPE);
  assert.deepEqual(LOCALLY_RENDERED_OUTPUT_INPUTS[descriptorOutput], [
    "defold-script-api-ir.json",
    "defold-script-binding-patterns.json",
  ]);
  for (const relative of [
    "defold/defold_hermes/include/defold_hermes/generated_lua_bridge.hpp",
    "defold/defold_hermes/src/generated_lua_bridge.cpp",
  ]) {
    assert.deepEqual(
      LOCALLY_RENDERED_OUTPUT_INPUTS[relative],
      [LUA_BRIDGE_FACTS],
      `${relative} must consume revision-derived Lua bridge facts`,
    );
  }
  const scalarOutputs = Object.keys(LOCALLY_RENDERED_OUTPUT_RECIPES)
    .filter((relative) => LOCALLY_RENDERED_OUTPUT_RECIPES[relative] === SCRIPT_SCALAR_RECIPE)
    .sort();
  assert.deepEqual(scalarOutputs, [
    "defold/defold_hermes/include/defold_hermes/generated_scalar_lua_ids.hpp",
    "defold/defold_hermes/src/generated_scalar_lua_descriptors.cpp",
  ]);
  for (const relative of scalarOutputs) {
    assert.deepEqual(LOCALLY_RENDERED_OUTPUT_INPUTS[relative], ["defold-script-scalar-dispatch.json"]);
  }
  const valueBindingOutputs = Object.keys(LOCALLY_RENDERED_OUTPUT_RECIPES)
    .filter((relative) => LOCALLY_RENDERED_OUTPUT_RECIPES[relative] === SCRIPT_VALUE_BINDING_RECIPE)
    .sort();
  assert.deepEqual(valueBindingOutputs, [
    "defold/defold_hermes/include/defold_hermes/generated_script_value_bindings.hpp",
    "defold/defold_hermes/src/generated_script_value_bindings.cpp",
  ]);
  for (const relative of valueBindingOutputs) {
    assert.deepEqual(LOCALLY_RENDERED_OUTPUT_INPUTS[relative], ["defold-script-value-binding-recipe-facts.json"]);
  }
  for (const [recipe, fact] of [
    [DMSDK_BORROWED_HANDLE_RECIPE, "defold-dmsdk-borrowed-handle-recipe-facts.json"],
    [DMSDK_CSTRING_VALUE_RECIPE, "defold-dmsdk-cstring-value-recipe-facts.json"],
    [DMSDK_ENUM_VALUE_RECIPE, "defold-dmsdk-enum-value-recipe-facts.json"],
    [DMSDK_NAMED_SCALAR_RECIPE, "defold-dmsdk-named-scalar-recipe-facts.json"],
    [DMSDK_SCALAR_RECIPE, "defold-dmsdk-scalar-recipe-facts.json"],
    [DMSDK_SCRATCH_SCALAR_OUT_RECIPE, "defold-dmsdk-scratch-scalar-out-recipe-facts.json"],
  ]) {
    const outputs = Object.keys(LOCALLY_RENDERED_OUTPUT_RECIPES).filter(
      (relative) => LOCALLY_RENDERED_OUTPUT_RECIPES[relative] === recipe,
    );
    assert.ok(outputs.length > 0, `${recipe} must own at least one revision output`);
    for (const relative of outputs) assert.deepEqual(LOCALLY_RENDERED_OUTPUT_INPUTS[relative], [fact]);
  }
  const boundedFacts = new Set([
    "defold-dmsdk-astc-probe-recipe-facts.json",
    "defold-dmsdk-base64-span-recipe-facts.json",
    "defold-dmsdk-fixed-digest-recipe-facts.json",
    "defold-dmsdk-hash-span-recipe-facts.json",
    "defold-dmsdk-xtea-span-recipe-facts.json",
  ]);
  const boundedOutputs = Object.keys(LOCALLY_RENDERED_OUTPUT_RECIPES).filter(
    (relative) => LOCALLY_RENDERED_OUTPUT_RECIPES[relative] === DMSDK_BOUNDED_RECIPE,
  );
  assert.equal(boundedOutputs.length, 20);
  for (const relative of boundedOutputs) {
    const [fact] = LOCALLY_RENDERED_OUTPUT_INPUTS[relative];
    assert.ok(boundedFacts.has(fact), `${relative} must consume one bounded-family facts document`);
  }
  const hashStateOutputs = Object.keys(LOCALLY_RENDERED_OUTPUT_RECIPES).filter(
    (relative) => LOCALLY_RENDERED_OUTPUT_RECIPES[relative] === DMSDK_HASH_STATE_RECIPE,
  );
  assert.equal(hashStateOutputs.length, 2);
  for (const relative of hashStateOutputs) {
    assert.deepEqual(LOCALLY_RENDERED_OUTPUT_INPUTS[relative], ["defold-dmsdk-hash-state-recipe-facts.json"]);
  }
  const arenaCStringOutputs = Object.keys(LOCALLY_RENDERED_OUTPUT_RECIPES).filter(
    (relative) => LOCALLY_RENDERED_OUTPUT_RECIPES[relative] === DMSDK_ARENA_CSTRING_RECIPE,
  );
  assert.equal(arenaCStringOutputs.length, 2);
  for (const relative of arenaCStringOutputs) {
    assert.deepEqual(LOCALLY_RENDERED_OUTPUT_INPUTS[relative], ["defold-dmsdk-arena-cstring-recipe-facts.json"]);
  }
  const outputBytesByMode = { rendered: 0, snapshots: 0 };
  const expectedOutputBytesByMode = { rendered: 0, snapshots: 0 };
  for (const relative of expectedOutputs) {
    const actual = await readFile(path.join(outputRoot, "repository", relative));
    const expected = oldPipelineFixture.outputs[relative];
    assert.ok(expected, `${relative} is absent from the frozen source-pipeline output golden`);
    assert.equal(actual.length, expected.bytes, `${relative} byte count drifted from the source pipeline`);
    assert.equal(sha256(actual), expected.sha256, `${relative} drifted from the source pipeline`);
    const mode = first.descriptor.outputs[relative].mode === "render-and-verify" ? "rendered" : "snapshots";
    outputBytesByMode[mode] += actual.length;
    expectedOutputBytesByMode[mode] += expected.bytes;
  }
  assert.deepEqual(
    outputBytesByMode,
    expectedOutputBytesByMode,
    "package-emitter versus revision-output snapshot debt changed",
  );

  const scriptIr = JSON.parse(await readFile(path.join(outputRoot, "ir", "defold-script-api-ir.json"), "utf8"));
  assert.equal(scriptIr.defoldRevision, policy.revision);
  const toolchain = JSON.parse(await readFile(path.join(outputRoot, "ir", "defold-toolchain.json"), "utf8"));
  assert.equal(toolchain.kind, "deherm.policy.toolchain");
  assert.equal(toolchain.bob.urlTemplate, "https://d.defold.com/archive/{defoldRevision}/bob/bob.jar");
  assert.match(toolchain.bob.sha256, /^[0-9a-f]{64}$/u);
  assert.match(first.descriptor.toolchainSha256, /^[0-9a-f]{64}$/u);
  const resolved = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.equal(resolved.layer, "user-cache");
  assert.deepEqual(
    resolved.toolchain,
    toolchain,
    "a descriptor-backed cache must return the authenticated target matrix, not only its API files",
  );
  const planBytes = await readFile(path.join(outputRoot, "ir", "defold-binding-lowering-plan.json"));
  const expectedPlan = oldPipelineFixture.documents["defold-binding-lowering-plan.json"];
  assert.equal(
    planBytes.byteLength,
    expectedPlan.bytes,
    "policy-only realization changed old-pipeline lowering-plan byte count",
  );
  assert.equal(
    sha256(planBytes),
    expectedPlan.sha256,
    "policy-only realization changed old-pipeline lowering-plan bytes",
  );
  const sentinelPath = path.join(outputRoot, "ir", "defold-binding-lowering-plan.sentinel.json");
  const sentinelBytes = await readFile(sentinelPath);
  const sentinel = JSON.parse(sentinelBytes);
  assert.equal(sentinel.generator, BINDING_LOWERING_RECIPE_EMITTER);
  assert.match(sentinel.cacheKey, /^[0-9a-f]{64}$/u);
  const second = await materializePolicySurface(policy, { outputRoot });
  assert.deepEqual(second.written, [], "materialization must be idempotent when policy and compiler are unchanged");
  assert.deepEqual(
    await readFile(sentinelPath),
    sentinelBytes,
    "keyed lowering-plan realization must preserve its sentinel bytes",
  );

  const descriptorPath = path.join(outputRoot, "surface.json");
  const unauthenticatedDescriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  delete unauthenticatedDescriptor.toolchainSha256;
  await writeFile(descriptorPath, `${JSON.stringify(unauthenticatedDescriptor, null, 2)}\n`);
  const refused = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(refused.blocker, "a descriptor-backed surface without an authenticated toolchain digest must be refused");
  assert.match(refused.searched[0].reason, /no authenticated toolchain digest/u);

  await materializePolicySurface(policy, { outputRoot });
  const profilesPath = path.join(outputRoot, "ir", "defold-script-route-availability-profiles.json");
  const profiles = JSON.parse(await readFile(profilesPath, "utf8"));
  delete profiles.engineProfileSelection;
  await writeFile(profilesPath, `${JSON.stringify(profiles, null, 2)}\n`);
  const refusedTamperedIr = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(refusedTamperedIr.blocker, "a modified policy-derived IR document must be refused");
  assert.match(refusedTamperedIr.searched[0].reason, /IR digest mismatch/u);

  await materializePolicySurface(policy, { outputRoot });
  const selfConsistentProfiles = JSON.parse(await readFile(profilesPath, "utf8"));
  selfConsistentProfiles.engineProfileSelection.defaultProfileId = "no-physics";
  const selfConsistentBytes = `${JSON.stringify(selfConsistentProfiles, null, 2)}\n`;
  await writeFile(profilesPath, selfConsistentBytes);
  const selfConsistentDescriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  selfConsistentDescriptor.ir["defold-script-route-availability-profiles.json"].sha256 = sha256(selfConsistentBytes);
  await writeFile(descriptorPath, `${JSON.stringify(selfConsistentDescriptor, null, 2)}\n`);
  const refusedSelfConsistentTamper = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(refusedSelfConsistentTamper.blocker, "descriptor hashes cannot bless modified policy-derived IR");
  assert.match(refusedSelfConsistentTamper.searched[0].reason, /not authenticated by policy/u);

  await materializePolicySurface(policy, { outputRoot });
  const unsafeDescriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  unsafeDescriptor.ir["../outside.json"] = { sha256: "0".repeat(64) };
  await writeFile(descriptorPath, `${JSON.stringify(unsafeDescriptor, null, 2)}\n`);
  const refusedUnsafePath = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(refusedUnsafePath.blocker, "descriptor paths may not escape the materialized surface");
  assert.match(refusedUnsafePath.searched[0].reason, /unsafe path/u);

  await materializePolicySurface(policy, { outputRoot });
  const sdkRelative = "script/runtime.ts";
  const sdkPath = path.join(outputRoot, "sdk", "generated", sdkRelative);
  const forgedSdk = `${await readFile(sdkPath, "utf8")}\n// forged cache source\n`;
  await writeFile(sdkPath, forgedSdk);
  const forgedSdkDescriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  forgedSdkDescriptor.sdk[sdkRelative].sha256 = sha256(forgedSdk);
  forgedSdkDescriptor.sdkTreeSha256 = "1".repeat(64);
  await writeFile(descriptorPath, `${JSON.stringify(forgedSdkDescriptor, null, 2)}\n`);
  const refusedSdkTamper = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(refusedSdkTamper.blocker, "a descriptor must not bless modified SDK source");
  assert.match(
    refusedSdkTamper.searched[0].reason,
    /SDK descriptor contradicts|SDK content is not authenticated|SDK tree digest/u,
  );

  await materializePolicySurface(policy, { outputRoot });
  const outputRelative = "packages/static-hermes/src/generated/script-vmath.ts";
  const outputPath = path.join(outputRoot, "repository", outputRelative);
  const forgedOutput = `${await readFile(outputPath, "utf8")}\n// forged cache output\n`;
  await writeFile(outputPath, forgedOutput);
  const forgedOutputDescriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  forgedOutputDescriptor.outputs[outputRelative].sha256 = sha256(forgedOutput);
  forgedOutputDescriptor.outputTreeSha256 = "2".repeat(64);
  await writeFile(descriptorPath, `${JSON.stringify(forgedOutputDescriptor, null, 2)}\n`);
  const refusedOutputTamper = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(refusedOutputTamper.blocker, "a descriptor must not bless modified repository output");
  assert.match(
    refusedOutputTamper.searched[0].reason,
    /repository output descriptor contradicts|repository output content is not authenticated|output tree digest/u,
  );

  await materializePolicySurface(policy, { outputRoot });
  const toolchainPath = path.join(outputRoot, "ir", "defold-toolchain.json");
  const forgedToolchain = JSON.parse(await readFile(toolchainPath, "utf8"));
  forgedToolchain.pins.EMSCRIPTEN_VERSION_STR = "forged";
  const forgedToolchainSource = `${JSON.stringify(forgedToolchain, null, 2)}\n`;
  await writeFile(toolchainPath, forgedToolchainSource);
  const forgedToolchainDescriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  forgedToolchainDescriptor.toolchainSha256 = sha256(forgedToolchainSource);
  await writeFile(descriptorPath, `${JSON.stringify(forgedToolchainDescriptor, null, 2)}\n`);
  const refusedToolchainTamper = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(refusedToolchainTamper.blocker, "a descriptor must not bless modified toolchain facts");
  assert.match(refusedToolchainTamper.searched[0].reason, /toolchain is not authenticated by policy/u);

  await materializePolicySurface(policy, { outputRoot });
  const planPath = path.join(outputRoot, "ir", "defold-binding-lowering-plan.json");
  const forgedPlan = JSON.parse(await readFile(planPath, "utf8"));
  forgedPlan.forged = true;
  const { planSha256: _oldPlanSha256, ...forgedPlanBody } = forgedPlan;
  forgedPlan.planSha256 = sha256(JSON.stringify(forgedPlanBody));
  const forgedPlanSource = `${JSON.stringify(forgedPlan, null, 2)}\n`;
  await writeFile(planPath, forgedPlanSource);
  const forgedSentinel = JSON.parse(await readFile(sentinelPath, "utf8"));
  forgedSentinel.outputBytes = Buffer.byteLength(forgedPlanSource);
  forgedSentinel.outputSha256 = sha256(forgedPlanSource);
  forgedSentinel.planSha256 = forgedPlan.planSha256;
  const forgedSentinelSource = `${JSON.stringify(forgedSentinel, null, 2)}\n`;
  await writeFile(sentinelPath, forgedSentinelSource);
  const forgedPlanDescriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  forgedPlanDescriptor.ir["defold-binding-lowering-plan.json"].sha256 = sha256(forgedPlanSource);
  forgedPlanDescriptor.ir["defold-binding-lowering-plan.sentinel.json"].sha256 = sha256(forgedSentinelSource);
  await writeFile(descriptorPath, `${JSON.stringify(forgedPlanDescriptor, null, 2)}\n`);
  const refusedPlanTamper = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(
    refusedPlanTamper.blocker,
    "self-consistent lowering output must remain bound to authenticated recipe facts",
  );
  assert.match(refusedPlanTamper.searched[0].reason, /not derived from its authenticated recipe/u);

  await materializePolicySurface(policy, { outputRoot });
  const catalogPath = path.join(outputRoot, "ir", "defold-dmsdk-universal-bindings.json");
  const forgedCatalog = JSON.parse(await readFile(catalogPath, "utf8"));
  forgedCatalog.abi.maxArguments += 1;
  const forgedCatalogSource = `${JSON.stringify(forgedCatalog, null, 2)}\n`;
  await writeFile(catalogPath, forgedCatalogSource);
  const forgedCatalogDescriptor = JSON.parse(await readFile(descriptorPath, "utf8"));
  forgedCatalogDescriptor.ir["defold-dmsdk-universal-bindings.json"].sha256 = sha256(forgedCatalogSource);
  await writeFile(descriptorPath, `${JSON.stringify(forgedCatalogDescriptor, null, 2)}\n`);
  const refusedCatalogTamper = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: cacheRoot },
  });
  assert.ok(refusedCatalogTamper.blocker, "self-consistent catalog output must remain bound to recipe facts");
  assert.match(refusedCatalogTamper.searched[0].reason, /not derived from its authenticated recipe/u);

  const pointerCacheRoot = path.join(cacheRoot, "pointer-layout");
  const realization = policySurfaceRealizationIdentity({
    entry: {
      policyRoot: policy.entry.policyRoot,
      generator: policy.policy.generator,
      realizer: policy.policy.realizer,
    },
    packageVersion: "0.0.0",
  });
  const realizationId = realization.realizationId;
  const immutableRoot = path.join(pointerCacheRoot, "surfaces", policy.revision, "r", realizationId.slice(0, 32));
  await materializePolicySurface(policy, { outputRoot: immutableRoot, realization });
  await writeFile(
    path.join(pointerCacheRoot, "surfaces", policy.revision, "current.json"),
    `${JSON.stringify(
      {
        schemaVersion: 1,
        kind: "deherm.materialized-defold-surface-pointer",
        defoldRevision: policy.revision,
        realizationId,
        policyRoot: policy.entry.policyRoot,
      },
      null,
      2,
    )}\n`,
  );
  const resolvedImmutable = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: pointerCacheRoot },
  });
  assert.equal(resolvedImmutable.layer, "user-cache");
  assert.equal(resolvedImmutable.descriptor.realization.realizationId, realizationId);
  assert.equal(resolvedImmutable.irRoot, path.join(immutableRoot, "ir"));
  assert.equal(
    resolvedImmutable.paths.valueLayoutsPath,
    path.join(immutableRoot, "ir", "defold-value-layouts.json"),
    "a verified immutable realization must return its immutable roots, not the empty mutable pointer directory",
  );
  await readFile(resolvedImmutable.paths.valueLayoutsPath, "utf8");
  const pointerPath = path.join(pointerCacheRoot, "surfaces", policy.revision, "current.json");
  const validPointer = JSON.parse(await readFile(pointerPath, "utf8"));
  await writeFile(
    pointerPath,
    `${JSON.stringify(
      {
        ...validPointer,
        realizationId: `${realizationId.slice(0, 32)}${"f".repeat(32)}`,
      },
      null,
      2,
    )}\n`,
  );
  const refusedPointerDisagreement = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: pointerCacheRoot },
  });
  assert.ok(refusedPointerDisagreement.blocker, "a pointer may not select a same-prefix foreign realization");
  assert.match(refusedPointerDisagreement.searched[0].reason, /pointer and descriptor identities disagree/u);
  await writeFile(pointerPath, `${JSON.stringify(validPointer, null, 2)}\n`);
  const immutableDescriptorPath = path.join(immutableRoot, "surface.json");
  const forgedRealizationDescriptor = JSON.parse(await readFile(immutableDescriptorPath, "utf8"));
  forgedRealizationDescriptor.realization.compiler.version = "forged";
  await writeFile(immutableDescriptorPath, `${JSON.stringify(forgedRealizationDescriptor, null, 2)}\n`);
  const refusedForgedIdentity = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: pointerCacheRoot },
  });
  assert.ok(refusedForgedIdentity.blocker, "a locally self-contradictory realization identity must be refused");
  assert.match(refusedForgedIdentity.searched[0].reason, /invalid realization identity/u);
  await writeFile(pointerPath, "{not-json\n");
  const corruptPointerFallback = await resolveDefoldSurface(policy.revision, {
    env: { DEHERM_CACHE_HOME: pointerCacheRoot },
    packageRoot: repositoryRoot,
  });
  assert.equal(
    corruptPointerFallback.layer,
    "repository-checkout",
    "a corrupt cache pointer must fail closed locally and permit the repository fallback",
  );

  const publicationBase = path.join(cacheRoot, "real-publication", "surfaces", policy.revision);
  const publishedRealization = policySurfaceRealizationIdentity({
    entry: {
      policyRoot: policy.entry.policyRoot,
      generator: policy.policy.generator,
      realizer: policy.policy.realizer,
    },
    packageVersion: "0.0.0",
  });
  const publicationOptions = {
    revision: policy.revision,
    realization: publishedRealization,
    surfaceBase: publicationBase,
    surfaceBoundary: cacheRoot,
    materialize: materializePolicySurface,
    artifacts: null,
  };
  const publicationParent = path.join(publicationBase, "r");
  const abandonedStage = path.join(
    publicationParent,
    `.s-${publishedRealization.realizationId.slice(0, 16)}-2147483647-${"0".repeat(12)}`,
  );
  await mkdir(abandonedStage, { recursive: true });
  const staleTime = new Date(Date.now() - 7 * 60 * 60 * 1_000);
  await utimes(abandonedStage, staleTime, staleTime);
  const concurrent = await Promise.all([
    publishPolicySurface(policy, publicationOptions),
    publishPolicySurface(policy, publicationOptions),
  ]);
  assert.equal(
    concurrent.filter((result) => result.reused).length,
    1,
    "one of two concurrent publishers must verify and reuse the immutable winner",
  );
  assert.ok(
    !(await readdir(publicationParent)).some((name) => name.startsWith(".s-")),
    "successful publication must remove its own and abandoned dead-process staging directories",
  );
  const publishedRoot = concurrent[0].outputRoot;
  const publishedSdk = path.join(publishedRoot, "sdk", "generated", "script", "runtime.ts");
  await writeFile(publishedSdk, `${await readFile(publishedSdk, "utf8")}\n// corrupt immutable cache\n`);
  const repaired = await publishPolicySurface(policy, publicationOptions);
  assert.equal(repaired.reused, undefined, "a rejected immutable directory must be rebuilt, not reused");
  assert.ok(
    (await readdir(publicationParent)).some((name) => name.startsWith(".bad-")),
    "a rejected immutable directory must be quarantined rather than overwritten or deleted",
  );
  const verifiedRepair = await verifyMaterializedSurfaceRoot(
    repaired.outputRoot,
    policy.revision,
    publishedRealization,
  );
  assert.ok(verifiedRepair.ok, verifiedRepair.error);
});

test("policy materialization fails closed when the dmSDK catalog exceeds the package frame", async () => {
  const policy = await currentResolvedPolicy();
  const compiler = policy.objects.get("@compiler");
  const catalogKey = compiler.value.documents.entries[DMSDK_UNIVERSAL_RECIPE_FACTS_NAME].object;
  const catalogObject = policy.objects.get(catalogKey);
  const value = structuredClone(catalogObject.value);
  const catalog = emitDmSdkUniversalReport(value.value);
  catalog.abi.maxArguments = 33;
  catalog.recipes[0].abi.argumentCount = 33;
  value.value = createDmSdkUniversalRecipeFacts(catalog);
  const oversized = {
    ...policy,
    objects: new Map(policy.objects).set(catalogKey, { ...catalogObject, value }),
  };
  const outputRoot = await mkdtemp(path.join(tmpdir(), "deherm-policy-capacity-test-"));
  await assert.rejects(
    materializePolicySurface(oversized, { outputRoot }),
    /requires 33 arguments.*supports 32.*upgrade @ts-defold\/deherm/u,
  );
});

test("package-owned SDK and revision-output recipes fail closed on manifest drift", async () => {
  const policy = await currentResolvedPolicy();
  const compiler = policy.objects.get("@compiler");

  const missingConstantDocument = structuredClone(compiler.value);
  delete missingConstantDocument.documents.entries["defold-script-constant-lowering.json"];
  delete missingConstantDocument.realizationRecipes.documents["defold-script-constant-lowering.json"];
  missingConstantDocument.sdk.entries["script/modules.ts"].inputs = ["defold-script-api-ir.json"];
  await assert.rejects(
    materializePolicySurface(
      {
        ...policy,
        objects: new Map(policy.objects).set("@compiler", { ...compiler, value: missingConstantDocument }),
      },
      {
        outputRoot: await mkdtemp(path.join(tmpdir(), "deherm-policy-constant-document-missing-test-")),
      },
    ),
    /missing defold-script-constant-lowering\.json/u,
  );

  const scriptDocumentationKey = compiler.value.documents.entries["defold-script-sdk-documentation.json"].object;
  const scriptDocumentationObject = policy.objects.get(scriptDocumentationKey);
  const badDocumentationValue = structuredClone(scriptDocumentationObject.value);
  badDocumentationValue.value.functions[0].parameters = [];
  const badDocumentation = {
    ...policy,
    objects: new Map(policy.objects).set(scriptDocumentationKey, {
      ...scriptDocumentationObject,
      value: badDocumentationValue,
    }),
  };
  await assert.rejects(
    materializePolicySurface(badDocumentation, {
      outputRoot: await mkdtemp(path.join(tmpdir(), "deherm-policy-sdk-documentation-drift-test-")),
    }),
    /invalid SDK documentation fields/u,
  );

  const badSdkValue = structuredClone(compiler.value);
  badSdkValue.sdk.entries["dmsdk/named-scalar.ts"].recipeInput.emittedCount = 1;
  const badSdk = {
    ...policy,
    objects: new Map(policy.objects).set("@compiler", { ...compiler, value: badSdkValue }),
  };
  await assert.rejects(
    materializePolicySurface(badSdk, {
      outputRoot: await mkdtemp(path.join(tmpdir(), "deherm-policy-sdk-recipe-drift-test-")),
    }),
    /named-scalar SDK recipe requires a JavaScript-callable emitter/,
  );

  const badOutputValue = structuredClone(compiler.value);
  const outputName = "defold/defold_hermes/include/defold_hermes/generated_dmsdk_scalar_jsi.hpp";
  badOutputValue.outputs.entries[outputName].sourceObject = "@compiler:output:unexpected";
  const badOutput = {
    ...policy,
    objects: new Map(policy.objects).set("@compiler", { ...compiler, value: badOutputValue }),
  };
  await assert.rejects(
    materializePolicySurface(badOutput, {
      outputRoot: await mkdtemp(path.join(tmpdir(), "deherm-policy-output-recipe-drift-test-")),
    }),
    /unsupported compiler-output realization recipe/,
  );
});

test("project surface materialization refuses symlink traversal outside its boundary", async () => {
  const policy = await currentResolvedPolicy();
  const boundary = await mkdtemp(path.join(tmpdir(), "deherm-policy-symlink-boundary-"));
  const external = await mkdtemp(path.join(tmpdir(), "deherm-policy-symlink-external-"));
  await writeFile(path.join(external, "sentinel.txt"), "unchanged\n");
  await mkdir(path.join(boundary, ".deherm", "cache"), { recursive: true });
  await symlink(external, path.join(boundary, ".deherm", "cache", "surfaces"), "dir");
  await assert.rejects(
    materializePolicySurface(policy, {
      outputBoundary: boundary,
      outputRoot: path.join(boundary, ".deherm", "cache", "surfaces", policy.revision),
    }),
    /refuses symbolic link/u,
  );
  assert.equal(await readFile(path.join(external, "sentinel.txt"), "utf8"), "unchanged\n");
});

// Old policies can request a stable template without carrying newer family facts.
test("revision-independent templates do not require revision-family recipe data", async () => {
  assert.ok(Object.keys(STABLE_REVISION_OUTPUTS).length > 0);
  for (const [relative, expected] of Object.entries(STABLE_REVISION_OUTPUTS)) {
    assert.equal(generateRevisionOutput(relative, STABLE_OUTPUT_RECIPE, {}), expected, relative);
    assert.equal(expected, await readFile(path.join(repositoryRoot, relative), "utf8"), relative);
  }
});

test("explicit verification rejects same-length output edits and materialization repairs only the edited file", async (t) => {
  const policy = await currentResolvedPolicy();
  const outputRoot = await mkdtemp(path.join(tmpdir(), "deherm-materializer-property-"));
  t.after(() => rm(outputRoot, { recursive: true, force: true }));
  const initial = await materializePolicySurface(policy, { outputRoot });
  const files = [
    ...Object.keys(initial.descriptor.sdk).map((name) => `sdk/generated/${name}`),
    ...Object.keys(initial.descriptor.outputs).map((name) => `repository/${name}`),
  ];
  const firstRepository = files.findIndex((file) => file.startsWith("repository/"));
  assert.ok(firstRepository > 0);
  await fc.assert(
    fc.asyncProperty(fc.integer({ min: 0, max: files.length - 1 }), fc.nat(), async (index, position) => {
      const relative = files[index];
      const file = path.join(outputRoot, relative);
      const original = await readFile(file);
      assert.ok(original.length > 0);
      const changed = Buffer.from(original);
      changed[position % changed.length] ^= 1;
      await writeFile(file, changed);
      const rejected = await verifyMaterializedSurfaceRoot(outputRoot, policy.revision);
      assert.equal(rejected.ok, false, `${relative}: explicit verification must not fall back to size-only reuse`);
      const repaired = await materializePolicySurface(policy, { outputRoot });
      assert.deepEqual(repaired.written, [relative], `${relative}: unchanged files must retain their existing bytes`);
      assert.deepEqual(await readFile(file), original);
      assert.deepEqual(repaired.descriptor, initial.descriptor);
      const verified = await verifyMaterializedSurfaceRoot(outputRoot, policy.revision);
      assert.ok(verified.ok, verified.error);
      assert.deepEqual((await materializePolicySurface(policy, { outputRoot })).written, []);
    }),
    {
      seed: Number(process.env.FC_SEED ?? 0xca20),
      numRuns: Number(process.env.FC_RUNS ?? 10),
      ...(process.env.FC_PATH ? { path: process.env.FC_PATH } : {}),
      examples: [
        [0, 0],
        [firstRepository, 0],
      ],
    },
  );
});
