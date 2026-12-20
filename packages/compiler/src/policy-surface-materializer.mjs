import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  buildApiTrees,
  createTypeRenderer as createScriptTypeRenderer,
  generateIndex as generateScriptIndex,
  generateModules as generateScriptModules,
  generateRuntime as generateScriptRuntime,
  generateTypes as generateScriptTypes,
} from "./sdk/script-sdk.mjs";
import {
  createTypeRenderer as createDmSdkTypeRenderer,
  generateRuntime as generateDmSdkRuntime,
  generateTypes as generateDmSdkTypes,
} from "./sdk/dmsdk-sdk.mjs";
import {
  generateDmSdkBrowserArena,
  generateDmSdkNamedScalar,
  generateDmSdkScalar,
  generateDmSdkUniversal,
  generateScriptBrowserTargetSupport,
  generateScriptHandleLowering,
  generateScriptUrlTargetSupport,
  generateScriptUrlTargetSupportV1,
  generateScriptUniversalValue,
  generateScriptValueTargetSupport,
  SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1,
  SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2,
} from "./sdk/support-sdk.mjs";
import { canonicalize, DEFOLD_REVISION_TOKEN, hashBytes, restoreDefoldRevision, sealObject } from "./api-policy.mjs";
import { stableBindingId } from "./binding-identity.mjs";
import { assertDmSdkUniversalStaticFrameCapacity } from "./dmsdk-universal-static-frame.mjs";
import { isRevisionOutput } from "./revision-output-layout.mjs";
import { nativeArtifactCompatibility } from "./defold-toolchain-pins.mjs";
import { generateRevisionOutput, revisionOutputContract, STABLE_OUTPUT_RECIPE } from "./revision-output-emitter.mjs";
import {
  BINDING_LOWERING_RECIPE_CAPABILITY,
  BINDING_LOWERING_RECIPE_NAME,
  emitBindingLoweringPlan,
  emitBindingLoweringPlanSentinel,
} from "./binding-lowering-plan-recipe.mjs";
import {
  DMSDK_UNIVERSAL_OUTPUT_NAME,
  DMSDK_UNIVERSAL_RECIPE_FACTS_CAPABILITY,
  DMSDK_UNIVERSAL_RECIPE_FACTS_NAME,
  emitDmSdkUniversalReport,
} from "./dmsdk-universal-recipe-facts.mjs";
import { renderDmSdkBorrowedHandleOutputs } from "./dmsdk-borrowed-handle-output-emitter.mjs";
import { renderDmSdkCStringValueOutputs } from "./dmsdk-cstring-value-output-emitter.mjs";
import { renderDmSdkEnumValueOutputs } from "./dmsdk-enum-value-output-emitter.mjs";
import { renderDmSdkScalarOutputs } from "./dmsdk-scalar-output-emitter.mjs";
import { renderDmSdkScratchScalarOutOutputs } from "./dmsdk-scratch-scalar-out-output-emitter.mjs";
import { renderScriptCopiedValueRecordBlockersOutput } from "./script-copied-value-record-blockers-output-emitter.mjs";
import { renderScriptOpaqueRecordBlockersOutput } from "./script-opaque-record-blockers-output-emitter.mjs";
import { renderScriptCallbackLifecycleOutputs } from "./script-callback-lifecycle-output-emitter.mjs";
import { renderScriptDynamicValuesOutputs } from "./script-dynamic-values-output-emitter.mjs";
import { renderScriptFixedTuplesOutputs } from "./script-fixed-tuples-output-emitter.mjs";
import { renderScriptOverloadDispatchOutputs } from "./script-overload-dispatch-output-emitter.mjs";
import { renderScriptTableRecordOutputs } from "./script-table-record-output-emitter.mjs";
import { renderScriptValueTailOutputs } from "./script-value-tail-output-emitter.mjs";
import { POLICY_EMITTER_IDENTITY } from "./policy-emitter-identity.mjs";

const SCRIPT_IR = "defold-script-api-ir.json";
const SCRIPT_CONSTANT_LOWERING = "defold-script-constant-lowering.json";
const SCRIPT_DOCUMENTATION = "defold-script-sdk-documentation.json";
const DMSDK_IR = "defold-sdk-ir.json";
const DMSDK_DOCUMENTATION = "defold-dmsdk-sdk-documentation.json";
const HANDLE_LOWERING = "defold-script-handle-lowering.json";
const VALUE_TAIL_BINDINGS = "defold-script-value-tail-bindings.json";
const DOCUMENT_RECIPE = "policy.compiler-document.copy-json.v1";
const DOCUMENT_RECIPES = new Set([
  DOCUMENT_RECIPE,
  BINDING_LOWERING_RECIPE_CAPABILITY,
  "policy.compiler-document.component-proxy-contract.v1",
  "policy.compiler-document.component-proxy-contract.v2",
  "policy.compiler-document.defold-value-layouts.v1",
  "policy.compiler-document.defold-value-layouts.v2",
  "policy.compiler-document.dmsdk-universal.v1",
  DMSDK_UNIVERSAL_RECIPE_FACTS_CAPABILITY,
]);
const OUTPUT_RECIPE = "output.compatibility-source.copy.v1";
const SDK_RECIPES = Object.freeze({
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

const LEGACY_SDK_RECIPES = Object.freeze({
  "script/url-target-support.ts": Object.freeze([SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1]),
});

function isSupportedSdkRecipe(relative, recipe, expectedRecipe = SDK_RECIPES[relative]) {
  return recipe === expectedRecipe || (LEGACY_SDK_RECIPES[relative]?.includes(recipe) ?? false);
}

export function renderScriptUrlTargetSupportRecipe(recipe, recipeInput) {
  if (recipe === SCRIPT_URL_TARGET_SUPPORT_RECIPE_V1) return generateScriptUrlTargetSupportV1(recipeInput);
  if (recipe === SCRIPT_URL_TARGET_SUPPORT_RECIPE_V2) return generateScriptUrlTargetSupport(recipeInput);
  throw new Error(`unsupported script URL target-support recipe ${JSON.stringify(recipe)}`);
}

function renderDmSdkScalarSdk(documents) {
  const facts = documents["defold-dmsdk-scalar-recipe-facts.json"];
  return facts
    ? renderDmSdkScalarOutputs(facts).typescript
    : generateDmSdkScalar(documents["defold-dmsdk-scalar-thunks.json"], documents[DMSDK_IR]);
}

function renderDmSdkBorrowedHandleSdk(documents) {
  return renderDmSdkBorrowedHandleOutputs(documents["defold-dmsdk-borrowed-handle-recipe-facts.json"]).get(
    "packages/sdk/src/generated/dmsdk/borrowed-handle.ts",
  );
}

function renderDmSdkScratchScalarOutSdk(documents) {
  return renderDmSdkScratchScalarOutOutputs(documents["defold-dmsdk-scratch-scalar-out-recipe-facts.json"]).get(
    "packages/sdk/src/generated/dmsdk/scratch-scalar-out.ts",
  );
}

function digestCanonical(value) {
  return hashBytes(Buffer.from(JSON.stringify(canonicalize(value))));
}

export function policySurfaceArtifactsSha256(artifacts) {
  return artifacts ? digestCanonical(artifacts) : null;
}

/**
 * Keep policy realization usable while a newly discovered Defold toolchain is
 * waiting for its content-addressed native archives.
 *
 * Host tools are revision-neutral and remain available. Native assets from a
 * different compatibility envelope are removed rather than trusted or allowed
 * to suppress SDK generation. The artifact workflow will replace this pending
 * projection with an exact, integrity-bound mapping when its matrix completes.
 */
export function projectArtifactsForToolchain(artifacts, toolchain) {
  if (!artifacts) return { artifacts: null, nativeStatus: "absent" };
  const native = artifacts.artifacts?.["native-artifacts"];
  if (!native || typeof native !== "object") {
    throw new Error("Published artifact mapping has no native-artifacts family");
  }
  const expected = nativeArtifactCompatibility(toolchain);
  const declared = native.compatibility;
  if (declared?.kind === expected.kind && declared.sha256 === expected.sha256) {
    return { artifacts, nativeStatus: "ready" };
  }
  const projected = structuredClone(artifacts);
  projected.artifacts["native-artifacts"] = {
    ...projected.artifacts["native-artifacts"],
    assets: {},
    contents: {},
    integrity: {},
    releases: {},
    availability: {
      status: "pending-compatible-build",
      expectedCompatibility: expected,
      publishedCompatibility: declared ?? null,
    },
  };
  return { artifacts: projected, nativeStatus: "pending-compatible-build" };
}

export function policySurfaceRealizationIdentity({ entry, packageVersion, artifacts = null }) {
  const compiler = {
    package: "@ts-defold/deherm",
    version: packageVersion,
    emitter: POLICY_EMITTER_IDENTITY,
    generator: entry.generator,
    capabilities: [...entry.realizer.requiredCapabilities].sort(),
  };
  const options = {
    artifactsSha256: policySurfaceArtifactsSha256(artifacts),
  };
  const compilerIdentity = digestCanonical(compiler);
  const optionsSha256 = digestCanonical(options);
  const realizationId = digestCanonical({
    schemaVersion: 1,
    policyRoot: entry.policyRoot,
    compilerIdentity,
    optionsSha256,
  });
  return Object.freeze({
    schemaVersion: 1,
    kind: "deherm.policy-surface-realization",
    realizationId,
    policyRoot: entry.policyRoot,
    compilerIdentity,
    optionsSha256,
    compiler,
    options,
  });
}

export function assertPolicySurfaceRealizationIdentity(realization, expected = {}) {
  if (
    realization?.schemaVersion !== 1 ||
    realization.kind !== "deherm.policy-surface-realization" ||
    !/^[0-9a-f]{64}$/u.test(realization.policyRoot ?? "") ||
    !/^[0-9a-f]{64}$/u.test(realization.compilerIdentity ?? "") ||
    !/^[0-9a-f]{64}$/u.test(realization.optionsSha256 ?? "") ||
    digestCanonical(realization.compiler) !== realization.compilerIdentity ||
    digestCanonical(realization.options) !== realization.optionsSha256
  ) {
    throw new Error("Materialized surface has an invalid realization identity");
  }
  const realizationId = digestCanonical({
    schemaVersion: 1,
    policyRoot: realization.policyRoot,
    compilerIdentity: realization.compilerIdentity,
    optionsSha256: realization.optionsSha256,
  });
  if (
    realization.realizationId !== realizationId ||
    (expected.realizationId && expected.realizationId !== realizationId) ||
    (expected.policyRoot && expected.policyRoot !== realization.policyRoot)
  ) {
    throw new Error("Materialized surface realization identity does not match its authenticated inputs");
  }
  return realization;
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function manifestTreeSha256(entries) {
  return sha256(
    JSON.stringify(
      Object.entries(entries)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([name, value]) => [name, value.sha256]),
    ),
  );
}

function documentationEntries(ir, documentation, { kind, collection }) {
  if (
    documentation?.schemaVersion !== 1 ||
    documentation?.kind !== kind ||
    documentation?.defoldRevision !== ir.defoldRevision ||
    !Array.isArray(documentation?.[collection])
  ) {
    throw new Error(`${collection}: invalid SDK documentation recipe input`);
  }
  const known = new Set((collection === "functions" ? ir.functions : ir.declarations).map(({ id }) => id));
  const allowed = new Set(
    collection === "functions" ? ["id", "deprecated", "binaryParameters"] : ["id", "deprecated", "notes"],
  );
  const entries = new Map();
  for (const record of documentation[collection]) {
    if (!record || typeof record.id !== "string" || !known.has(record.id) || entries.has(record.id)) {
      throw new Error(`${collection}: invalid or duplicate SDK documentation identity ${JSON.stringify(record?.id)}`);
    }
    if (
      Object.keys(record).some((key) => !allowed.has(key)) ||
      (record.deprecated !== undefined && typeof record.deprecated !== "string") ||
      (record.binaryParameters !== undefined &&
        (collection !== "functions" ||
          !Array.isArray(record.binaryParameters) ||
          record.binaryParameters.some(
            ({ index, name, carrier, note }) =>
              !Number.isSafeInteger(index) ||
              index < 0 ||
              typeof name !== "string" ||
              carrier !== "Uint8Array | ArrayBuffer" ||
              typeof note !== "string",
          ))) ||
      (record.notes !== undefined &&
        (!Array.isArray(record.notes) || record.notes.some((note) => typeof note !== "string")))
    ) {
      throw new Error(`${collection}: invalid SDK documentation fields for ${record.id}`);
    }
    entries.set(record.id, record);
  }
  return entries;
}

function scriptModel(ir, documentation, valueTailBindings) {
  const docs = documentationEntries(ir, documentation, {
    kind: "deherm.script-sdk-documentation",
    collection: "functions",
  });
  return {
    files: [],
    classes: ir.types.filter(({ kind }) => kind === "class"),
    aliases: ir.types.filter(({ kind }) => kind === "alias"),
    enums: ir.types.filter(({ kind }) => kind === "enum"),
    functions: ir.functions.map((fn) => {
      const documentationRecord = docs.get(fn.id);
      const binaryParameters =
        documentationRecord?.binaryParameters ??
        valueTailBindings.bindings.find(({ id }) => id === fn.id)?.binaryParameters ??
        [];
      const binaryByIndex = new Map(binaryParameters.map((parameter) => [parameter.index, parameter]));
      if (
        binaryByIndex.size !== binaryParameters.length ||
        [...binaryByIndex.keys()].some((index) => index >= fn.parameters.length)
      ) {
        throw new Error(`${fn.id}: invalid or duplicate binary parameter index`);
      }
      const parameters = fn.parameters.map((parameter, index) => {
        const binary = binaryByIndex.get(index);
        if (!binary) return parameter;
        if (parameter.rawName !== binary.name || parameter.rawType !== "string") {
          throw new Error(`${fn.id}: binary parameter policy no longer matches the source-derived API`);
        }
        return {
          ...parameter,
          rawType: "bytes",
          description: `${parameter.description ?? ""}${parameter.description ? " " : ""}${binary.note}`,
        };
      });
      const { binaryParameters: _binaryParameters, ...documentationFields } = documentationRecord ?? {};
      return { ...fn, ...documentationFields, parameters, stableId: stableBindingId(fn.id) };
    }),
    globals: [],
    duplication: [],
  };
}

function semanticHandleTypes(handleLowering) {
  const result = new Map();
  for (const kind of handleLowering.handleKinds ?? []) {
    for (const rawType of kind.rawTypes ?? []) result.set(rawType, kind.id);
  }
  return result;
}

export function renderScriptSdk(scriptIr, documentation, handleLowering, constantLowering, valueTailBindings) {
  const model = scriptModel(scriptIr, documentation, valueTailBindings);
  const renderer = createScriptTypeRenderer(model);
  const trees = buildApiTrees(model);
  return {
    "script/types.ts": generateScriptTypes(model, renderer, trees, semanticHandleTypes(handleLowering)),
    "script/modules.ts": generateScriptModules(
      trees,
      new Map(constantLowering.entries.map((entry) => [entry.name, entry])),
    ),
    "script/runtime.ts": generateScriptRuntime(),
    "script/index.ts": generateScriptIndex(trees),
  };
}

function renderDmSdk(ir, documentation) {
  const docs = documentationEntries(ir, documentation, {
    kind: "deherm.dmsdk-sdk-documentation",
    collection: "declarations",
  });
  const documentedIr = {
    ...ir,
    declarations: ir.declarations.map((declaration) => ({ ...declaration, ...docs.get(declaration.id) })),
  };
  const renderer = createDmSdkTypeRenderer(documentedIr);
  const normalize = (source) => (source.endsWith("\n") ? source : `${source}\n`);
  return {
    "dmsdk/types.ts": normalize(generateDmSdkTypes(documentedIr, renderer)),
    "dmsdk/runtime.ts": normalize(generateDmSdkRuntime(documentedIr, renderer)),
    "dmsdk/index.ts":
      '// Generated by packages/compiler/src/sdk/dmsdk-sdk.mjs. Do not edit.\nexport * from "./types";\nexport * from "./runtime";\nexport * from "./scalar";\nexport * from "./enum-value";\nexport * from "./universal";\n',
  };
}

function compilerObject(resolvedPolicy) {
  const object = resolvedPolicy?.objects?.get?.("@compiler")?.value ?? resolvedPolicy?.compiler;
  if (!object || object.kind !== "deherm.policy.compiler-surface") {
    throw new Error("The resolved policy has no authenticated @compiler surface");
  }
  return object;
}

function toolchainObject(resolvedPolicy, revision) {
  const object = resolvedPolicy?.objects?.get?.("@toolchain")?.value;
  if (!object || object.kind !== "deherm.policy.toolchain") {
    throw new Error("The resolved policy has no authenticated @toolchain surface");
  }
  return restoreDefoldRevision(object, revision);
}

function confinedRelativePath(value, label, extension) {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.includes("\\") ||
    path.posix.isAbsolute(value) ||
    path.posix.normalize(value) !== value ||
    value === ".." ||
    value.startsWith("../") ||
    (extension && !value.endsWith(extension))
  ) {
    throw new Error(`${label}: unsafe relative path ${JSON.stringify(value)}`);
  }
  return value;
}

function confinedOutputPath(value) {
  confinedRelativePath(value, "compiler output");
  if (!isRevisionOutput(value)) {
    throw new Error(`compiler output: unsupported owned root ${JSON.stringify(value)}`);
  }
  return value;
}

function referencedObject(resolvedPolicy, key, kind, name) {
  const object = resolvedPolicy?.objects?.get?.(key)?.value;
  if (!object || object.kind !== kind || object.namespace !== key || object.name !== name) {
    throw new Error(`${name}: invalid or missing authenticated policy object ${JSON.stringify(key)}`);
  }
  return object;
}

/** Validate and resolve the compiler-owned surface manifest without filesystem I/O. */
export function resolveCompilerSurface(resolvedPolicy, revision) {
  const compiler = restoreDefoldRevision(compilerObject(resolvedPolicy), revision);
  if (compiler.manifestVersion !== 2) {
    return compiler;
  }
  if (
    compiler.documents?.schemaVersion !== 1 ||
    compiler.documents?.kind !== "deherm.policy.compiler-document-manifest" ||
    compiler.sdk?.schemaVersion !== 1 ||
    compiler.sdk?.kind !== "deherm.policy.sdk-manifest" ||
    compiler.outputs?.schemaVersion !== 1 ||
    compiler.outputs?.kind !== "deherm.policy.output-manifest"
  ) {
    throw new Error("Policy compiler surface has an unsupported manifest schema");
  }
  const recipes = compiler.realizationRecipes;
  if (!recipes || typeof recipes !== "object") throw new Error("Policy compiler surface has no realization recipes");
  const documentEntries = compiler.documents.entries ?? {};
  const sdkEntries = compiler.sdk.entries ?? {};
  const outputEntries = compiler.outputs.entries ?? {};
  const documents = {};
  for (const [name, record] of Object.entries(documentEntries)) {
    confinedRelativePath(name, "compiler document", ".json");
    if (
      !record ||
      typeof record.object !== "string" ||
      record.recipe !== recipes.documents?.[name] ||
      !DOCUMENT_RECIPES.has(record.recipe)
    ) {
      throw new Error(`${name}: invalid compiler-document manifest record`);
    }
    const object = referencedObject(resolvedPolicy, record.object, "deherm.policy.compiler-document", name);
    documents[name] = restoreDefoldRevision(object.value, revision);
  }
  const staleDocumentRecipes = Object.keys(recipes.documents ?? {}).filter((name) => !(name in documentEntries));
  if (staleDocumentRecipes.length > 0) {
    throw new Error(`Compiler-document recipes name absent entries: ${staleDocumentRecipes.join(", ")}`);
  }
  const sdk = {};
  for (const [relative, record] of Object.entries(sdkEntries)) {
    confinedRelativePath(relative, "SDK output", ".ts");
    if (
      !record ||
      (record.mode !== "render-and-verify" && !/^[0-9a-f]{64}$/u.test(record.sha256 ?? "")) ||
      record.recipe !== recipes.sdk?.[relative] ||
      !Array.isArray(record.inputs) ||
      record.inputs.some((input) => !(input in documentEntries))
    ) {
      throw new Error(`${relative}: invalid SDK manifest record`);
    }
    const expectedRecipe =
      record.mode === "render-and-verify"
        ? SDK_RECIPES[relative]
        : record.mode === "authenticated-compatibility-source"
          ? "sdk.compatibility-source.copy.v1"
          : undefined;
    if (!expectedRecipe || !isSupportedSdkRecipe(relative, record.recipe, expectedRecipe)) {
      throw new Error(`${relative}: unsupported SDK realization recipe ${JSON.stringify(record.recipe)}`);
    }
    let source;
    if (record.mode === "authenticated-compatibility-source") {
      if (record.recipeInput !== undefined) {
        throw new Error(`${relative}: compatibility SDK source may not carry a recipe input`);
      }
      const object = referencedObject(
        resolvedPolicy,
        record.sourceObject,
        "deherm.policy.compiler-sdk-source",
        relative,
      );
      source = restoreDefoldRevision(object.source, revision);
    } else if (record.sourceObject !== undefined) {
      throw new Error(`${relative}: locally rendered SDK output may not carry a source object`);
    }
    sdk[relative] = { ...record, source };
  }
  const staleSdkRecipes = Object.keys(recipes.sdk ?? {}).filter((name) => !(name in sdkEntries));
  if (staleSdkRecipes.length > 0) {
    throw new Error(`SDK recipes name absent entries: ${staleSdkRecipes.join(", ")}`);
  }
  const outputs = {};
  for (const [relative, record] of Object.entries(outputEntries)) {
    confinedOutputPath(relative);
    const inputs = record?.inputs ?? [];
    if (
      !record ||
      (record.mode !== "render-and-verify" && !/^[0-9a-f]{64}$/u.test(record.sha256 ?? "")) ||
      record.recipe !== recipes.outputs?.[relative] ||
      !Array.isArray(inputs) ||
      inputs.some((input) => !(input in documentEntries))
    ) {
      throw new Error(`${relative}: invalid compiler-output manifest record`);
    }
    if (record.mode === "authenticated-compatibility-source" && record.recipe === OUTPUT_RECIPE) {
      const object = referencedObject(
        resolvedPolicy,
        record.sourceObject,
        "deherm.policy.compiler-output-source",
        relative,
      );
      outputs[relative] = { ...record, inputs, source: restoreDefoldRevision(object.source, revision) };
    } else if (
      record.mode === "render-and-verify" &&
      (record.recipe === revisionOutputContract(relative)?.recipe ||
        (record.recipe === STABLE_OUTPUT_RECIPE && revisionOutputContract(relative) !== undefined)) &&
      record.sourceObject === undefined
    ) {
      outputs[relative] = { ...record, inputs };
    } else {
      throw new Error(`${relative}: unsupported compiler-output realization recipe ${JSON.stringify(record.recipe)}`);
    }
  }
  const staleOutputRecipes = Object.keys(recipes.outputs ?? {}).filter((name) => !(name in outputEntries));
  if (staleOutputRecipes.length > 0) {
    throw new Error(`Compiler-output recipes name absent entries: ${staleOutputRecipes.join(", ")}`);
  }
  return { ...compiler, documents, sdk, outputs };
}

async function assertNoSymlinkComponents(boundary, target) {
  const boundaryStatus = await lstat(boundary).catch((error) =>
    error?.code === "ENOENT" ? null : Promise.reject(error),
  );
  if (boundaryStatus?.isSymbolicLink()) {
    throw new Error(`Policy materialization refuses symbolic link ${boundary}`);
  }
  const relative = path.relative(boundary, target);
  if (relative === "" || relative === ".") return;
  if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error(`Policy materialization target escapes its output boundary: ${target}`);
  }
  let cursor = boundary;
  for (const component of relative.split(path.sep)) {
    cursor = path.join(cursor, component);
    const status = await lstat(cursor).catch((error) => (error?.code === "ENOENT" ? null : Promise.reject(error)));
    if (!status) break;
    if (status.isSymbolicLink()) throw new Error(`Policy materialization refuses symbolic link ${cursor}`);
  }
}

async function writeStable(file, source, boundary) {
  await assertNoSymlinkComponents(boundary, file);
  await mkdir(path.dirname(file), { recursive: true });
  await assertNoSymlinkComponents(boundary, file);
  const current = await readFile(file, "utf8").catch((error) =>
    error?.code === "ENOENT" ? null : Promise.reject(error),
  );
  if (current === source) return false;
  await writeFile(file, source);
  return true;
}

export async function realizeCompilerDocuments(input) {
  const documents = structuredClone(input);
  const planName = "defold-binding-lowering-plan.json";
  const sentinelName = "defold-binding-lowering-plan.sentinel.json";
  const recipeFacts = documents[BINDING_LOWERING_RECIPE_NAME];
  if (recipeFacts) {
    const emitted = emitBindingLoweringPlan(recipeFacts);
    const emitterSource = await readFile(new URL("./binding-lowering-plan-recipe.mjs", import.meta.url));
    documents[planName] = emitted.plan;
    documents[sentinelName] = emitBindingLoweringPlanSentinel(recipeFacts, emitted, emitterSource);
  } else {
    const plan = documents[planName];
    const previousSentinel = documents[sentinelName];
    if (plan && previousSentinel) {
      // Policy serialization canonicalizes object keys. The historical plan digest
      // is insertion-order-sensitive JSON, so copying it after canonicalization
      // creates a self-inconsistent plan. Realize both identities from the selected
      // facts and this package's emitter instead of retaining checkout bytes.
      const { planSha256: _oldPlanSha256, ...planBody } = plan;
      const realizedPlan = { ...planBody, planSha256: sha256(JSON.stringify(planBody)) };
      const planSource = json(realizedPlan);
      const generatorSource = await readFile(new URL("./generate-binding-lowering-plan.mjs", import.meta.url));
      const generatorSha256 = sha256(generatorSource);
      const inputPaths = previousSentinel.inputPaths;
      const inputHashes = realizedPlan.inputHashes;
      if (!inputPaths || !inputHashes) throw new Error("Lowering-plan policy has no cache identity inputs");
      const cacheKey = sha256(JSON.stringify({ generatorSha256, inputHashes, inputPaths, rootSchema: 1 }));
      documents[planName] = realizedPlan;
      documents[sentinelName] = {
        schemaVersion: 1,
        generator: "packages/compiler/src/generate-binding-lowering-plan.mjs",
        generatorSha256,
        inputPaths,
        inputHashes,
        cacheKey,
        output: "packages/bindings/generated/defold-binding-lowering-plan.json",
        outputBytes: Buffer.byteLength(planSource),
        outputSha256: sha256(planSource),
        planSha256: realizedPlan.planSha256,
      };
    }
  }
  if (documents[DMSDK_UNIVERSAL_RECIPE_FACTS_NAME]) {
    documents[DMSDK_UNIVERSAL_OUTPUT_NAME] = emitDmSdkUniversalReport(documents[DMSDK_UNIVERSAL_RECIPE_FACTS_NAME]);
  }
  return documents;
}

/**
 * Materialize one complete, revision-keyed engine surface from authenticated
 * policy objects and compiler code shipped in the npm package.
 *
 * Policy objects authenticate source-derived facts and recipes. Package-owned
 * emitters render code; the local descriptor records those emitted bytes. Only
 * authenticated compatibility-source copies retain producer byte identities.
 */
export async function materializePolicySurface(resolvedPolicy, options = {}) {
  const revision = String(options.revision ?? resolvedPolicy?.revision ?? "").toLowerCase();
  if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error(`Invalid Defold revision ${JSON.stringify(revision)}`);
  const outputRoot = path.resolve(options.outputRoot);
  const outputBoundary = path.resolve(options.outputBoundary ?? outputRoot);
  await assertNoSymlinkComponents(outputBoundary, outputRoot);
  const compiler = resolveCompilerSurface(resolvedPolicy, revision);
  const toolchain = toolchainObject(resolvedPolicy, revision);
  const documents = await realizeCompilerDocuments(compiler.documents ?? {});
  const recipes = compiler.realizationRecipes;
  if (!recipes || typeof recipes !== "object") throw new Error("Policy compiler surface has no realization recipes");
  for (const required of [
    SCRIPT_IR,
    SCRIPT_CONSTANT_LOWERING,
    SCRIPT_DOCUMENTATION,
    DMSDK_IR,
    DMSDK_DOCUMENTATION,
    HANDLE_LOWERING,
    VALUE_TAIL_BINDINGS,
  ]) {
    if (!documents[required]) throw new Error(`Policy compiler surface is missing ${required}`);
  }
  const constantLowering = documents[SCRIPT_CONSTANT_LOWERING];
  if (
    constantLowering.schemaVersion !== 1 ||
    constantLowering.kind !== "deherm.script-constant-lowering" ||
    constantLowering.defoldRevision !== revision ||
    !Array.isArray(constantLowering.entries)
  ) {
    throw new Error(`${SCRIPT_CONSTANT_LOWERING}: invalid policy constant-lowering document`);
  }
  assertDmSdkUniversalStaticFrameCapacity(documents["defold-dmsdk-universal-bindings.json"]);
  for (const name of Object.keys(documents)) {
    const loweringOutput =
      name === "defold-binding-lowering-plan.json" || name === "defold-binding-lowering-plan.sentinel.json";
    const recipe =
      loweringOutput && recipes.documents?.[BINDING_LOWERING_RECIPE_NAME]
        ? recipes.documents[BINDING_LOWERING_RECIPE_NAME]
        : name === DMSDK_UNIVERSAL_OUTPUT_NAME && recipes.documents?.[DMSDK_UNIVERSAL_RECIPE_FACTS_NAME]
          ? recipes.documents[DMSDK_UNIVERSAL_RECIPE_FACTS_NAME]
          : recipes.documents?.[name];
    if (!DOCUMENT_RECIPES.has(recipe)) {
      throw new Error(`${name}: unsupported compiler-document recipe ${JSON.stringify(recipes.documents?.[name])}`);
    }
  }

  const rendered = {
    ...renderScriptSdk(
      documents[SCRIPT_IR],
      documents[SCRIPT_DOCUMENTATION],
      documents[HANDLE_LOWERING],
      constantLowering,
      documents[VALUE_TAIL_BINDINGS],
    ),
    ...renderDmSdk(documents[DMSDK_IR], documents[DMSDK_DOCUMENTATION]),
    "script/handle-lowering.ts": generateScriptHandleLowering(documents[HANDLE_LOWERING]),
    "script/universal-value-bindings.ts": generateScriptUniversalValue(
      documents["defold-script-universal-value-bindings.json"],
    ),
    "script/browser-target-support.ts": generateScriptBrowserTargetSupport(
      documents["defold-script-universal-value-bindings.json"],
    ),
    ...(compiler.sdk?.["script/url-target-support.ts"]?.mode === "render-and-verify"
      ? {
          "script/url-target-support.ts": renderScriptUrlTargetSupportRecipe(
            recipes.sdk?.["script/url-target-support.ts"],
            compiler.sdk["script/url-target-support.ts"].recipeInput,
          ),
        }
      : {}),
    ...(compiler.sdk?.["script/value-target-support.ts"]?.mode === "render-and-verify"
      ? {
          "script/value-target-support.ts": generateScriptValueTargetSupport(
            compiler.sdk["script/value-target-support.ts"].recipeInput,
          ),
        }
      : {}),
    ...(compiler.sdk?.["script/copied-value-record-blockers.ts"]?.mode === "render-and-verify"
      ? {
          "script/copied-value-record-blockers.ts": renderScriptCopiedValueRecordBlockersOutput(
            documents["defold-script-copied-value-record-blockers-recipe-facts.json"],
          ),
        }
      : {}),
    ...(compiler.sdk?.["script/opaque-record-blockers.ts"]?.mode === "render-and-verify"
      ? {
          "script/opaque-record-blockers.ts": renderScriptOpaqueRecordBlockersOutput(
            documents["defold-script-opaque-record-blockers-recipe-facts.json"],
          ),
        }
      : {}),
    ...(compiler.sdk?.["script/callback-lifecycle.ts"]?.mode === "render-and-verify"
      ? {
          "script/callback-lifecycle.ts": renderScriptCallbackLifecycleOutputs(
            documents["defold-script-callback-lifecycle-recipe-facts.json"],
          ).target,
        }
      : {}),
    ...(compiler.sdk?.["script/dynamic-values.ts"]?.mode === "render-and-verify"
      ? {
          "script/dynamic-values.ts": renderScriptDynamicValuesOutputs(
            documents["defold-script-dynamic-values-recipe-facts.json"],
          ).target,
        }
      : {}),
    ...(compiler.sdk?.["script/fixed-tuple-target-support.ts"]?.mode === "render-and-verify"
      ? {
          "script/fixed-tuple-target-support.ts": renderScriptFixedTuplesOutputs(
            documents["defold-script-fixed-tuples-recipe-facts.json"],
          ).target,
        }
      : {}),
    ...(compiler.sdk?.["script/overload-dispatch-target-support.ts"]?.mode === "render-and-verify"
      ? {
          "script/overload-dispatch-target-support.ts": renderScriptOverloadDispatchOutputs(
            documents["defold-script-overload-dispatch-recipe-facts.json"],
          ).target,
        }
      : {}),
    ...(compiler.sdk?.["script/table-record-bindings.ts"]?.mode === "render-and-verify"
      ? {
          "script/table-record-bindings.ts": renderScriptTableRecordOutputs(
            documents["defold-script-table-record-recipe-facts.json"],
          ).target,
        }
      : {}),
    ...(compiler.sdk?.["script/value-tail-target-support.ts"]?.mode === "render-and-verify"
      ? {
          "script/value-tail-target-support.ts": renderScriptValueTailOutputs(
            documents["defold-script-value-tail-recipe-facts.json"],
          ).target,
        }
      : {}),
    ...(compiler.sdk?.["dmsdk/named-scalar.ts"]?.mode === "render-and-verify"
      ? {
          "dmsdk/named-scalar.ts": generateDmSdkNamedScalar(compiler.sdk["dmsdk/named-scalar.ts"].recipeInput),
        }
      : {}),
    ...(compiler.sdk?.["dmsdk/borrowed-handle.ts"]?.mode === "render-and-verify"
      ? { "dmsdk/borrowed-handle.ts": renderDmSdkBorrowedHandleSdk(documents) }
      : {}),
    ...(compiler.sdk?.["dmsdk/cstring-value.ts"]?.mode === "render-and-verify"
      ? {
          "dmsdk/cstring-value.ts": renderDmSdkCStringValueOutputs(
            documents["defold-dmsdk-cstring-value-recipe-facts.json"],
          ).typescript,
        }
      : {}),
    ...(compiler.sdk?.["dmsdk/enum-value.ts"]?.mode === "render-and-verify"
      ? {
          "dmsdk/enum-value.ts": renderDmSdkEnumValueOutputs(documents["defold-dmsdk-enum-value-recipe-facts.json"])
            .typescript,
        }
      : {}),
    ...(compiler.sdk?.["dmsdk/scratch-scalar-out.ts"]?.mode === "render-and-verify"
      ? { "dmsdk/scratch-scalar-out.ts": renderDmSdkScratchScalarOutSdk(documents) }
      : {}),
    "dmsdk/scalar.ts": renderDmSdkScalarSdk(documents),
    "dmsdk/universal.ts": generateDmSdkUniversal(documents["defold-dmsdk-universal-bindings.json"]),
    "dmsdk/browser-arena.ts": generateDmSdkBrowserArena(documents["defold-dmsdk-universal-bindings.json"]),
  };
  const sdk = compiler.sdk ?? {};
  const realizedSdk = {};
  const realizedOutputs = {};
  const writes = [];
  for (const [relative, record] of Object.entries(sdk).sort(([left], [right]) => left.localeCompare(right))) {
    const expectedRecipe =
      record.mode === "render-and-verify"
        ? SDK_RECIPES[relative]
        : record.mode === "authenticated-compatibility-source"
          ? "sdk.compatibility-source.copy.v1"
          : undefined;
    if (!expectedRecipe || !isSupportedSdkRecipe(relative, recipes.sdk?.[relative], expectedRecipe)) {
      throw new Error(`${relative}: unsupported SDK realization recipe ${JSON.stringify(recipes.sdk?.[relative])}`);
    }
    const source = record.mode === "render-and-verify" ? rendered[relative] : record.source;
    if (typeof source !== "string")
      throw new Error(
        `${relative}: policy SDK record has no ${record.mode === "render-and-verify" ? "local renderer" : "authenticated source"}`,
      );
    const canonicalSource = source.split(revision).join(DEFOLD_REVISION_TOKEN);
    const actual = sha256(canonicalSource);
    if (record.mode !== "render-and-verify" && actual !== record.sha256)
      throw new Error(`${relative}: materialized SHA-256 ${actual} does not match policy ${record.sha256}`);
    realizedSdk[relative] = { mode: record.mode, sha256: actual };
    if (await writeStable(path.join(outputRoot, "sdk", "generated", relative), source, outputBoundary))
      writes.push(`sdk/generated/${relative}`);
  }
  for (const [relative, value] of Object.entries(documents).sort(([left], [right]) => left.localeCompare(right))) {
    if (await writeStable(path.join(outputRoot, "ir", relative), json(value), outputBoundary))
      writes.push(`ir/${relative}`);
  }
  const sealedPolicyRoot = sealObject(resolvedPolicy.policy);
  const declaredPolicyRoot = resolvedPolicy?.entry?.policyRoot ?? resolvedPolicy?.policy?.rootHash ?? null;
  if (sealedPolicyRoot.hash !== declaredPolicyRoot) {
    throw new Error("Materialized policy root does not match its content-addressed index entry");
  }
  if (await writeStable(path.join(outputRoot, "policy-root.json"), sealedPolicyRoot.bytes, outputBoundary)) {
    writes.push("policy-root.json");
  }
  const sealedCompilerObject = sealObject(compilerObject(resolvedPolicy));
  if (sealedCompilerObject.hash !== resolvedPolicy.policy.subtrees?.["@compiler"]) {
    throw new Error("Compiler surface does not match the object authenticated by the policy root");
  }
  if (await writeStable(path.join(outputRoot, "compiler-object.json"), sealedCompilerObject.bytes, outputBoundary)) {
    writes.push("compiler-object.json");
  }
  const toolchainSource = json(toolchain);
  if (await writeStable(path.join(outputRoot, "ir", "defold-toolchain.json"), toolchainSource, outputBoundary)) {
    writes.push("ir/defold-toolchain.json");
  }
  let artifactsSource = null;
  let nativeArtifactStatus = "absent";
  if (options.artifacts) {
    if (options.artifacts.kind !== "deherm.policy.artifacts" || options.artifacts.defoldRevision !== revision) {
      throw new Error("Published artifact mapping does not describe the materialized Defold revision");
    }
    const projection = projectArtifactsForToolchain(options.artifacts, toolchain);
    nativeArtifactStatus = projection.nativeStatus;
    artifactsSource = json(projection.artifacts);
    if (await writeStable(path.join(outputRoot, "ir", "defold-artifacts.json"), artifactsSource, outputBoundary)) {
      writes.push("ir/defold-artifacts.json");
    }
  }
  const outputs = compiler.outputs ?? {};
  for (const [relative, record] of Object.entries(outputs).sort(([left], [right]) => left.localeCompare(right))) {
    const source =
      record.mode === "render-and-verify" ? generateRevisionOutput(relative, record.recipe, documents) : record.source;
    if (typeof source !== "string") throw new Error(`${relative}: compiler-output recipe has no source`);
    const canonicalSource = source.split(revision).join(DEFOLD_REVISION_TOKEN);
    const actual = sha256(canonicalSource);
    if (record.mode !== "render-and-verify" && actual !== record.sha256) {
      throw new Error(`${relative}: materialized SHA-256 ${actual} does not match policy ${record.sha256}`);
    }
    realizedOutputs[relative] = { mode: record.mode, sha256: actual, recipe: record.recipe };
    const destination = path.join(outputRoot, "repository", relative);
    if (await writeStable(destination, source, outputBoundary)) writes.push(`repository/${relative}`);
  }

  const descriptor = {
    schemaVersion: 2,
    kind: "deherm.materialized-defold-surface",
    defoldRevision: revision,
    policyRoot: declaredPolicyRoot,
    compilerObjectSha256: resolvedPolicy.policy.subtrees?.["@compiler"] ?? null,
    emitter: POLICY_EMITTER_IDENTITY,
    realization: options.realization ?? null,
    documents: Object.keys(documents).sort(),
    ir: Object.fromEntries(
      Object.entries(documents)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([name, value]) => [name, { sha256: sha256(json(value)) }]),
    ),
    toolchainSha256: sha256(toolchainSource),
    artifactsSha256: artifactsSource ? sha256(artifactsSource) : null,
    nativeArtifactStatus,
    sdk: realizedSdk,
    outputs: realizedOutputs,
    sdkTreeSha256: manifestTreeSha256(realizedSdk),
    outputTreeSha256: manifestTreeSha256(realizedOutputs),
  };
  if (await writeStable(path.join(outputRoot, "surface.json"), json(descriptor), outputBoundary))
    writes.push("surface.json");
  return { revision, outputRoot, descriptor, written: writes };
}
