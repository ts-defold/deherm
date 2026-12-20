#!/usr/bin/env node

// Derive one Defold revision's API policy and write it into the content-addressed
// policy store.
//
// See `.agents/docs/decisions/layered-api-policy-cache.md`. Everything this
// script consumes is already derived: the script API IR, the dmSDK IR, the
// source-derived Lua registration surface, the route availability profiles, the
// resource declaration schema, and the engine's own toolchain pins. What did not
// exist until now is the artifact that assembles them into something a user can
// consume without a Defold checkout.
//
// Three things this script is deliberately strict about:
//
//   * **No policy object may carry the revision.** The sha-to-root mapping is
//     the index's job, and only the index's. If a revision string reached a
//     subtree, every revision would produce a distinct root and the storage
//     argument for content addressing would stop holding silently.
//   * **The store is additive and verified as a closure.** `--check` refuses a
//     store with a dangling reference or an orphan object, because either one
//     means the committed store and the committed index disagree about what
//     exists.
//   * **Defold's toolchain pins are read, never restated.** `upstream.lock`
//     carries `EMSCRIPTEN_VERSION` as our pin of their number; the policy is the
//     authority, so a divergence is a hard failure here rather than a surprise
//     at link time.

import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { parse as parseYaml } from "yaml";

import {
  assertNoRevisionLeak,
  buildIndexEntry,
  buildPolicy,
  DEFOLD_REVISION_TOKEN,
  hashBytes,
  indexPath,
  objectPath,
  POLICY_REALIZER_CAPABILITIES,
  policyPath,
  serializeObject,
} from "./api-policy.mjs";
import { buildDefoldTargetMatrix, buildToolchainPins } from "../../../compiler/src/defold-toolchain-pins.mjs";
import { canonicalGeneratedText, generatedTextMatches } from "../../../compiler/src/generated-text.mjs";
import { revisionOutputContract } from "../../../compiler/src/revision-output-emitter.mjs";
import { REVISION_OUTPUT_ROOTS, STABLE_GENERATED_OUTPUTS } from "../../../compiler/src/revision-output-layout.mjs";
import {
  BINDING_LOWERING_RECIPE_CAPABILITY,
  BINDING_LOWERING_RECIPE_NAME,
  createBindingLoweringRecipeFacts,
} from "../../../compiler/src/binding-lowering-plan-recipe.mjs";
import {
  createDmSdkUniversalRecipeFacts,
  DMSDK_UNIVERSAL_RECIPE_FACTS_CAPABILITY,
  DMSDK_UNIVERSAL_RECIPE_FACTS_NAME,
} from "../../../compiler/src/dmsdk-universal-recipe-facts.mjs";
import { SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2 } from "../../../compiler/src/sdk/support-sdk.mjs";
import {
  createScriptValueBindingRecipeFacts,
  SCRIPT_VALUE_BINDING_RECIPE_FACTS_NAME,
} from "../../../compiler/src/script-value-binding-output-emitter.mjs";
import { GENERATED_MODULE_FACTS } from "../../../compiler/src/generated-module-output-emitter.mjs";
import { SCRIPT_COPIED_VALUE_RECORD_BLOCKERS_FACTS } from "../../../compiler/src/script-copied-value-record-blockers-output-emitter.mjs";
import { SCRIPT_OPAQUE_RECORD_BLOCKERS_FACTS } from "../../../compiler/src/script-opaque-record-blockers-output-emitter.mjs";
import { SCRIPT_CALLBACK_LIFECYCLE_FACTS } from "../../../compiler/src/script-callback-lifecycle-output-emitter.mjs";
import { SCRIPT_DYNAMIC_VALUES_FACTS } from "../../../compiler/src/script-dynamic-values-output-emitter.mjs";
import { SCRIPT_FIXED_TUPLES_FACTS } from "../../../compiler/src/script-fixed-tuples-output-emitter.mjs";
import { SCRIPT_OVERLOAD_DISPATCH_FACTS } from "../../../compiler/src/script-overload-dispatch-output-emitter.mjs";
import { SCRIPT_TABLE_RECORD_FACTS } from "../../../compiler/src/script-table-record-output-emitter.mjs";
import { SCRIPT_VALUE_TAIL_FACTS } from "../../../compiler/src/script-value-tail-output-emitter.mjs";
import { LUA_BRIDGE_FACTS, projectLuaBridgeFacts } from "../../../compiler/src/lua-bridge-output-emitter.mjs";
import { releaseAssetUrlTemplate } from "../../../cli/src/release-assets.mjs";
import { apiPolicyGenerator } from "../../../../scripts/lib/script-generator-pipeline.mjs";
export { buildArtifactReferences } from "./artifact-references.mjs";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
export const storeRoot = path.join(root, "packages", "bindings", "generated", "policy");
export const manifestPath = path.join(root, "packages", "bindings", "generated", "defold-api-policy.json");
export const shippedIndexPath = path.join(root, "packages", "bindings", "generated", "defold-policy-index.json");
export const sitePath = path.join(root, "packages", "bindings", "policy-site.json");

const generatedDir = path.join(root, "packages", "bindings", "generated");

// The exact semantic cut consumed by `deherm generate`. These are compiler IR
// and recipe catalogs, not emitted TypeScript/C++/JavaScript. Keeping the list
// here makes policy derivation and local materialization agree by filename.
export const compilerSurfaceDocuments = Object.freeze({
  "defold-typed-native-bridge-recipe-facts.json": "defold-typed-native-bridge-recipe-facts.json",
  "defold-value-layouts.json": "defold-value-layouts.json",
  "defold-script-api-ir.json": "defold-script-api-ir.json",
  "defold-script-constant-lowering.json": "defold-script-constant-lowering.json",
  "defold-script-sdk-documentation.json": "defold-script-sdk-documentation.json",
  "defold-component-proxy-contract.json": "defold-component-proxy-contract.json",
  "defold-sdk-ir.json": "defold-sdk-ir.json",
  "defold-dmsdk-sdk-documentation.json": "defold-dmsdk-sdk-documentation.json",
  "defold-script-scalar-dispatch.json": "defold-script-scalar-dispatch.json",
  "defold-script-binding-patterns.json": "defold-script-binding-patterns.json",
  [GENERATED_MODULE_FACTS]: GENERATED_MODULE_FACTS,
  "defold-script-url-binding-recipe-facts.json": "defold-script-url-binding-recipe-facts.json",
  "defold-static-hermes-vmath-recipe-facts.json": "defold-static-hermes-vmath-recipe-facts.json",
  [SCRIPT_COPIED_VALUE_RECORD_BLOCKERS_FACTS]: SCRIPT_COPIED_VALUE_RECORD_BLOCKERS_FACTS,
  [SCRIPT_OPAQUE_RECORD_BLOCKERS_FACTS]: SCRIPT_OPAQUE_RECORD_BLOCKERS_FACTS,
  [SCRIPT_CALLBACK_LIFECYCLE_FACTS]: SCRIPT_CALLBACK_LIFECYCLE_FACTS,
  [SCRIPT_DYNAMIC_VALUES_FACTS]: SCRIPT_DYNAMIC_VALUES_FACTS,
  [SCRIPT_FIXED_TUPLES_FACTS]: SCRIPT_FIXED_TUPLES_FACTS,
  [SCRIPT_OVERLOAD_DISPATCH_FACTS]: SCRIPT_OVERLOAD_DISPATCH_FACTS,
  [SCRIPT_TABLE_RECORD_FACTS]: SCRIPT_TABLE_RECORD_FACTS,
  [SCRIPT_VALUE_TAIL_FACTS]: SCRIPT_VALUE_TAIL_FACTS,
  [LUA_BRIDGE_FACTS]: null,
  "defold-dmsdk-binding-patterns.json": "defold-dmsdk-binding-patterns.json",
  "defold-dmsdk-arena-cstring-recipe-facts.json": "defold-dmsdk-arena-cstring-recipe-facts.json",
  "defold-dmsdk-borrowed-handle-recipe-facts.json": "defold-dmsdk-borrowed-handle-recipe-facts.json",
  "defold-dmsdk-astc-probe-recipe-facts.json": "defold-dmsdk-astc-probe-recipe-facts.json",
  "defold-dmsdk-base64-span-recipe-facts.json": "defold-dmsdk-base64-span-recipe-facts.json",
  "defold-dmsdk-cstring-value-recipe-facts.json": "defold-dmsdk-cstring-value-recipe-facts.json",
  "defold-dmsdk-enum-value-recipe-facts.json": "defold-dmsdk-enum-value-recipe-facts.json",
  "defold-dmsdk-fixed-digest-recipe-facts.json": "defold-dmsdk-fixed-digest-recipe-facts.json",
  "defold-dmsdk-hash-span-recipe-facts.json": "defold-dmsdk-hash-span-recipe-facts.json",
  "defold-dmsdk-hash-state-recipe-facts.json": "defold-dmsdk-hash-state-recipe-facts.json",
  "defold-dmsdk-named-scalar-recipe-facts.json": "defold-dmsdk-named-scalar-recipe-facts.json",
  "defold-dmsdk-scalar-recipe-facts.json": "defold-dmsdk-scalar-recipe-facts.json",
  "defold-dmsdk-scratch-scalar-out-recipe-facts.json": "defold-dmsdk-scratch-scalar-out-recipe-facts.json",
  "defold-dmsdk-xtea-span-recipe-facts.json": "defold-dmsdk-xtea-span-recipe-facts.json",
  "defold-script-real-engine-probes.json": "defold-script-real-engine-probes.json",
  "defold-script-api-accounting.json": "defold-script-api-accounting.json",
  "defold-script-special-call-verification.json": "defold-script-special-call-verification.json",
  [SCRIPT_VALUE_BINDING_RECIPE_FACTS_NAME]: null,
  "defold-script-universal-value-bindings.json": "defold-script-universal-value-bindings.json",
  "defold-script-route-availability-profiles.json": "defold-script-route-availability-profiles.json",
  "defold-script-handle-lowering.json": "defold-script-handle-lowering.json",
  "defold-script-value-tail-bindings.json": "defold-script-value-tail-bindings.json",
  [BINDING_LOWERING_RECIPE_NAME]: null,
  "defold-dmsdk-scalar-thunks.json": "defold-dmsdk-scalar-thunks.json",
  [DMSDK_UNIVERSAL_RECIPE_FACTS_NAME]: null,
  "defold-resource-declaration-schema.json": "defold-resource-declaration-schema.json",
  "defold-script-resource-namespaces.json": "defold-script-resource-namespaces.json",
});

const locallyRenderedSdkSources = new Set([
  "script/types.ts",
  "script/modules.ts",
  "script/runtime.ts",
  "script/index.ts",
  "dmsdk/types.ts",
  "dmsdk/runtime.ts",
  "dmsdk/index.ts",
  "script/handle-lowering.ts",
  "script/universal-value-bindings.ts",
  "script/browser-target-support.ts",
  "script/callback-lifecycle.ts",
  "script/copied-value-record-blockers.ts",
  "script/opaque-record-blockers.ts",
  "script/dynamic-values.ts",
  "script/fixed-tuple-target-support.ts",
  "script/overload-dispatch-target-support.ts",
  "script/table-record-bindings.ts",
  "script/value-tail-target-support.ts",
  "dmsdk/scalar.ts",
  "dmsdk/borrowed-handle.ts",
  "dmsdk/cstring-value.ts",
  "dmsdk/enum-value.ts",
  "dmsdk/scratch-scalar-out.ts",
  "dmsdk/universal.ts",
  "dmsdk/browser-arena.ts",
]);

for (const relative of ["dmsdk/named-scalar.ts", "script/url-target-support.ts", "script/value-target-support.ts"])
  locallyRenderedSdkSources.add(relative);

const locallyRenderedSdkRecipes = Object.freeze({
  "script/types.ts": "sdk.script.types.render.v1",
  "script/modules.ts": "sdk.script.modules.render.v1",
  "script/runtime.ts": "sdk.script.runtime.render.v1",
  "script/index.ts": "sdk.script.index.render.v1",
  "dmsdk/types.ts": "sdk.dmsdk.types.render.v1",
  "dmsdk/runtime.ts": "sdk.dmsdk.runtime.render.v1",
  "dmsdk/index.ts": "sdk.dmsdk.index.render.v1",
  "script/handle-lowering.ts": "sdk.script.handle-lowering.render.v1",
  "script/universal-value-bindings.ts": "sdk.script.universal-value.render.v1",
  "script/browser-target-support.ts": "sdk.script.browser-target-support.render.v1",
  "script/callback-lifecycle.ts": "sdk.script.callback-lifecycle.render.v1",
  "script/copied-value-record-blockers.ts": "sdk.script.copied-value-record-blockers.render.v1",
  "script/opaque-record-blockers.ts": "sdk.script.opaque-record-blockers.render.v1",
  "script/dynamic-values.ts": "sdk.script.dynamic-values.render.v1",
  "script/fixed-tuple-target-support.ts": "sdk.script.fixed-tuples.render.v1",
  "script/overload-dispatch-target-support.ts": "sdk.script.overload-dispatch.render.v1",
  "script/table-record-bindings.ts": "sdk.script.table-record.render.v1",
  "script/value-tail-target-support.ts": "sdk.script.value-tail.render.v1",
  "dmsdk/scalar.ts": "sdk.dmsdk.scalar.render.v1",
  "dmsdk/borrowed-handle.ts": "sdk.dmsdk.borrowed-handle.render.v1",
  "dmsdk/cstring-value.ts": "sdk.dmsdk.cstring-value.render.v1",
  "dmsdk/enum-value.ts": "sdk.dmsdk.enum-value.render.v1",
  "dmsdk/scratch-scalar-out.ts": "sdk.dmsdk.scratch-scalar-out.render.v1",
  "dmsdk/universal.ts": "sdk.dmsdk.universal.render.v1",
  "dmsdk/browser-arena.ts": "sdk.dmsdk.browser-arena.render.v1",
  "dmsdk/named-scalar.ts": "sdk.dmsdk.named-scalar.render.v1",
  "script/url-target-support.ts": SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2,
  "script/value-target-support.ts": "sdk.script.value-target-support.render.v1",
});

const locallyRenderedSdkInputs = Object.freeze({
  "script/types.ts": Object.freeze([
    "defold-script-api-ir.json",
    "defold-script-sdk-documentation.json",
    "defold-script-handle-lowering.json",
    "defold-script-value-tail-bindings.json",
  ]),
  "script/modules.ts": Object.freeze(["defold-script-api-ir.json", "defold-script-constant-lowering.json"]),
  "script/runtime.ts": Object.freeze([]),
  "script/index.ts": Object.freeze(["defold-script-api-ir.json"]),
  "dmsdk/types.ts": Object.freeze(["defold-sdk-ir.json", "defold-dmsdk-sdk-documentation.json"]),
  "dmsdk/runtime.ts": Object.freeze(["defold-sdk-ir.json", "defold-dmsdk-sdk-documentation.json"]),
  "dmsdk/index.ts": Object.freeze([]),
  "script/handle-lowering.ts": Object.freeze(["defold-script-handle-lowering.json"]),
  "script/universal-value-bindings.ts": Object.freeze(["defold-script-universal-value-bindings.json"]),
  "script/browser-target-support.ts": Object.freeze(["defold-script-universal-value-bindings.json"]),
  "script/copied-value-record-blockers.ts": Object.freeze([SCRIPT_COPIED_VALUE_RECORD_BLOCKERS_FACTS]),
  "script/opaque-record-blockers.ts": Object.freeze([SCRIPT_OPAQUE_RECORD_BLOCKERS_FACTS]),
  "script/callback-lifecycle.ts": Object.freeze([SCRIPT_CALLBACK_LIFECYCLE_FACTS]),
  "script/dynamic-values.ts": Object.freeze([SCRIPT_DYNAMIC_VALUES_FACTS]),
  "script/fixed-tuple-target-support.ts": Object.freeze([SCRIPT_FIXED_TUPLES_FACTS]),
  "script/overload-dispatch-target-support.ts": Object.freeze([SCRIPT_OVERLOAD_DISPATCH_FACTS]),
  "script/table-record-bindings.ts": Object.freeze([SCRIPT_TABLE_RECORD_FACTS]),
  "script/value-tail-target-support.ts": Object.freeze([SCRIPT_VALUE_TAIL_FACTS]),
  "dmsdk/scalar.ts": Object.freeze(["defold-dmsdk-scalar-recipe-facts.json"]),
  "dmsdk/borrowed-handle.ts": Object.freeze(["defold-dmsdk-borrowed-handle-recipe-facts.json"]),
  "dmsdk/cstring-value.ts": Object.freeze(["defold-dmsdk-cstring-value-recipe-facts.json"]),
  "dmsdk/enum-value.ts": Object.freeze(["defold-dmsdk-enum-value-recipe-facts.json"]),
  "dmsdk/scratch-scalar-out.ts": Object.freeze(["defold-dmsdk-scratch-scalar-out-recipe-facts.json"]),
  "dmsdk/universal.ts": Object.freeze([DMSDK_UNIVERSAL_RECIPE_FACTS_NAME]),
  "dmsdk/browser-arena.ts": Object.freeze([DMSDK_UNIVERSAL_RECIPE_FACTS_NAME]),
  "dmsdk/named-scalar.ts": Object.freeze([]),
  "script/url-target-support.ts": Object.freeze([]),
  "script/value-target-support.ts": Object.freeze([]),
});

const compilerDocumentRecipes = Object.freeze({
  "defold-value-layouts.json": "policy.compiler-document.defold-value-layouts.v2",
  "defold-component-proxy-contract.json": "policy.compiler-document.component-proxy-contract.v2",
  [DMSDK_UNIVERSAL_RECIPE_FACTS_NAME]: DMSDK_UNIVERSAL_RECIPE_FACTS_CAPABILITY,
  [BINDING_LOWERING_RECIPE_NAME]: BINDING_LOWERING_RECIPE_CAPABILITY,
});

export const compilerSurfaceSdkSources = Object.freeze([
  "script/browser-target-support.ts",
  "script/callback-lifecycle.ts",
  "script/copied-value-record-blockers.ts",
  "script/dynamic-values.ts",
  "script/fixed-tuple-target-support.ts",
  "script/handle-lowering.ts",
  "script/index.ts",
  "script/modules.ts",
  "script/opaque-record-blockers.ts",
  "script/overload-dispatch-target-support.ts",
  "script/runtime.ts",
  "script/table-record-bindings.ts",
  "script/types.ts",
  "script/universal-value-bindings.ts",
  "script/url-target-support.ts",
  "script/value-tail-target-support.ts",
  "script/value-target-support.ts",
  "dmsdk/borrowed-handle.ts",
  "dmsdk/browser-arena.ts",
  "dmsdk/cstring-value.ts",
  "dmsdk/enum-value.ts",
  "dmsdk/index.ts",
  "dmsdk/named-scalar.ts",
  "dmsdk/runtime.ts",
  "dmsdk/scalar.ts",
  "dmsdk/scratch-scalar-out.ts",
  "dmsdk/types.ts",
  "dmsdk/universal.ts",
]);

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

// Policy hashes describe source content, not Git's platform-specific checkout
// encoding.  Every textual compatibility snapshot must cross this boundary
// before it is hashed or embedded in a content-addressed object.
export function canonicalizePolicyText(source) {
  return canonicalGeneratedText(source);
}

export async function discoverCompilerSurfaceOutputs(sourceRoot = root) {
  const files = [];
  async function visit(absoluteRoot, relativeRoot, rule) {
    const entries = await readdir(absoluteRoot, { withFileTypes: true });
    entries.sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0));
    for (const entry of entries) {
      const relative = `${relativeRoot}/${entry.name}`;
      const absolute = path.join(absoluteRoot, entry.name);
      if (entry.isDirectory()) await visit(absolute, relative, rule);
      else if (
        entry.isFile() &&
        (rule.all || entry.name.startsWith(rule.prefix)) &&
        !STABLE_GENERATED_OUTPUTS.has(relative)
      )
        files.push(relative);
      else if (!entry.isFile()) throw new Error(`Unsupported compiler-output entry ${relative}`);
    }
  }
  for (const rule of REVISION_OUTPUT_ROOTS) {
    await visit(path.join(sourceRoot, rule.root), rule.root, rule);
  }
  return Object.freeze(files.sort());
}

export async function readSiteConfig(file = sitePath) {
  const config = await readJson(file);
  const url = new URL(config.baseUrl);
  const segments = [...url.pathname.split("/"), ...String(config.pathPrefix ?? "").split("/")].filter(
    (segment) => segment.length > 0,
  );
  // The decision's hard constraint: everything sits beneath one segment this
  // project owns. A base with an empty path and no prefix would publish
  // `/v1/index/...` at the domain root, where it collides with whatever the
  // organisation site routes now or later.
  if (segments.length === 0) {
    throw new Error(
      `${path.relative(root, file)}: baseUrl "${config.baseUrl}" has no owned path segment and pathPrefix is empty. ` +
        "Nothing may be published at a root-level segment.",
    );
  }
  if (!/^v\d+$/.test(config.layoutVersion)) {
    throw new Error(`${path.relative(root, file)}: layoutVersion must look like v1`);
  }
  return { ...config, ownedSegments: segments };
}

/**
 * The generator's own revision, so a policy derived by an older parser is
 * detectably stale. It hashes the sources the ownership registry declares, in
 * the order the registry declares them.
 */
export async function generatorRevision(options = {}) {
  const sourceRoot = options.sourceRoot ?? root;
  const sources = options.sources ?? apiPolicyGenerator.sources;
  const digest = createHash("sha256");
  for (const relative of sources) {
    // Git may materialize the same tracked text with CRLF on Windows. The
    // generator identity describes the program, not the checkout's newline
    // encoding, so canonicalize text before hashing just as generated policy
    // inputs do. Every declared generator source is textual JavaScript/JSON.
    const source = await readFile(path.join(sourceRoot, relative), "utf8");
    digest.update(relative).update("\0").update(canonicalizePolicyText(source)).update("\0");
  }
  return `sha256:${digest.digest("hex")}`;
}

function lockValue(lock, key) {
  return lock.match(new RegExp(`^${key}=(.+)$`, "m"))?.[1] ?? null;
}

/**
 * Reconcile the numbers this repository pins against the engine's declaration.
 *
 * `upstream.lock` names an emsdk version so the bootstrap can check one out. The
 * policy is the authority for what that number must be, so a divergence is a
 * fail-closed blocker: an HTML5 build against a different Emscripten than the
 * engine's own is an ABI mismatch nobody discovers until the link.
 */
export function reconcileLocalPins({ lock, pins }) {
  const comparisons = [
    {
      local: "EMSCRIPTEN_VERSION",
      localValue: lockValue(lock, "EMSCRIPTEN_VERSION"),
      engine: "EMSCRIPTEN_VERSION_STR",
    },
    { local: "EMSDK_VERSION", localValue: lockValue(lock, "EMSDK_VERSION"), engine: "EMSCRIPTEN_VERSION_STR" },
  ].filter((row) => row.localValue !== null);
  const rows = comparisons.map((row) => ({
    localSymbol: row.local,
    localValue: row.localValue,
    engineSymbol: row.engine,
    engineValue: pins[row.engine],
    agrees: row.localValue === pins[row.engine],
  }));
  const divergent = rows.filter((row) => !row.agrees);
  if (divergent.length) {
    throw new Error(
      "upstream.lock restates a Defold toolchain pin and now disagrees with it:\n" +
        divergent
          .map(
            (row) =>
              `  upstream.lock ${row.localSymbol}=${row.localValue} but sdk.py ${row.engineSymbol}="${row.engineValue}"`,
          )
          .join("\n") +
        "\nThe policy is the authority. Update upstream.lock to the engine's number, or stop restating it.",
    );
  }
  return rows;
}

export async function derivePolicy(options = {}) {
  const sourceRoot = options.sourceRoot ?? root;
  const artifacts = options.artifacts ?? generatedDir;
  const [scriptIr, dmsdkIr, registrationSurface, routeProfiles, resourceSchema, packageDocument] = await Promise.all([
    readJson(path.join(artifacts, "defold-script-api-ir.json")),
    readJson(path.join(artifacts, "defold-sdk-ir.json")),
    readJson(path.join(artifacts, "defold-lua-registration-surface.json")),
    readJson(path.join(artifacts, "defold-script-route-availability-profiles.json")),
    readJson(path.join(artifacts, "defold-resource-declaration-schema.json")),
    readJson(path.join(sourceRoot, "package.json")),
  ]);

  if (typeof packageDocument.version !== "string" || packageDocument.version.length === 0) {
    throw new Error("package.json declares no package version for policy realization");
  }
  // Every input must agree about which revision it describes. A policy assembled
  // from two revisions' artifacts would be exactly the failure the api-source
  // resolution decision exists to prevent: types that compile and are wrong.
  const revisions = new Map([
    ["defold-script-api-ir.json", scriptIr.defoldRevision],
    ["defold-sdk-ir.json", dmsdkIr.defoldRevision],
    ["defold-lua-registration-surface.json", registrationSurface.defoldRevision],
    ["defold-script-route-availability-profiles.json", routeProfiles.defoldRevision],
  ]);
  const distinct = new Set(revisions.values());
  if (distinct.size !== 1 || [...distinct][0] === undefined) {
    throw new Error(
      "Generated inputs disagree about the Defold revision:\n" +
        [...revisions].map(([file, revision]) => `  ${file}: ${revision ?? "(none)"}`).join("\n"),
    );
  }
  const defoldRevision = [...distinct][0];

  const lock = await readFile(path.join(sourceRoot, "upstream.lock"), "utf8");
  const lockRevision = lockValue(lock, "DEFOLD_REV");
  if (lockRevision !== defoldRevision) {
    throw new Error(`upstream.lock pins ${lockRevision} but the generated surface describes ${defoldRevision}`);
  }

  const sdkSource = await readFile(path.join(sourceRoot, "upstream", "defold", "build_tools", "sdk.py"), "utf8");
  const buildInput = parseYaml(
    await readFile(path.join(sourceRoot, "upstream", "defold", "share", "extender", "build_input.yml"), "utf8"),
  );
  if (!buildInput?.platforms) throw new Error("share/extender/build_input.yml declares no platforms map");
  const bobUrlTemplate = "https://d.defold.com/archive/{defoldRevision}/bob/bob.jar";
  const bobUrl = lockValue(lock, "DEFOLD_BOB_URL");
  const bobSha256 = lockValue(lock, "DEFOLD_BOB_SHA256");
  const expectedBobUrl = bobUrlTemplate.replace("{defoldRevision}", defoldRevision);
  if (bobUrl !== expectedBobUrl || !/^[0-9a-f]{64}$/u.test(bobSha256)) {
    throw new Error(
      `upstream.lock has no authenticated Bob artifact for ${defoldRevision}: ` +
        `expected ${expectedBobUrl} and a SHA-256 digest`,
    );
  }
  const platformSource = await readFile(
    path.join(
      sourceRoot,
      "upstream",
      "defold",
      "com.dynamo.cr",
      "com.dynamo.cr.bob",
      "src",
      "com",
      "dynamo",
      "bob",
      "Platform.java",
    ),
    "utf8",
  );
  const toolchain = {
    ...buildToolchainPins({
      sdkSource,
      buildInputPlatforms: Object.keys(buildInput.platforms),
    }),
    targetMatrix: buildDefoldTargetMatrix({
      buildInputPlatforms: buildInput.platforms,
      platformSource,
    }),
    bob: {
      urlTemplate: bobUrlTemplate,
      sha256: bobSha256,
    },
  };
  const reconciliation = reconcileLocalPins({ lock, pins: toolchain.pins });

  const compilerOutputPaths = await discoverCompilerSurfaceOutputs(sourceRoot);
  const [namedScalarReport, valueBindingsReport, urlBindingsReport] = await Promise.all([
    readJson(path.join(artifacts, "defold-dmsdk-named-scalar-bindings.json")),
    readJson(path.join(artifacts, "defold-script-value-bindings.json")),
    readJson(path.join(artifacts, "defold-script-url-address-classification.json")),
  ]);
  const sdkRecipeInputs = Object.freeze({
    "dmsdk/named-scalar.ts": {
      emittedCount: namedScalarReport.coverage?.typescriptCallable,
    },
    "script/url-target-support.ts": {
      routeCount: urlBindingsReport.optimizedRouteCount,
      universalFallbackRouteCount: urlBindingsReport.universalFallbackRouteCount,
      targetSupport: urlBindingsReport.targetSupport,
    },
    "script/value-target-support.ts": {
      browserUnsupported: valueBindingsReport.bindings
        .filter(({ targetSupport }) => targetSupport?.html5BrowserHost?.status === "not-executable")
        .map(({ id, stableId }) => ({ id, stableId })),
    },
  });
  const compilerSurface = {
    documents: Object.fromEntries(
      await Promise.all(
        Object.entries(compilerSurfaceDocuments).map(async ([name, relative]) => {
          if (name === BINDING_LOWERING_RECIPE_NAME) {
            const [plan, sentinel] = await Promise.all([
              readJson(path.join(artifacts, "defold-binding-lowering-plan.json")),
              readJson(path.join(artifacts, "defold-binding-lowering-plan.sentinel.json")),
            ]);
            return [name, createBindingLoweringRecipeFacts(plan, sentinel)];
          }
          if (name === DMSDK_UNIVERSAL_RECIPE_FACTS_NAME) {
            return [
              name,
              createDmSdkUniversalRecipeFacts(
                await readJson(path.join(artifacts, "defold-dmsdk-universal-bindings.json")),
              ),
            ];
          }
          if (name === SCRIPT_VALUE_BINDING_RECIPE_FACTS_NAME) {
            return [
              name,
              createScriptValueBindingRecipeFacts(
                await readJson(path.join(artifacts, "defold-script-value-bindings.json")),
              ),
            ];
          }
          if (name === LUA_BRIDGE_FACTS) {
            return [
              name,
              projectLuaBridgeFacts(await readJson(path.join(root, "packages", "bindings", "lua-compat.json"))),
            ];
          }
          return [name, await readJson(path.join(artifacts, relative))];
        }),
      ),
    ),
    sdk: Object.fromEntries(
      await Promise.all(
        compilerSurfaceSdkSources.map(async (relative) => {
          const source = await readFile(path.join(sourceRoot, "packages", "sdk", "src", "generated", relative), "utf8");
          const canonicalSource = canonicalizePolicyText(source).split(defoldRevision).join(DEFOLD_REVISION_TOKEN);
          return [
            relative,
            {
              mode: locallyRenderedSdkSources.has(relative)
                ? "render-and-verify"
                : "authenticated-compatibility-source",
              ...(locallyRenderedSdkSources.has(relative)
                ? {}
                : { sha256: createHash("sha256").update(canonicalSource).digest("hex") }),
              inputs: locallyRenderedSdkInputs[relative] ?? [],
              recipeInput: sdkRecipeInputs[relative],
              source: locallyRenderedSdkSources.has(relative) ? undefined : canonicalSource,
            },
          ];
        }),
      ),
    ),
    outputs: Object.fromEntries(
      await Promise.all(
        compilerOutputPaths.map(async (relative) => {
          const contract = revisionOutputContract(relative);
          const source = await readFile(path.join(sourceRoot, relative), "utf8");
          const canonicalSource = canonicalizePolicyText(source).split(defoldRevision).join(DEFOLD_REVISION_TOKEN);
          return [
            relative,
            {
              mode: contract ? "render-and-verify" : "authenticated-compatibility-source",
              ...(contract ? {} : { sha256: createHash("sha256").update(canonicalSource).digest("hex") }),
              inputs: contract?.inputs ?? [],
              source: contract ? undefined : canonicalSource,
            },
          ];
        }),
      ),
    ),
    realizationRecipes: {
      documents: Object.fromEntries(
        Object.keys(compilerSurfaceDocuments).map((name) => [
          name,
          compilerDocumentRecipes[name] ?? "policy.compiler-document.copy-json.v1",
        ]),
      ),
      sdk: Object.fromEntries(
        compilerSurfaceSdkSources.map((relative) => [
          relative,
          locallyRenderedSdkRecipes[relative] ?? "sdk.compatibility-source.copy.v1",
        ]),
      ),
      outputs: Object.fromEntries(
        compilerOutputPaths.map((relative) => [
          relative,
          revisionOutputContract(relative)?.recipe ?? "output.compatibility-source.copy.v1",
        ]),
      ),
    },
  };

  const generator = options.generator ?? (await generatorRevision());
  const policy = buildPolicy({
    scriptIr,
    dmsdkIr,
    registrationSurface,
    routeProfiles,
    resourceSchema,
    toolchain,
    compilerSurface,
    generator,
    repositoryRoot: sourceRoot,
  });
  assertNoRevisionLeak({ rootBytes: policy.rootBytes, objects: policy.objects, revision: defoldRevision });
  // No artifact references here. They are a function of the build recipe rather
  // than of the engine, so they are emitted at publish time into a sibling
  // document and never enter the store - see buildArtifactReferences and
  // artifactsPath.
  const producerPackageVersion = packageDocument.version;
  const unsupportedCapabilities = policy.root.realizer.requiredCapabilities.filter(
    (capability) => !POLICY_REALIZER_CAPABILITIES.includes(capability),
  );
  if (unsupportedCapabilities.length > 0) {
    throw new Error(`Current package cannot realize capabilities it derived: ${unsupportedCapabilities.join(", ")}`);
  }
  return {
    ...policy,
    defoldRevision,
    generator,
    realizer: policy.root.realizer,
    producerPackageVersion,
    toolchain,
    reconciliation,
  };
}

// ── The store ───────────────────────────────────────────────────────────────

async function listStoreFiles(directory) {
  const files = [];
  async function visit(current, prefix) {
    let entries;
    try {
      entries = await readdir(current, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") return;
      throw error;
    }
    for (const entry of entries.sort((left, right) => (left.name < right.name ? -1 : 1))) {
      const next = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await visit(path.join(current, entry.name), next);
      else files.push(next);
    }
  }
  await visit(directory, "");
  return files;
}

/**
 * Read every index entry in the store and resolve the closure it implies.
 *
 * This is the same walk a consumer performs - sha to index, index to policy,
 * policy to objects - and it is what makes "re-running publishes nothing new"
 * checkable rather than asserted.
 */
export async function readStore(directory = storeRoot, layoutVersion = "v1") {
  const files = await listStoreFiles(directory);
  const entries = [];
  const referenced = new Set();
  const problems = [];
  for (const file of files) {
    if (!file.startsWith(`${layoutVersion}/index/`)) continue;
    const revision = path.basename(file, ".json");
    const entry = JSON.parse(await readFile(path.join(directory, file), "utf8"));
    if (entry.defoldRevision !== revision) {
      problems.push(`${file} names revision ${entry.defoldRevision}`);
      continue;
    }
    entries.push(entry);
    const rootFile = policyPath(layoutVersion, entry.policyRoot);
    referenced.add(rootFile);
    let rootBytes;
    try {
      rootBytes = await readFile(path.join(directory, rootFile), "utf8");
    } catch {
      problems.push(`${file} points at ${rootFile}, which the store does not hold`);
      continue;
    }
    if (hashBytes(canonicalizePolicyText(rootBytes)) !== entry.policyRoot)
      problems.push(`${rootFile} does not hash to its own path`);
    for (const hash of Object.values(JSON.parse(rootBytes).subtrees)) {
      const object = objectPath(layoutVersion, hash);
      referenced.add(object);
      let bytes;
      try {
        bytes = await readFile(path.join(directory, object), "utf8");
      } catch {
        problems.push(`${rootFile} names ${object}, which the store does not hold`);
        continue;
      }
      if (hashBytes(canonicalizePolicyText(bytes)) !== hash) problems.push(`${object} does not hash to its own path`);
    }
  }
  const orphans = files.filter((file) => !file.startsWith(`${layoutVersion}/index/`) && !referenced.has(file));
  return {
    files,
    entries: entries.sort((a, b) => (a.defoldRevision < b.defoldRevision ? -1 : 1)),
    referenced,
    orphans,
    problems,
  };
}

export function buildShippedIndex({ site, entries }) {
  return {
    schemaVersion: 1,
    kind: "deherm.policy.index",
    comment:
      "Maps a Defold revision to the policy derived from it. An entry is keyed by a revision " +
      "Defold has already published. Its policyRoot may be replaced when a newer generator derives a more " +
      "complete projection from the same fixed engine inputs; the roots and subtrees it names remain immutable. " +
      "Consumers FETCH the entry they need " +
      "from v1/index/<defold-sha>.json rather than relying on a shipped copy: Defold publishes " +
      "nightlies daily, so an index that had to be re-released to stay current would be a pin, " +
      "not an index. The policy an entry names is content-addressed and therefore " +
      "self-verifying, so a substituted policy fails its own hash check. An entry carries NO " +
      "artifact references: release tags are a function of the build recipe rather than of the " +
      "engine, so embedding them made a Dockerfile edit drift an unrelated revision's entry. " +
      "Fetch v1/artifacts/<defold-sha>.json for the Hermes archives and host tools that build " +
      "for a revision; the served revision pointer binds that document through artifactsSha256. " +
      "Then expand base.releaseAsset with a tag and an asset to get a download " +
      "URL without hardcoding a forge. That document is emitted at publish time and is the one " +
      "served document that is legitimately rewritten.",
    base: {
      url: site.baseUrl,
      pathPrefix: site.pathPrefix,
      layoutVersion: site.layoutVersion,
      index: `${site.layoutVersion}/index/{defoldRevision}.json`,
      artifacts: `${site.layoutVersion}/artifacts/{defoldRevision}.json`,
      policy: `${site.layoutVersion}/policy/{policyRoot}.json`,
      object: `${site.layoutVersion}/object/{subtreeHash}.json`,
      // Absolute, unlike the three above: artifacts are large binaries served by
      // a forge's release storage, not by the policy site, so they do not sit
      // beneath this base. The template is the same expression
      // packages/cli/src/release-assets.mjs builds its URLs from.
      releaseAsset: releaseAssetUrlTemplate(),
    },
    channels: site.channels,
    channelInfoUrl: site.channelInfoUrl,
    entries: entries.map(({ defoldRevision, policyRoot, generator, realizer }) => ({
      defoldRevision,
      policyRoot,
      generator,
      realizer,
    })),
  };
}

function buildManifest({ policy, site, entries, reconciliation }) {
  const objectSizes = Object.fromEntries(
    Object.entries(policy.root.subtrees).map(([key, hash]) => [key, policy.objects.get(hash).length]),
  );
  return {
    schemaVersion: 1,
    kind: "deherm.policy.manifest",
    comment:
      "A reviewable statement of what this checkout's policy store holds. It is NOT a policy " +
      "object: it names the revision, which no content-addressed object may, and it records " +
      "the reconciliation between upstream.lock's restated pins and Defold's own declaration.",
    generator: policy.generator,
    producerPackageVersion: policy.producerPackageVersion,
    defoldRevision: policy.defoldRevision,
    policyRoot: policy.rootHash,
    layoutVersion: site.layoutVersion,
    counts: {
      ...policy.root.counts,
      objectBytes: [...policy.objects.values()].reduce((total, bytes) => total + bytes.length, 0),
      indexEntries: entries.length,
    },
    toolchainPins: policy.toolchain.pins,
    localPinReconciliation: reconciliation,
    subtrees: Object.fromEntries(
      Object.entries(policy.root.subtrees)
        .sort(([left], [right]) => (left < right ? -1 : 1))
        .map(([key, hash]) => [key, { hash, bytes: objectSizes[key] }]),
    ),
  };
}

export async function writeStore({ policy, site, check }) {
  const layout = site.layoutVersion;
  const planned = new Map();
  planned.set(policyPath(layout, policy.rootHash), policy.rootBytes);
  for (const [hash, bytes] of policy.objects) planned.set(objectPath(layout, hash), bytes);
  const entry = buildIndexEntry({
    defoldRevision: policy.defoldRevision,
    policyRoot: policy.rootHash,
    generator: policy.generator,
    realizer: policy.realizer,
  });
  planned.set(indexPath(layout, policy.defoldRevision), `${serializeObject(entry)}\n`);

  const existing = await listStoreFiles(storeRoot);
  const existingSet = new Set(existing);
  const written = [];
  const republished = [];
  for (const [file, bytes] of planned) {
    const absolute = path.join(storeRoot, file);
    if (existingSet.has(file)) {
      const current = await readFile(absolute, "utf8");
      if (generatedTextMatches(current, bytes)) continue;
      republished.push(file);
      if (check) continue;
    } else {
      written.push(file);
      if (check) continue;
    }
    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(absolute, bytes);
  }
  // A content-addressed object whose path no root names is unreachable, so it is
  // removed rather than left to make the store's size a mystery.
  const store = await readStore(check ? storeRoot : storeRoot, layout);
  return { written, republished, orphans: store.orphans, problems: store.problems, entries: store.entries };
}

export async function runApiPolicyGenerator(argv = process.argv.slice(2)) {
  const unknown = argv.filter((argument) => !["--check", "--prune"].includes(argument));
  if (unknown.length) throw new Error(`Unknown argument: ${unknown[0]}`);
  const check = argv.includes("--check");
  const prune = argv.includes("--prune");

  const site = await readSiteConfig();
  const policy = await derivePolicy();
  const result = await writeStore({ policy, site, check });

  if (prune && !check && result.orphans.length) {
    for (const file of result.orphans) await rm(path.join(storeRoot, file));
  }
  const store = await readStore(storeRoot, site.layoutVersion);

  const shippedIndex = `${JSON.stringify(buildShippedIndex({ site, entries: store.entries }), null, 2)}\n`;
  const manifest = `${JSON.stringify(
    buildManifest({ policy, site, entries: store.entries, reconciliation: policy.reconciliation }),
    null,
    2,
  )}\n`;

  const failures = [...store.problems];
  if (store.orphans.length && !prune) {
    failures.push(
      `${store.orphans.length} unreferenced objects in the store: ${store.orphans.slice(0, 3).join(", ")}…`,
    );
  }
  if (check) {
    if (result.written.length) {
      failures.push(
        `${result.written.length} policy objects are missing from the store: ${result.written.slice(0, 8).join(", ")}`,
      );
    }
    if (result.republished.length) {
      failures.push(
        `${result.republished.length} stored objects disagree with the derivation: ${result.republished.slice(0, 8).join(", ")}`,
      );
    }
    if (!generatedTextMatches(await readFile(shippedIndexPath, "utf8").catch(() => ""), shippedIndex))
      failures.push("defold-policy-index.json is stale");
    if (!generatedTextMatches(await readFile(manifestPath, "utf8").catch(() => ""), manifest))
      failures.push("defold-api-policy.json is stale");
    if (failures.length) throw new Error(`Policy store check failed:\n  ${failures.join("\n  ")}`);
  } else {
    if (failures.length) throw new Error(`Policy store is inconsistent:\n  ${failures.join("\n  ")}`);
    await writeFile(shippedIndexPath, shippedIndex);
    await writeFile(manifestPath, manifest);
  }

  const bytes = [...policy.objects.values()].reduce((total, value) => total + value.length, 0);
  console.log(
    `${check ? "Verified" : "Generated"} policy ${policy.rootHash.slice(0, 12)} for ${policy.defoldRevision.slice(0, 12)}: ` +
      `${policy.root.counts.namespaces} namespaces, ${policy.root.counts.subtrees} subtrees, ` +
      `${(bytes / 1e6).toFixed(2)} MB, ${store.entries.length} index entries` +
      (check ? "" : ` (${result.written.length} new objects, ${result.republished.length} rewritten)`),
  );
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await runApiPolicyGenerator();
