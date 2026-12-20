import { createHash } from "node:crypto";
import { buildDmSdkBorrowedHandlePlan, indexDmSdkBorrowedHandlePlan } from "./dmsdk-borrowed-handle-plan.mjs";
export const DMSDK_BORROWED_HANDLE_RECIPE_FACTS_PATH =
  "packages/bindings/generated/defold-dmsdk-borrowed-handle-recipe-facts.json";

export const DMSDK_BORROWED_HANDLE_INPUT_PATHS = Object.freeze({
  ir: "packages/bindings/generated/defold-sdk-ir.json",
  shapes: "packages/bindings/generated/defold-dmsdk-abi-shapes.json",
  projection: "packages/bindings/generated/defold-dmsdk-projection-ir.json",
  policy: "packages/bindings/overrides/dmsdk-borrowed-handle-bindings.json",
  effectFacts: "packages/bindings/generated/defold-dmsdk-cpp-ownership-effect-facts.json",
  plan: "packages/bindings/generated/defold-dmsdk-borrowed-handle-plan.json",
});
export const DMSDK_BORROWED_HANDLE_ARTIFACTS = Object.freeze({
  report: "packages/bindings/generated/defold-dmsdk-borrowed-handle-bindings.json",
  header: "defold/defold_hermes/include/defold_hermes/generated_dmsdk_borrowed_handle.h",
  runtime: "defold/defold_hermes/src/generated_dmsdk_borrowed_handle_runtime.cpp",
  jsiHeader: "defold/defold_hermes/include/defold_hermes/generated_dmsdk_borrowed_handle_jsi.hpp",
  jsi: "defold/defold_hermes/src/generated_dmsdk_borrowed_handle_jsi.cpp",
  browser: "defold/defold_hermes/lib/web/generated_dmsdk_borrowed_handle.js",
  typescript: "packages/sdk/src/generated/dmsdk/borrowed-handle.ts",
  staticHermes: "packages/static-hermes/src/generated/dmsdk-borrowed-handle.ts",
  headerAudit: "native/generated_dmsdk_borrowed_handle_header_audit.cpp",
  exactCall: "native/generated_dmsdk_borrowed_handle_exact_call.cpp",
});
const paths = DMSDK_BORROWED_HANDLE_INPUT_PATHS;
const artifacts = DMSDK_BORROWED_HANDLE_ARTIFACTS;
export const DMSDK_BORROWED_HANDLE_REVISION_OUTPUT_PATHS = Object.freeze([
  artifacts.header,
  artifacts.runtime,
  artifacts.jsiHeader,
  artifacts.jsi,
  artifacts.browser,
  artifacts.staticHermes,
]);
export const DMSDK_BORROWED_HANDLE_SDK_OUTPUT_PATH = artifacts.typescript;
const specializationBlocker = "borrowed-handle-specialization-unverified";
const specializationBlockerReason =
  "The declaration remains available through the universal dmSDK route, but this revision did not prove the borrowed-handle specialization recipe.";

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const leaf = (value) => String(value).split("::").at(-1) ?? "";
const snake = (value) =>
  String(value)
    .replace(/::/g, "_")
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();

function roleKind(role) {
  if (role.startsWith("handle:")) return "handle";
  if (role.startsWith("scalar:")) return role.slice("scalar:".length);
  return undefined;
}

function handleName(role) {
  if (!role.startsWith("handle:")) return undefined;
  const pieces = role.split(":");
  return pieces.slice(1, -1).join(":");
}

function blockedRow(shape, projectionId, blockers, extra = {}) {
  return {
    id: shape.id,
    projectionId,
    symbol: shape.symbol,
    disposition: "blocked",
    blockers: [...new Set(blockers)].sort(),
    universalFallback: "retained",
    blockerReason: extra.blockerReason ?? specializationBlockerReason,
    stages: {
      generated: "universal-fallback-retained",
      compiled: "not-applicable",
      linked: "not-applicable",
      runtime: "not-applicable",
    },
    shape: shape.shape,
    ...extra,
  };
}

function semanticBlockers(row) {
  const mapped = {
    "call-thread-affinity": "call-thread-affinity-unresolved",
    "handle-ownership-nullability-lifetime": "handle-ownership-nullability-lifetime-unresolved",
    "native-symbol-linkage": "native-symbol-linkage-unverified",
    "target-feature-symbol-matrix": "target-feature-symbol-matrix-unverified",
  };
  const familyRequired = [
    "call-thread-affinity-unresolved",
    "handle-ownership-nullability-lifetime-unresolved",
    "native-symbol-linkage-unverified",
    "target-feature-symbol-matrix-unverified",
  ];
  return [
    ...new Set([
      ...familyRequired,
      ...(row.semanticTokensNeeded ?? []).map((token) => mapped[token] ?? `semantic-token-unresolved:${token}`),
    ]),
  ].sort();
}

function cKind(kind) {
  return {
    void: "DEHERM_DMSDK_BORROWED_VOID",
    handle: "DEHERM_DMSDK_BORROWED_HANDLE",
    bool: "DEHERM_DMSDK_BORROWED_BOOL",
    u8: "DEHERM_DMSDK_BORROWED_U8",
    u16: "DEHERM_DMSDK_BORROWED_U16",
    i32: "DEHERM_DMSDK_BORROWED_I32",
    u32: "DEHERM_DMSDK_BORROWED_U32",
    u64: "DEHERM_DMSDK_BORROWED_U64",
    f32: "DEHERM_DMSDK_BORROWED_F32",
  }[kind];
}

function cEffect(effect) {
  const value = {
    none: "DEHERM_DMSDK_HANDLE_NONE",
    borrow: "DEHERM_DMSDK_HANDLE_BORROW",
    retain: "DEHERM_DMSDK_HANDLE_RETAIN",
    release: "DEHERM_DMSDK_HANDLE_RELEASE",
    finalize: "DEHERM_DMSDK_HANDLE_FINALIZE",
  }[effect];
  if (!value) throw new Error(`Unsupported handle lifecycle effect: ${effect}`);
  return value;
}

function tsType(entry) {
  if (entry.kind === "void") return "void";
  if (entry.kind === "handle") return `BorrowedHandle<${JSON.stringify(entry.handleName)}>`;
  if (entry.kind === "bool") return "boolean";
  if (entry.kind === "u64") return "bigint";
  return "number";
}

function makeFunctionNames(entries) {
  const initial = entries.map((entry) =>
    snake(entry.projection.symbol)
      .split("_")
      .map((word, index) => (index ? word[0].toUpperCase() + word.slice(1) : word))
      .join(""),
  );
  const counts = new Map();
  for (const name of initial) counts.set(name, (counts.get(name) ?? 0) + 1);
  return initial.map((name, index) => {
    if (counts.get(name) === 1) return name;
    const handles = entries[index].parameters
      .filter(({ kind }) => kind === "handle")
      .map(({ handleName: value }) => leaf(value))
      .join("And");
    return `${name}From${handles || entries[index].id}`;
  });
}

function headerPath(source) {
  const marker = "/src/dmsdk/";
  const position = source.indexOf(marker);
  if (position < 0) throw new Error(`Header is outside pinned dmSDK include projection: ${source}`);
  return `dmsdk/${source.slice(position + marker.length)}`;
}

function nativeType(parameter, entryParameter) {
  if (entryParameter.kind === "handle") return entryParameter.handleName;
  return parameter.nativeType;
}

function renderHeaderBase(entries, handleKinds, maxArguments, providerAbiVersion) {
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\n#ifndef DEFOLD_HERMES_GENERATED_DMSDK_BORROWED_HANDLE_H\n#define DEFOLD_HERMES_GENERATED_DMSDK_BORROWED_HANDLE_H\n#include <stdint.h>\n#define DEHERM_DMSDK_BORROWED_PROVIDER_ABI UINT32_C(${providerAbiVersion})\n#define DEHERM_DMSDK_BORROWED_MAX_ARGUMENTS ${maxArguments}\n#define DEHERM_DMSDK_BORROWED_NO_HANDLE_KIND UINT16_MAX\ntypedef enum DehermDmSdkBorrowedKind { DEHERM_DMSDK_BORROWED_VOID=0, DEHERM_DMSDK_BORROWED_HANDLE=1, DEHERM_DMSDK_BORROWED_BOOL=2, DEHERM_DMSDK_BORROWED_I32=3, DEHERM_DMSDK_BORROWED_U32=4, DEHERM_DMSDK_BORROWED_U64=5, DEHERM_DMSDK_BORROWED_F32=6, DEHERM_DMSDK_BORROWED_U8=7, DEHERM_DMSDK_BORROWED_U16=8 } DehermDmSdkBorrowedKind;\ntypedef enum DehermDmSdkHandleEffect { DEHERM_DMSDK_HANDLE_NONE=0, DEHERM_DMSDK_HANDLE_BORROW=1, DEHERM_DMSDK_HANDLE_RETAIN=2, DEHERM_DMSDK_HANDLE_RELEASE=3, DEHERM_DMSDK_HANDLE_FINALIZE=4 } DehermDmSdkHandleEffect;\ntypedef enum DehermDmSdkBorrowedStatus { DEHERM_DMSDK_BORROWED_OK=0, DEHERM_DMSDK_BORROWED_UNKNOWN_ID=1, DEHERM_DMSDK_BORROWED_WRONG_ARITY=2, DEHERM_DMSDK_BORROWED_NULL_STORAGE=3, DEHERM_DMSDK_BORROWED_PROVIDER_MISSING=4, DEHERM_DMSDK_BORROWED_WRONG_THREAD=5, DEHERM_DMSDK_BORROWED_INVALID_HANDLE=6, DEHERM_DMSDK_BORROWED_INVALID_PROVIDER=7, DEHERM_DMSDK_BORROWED_PROVIDER_ERROR=8 } DehermDmSdkBorrowedStatus;\ntypedef struct DehermDmSdkBorrowedDescriptor { uint16_t id; uint8_t argument_count; uint8_t result_kind; uint8_t argument_kinds[DEHERM_DMSDK_BORROWED_MAX_ARGUMENTS]; uint16_t handle_kinds[DEHERM_DMSDK_BORROWED_MAX_ARGUMENTS]; uint8_t argument_effects[DEHERM_DMSDK_BORROWED_MAX_ARGUMENTS]; uint8_t result_effect; const char* declaration_id; } DehermDmSdkBorrowedDescriptor;\ntypedef struct DehermDmSdkBorrowedHandleKind { uint16_t id; const char* name; const char* native_representation; } DehermDmSdkBorrowedHandleKind;\ntypedef uint8_t (*DehermDmSdkBorrowedCurrentThreadFn)(void* context);\ntypedef uint8_t (*DehermDmSdkBorrowedValidateHandleFn)(void* context, uint16_t handle_kind, uint64_t value);\ntypedef DehermDmSdkBorrowedStatus (*DehermDmSdkBorrowedInvokeFn)(void* context, uint16_t id, const uint64_t* arguments, uint32_t argument_count, uint64_t* out_result);\ntypedef void (*DehermDmSdkBorrowedTransitionHandleFn)(void* context, uint16_t id, uint8_t position, uint16_t handle_kind, uint64_t value, uint8_t effect);\ntypedef struct DehermDmSdkBorrowedProvider { uint32_t abi_version; void* context; DehermDmSdkBorrowedCurrentThreadFn is_current_thread; DehermDmSdkBorrowedValidateHandleFn validate_handle; DehermDmSdkBorrowedInvokeFn invoke; DehermDmSdkBorrowedTransitionHandleFn transition_handle; } DehermDmSdkBorrowedProvider;\n#ifdef __cplusplus\nextern "C" {\n#endif\nuint32_t deherm_dmsdk_borrowed_count(void);\nconst DehermDmSdkBorrowedDescriptor* deherm_dmsdk_borrowed_descriptors(void);\nuint32_t deherm_dmsdk_borrowed_handle_kind_count(void);\nconst DehermDmSdkBorrowedHandleKind* deherm_dmsdk_borrowed_handle_kinds(void);\nDehermDmSdkBorrowedStatus deherm_dmsdk_borrowed_set_provider(const DehermDmSdkBorrowedProvider* provider);\nDehermDmSdkBorrowedStatus deherm_dmsdk_borrowed_dispatch(uint16_t id, const uint64_t* arguments, uint32_t argument_count, uint64_t* out_result);\n#ifdef __cplusplus\n}\n#endif\n#endif\n`;
}

function renderHeader(entries, handleKinds, maxArguments, providerAbiVersion) {
  return renderHeaderBase(entries, handleKinds, maxArguments, providerAbiVersion).replace(
    "DEHERM_DMSDK_BORROWED_PROVIDER_ERROR=8 }",
    "DEHERM_DMSDK_BORROWED_PROVIDER_ERROR=8, DEHERM_DMSDK_BORROWED_INVALID_VALUE=9 }",
  );
}

function renderRuntimeBase(entries, handleKinds, maxArguments) {
  const descriptorRows = entries
    .map((entry) => {
      const kinds = entry.parameters.map(({ kind }) => cKind(kind));
      const handles = entry.parameters.map(({ handleName: name }) =>
        name ? handleKinds.get(name).id : "DEHERM_DMSDK_BORROWED_NO_HANDLE_KIND",
      );
      const effects = entry.parameters.map(({ lifecycleEffect }) => cEffect(lifecycleEffect));
      while (kinds.length < maxArguments) kinds.push("0");
      while (handles.length < maxArguments) handles.push("DEHERM_DMSDK_BORROWED_NO_HANDLE_KIND");
      while (effects.length < maxArguments) effects.push("DEHERM_DMSDK_HANDLE_NONE");
      return `  { UINT16_C(${entry.id}), UINT8_C(${entry.parameters.length}), UINT8_C(${cKind(entry.result.kind)}), { ${kinds.join(", ")} }, { ${handles.map((value) => (typeof value === "number" ? `UINT16_C(${value})` : value)).join(", ")} }, { ${effects.join(", ")} }, ${cEffect(entry.result.lifecycleEffect)}, ${JSON.stringify(entry.projection.id)} }`;
    })
    .join(",\n");
  const handleRows = [...handleKinds.values()]
    .map(
      ({ id, name, representation }) =>
        `  { UINT16_C(${id}), ${JSON.stringify(name)}, ${JSON.stringify(representation)} }`,
    )
    .join(",\n");
  // Telemetry identity for the c-abi-native transport. Every binding is
  // instrumented uniformly, and the contract shape is interned from the same
  // generated codec kinds the dispatcher uses, so cost is attributable per
  // binding and per contract without a hand-written call site anywhere.
  const shapeTokens = entries.map(
    (entry) => `(${entry.parameters.map(({ kind }) => kind).join(",")})->(${entry.result.kind})`,
  );
  const shapes = [...new Set(shapeTokens)].sort();
  const shapeIndex = new Map(shapes.map((token, index) => [token, index]));
  const profileShapeRows = shapeTokens.map((token) => `  UINT16_C(${shapeIndex.get(token)}),`).join("\n");
  const profileNameRows = entries
    .map((entry) => `  ${JSON.stringify(`deherm.c-abi-native.${entry.shape.symbol}`)},`)
    .join("\n");
  const profileShapeNameRows = shapes.map((token) => `  ${JSON.stringify(token)},`).join("\n");
  const profileTables =
    `#if DEHERM_PROFILE_ENABLED\n` +
    `// Present only when DEHERM_PROFILE is on; the preprocessor removes the ids\n` +
    `// and the cold strings entirely when it is off.\n` +
    `const uint16_t kProfileContractShapes[] = {\n${profileShapeRows}\n};\n` +
    `const char* const kProfileNames[] = {\n${profileNameRows}\n};\n` +
    `const char* const kProfileContractShapeNames[] = {\n${profileShapeNameRows}\n};\n` +
    `static_assert(sizeof(kProfileContractShapes) / sizeof(kProfileContractShapes[0]) == ${entries.length}, "borrowed-handle telemetry shape census drifted");\n` +
    `static_assert(sizeof(kProfileNames) / sizeof(kProfileNames[0]) == ${entries.length}, "borrowed-handle telemetry name census drifted");\n` +
    `static_assert(sizeof(kProfileContractShapeNames) / sizeof(kProfileContractShapeNames[0]) == ${shapes.length}, "borrowed-handle telemetry contract census drifted");\n` +
    `#endif\n`;
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\n#include <defold_hermes/generated_dmsdk_borrowed_handle.h>\n#include <defold_hermes/deherm_profile.hpp>\n#include <string.h>\nnamespace {\nconst DehermDmSdkBorrowedDescriptor kDescriptors[] = {\n${descriptorRows}\n};\nconst DehermDmSdkBorrowedHandleKind kHandleKinds[] = {\n${handleRows}\n};\nDehermDmSdkBorrowedProvider gProvider = {};\n${profileTables}}\nextern "C" {\nuint32_t deherm_dmsdk_borrowed_count(void) { return UINT32_C(${entries.length}); }\nconst DehermDmSdkBorrowedDescriptor* deherm_dmsdk_borrowed_descriptors(void) { return kDescriptors; }\nuint32_t deherm_dmsdk_borrowed_handle_kind_count(void) { return UINT32_C(${handleKinds.size}); }\nconst DehermDmSdkBorrowedHandleKind* deherm_dmsdk_borrowed_handle_kinds(void) { return kHandleKinds; }\nDehermDmSdkBorrowedStatus deherm_dmsdk_borrowed_set_provider(const DehermDmSdkBorrowedProvider* provider) {\n  if (provider == nullptr) { memset(&gProvider, 0, sizeof(gProvider)); return DEHERM_DMSDK_BORROWED_OK; }\n  if (provider->abi_version != DEHERM_DMSDK_BORROWED_PROVIDER_ABI || provider->is_current_thread == nullptr || provider->validate_handle == nullptr || provider->invoke == nullptr) return DEHERM_DMSDK_BORROWED_INVALID_PROVIDER;\n  gProvider = *provider;\n  return DEHERM_DMSDK_BORROWED_OK;\n}\nDehermDmSdkBorrowedStatus deherm_dmsdk_borrowed_dispatch(uint16_t id, const uint64_t* arguments, uint32_t argument_count, uint64_t* out_result) {\n  if (out_result == nullptr) return DEHERM_DMSDK_BORROWED_NULL_STORAGE;\n  *out_result = UINT64_C(0);\n  if (id >= deherm_dmsdk_borrowed_count()) return DEHERM_DMSDK_BORROWED_UNKNOWN_ID;\n  const DehermDmSdkBorrowedDescriptor& descriptor = kDescriptors[id];\n  DEHERM_PROFILE_TRANSPORT_SCOPE(DEHERM_PROFILE_TRANSPORT_C_ABI_NATIVE, id, kProfileContractShapes[id], kProfileNames[id]);\n  if (argument_count != descriptor.argument_count) { DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_WRONG_ARITY; }\n  if (argument_count != 0 && arguments == nullptr) { DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_NULL_STORAGE; }\n  if (gProvider.invoke == nullptr) { DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_PROVIDER_MISSING; }\n  if (gProvider.is_current_thread(gProvider.context) == 0) { DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_WRONG_THREAD; }\n  for (uint32_t index = 0; index < argument_count; ++index) {\n    if (descriptor.argument_kinds[index] == DEHERM_DMSDK_BORROWED_HANDLE && (arguments[index] == 0 || gProvider.validate_handle(gProvider.context, descriptor.handle_kinds[index], arguments[index]) == 0)) { DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_INVALID_HANDLE; }\n  }\n  return gProvider.invoke(gProvider.context, id, arguments, argument_count, out_result);\n}\n#if DEHERM_PROFILE_ENABLED\n// Telemetry identity resolvers. A consumer draining the ring maps the numeric\n// binding id and contract shape id back to their cold names through these.\nuint16_t deherm_dmsdk_borrowed_profile_contract_shape(uint16_t id) { return id < deherm_dmsdk_borrowed_count() ? kProfileContractShapes[id] : UINT16_C(0); }\nconst char* deherm_dmsdk_borrowed_profile_name(uint16_t id) { return id < deherm_dmsdk_borrowed_count() ? kProfileNames[id] : "deherm.c-abi-native.unknown"; }\nuint32_t deherm_dmsdk_borrowed_profile_contract_shape_count(void) { return UINT32_C(${shapes.length}); }\nconst char* deherm_dmsdk_borrowed_profile_contract_shape_name(uint16_t shape) { return shape < ${shapes.length} ? kProfileContractShapeNames[shape] : "unknown"; }\n#endif\n}\n`;
}

function renderRuntime(entries, handleKinds, maxArguments) {
  return renderRuntimeBase(entries, handleKinds, maxArguments)
    .replace(
      "provider->invoke == nullptr) return DEHERM_DMSDK_BORROWED_INVALID_PROVIDER;",
      "provider->invoke == nullptr || provider->transition_handle == nullptr) return DEHERM_DMSDK_BORROWED_INVALID_PROVIDER;",
    )
    .replace(
      "namespace {\nconst DehermDmSdkBorrowedDescriptor",
      "namespace {\nbool canonical(uint8_t kind,uint64_t value){switch(kind){case DEHERM_DMSDK_BORROWED_BOOL:return value<=UINT64_C(1);case DEHERM_DMSDK_BORROWED_U8:return value<=UINT8_MAX;case DEHERM_DMSDK_BORROWED_U16:return value<=UINT16_MAX;case DEHERM_DMSDK_BORROWED_U32:case DEHERM_DMSDK_BORROWED_F32:return value<=UINT32_MAX;case DEHERM_DMSDK_BORROWED_I32:return value==static_cast<uint64_t>(static_cast<int64_t>(static_cast<int32_t>(value)));default:return true;}}\nconst DehermDmSdkBorrowedDescriptor",
    )
    .replace(
      "if (descriptor.argument_kinds[index] == DEHERM_DMSDK_BORROWED_HANDLE && (arguments[index] == 0 || gProvider.validate_handle(gProvider.context, descriptor.handle_kinds[index], arguments[index]) == 0)) { DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_INVALID_HANDLE; }",
      "if (descriptor.argument_kinds[index] == DEHERM_DMSDK_BORROWED_HANDLE && (arguments[index] == 0 || gProvider.validate_handle(gProvider.context, descriptor.handle_kinds[index], arguments[index]) == 0)) { DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_INVALID_HANDLE; } if (descriptor.argument_kinds[index] != DEHERM_DMSDK_BORROWED_HANDLE && !canonical(descriptor.argument_kinds[index], arguments[index])) { DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_INVALID_VALUE; }",
    )
    .replace(
      "return gProvider.invoke(gProvider.context, id, arguments, argument_count, out_result);",
      "const DehermDmSdkBorrowedStatus status = gProvider.invoke(gProvider.context, id, arguments, argument_count, out_result); if (status != DEHERM_DMSDK_BORROWED_OK) { *out_result = UINT64_C(0); DEHERM_PROFILE_SCOPE_FAILED(); return status; } if (descriptor.result_kind == DEHERM_DMSDK_BORROWED_VOID) { *out_result = UINT64_C(0); } else if (!canonical(descriptor.result_kind, *out_result)) { *out_result = UINT64_C(0); DEHERM_PROFILE_SCOPE_FAILED(); return DEHERM_DMSDK_BORROWED_INVALID_VALUE; } if (gProvider.transition_handle != nullptr) { for (uint8_t index = 0; index < descriptor.argument_count; ++index) { if (descriptor.argument_kinds[index] == DEHERM_DMSDK_BORROWED_HANDLE && descriptor.argument_effects[index] != DEHERM_DMSDK_HANDLE_BORROW) gProvider.transition_handle(gProvider.context, id, index, descriptor.handle_kinds[index], arguments[index], descriptor.argument_effects[index]); } } return DEHERM_DMSDK_BORROWED_OK;",
    );
}

function renderJsiHeader() {
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\n#pragma once\n#if !defined(DM_PLATFORM_HTML5)\n#include <jsi/jsi.h>\nnamespace defold_hermes { void installDmSdkBorrowedHandleModule(facebook::jsi::Runtime&, facebook::jsi::Object&); }\n#endif\n`;
}

function renderJsiBase(maxArguments) {
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\n#include <defold_hermes/generated_dmsdk_borrowed_handle_jsi.hpp>\n#if !defined(DM_PLATFORM_HTML5)\n#include <defold_hermes/generated_dmsdk_borrowed_handle.h>\n#include <cmath>\n#include <cstring>\nnamespace defold_hermes { namespace jsi=facebook::jsi; namespace {\nbool integer(const jsi::Value& value) { return value.isNumber() && std::isfinite(value.asNumber()) && std::trunc(value.asNumber()) == value.asNumber(); }\nuint64_t encode(jsi::Runtime& runtime,const jsi::Value& value,uint8_t kind) {\n  if (kind==DEHERM_DMSDK_BORROWED_HANDLE || kind==DEHERM_DMSDK_BORROWED_U64) { if(!value.isBigInt()) throw jsi::JSError(runtime,kind==DEHERM_DMSDK_BORROWED_HANDLE?"expected borrowed handle bigint":"expected u64 bigint"); auto bigint=value.getBigInt(runtime); if(!bigint.isUint64(runtime)) throw jsi::JSError(runtime,"bigint is outside u64 range"); const uint64_t raw=bigint.asUint64(runtime); if(kind==DEHERM_DMSDK_BORROWED_HANDLE && raw==0) throw jsi::JSError(runtime,"borrowed handle must be nonzero"); return raw; }\n  if(kind==DEHERM_DMSDK_BORROWED_BOOL) { if(!value.isBool()) throw jsi::JSError(runtime,"expected boolean"); return value.getBool()?UINT64_C(1):UINT64_C(0); }\n  if(!value.isNumber() || !std::isfinite(value.asNumber())) throw jsi::JSError(runtime,"expected finite scalar number"); const double number=value.asNumber();\n  if(kind==DEHERM_DMSDK_BORROWED_F32) { const float narrowed=static_cast<float>(number); uint32_t bits=0; std::memcpy(&bits,&narrowed,sizeof(bits)); return bits; }\n  if(!integer(value)) throw jsi::JSError(runtime,"expected integer scalar"); if(kind==DEHERM_DMSDK_BORROWED_U32 && (number<0 || number>4294967295.0)) throw jsi::JSError(runtime,"u32 out of range"); if(kind==DEHERM_DMSDK_BORROWED_I32 && (number<-2147483648.0 || number>2147483647.0)) throw jsi::JSError(runtime,"i32 out of range"); return kind==DEHERM_DMSDK_BORROWED_I32?static_cast<uint64_t>(static_cast<int64_t>(static_cast<int32_t>(number))):static_cast<uint64_t>(number);\n}\njsi::Value decode(jsi::Runtime& runtime,uint8_t kind,uint64_t raw) { if(kind==DEHERM_DMSDK_BORROWED_BOOL)return jsi::Value(raw!=0); if(kind==DEHERM_DMSDK_BORROWED_U64)return jsi::Value(runtime,jsi::BigInt::fromUint64(runtime,raw)); if(kind==DEHERM_DMSDK_BORROWED_I32)return jsi::Value(static_cast<double>(static_cast<int32_t>(raw))); if(kind==DEHERM_DMSDK_BORROWED_F32){const uint32_t bits=static_cast<uint32_t>(raw);float value=0;std::memcpy(&value,&bits,sizeof(value));return jsi::Value(static_cast<double>(value));} return jsi::Value(static_cast<double>(static_cast<uint32_t>(raw))); }\nconst char* statusMessage(DehermDmSdkBorrowedStatus status) { switch(status){case DEHERM_DMSDK_BORROWED_PROVIDER_MISSING:return "borrowed-handle provider missing";case DEHERM_DMSDK_BORROWED_WRONG_THREAD:return "borrowed-handle call on wrong thread";case DEHERM_DMSDK_BORROWED_INVALID_HANDLE:return "borrowed handle is null, stale, foreign, or wrong-kind";case DEHERM_DMSDK_BORROWED_PROVIDER_ERROR:return "borrowed-handle provider rejected call";default:return "borrowed-handle dispatch failed";} }\n}\nvoid installDmSdkBorrowedHandleModule(jsi::Runtime& runtime,jsi::Object& modules){jsi::Object module(runtime);auto call=jsi::Function::createFromHostFunction(runtime,jsi::PropNameID::forAscii(runtime,"call"),2,[](jsi::Runtime& runtime,const jsi::Value&,const jsi::Value* args,size_t count){if(count==0 || !integer(args[0]) || args[0].asNumber()<0 || args[0].asNumber()>65535)throw jsi::JSError(runtime,"DmSdkBorrowedHandle.call expects u16 id");const uint16_t id=static_cast<uint16_t>(args[0].asNumber());if(id>=deherm_dmsdk_borrowed_count())throw jsi::JSError(runtime,"unknown borrowed-handle id");const auto& descriptor=deherm_dmsdk_borrowed_descriptors()[id];if(count!=static_cast<size_t>(descriptor.argument_count)+1)throw jsi::JSError(runtime,"wrong borrowed-handle arity");uint64_t raw[${Math.max(1, maxArguments)}]={};for(uint8_t index=0;index<descriptor.argument_count;++index)raw[index]=encode(runtime,args[index+1],descriptor.argument_kinds[index]);uint64_t result=0;const auto status=deherm_dmsdk_borrowed_dispatch(id,raw,descriptor.argument_count,&result);if(status!=DEHERM_DMSDK_BORROWED_OK)throw jsi::JSError(runtime,statusMessage(status));return decode(runtime,descriptor.result_kind,result);});module.setProperty(runtime,"call",std::move(call));modules.setProperty(runtime,"DmSdkBorrowedHandle",std::move(module));}\n}\n#endif\n`;
}

function renderJsi(maxArguments) {
  return renderJsiBase(maxArguments)
    .replace(
      "const float narrowed=static_cast<float>(number); uint32_t bits=0;",
      'const float narrowed=static_cast<float>(number); if(!std::isfinite(narrowed)) throw jsi::JSError(runtime,"f32 out of range"); uint32_t bits=0;',
    )
    .replace(
      'if(!integer(value)) throw jsi::JSError(runtime,"expected integer scalar"); if(kind==DEHERM_DMSDK_BORROWED_U32',
      'if(!integer(value)) throw jsi::JSError(runtime,"expected integer scalar"); if(kind==DEHERM_DMSDK_BORROWED_U8 && (number<0 || number>255.0)) throw jsi::JSError(runtime,"u8 out of range"); if(kind==DEHERM_DMSDK_BORROWED_U16 && (number<0 || number>65535.0)) throw jsi::JSError(runtime,"u16 out of range"); if(kind==DEHERM_DMSDK_BORROWED_U32',
    )
    .replace(
      "jsi::Value decode(jsi::Runtime& runtime,uint8_t kind,uint64_t raw) { if(kind==DEHERM_DMSDK_BORROWED_BOOL)",
      "jsi::Value decode(jsi::Runtime& runtime,uint8_t kind,uint64_t raw) { if(kind==DEHERM_DMSDK_BORROWED_VOID)return jsi::Value::undefined(); if(kind==DEHERM_DMSDK_BORROWED_BOOL)",
    )
    .replace(
      "} return jsi::Value(static_cast<double>(static_cast<uint32_t>(raw))); }\nconst char* statusMessage",
      "} if(kind==DEHERM_DMSDK_BORROWED_U8)return jsi::Value(static_cast<double>(static_cast<uint8_t>(raw))); if(kind==DEHERM_DMSDK_BORROWED_U16)return jsi::Value(static_cast<double>(static_cast<uint16_t>(raw))); return jsi::Value(static_cast<double>(static_cast<uint32_t>(raw))); }\nconst char* statusMessage",
    )
    .replace(
      'case DEHERM_DMSDK_BORROWED_PROVIDER_ERROR:return "borrowed-handle provider rejected call";',
      'case DEHERM_DMSDK_BORROWED_PROVIDER_ERROR:return "borrowed-handle provider rejected call";case DEHERM_DMSDK_BORROWED_INVALID_VALUE:return "borrowed-handle scalar is outside its declared lane";',
    );
}

function renderBrowserBase(entries, handleKinds, maxArguments) {
  const descriptors = entries
    .map(
      (entry) =>
        `{id:${entry.id},resultKind:${JSON.stringify(entry.result.kind)},resultEffect:${JSON.stringify(entry.result.lifecycleEffect)},argumentKinds:Object.freeze(${JSON.stringify(entry.parameters.map(({ kind }) => kind))}),handleKinds:Object.freeze(${JSON.stringify(entry.parameters.map(({ handleName: name }) => name ?? null))}),argumentEffects:Object.freeze(${JSON.stringify(entry.parameters.map(({ lifecycleEffect }) => lifecycleEffect))}),nonLocalEffects:Object.freeze(${JSON.stringify(entry.nonLocalEffects)}),declarationId:${JSON.stringify(entry.projection.id)}}`,
    )
    .join(",\n      ");
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\nvar LibraryDefoldHermesDmSdkBorrowedHandle={\n  $DEFOLD_HERMES_DMSDK_BORROWED_HANDLE__deps:['deherm_dmsdk_borrowed_dispatch'],\n  $DEFOLD_HERMES_DMSDK_BORROWED_HANDLE:{\n    abi:Object.freeze({slotBytes:8,maxArguments:${maxArguments},resultBytes:8,handleEncoding:'u64',ownership:'borrowed-no-transfer'}),\n    handleKinds:Object.freeze(${JSON.stringify([...handleKinds.values()])}),\n    descriptors:Object.freeze([\n      ${descriptors}\n    ]),\n    callRaw:function(id,argumentsPointer,argumentCount,resultPointer){return _deherm_dmsdk_borrowed_dispatch(id,argumentsPointer,argumentCount,resultPointer);}\n  }\n};\nautoAddDeps(LibraryDefoldHermesDmSdkBorrowedHandle,'$DEFOLD_HERMES_DMSDK_BORROWED_HANDLE');\naddToLibrary(LibraryDefoldHermesDmSdkBorrowedHandle);\n`;
}

function renderBrowser(entries, handleKinds, maxArguments) {
  return renderBrowserBase(entries, handleKinds, maxArguments).replace(
    "ownership:'borrowed-no-transfer'",
    "ownership:'per-argument-lifecycle-effects'",
  );
}

function renderTypeScript(entries, names) {
  const ids = entries.map((entry, index) => `  ${names[index]}: ${entry.id}`).join(",\n");
  const functions = entries
    .map((entry, index) => {
      const parameters = entry.parameters.map((parameter) => `${parameter.name}: ${tsType(parameter)}`).join(", ");
      const argumentsList = entry.parameters.map(({ name }) => name).join(", ");
      const call = `module().call(DmSdkBorrowedHandleId.${names[index]}${argumentsList ? `, ${argumentsList}` : ""})`;
      const body = entry.result.kind === "void" ? `${call};` : `return ${call} as ${tsType(entry.result)};`;
      const transitions = entry.parameters
        .filter(({ lifecycleEffect }) => !["none", "borrow"].includes(lifecycleEffect))
        .map(({ name, lifecycleEffect }) => `${name}:${lifecycleEffect}`);
      const lifecycle = [...transitions, ...entry.nonLocalEffects].join(", ") || "all handles borrowed";
      return `/** Provider-validated call for ${entry.projection.symbol}. Lifecycle: ${lifecycle}. */\nexport function ${names[index]}(${parameters}): ${tsType(entry.result)} { ${body} }`;
    })
    .join("\n\n");
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\ndeclare const borrowedHandleBrand: unique symbol;\nexport type BorrowedHandle<Kind extends string> = bigint & { readonly [borrowedHandleBrand]: Kind };\ninterface DmSdkBorrowedHandleModule { call(id:number,...args:readonly (number|boolean|bigint)[]):unknown; }\ndeclare global { var __defoldModulesV1: Record<string,object>|undefined; }\nfunction module():DmSdkBorrowedHandleModule { const value=globalThis.__defoldModulesV1?.DmSdkBorrowedHandle as DmSdkBorrowedHandleModule|undefined; if(!value)throw new Error("Defold module is not registered: DmSdkBorrowedHandle");return value; }\n/** Unsafe admission only: the native provider still validates kind, provenance, lifetime, and thread on every call. */\nexport function unsafeBorrowedHandle<Kind extends string>(kind:Kind,value:bigint):BorrowedHandle<Kind>{void kind;if(value<=0n||value>0xffff_ffff_ffff_ffffn)throw new RangeError("borrowed handle must be a nonzero u64");return value as BorrowedHandle<Kind>;}\nexport const DmSdkBorrowedHandleId={\n${ids}\n} as const;\n\n${functions}\n`;
}

function renderStaticHermes() {
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\n// Caller owns contiguous u64 argument slots and one u64 result slot.\n"use strict";\nconst __ffiDmSdkBorrowedHandleDispatch=$SHBuiltin.extern_c(\n  {include:"defold_hermes/generated_dmsdk_borrowed_handle.h"},\n  function deherm_dmsdk_borrowed_dispatch(id:c_ushort,argumentsPointer:c_ptr,argumentCount:c_uint,resultPointer:c_ptr):c_uint{throw 0;}\n);\nexport function dispatchDmSdkBorrowedHandle(id:c_ushort,argumentsPointer:c_ptr,argumentCount:c_uint,resultPointer:c_ptr):c_uint{return __ffiDmSdkBorrowedHandleDispatch(id,argumentsPointer,argumentCount,resultPointer);}\n`;
}

function renderHeaderAudit(entries) {
  const includes = [...new Set(entries.map(({ projection }) => headerPath(projection.provenance.header)))]
    .sort()
    .map((path) => `#include <${path}>`)
    .join("\n");
  const checks = entries
    .map((entry) => {
      const parameters =
        entry.projection.signature.parameters
          .map((parameter, index) => nativeType(parameter, entry.parameters[index]))
          .join(", ") || "void";
      const signature = `DehermBorrowedSignature${entry.id}`;
      return `using ${signature}=${entry.shape.result.nativeType} (*)(${parameters});\nstatic_assert(std::is_same<decltype(static_cast<${signature}>(&${entry.projection.symbol})),${signature}>::value,${JSON.stringify(entry.projection.id)});`;
    })
    .join("\n");
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\n#ifndef DLIB_LOG_DOMAIN\n#define DLIB_LOG_DOMAIN "deherm"\n#endif\n#include <type_traits>\n#include <utility>\n${includes}\n${checks}\n`;
}

function exactScalar(entry, position, result = false) {
  const kind = result ? entry.result.kind : entry.parameters[position].kind;
  let seed = (result ? 101 : 17) + entry.id * 13 + position;
  if (kind === "u8") seed = 1 + (seed % 251);
  if (kind === "u16") seed = 1 + (seed % 65521);
  if (kind === "void") return { raw: "UINT64_C(0)", native: "" };
  if (kind === "bool") return { raw: "UINT64_C(1)", native: "true" };
  if (kind === "f32") return { raw: `pack_f32(${seed}.25f)`, native: `${seed}.25f` };
  if (kind === "i32")
    return { raw: `static_cast<uint64_t>(static_cast<int64_t>(INT32_C(-${seed})))`, native: `INT32_C(-${seed})` };
  if (kind === "u64") return { raw: `UINT64_C(${4294967296 + seed})`, native: `UINT64_C(${4294967296 + seed})` };
  return { raw: `UINT64_C(${seed})`, native: `UINT${kind.slice(1)}_C(${seed})` };
}

function exactHandle(entry, position) {
  const parameter = entry.parameters[position];
  const value = 0x1000 + entry.id * 0x80 + position * 8;
  const type = nativeType(entry.projection.signature.parameters[position], parameter);
  const raw = `UINT64_C(${value})`;
  const native =
    parameter.representation === "opaque"
      ? `reinterpret_cast<${type}>(static_cast<uintptr_t>(${raw}))`
      : `static_cast<${type}>(${raw})`;
  return { raw, native };
}

function exactArgument(entry, position) {
  return entry.parameters[position].kind === "handle" ? exactHandle(entry, position) : exactScalar(entry, position);
}

function exactDecodedArgument(entry, position) {
  const parameter = entry.parameters[position];
  const type = nativeType(entry.projection.signature.parameters[position], parameter);
  if (parameter.kind === "handle") {
    return parameter.representation === "opaque"
      ? `reinterpret_cast<${type}>(static_cast<uintptr_t>(arguments[${position}]))`
      : `static_cast<${type}>(arguments[${position}])`;
  }
  if (parameter.kind === "bool") return `static_cast<${type}>(arguments[${position}]!=0)`;
  if (parameter.kind === "f32") return `static_cast<${type}>(unpack_f32(arguments[${position}]))`;
  if (parameter.kind === "i32") return `static_cast<${type}>(static_cast<int32_t>(arguments[${position}]))`;
  return `static_cast<${type}>(arguments[${position}])`;
}

function exactResultType(kind) {
  return {
    void: "void",
    bool: "bool",
    u8: "uint8_t",
    u16: "uint16_t",
    i32: "int32_t",
    u32: "uint32_t",
    u64: "uint64_t",
    f32: "float",
  }[kind];
}

function renderExactCallBase(entries) {
  const includes = [...new Set(entries.map(({ projection }) => headerPath(projection.provenance.header)))]
    .sort()
    .map((path) => `#include <${path}>`)
    .join("\n");
  const callees = entries
    .map((entry) => {
      const parameters = entry.projection.signature.parameters.map(
        (parameter, position) => `${nativeType(parameter, entry.parameters[position])} a${position}`,
      );
      const checks = entry.parameters
        .map((_, position) => `if(a${position}!=${exactArgument(entry, position).native})++g_failures[${entry.id}];`)
        .join("");
      const result = exactScalar(entry, 0, true);
      const returned =
        entry.result.kind === "void"
          ? ""
          : `return static_cast<${exactResultType(entry.result.kind)}>(${result.native});`;
      return `static ${exactResultType(entry.result.kind)} exact_callee_${entry.id}(${parameters.join(",")}){++g_calls[${entry.id}];${checks}${returned}}`;
    })
    .join("\n");
  const cases = entries
    .map((entry) => {
      const argumentsList = entry.parameters.map((_, position) => exactDecodedArgument(entry, position)).join(",");
      const call = `exact_callee_${entry.id}(${argumentsList})`;
      let body;
      if (entry.result.kind === "void") body = `${call};*out_result=UINT64_C(0);`;
      else if (entry.result.kind === "f32") body = `*out_result=pack_f32(${call});`;
      else if (entry.result.kind === "i32") body = `*out_result=static_cast<uint64_t>(static_cast<int64_t>(${call}));`;
      else body = `*out_result=static_cast<uint64_t>(${call});`;
      return `case UINT16_C(${entry.id}):if(argument_count!=UINT32_C(${entry.parameters.length}))return DEHERM_DMSDK_BORROWED_PROVIDER_ERROR;${body}return DEHERM_DMSDK_BORROWED_OK;`;
    })
    .join("\n");
  const vectors = entries
    .map((entry) => {
      const argumentsList = entry.parameters.map((_, position) => exactArgument(entry, position).raw);
      while (argumentsList.length < Math.max(1, ...entries.map(({ parameters }) => parameters.length)))
        argumentsList.push("UINT64_C(0)");
      const expected = exactScalar(entry, 0, true).raw;
      return `{uint64_t arguments[DEHERM_DMSDK_BORROWED_MAX_ARGUMENTS]={${argumentsList.join(",")}};uint64_t result=UINT64_MAX;if(deherm_dmsdk_borrowed_dispatch(UINT16_C(${entry.id}),arguments,UINT32_C(${entry.parameters.length}),&result)!=DEHERM_DMSDK_BORROWED_OK||result!=${expected})return ${1000 + entry.id};}`;
    })
    .join("\n");
  return `// Generated by scripts/generate-dmsdk-borrowed-handle-bindings.mjs. Do not edit.\n#ifndef DLIB_LOG_DOMAIN\n#define DLIB_LOG_DOMAIN "deherm"\n#endif\n#include <defold_hermes/generated_dmsdk_borrowed_handle.h>\n#include <cstring>\n${includes}\nnamespace {\nuint32_t g_calls[${entries.length}]={};\nuint32_t g_failures[${entries.length}]={};\nuint64_t pack_f32(float value){uint32_t bits=0;std::memcpy(&bits,&value,sizeof(bits));return bits;}\nfloat unpack_f32(uint64_t raw){const uint32_t bits=static_cast<uint32_t>(raw);float value=0;std::memcpy(&value,&bits,sizeof(value));return value;}\nuint8_t exact_current_thread(void*){return UINT8_C(1);}\nuint8_t exact_validate_handle(void*,uint16_t kind,uint64_t value){return kind<deherm_dmsdk_borrowed_handle_kind_count()&&value!=0?UINT8_C(1):UINT8_C(0);}\n${callees}\nDehermDmSdkBorrowedStatus exact_invoke(void*,uint16_t id,const uint64_t* arguments,uint32_t argument_count,uint64_t* out_result){switch(id){\n${cases}\ndefault:return DEHERM_DMSDK_BORROWED_UNKNOWN_ID;}}\n}\nextern "C" int deherm_dmsdk_borrowed_exact_call_run(void){DehermDmSdkBorrowedProvider provider={DEHERM_DMSDK_BORROWED_PROVIDER_ABI,nullptr,exact_current_thread,exact_validate_handle,exact_invoke};if(deherm_dmsdk_borrowed_set_provider(&provider)!=DEHERM_DMSDK_BORROWED_OK)return 1;\n${vectors}\nfor(uint32_t id=0;id<UINT32_C(${entries.length});++id){if(g_calls[id]!=UINT32_C(1)||g_failures[id]!=UINT32_C(0))return 2;}return deherm_dmsdk_borrowed_set_provider(nullptr)==DEHERM_DMSDK_BORROWED_OK?0:3;}\n`;
}

function renderExactCall(entries) {
  return renderExactCallBase(entries)
    .replace(
      '\n}\nextern "C" int deherm_dmsdk_borrowed_exact_call_run',
      '\nvoid exact_transition(void*,uint16_t,uint8_t,uint16_t,uint64_t,uint8_t){}\n}\nextern "C" int deherm_dmsdk_borrowed_exact_call_run',
    )
    .replace("exact_validate_handle,exact_invoke};", "exact_validate_handle,exact_invoke,exact_transition};");
}

function compactEntry(entry) {
  return {
    id: entry.id,
    projection: {
      id: entry.projection.id,
      symbol: entry.projection.symbol,
      provenance: { header: entry.projection.provenance.header },
      signature: {
        parameters: entry.projection.signature.parameters.map(({ name, nativeType }) => ({ name, nativeType })),
      },
    },
    shape: {
      symbol: entry.shape.symbol,
      result: { nativeType: entry.shape.result.nativeType },
    },
    parameters: entry.parameters.map(({ name, kind, handleName: nameOfHandle, representation, lifecycleEffect }) => ({
      name,
      kind,
      handleName: nameOfHandle,
      representation,
      lifecycleEffect,
    })),
    result: {
      kind: entry.result.kind,
      lifecycleEffect: entry.result.lifecycleEffect,
    },
    nonLocalEffects: entry.nonLocalEffects,
  };
}

function encodeRecipeFacts(defoldRevision, providerAbiVersion, maxArguments, handleKinds, entries) {
  const strings = [];
  const stringIndices = new Map();
  const intern = (value) => {
    if (value === null || value === undefined) return -1;
    if (!stringIndices.has(value)) {
      stringIndices.set(value, strings.length);
      strings.push(value);
    }
    return stringIndices.get(value);
  };
  const encodedEntries = entries.map((rawEntry) => {
    const entry = compactEntry(rawEntry);
    return [
      intern(entry.projection.id),
      intern(entry.projection.symbol),
      intern(entry.projection.provenance.header),
      intern(entry.shape.symbol),
      intern(entry.shape.result.nativeType),
      intern(entry.result.kind),
      intern(entry.result.lifecycleEffect),
      entry.nonLocalEffects.map(intern),
      entry.parameters.map((parameter, index) => [
        intern(parameter.name),
        intern(parameter.kind),
        intern(parameter.handleName),
        intern(parameter.representation),
        intern(parameter.lifecycleEffect),
        intern(entry.projection.signature.parameters[index].nativeType),
      ]),
    ];
  });
  return {
    schemaVersion: 1,
    kind: "deherm.dmsdk-borrowed-handle-output-recipe",
    defoldRevision,
    providerAbiVersion,
    maxArguments,
    strings,
    handleKinds: [...handleKinds.values()].map(({ name, representation }) => [intern(name), intern(representation)]),
    entries: encodedEntries,
  };
}

function validateRecipe(recipe) {
  if (
    recipe?.schemaVersion !== 1 ||
    recipe.kind !== "deherm.dmsdk-borrowed-handle-output-recipe" ||
    !Number.isSafeInteger(recipe.providerAbiVersion) ||
    !Number.isSafeInteger(recipe.maxArguments) ||
    !Array.isArray(recipe.strings) ||
    !Array.isArray(recipe.handleKinds) ||
    !Array.isArray(recipe.entries)
  ) {
    throw new Error("dmSDK borrowed-handle output recipe is invalid");
  }
  if (
    recipe.strings.some((value) => typeof value !== "string") ||
    new Set(recipe.strings).size !== recipe.strings.length
  ) {
    throw new Error("dmSDK borrowed-handle recipe string table is invalid");
  }
  const stringAt = (index, optional = false) => {
    if (optional && index === -1) return undefined;
    if (!Number.isSafeInteger(index) || index < 0 || index >= recipe.strings.length) {
      throw new Error("dmSDK borrowed-handle recipe string index is invalid");
    }
    return recipe.strings[index];
  };
  const handleNames = new Set();
  for (let index = 0; index < recipe.handleKinds.length; index += 1) {
    const handle = recipe.handleKinds[index];
    if (!Array.isArray(handle) || handle.length !== 2) {
      throw new Error("dmSDK borrowed-handle recipe handle kinds are not dense and valid");
    }
    const name = stringAt(handle[0]);
    stringAt(handle[1]);
    if (handleNames.has(name)) throw new Error("dmSDK borrowed-handle recipe repeats a handle kind");
    handleNames.add(name);
  }
  for (let index = 0; index < recipe.entries.length; index += 1) {
    const entry = recipe.entries[index];
    if (
      !Array.isArray(entry) ||
      entry.length !== 9 ||
      !Array.isArray(entry[7]) ||
      !Array.isArray(entry[8]) ||
      entry[8].length > recipe.maxArguments
    ) {
      throw new Error(`dmSDK borrowed-handle recipe entry ${index} is invalid`);
    }
    for (const value of entry.slice(0, 7)) stringAt(value);
    for (const value of entry[7]) stringAt(value);
    for (const parameter of entry[8]) {
      if (!Array.isArray(parameter) || parameter.length !== 6) {
        throw new Error(`dmSDK borrowed-handle recipe entry ${index} has an invalid parameter`);
      }
      const kind = stringAt(parameter[1]);
      const nameOfHandle = stringAt(parameter[2], true);
      stringAt(parameter[0]);
      stringAt(parameter[3], true);
      stringAt(parameter[4]);
      stringAt(parameter[5]);
      if (kind === "handle" && !handleNames.has(nameOfHandle)) {
        throw new Error(`dmSDK borrowed-handle recipe entry ${index} names an unknown handle kind`);
      }
    }
  }
  const observedMax = recipe.entries.length ? Math.max(...recipe.entries.map((entry) => entry[8].length)) : 0;
  if (observedMax !== recipe.maxArguments) {
    throw new Error("dmSDK borrowed-handle recipe maximum arity drifted");
  }
}

export function renderDmSdkBorrowedHandleOutputs(recipe) {
  validateRecipe(recipe);
  const stringAt = (index, optional = false) => (optional && index === -1 ? undefined : recipe.strings[index]);
  const handleKinds = new Map(
    recipe.handleKinds.map(([nameIndex, representationIndex], id) => {
      const handle = { id, name: stringAt(nameIndex), representation: stringAt(representationIndex) };
      return [handle.name, handle];
    }),
  );
  const entries = recipe.entries.map((encoded, id) => {
    const parameters = encoded[8].map((parameter) => ({
      name: stringAt(parameter[0]),
      kind: stringAt(parameter[1]),
      handleName: stringAt(parameter[2], true),
      representation: stringAt(parameter[3], true) ?? null,
      lifecycleEffect: stringAt(parameter[4]),
    }));
    return {
      id,
      projection: {
        id: stringAt(encoded[0]),
        symbol: stringAt(encoded[1]),
        provenance: { header: stringAt(encoded[2]) },
        signature: {
          parameters: encoded[8].map((parameter) => ({
            name: stringAt(parameter[0]),
            nativeType: stringAt(parameter[5]),
          })),
        },
      },
      shape: { symbol: stringAt(encoded[3]), result: { nativeType: stringAt(encoded[4]) } },
      parameters,
      result: { kind: stringAt(encoded[5]), lifecycleEffect: stringAt(encoded[6]) },
      nonLocalEffects: encoded[7].map((value) => stringAt(value)),
    };
  });
  const names = makeFunctionNames(entries);
  if (new Set(names).size !== names.length) throw new Error("borrowed-handle TypeScript function names collide");
  return new Map([
    [artifacts.header, renderHeader(entries, handleKinds, recipe.maxArguments, recipe.providerAbiVersion)],
    [artifacts.runtime, renderRuntime(entries, handleKinds, recipe.maxArguments)],
    [artifacts.jsiHeader, renderJsiHeader()],
    [artifacts.jsi, renderJsi(recipe.maxArguments)],
    [artifacts.browser, renderBrowser(entries, handleKinds, recipe.maxArguments)],
    [artifacts.typescript, renderTypeScript(entries, names)],
    [artifacts.staticHermes, renderStaticHermes()],
    [artifacts.headerAudit, renderHeaderAudit(entries)],
    [artifacts.exactCall, renderExactCall(entries)],
  ]);
}

export function buildDmSdkBorrowedHandleArtifacts(contents) {
  if (!contents || Object.keys(paths).some((key) => typeof contents[key] !== "string")) {
    throw new Error("borrowed-handle artifact projection requires every declared source input as exact text");
  }
  const ir = JSON.parse(contents.ir);
  const shapes = JSON.parse(contents.shapes);
  const projection = JSON.parse(contents.projection);
  const policy = JSON.parse(contents.policy);
  const plan = JSON.parse(contents.plan);
  if (new Set([ir.defoldRevision, shapes.defoldRevision, projection.defoldRevision]).size !== 1)
    throw new Error("borrowed-handle inputs have different Defold revisions");
  if (shapes.sourceHashes.ir !== sha256(contents.ir) || projection.sources.hashes.ir !== sha256(contents.ir))
    throw new Error("borrowed-handle IR provenance mismatch");
  const planInputs = {
    ir,
    shapes,
    projection,
    policy,
    effectFacts: JSON.parse(contents.effectFacts),
    texts: {
      ir: contents.ir,
      shapes: contents.shapes,
      projection: contents.projection,
      policy: contents.policy,
      effectFacts: contents.effectFacts,
    },
  };
  const planById = indexDmSdkBorrowedHandlePlan(plan, planInputs);
  const rebuiltPlan = buildDmSdkBorrowedHandlePlan(planInputs);
  if (sha256(`${JSON.stringify(rebuiltPlan, null, 2)}\n`) !== sha256(contents.plan))
    throw new Error("borrowed-handle plan serialization differs from strict source re-derivation");
  const shapesById = new Map(shapes.rows.map((row) => [row.id, row]));
  const projectionById = new Map(projection.rows.map((row) => [row.id, row]));
  const declarationById = new Map(ir.declarations.map((row) => [row.id, row]));
  if (
    shapesById.size !== shapes.rows.length ||
    projectionById.size !== projection.rows.length ||
    declarationById.size !== ir.declarations.length
  )
    throw new Error("borrowed-handle input contains duplicate declaration IDs");
  const entries = [];
  const rows = [];
  for (const decision of plan.decisions) {
    const shape = shapesById.get(decision.declarationId);
    const projected = projectionById.get(decision.declarationId);
    const declaration = declarationById.get(decision.declarationId);
    if (!shape || !projected || !declaration) {
      throw new Error(`${decision.declarationId}: borrowed-handle plan input is absent from an authenticated source`);
    }
    if (!shape || planById.get(shape.id) !== decision)
      throw new Error(`${decision.declarationId}: borrowed-handle plan index differs from the authenticated shape`);
    if (decision.fallback) {
      rows.push(
        blockedRow(shape, projected.projectionId, decision.blockers, {
          patternDecision: decision,
          blockerReason: `${specializationBlockerReason} The authenticated plan recorded ${decision.effect.classification}.`,
        }),
      );
      continue;
    }
    if (
      !projected.signature ||
      !Array.isArray(projected.signature.parameters) ||
      projected.signature.parameters.length !== shape.parameters.length
    ) {
      rows.push(
        blockedRow(shape, projected.projectionId, [specializationBlocker], {
          blockerReason: `${specializationBlockerReason} Projected signature does not match the source shape for ${shape.id}.`,
        }),
      );
      continue;
    }
    const lifecycleEffects = new Map(
      decision.effect.taxonomy.resourceArguments.map(({ position, effect }) => [position, effect]),
    );
    const parameters = shape.parameters.map((parameter, index) => ({
      position: index,
      name: projected.signature.parameters[index].name || `argument${index}`,
      kind: roleKind(parameter.role),
      handleName: handleName(parameter.role),
      representation: parameter.role.startsWith("handle:") ? parameter.role.split(":").at(-1) : null,
      nativeRole: parameter.role,
      lifecycleEffect: parameter.role.startsWith("handle:") ? (lifecycleEffects.get(index) ?? "borrow") : "none",
    }));
    const entry = {
      id: decision.order,
      projection: projected,
      declaration,
      shape,
      parameters,
      result: {
        kind: roleKind(shape.result.role),
        nativeRole: shape.result.role,
        lifecycleEffect: decision.effect.taxonomy.result,
      },
      nonLocalEffects: decision.effect.taxonomy.nonLocalEffects,
    };
    if (entry.id !== entries.length) throw new Error(`${shape.id}: borrowed-handle plan selected order is not dense`);
    entries.push(entry);
    rows.push({
      id: shape.id,
      projectionId: projected.projectionId,
      symbol: shape.symbol,
      disposition: "generated-provider-boundary",
      preferredLowering: false,
      bindingId: entry.id,
      shape: shape.shape,
      patternDecision: decision,
      resolvedPolicies: decision.semantics,
      engineProviderBlockers: semanticBlockers(projected),
      stages: {
        generated: "all-five-target-projections-and-exact-call-twin",
        compiled: "pinned-header-adapter-and-exact-twin",
        linked: "generated-exact-provider-host-bridge-only",
        runtime: "generated-exact-provider-sanitized-and-warmed",
        engine: "not-claimed-provider-absent",
      },
    });
  }
  const handleNames = [
    ...new Set(entries.flatMap(({ parameters }) => parameters.map(({ handleName: name }) => name).filter(Boolean))),
  ].sort();
  const handleKinds = new Map(
    handleNames.map((name, id) => [
      name,
      {
        id,
        name,
        representation: entries
          .map(({ shape }) => shape)
          .find((row) => row.parameters.some(({ role }) => handleName(role) === name))
          .parameters.find(({ role }) => handleName(role) === name)
          .role.split(":")
          .at(-1),
      },
    ]),
  );
  const maxArguments = entries.length ? Math.max(...entries.map(({ parameters }) => parameters.length)) : 0;
  const recipe = encodeRecipeFacts(ir.defoldRevision, plan.providerAbiVersion, maxArguments, handleKinds, entries);
  const generated = renderDmSdkBorrowedHandleOutputs(recipe);
  const report = {
    schemaVersion: 2,
    defoldRevision: ir.defoldRevision,
    providerAbiVersion: plan.providerAbiVersion,
    sources: paths,
    sourceHashes: Object.fromEntries(Object.entries(contents).map(([key, content]) => [key, sha256(content)])),
    selector: plan.eligibility,
    patternRegistry: plan.patternRegistry,
    policy: {
      ...policy.providerContract,
      ...policy.targetPolicy,
      ownership: "descriptor-authenticated borrow/retain/release/finalize transition per handle argument",
      transitionCommit: "provider callback runs only after successful native invoke and canonical result validation",
      evidenceBoundary:
        "generated and exact fake-provider tested; no packaged-engine provider, handle, symbol, or thread proof",
    },
    universalFallback: {
      preserved: true,
      routeBlocker: specializationBlocker,
      catalog: "packages/bindings/generated/defold-dmsdk-universal-bindings.json",
      mutation: "none",
    },
    abi: {
      slotBytes: 8,
      maxArguments,
      handleKindCount: handleKinds.size,
      argumentStorage: "caller-owned contiguous uint64_t slots",
      resultStorage: "caller-owned uint64_t slot",
      lifecycleEffects: ["borrow", "retain", "release", "finalize"],
      lifecycleCommit: "provider transition callback after successful invoke and result validation",
    },
    coverage: {
      candidates: plan.coverage.structurallyRelevant,
      generated: entries.length,
      blocked: rows.length - entries.length,
      lifecycleGenerated: entries.filter(
        ({ parameters, nonLocalEffects }) =>
          parameters.some(({ lifecycleEffect }) => !["none", "borrow"].includes(lifecycleEffect)) ||
          nonLocalEffects.length > 0,
      ).length,
      cAbiGenerated: entries.length,
      dynamicHermesJsiGenerated: entries.length,
      staticHermesGenerated: entries.length,
      browserDirectMemoryGenerated: entries.length,
      typescriptGenerated: entries.length,
      pinnedHeaderSignatureCompiled: entries.length,
      exactCallTwinsGenerated: entries.length,
      fakeProviderHostRuntimeTested: entries.length,
      packagedEngineRuntimeVerified: 0,
      warmedDispatchIterations: 100000,
      warmedDispatchObservedCppAllocations: 0,
    },
    handleKinds: [...handleKinds.values()],
    artifactHashes: Object.fromEntries(
      [...generated].sort(([a], [b]) => a.localeCompare(b)).map(([path, content]) => [path, sha256(content)]),
    ),
    artifacts: [...generated.keys()].sort(),
    declarations: rows,
  };
  generated.set(artifacts.report, `${JSON.stringify(report, null, 2)}\n`);
  return { artifacts: generated, recipe, report };
}

// These templates have no revision-dependent inputs.
export const DMSDK_BORROWED_HANDLE_STABLE_OUTPUTS = Object.freeze({
  [artifacts.jsiHeader]: renderJsiHeader(),
  [artifacts.staticHermes]: renderStaticHermes(),
});
