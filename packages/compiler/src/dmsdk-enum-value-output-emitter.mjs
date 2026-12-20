import { uniqueBindingIdentifiers } from "./names.mjs";

export const DMSDK_ENUM_VALUE_RECIPE_FACTS_NAME = "defold-dmsdk-enum-value-recipe-facts.json";

export function dmSdkEnumValueBindingIdentity(entry) {
  return JSON.stringify([
    entry.declaration.name,
    entry.parameters.map(({ abi }) => abi.native ?? abi.kind),
    entry.result.kind,
  ]);
}

export function dmSdkEnumValueSourcePath(group) {
  return `defold/defold_hermes/src/generated_dmsdk_enum_value_${group}.cpp`;
}

export function dmSdkEnumValueSourceGroup(relative) {
  return /^defold\/defold_hermes\/src\/generated_dmsdk_enum_value_([a-z0-9_]+)\.cpp$/u.exec(relative)?.[1];
}

export function dmSdkEnumValueSourcePaths(facts) {
  return [...new Set(entriesFrom(facts).map(({ group }) => dmSdkEnumValueSourcePath(group.name)))].sort();
}
const KIND = { void: 0, bool: 1, u32: 2, u64: 3, i32: 4 };
const cType = (kind) => ({ void: "void", bool: "uint8_t", u32: "uint32_t", u64: "uint64_t", i32: "int32_t" })[kind];
const snake = (value) =>
  value
    .replace(/::/g, "_")
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();

export function createDmSdkEnumValueRecipeFacts(entries) {
  return {
    schemaVersion: 1,
    kind: "deherm.recipe.dmsdk-enum-value-output",
    entries: entries.map((entry) => ({
      id: entry.id,
      declaration: { id: entry.declaration.id, name: entry.declaration.name },
      result: {
        kind: entry.result.kind,
        ...(entry.result.enum
          ? { enum: { members: entry.result.enum.members.map(({ name, value }) => ({ name, value })) } }
          : {}),
      },
      parameters: entry.parameters.map(({ parameter, abi }) => ({
        parameter: { name: parameter.name },
        abi: {
          kind: abi.kind,
          native: abi.native,
          ...(abi.enum ? { enum: { members: abi.enum.members.map(({ name, value }) => ({ name, value })) } } : {}),
        },
      })),
      group: entry.group,
      wrapper: entry.wrapper,
    })),
  };
}
function entriesFrom(facts) {
  if (
    facts?.schemaVersion !== 1 ||
    facts?.kind !== "deherm.recipe.dmsdk-enum-value-output" ||
    !Array.isArray(facts.entries)
  )
    throw new Error("Unsupported dmSDK enum-value output recipe facts");
  facts.entries.forEach((e, i) => {
    if (
      e.id !== i ||
      typeof e.wrapper !== "string" ||
      !e.declaration ||
      !e.result ||
      !Array.isArray(e.parameters) ||
      !e.group
    )
      throw new Error(`Invalid dmSDK enum-value recipe entry ${i}`);
  });
  return facts.entries;
}
function enumDomain(abi) {
  return abi.enum
    ? [
        ...new Set(
          abi.enum.members
            .filter(({ name }) => !/(?:^|_)(?:MAX|COUNT|NUM)(?:_|$)/.test(name))
            .map(({ value }) => value),
        ),
      ].sort((a, b) => a - b)
    : undefined;
}
function cArguments(entry) {
  return entry.parameters
    .map(({ parameter, abi }) =>
      abi.enum
        ? `static_cast<${abi.native}>(${parameter.name})`
        : abi.kind === "bool"
          ? `${parameter.name} != 0`
          : parameter.name,
    )
    .join(", ");
}
function cDefinition(entry) {
  const p = entry.parameters.map(({ parameter, abi }) => `${cType(abi.kind)} ${parameter.name}`).join(", ") || "void";
  const call = `${entry.declaration.name}(${cArguments(entry)})`;
  let body = `    ${call};`;
  if (entry.result.kind === "bool") body = `    return ${call} ? UINT8_C(1) : UINT8_C(0);`;
  else if (entry.result.kind === "i32") body = `    return static_cast<int32_t>(${call});`;
  else if (entry.result.kind !== "void") body = `    return ${call};`;
  return `${cType(entry.result.kind)} ${entry.wrapper}(${p})\n{\n${body}\n}`;
}
function validateExpression(p, i) {
  const domain = enumDomain(p.abi);
  return domain ? `(${domain.map((v) => `unpack_i32(arguments[${i}]) == INT32_C(${v})`).join(" || ")})` : undefined;
}
function rawCall(entry) {
  const validations = entry.parameters.map(validateExpression).filter(Boolean);
  const args = entry.parameters
    .map(({ abi }, i) =>
      abi.kind === "bool"
        ? `arguments[${i}] != 0`
        : abi.kind === "i32"
          ? `unpack_i32(arguments[${i}])`
          : `static_cast<${cType(abi.kind)}>(arguments[${i}])`,
    )
    .join(", ");
  const call = `${entry.wrapper}(${args})`;
  const validation = validations.length
    ? `      if (!(${validations.join(" && ")})) return DEHERM_DMSDK_ENUM_INVALID_ENUM;\n`
    : "";
  let result = `      ${call};\n      *out_result = UINT64_C(0);`;
  if (entry.result.kind === "i32") result = `      *out_result = static_cast<uint64_t>(static_cast<int64_t>(${call}));`;
  else if (entry.result.kind !== "void") result = `      *out_result = static_cast<uint64_t>(${call});`;
  return validation + result;
}
function renderHeader(entries) {
  const declarations = entries
    .map(
      (e) =>
        `${cType(e.result.kind)} ${e.wrapper}(${e.parameters.map(({ parameter, abi }) => `${cType(abi.kind)} ${parameter.name}`).join(", ") || "void"});`,
    )
    .join("\n");
  return `// Generated by scripts/generate-dmsdk-enum-value-bindings.mjs. Do not edit.\n#ifndef DEFOLD_HERMES_GENERATED_DMSDK_ENUM_VALUE_H\n#define DEFOLD_HERMES_GENERATED_DMSDK_ENUM_VALUE_H\n#include <stdint.h>\n#ifdef __cplusplus\nextern "C" {\n#endif\n${declarations}\n#ifdef __cplusplus\n}\n#endif\n#endif\n`;
}
function renderSource(group, entries) {
  return `// Generated by scripts/generate-dmsdk-enum-value-bindings.mjs. Do not edit.\n#include <defold_hermes/generated_dmsdk_enum_value.h>\n#ifndef DLIB_LOG_DOMAIN\n#define DLIB_LOG_DOMAIN "deherm"\n#endif\n#include <${group.include}>\nextern "C" {\n${entries.map(cDefinition).join("\n\n")}\n}\n`;
}
function renderRuntimeHeader(entries) {
  const max = Math.max(...entries.map((e) => e.parameters.length));
  return `// Generated by scripts/generate-dmsdk-enum-value-bindings.mjs. Do not edit.\n#ifndef DEFOLD_HERMES_GENERATED_DMSDK_ENUM_VALUE_RUNTIME_H\n#define DEFOLD_HERMES_GENERATED_DMSDK_ENUM_VALUE_RUNTIME_H\n#include <stdint.h>\n#define DEHERM_DMSDK_ENUM_MAX_ARGUMENTS ${max}\ntypedef enum DehermDmSdkEnumKind { DEHERM_DMSDK_ENUM_VOID=0, DEHERM_DMSDK_ENUM_BOOL=1, DEHERM_DMSDK_ENUM_U32=2, DEHERM_DMSDK_ENUM_U64=3, DEHERM_DMSDK_ENUM_I32=4 } DehermDmSdkEnumKind;\ntypedef enum DehermDmSdkEnumStatus { DEHERM_DMSDK_ENUM_OK=0, DEHERM_DMSDK_ENUM_UNKNOWN_ID=1, DEHERM_DMSDK_ENUM_WRONG_ARITY=2, DEHERM_DMSDK_ENUM_NULL_STORAGE=3, DEHERM_DMSDK_ENUM_INVALID_ENUM=4 } DehermDmSdkEnumStatus;\ntypedef struct DehermDmSdkEnumDescriptor { uint16_t id; uint8_t argument_count; uint8_t result_kind; uint8_t argument_kinds[DEHERM_DMSDK_ENUM_MAX_ARGUMENTS]; const char* declaration_id; } DehermDmSdkEnumDescriptor;\n#ifdef __cplusplus\nextern "C" {\n#endif\nuint32_t deherm_dmsdk_enum_count(void);\nconst DehermDmSdkEnumDescriptor* deherm_dmsdk_enum_descriptors(void);\nDehermDmSdkEnumStatus deherm_dmsdk_enum_dispatch(uint16_t id, const uint64_t* arguments, uint32_t argument_count, uint64_t* out_result);\n#ifdef __cplusplus\n}\n#endif\n#endif\n`;
}
function renderRuntime(entries) {
  const max = Math.max(...entries.map((e) => e.parameters.length));
  const descriptors = entries
    .map((e) => {
      const kinds = e.parameters.map(({ abi }) => KIND[abi.kind]);
      while (kinds.length < max) kinds.push(0);
      return `  { UINT16_C(${e.id}), UINT8_C(${e.parameters.length}), UINT8_C(${KIND[e.result.kind]}), { ${kinds.map((k) => `UINT8_C(${k})`).join(", ")} }, ${JSON.stringify(e.declaration.id)} }`;
    })
    .join(",\n");
  const cases = entries.map((e) => `    case ${e.id}:\n${rawCall(e)}\n      return DEHERM_DMSDK_ENUM_OK;`).join("\n");
  return `// Generated by scripts/generate-dmsdk-enum-value-bindings.mjs. Do not edit.\n#include <defold_hermes/generated_dmsdk_enum_value.h>\n#include <defold_hermes/generated_dmsdk_enum_value_runtime.h>\n#include <cstring>\nnamespace {\nconst DehermDmSdkEnumDescriptor kDescriptors[] = {\n${descriptors}\n};\nint32_t unpack_i32(uint64_t raw) { const uint32_t bits=static_cast<uint32_t>(raw); int32_t value=0; static_assert(sizeof(bits)==sizeof(value),"i32 width"); std::memcpy(&value,&bits,sizeof(value)); return value; }\n}\nextern "C" {\nuint32_t deherm_dmsdk_enum_count(void) { return UINT32_C(${entries.length}); }\nconst DehermDmSdkEnumDescriptor* deherm_dmsdk_enum_descriptors(void) { return kDescriptors; }\nDehermDmSdkEnumStatus deherm_dmsdk_enum_dispatch(uint16_t id, const uint64_t* arguments, uint32_t argument_count, uint64_t* out_result) {\n  if (id >= deherm_dmsdk_enum_count()) return DEHERM_DMSDK_ENUM_UNKNOWN_ID;\n  const DehermDmSdkEnumDescriptor& descriptor = kDescriptors[id];\n  if (argument_count != descriptor.argument_count) return DEHERM_DMSDK_ENUM_WRONG_ARITY;\n  if (out_result == nullptr || (argument_count && arguments == nullptr)) return DEHERM_DMSDK_ENUM_NULL_STORAGE;\n  switch (id) {\n${cases}\n    default: return DEHERM_DMSDK_ENUM_UNKNOWN_ID;\n  }\n}\n}\n`;
}
function tsType(abi) {
  if (abi.enum) return enumDomain(abi).join(" | ");
  return abi.kind === "bool" ? "boolean" : abi.kind === "u64" ? "bigint" : abi.kind === "void" ? "void" : "number";
}
function tsName(entry) {
  const words = snake(entry.declaration.name).split("_");
  return (
    words[0] +
    words
      .slice(1)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join("")
  );
}
function renderTypeScript(entries) {
  const names = uniqueBindingIdentifiers(
    entries.map((entry) => ({
      name: tsName(entry),
      identity: dmSdkEnumValueBindingIdentity(entry),
    })),
    ["module", "DmSdkEnumValueId"],
  );
  const ids = entries.map((entry, index) => `  ${names[index]}: ${entry.id}`).join(",\n");
  const functions = entries
    .map((entry, index) => {
      const name = names[index];
      const parameterNames = uniqueBindingIdentifiers(
        entry.parameters.map(({ parameter }, position) => ({
          name: parameter.name,
          identity: String(position),
        })),
        ["module", "DmSdkEnumValueId"],
      );
      const params = entry.parameters
        .map(({ abi }, position) => `${parameterNames[position]}: ${tsType(abi)}`)
        .join(", ");
      const args = parameterNames.join(", ");
      return `/** Raw dmSDK binding for ${entry.declaration.name}. */\nexport function ${name}(${params}): ${tsType(entry.result)} {\n  return module().call(DmSdkEnumValueId.${name}${args ? `, ${args}` : ""}) as ${tsType(entry.result)};\n}`;
    })
    .join("\n\n");
  return `// Generated by scripts/generate-dmsdk-enum-value-bindings.mjs. Do not edit.\ninterface DmSdkEnumValueModule { call(id:number,...args:readonly (number|boolean|bigint)[]):unknown; }\ndeclare global { var __defoldModulesV1: Record<string,object>|undefined; }\nfunction module():DmSdkEnumValueModule { const value=globalThis.__defoldModulesV1?.DmSdkEnumValue as DmSdkEnumValueModule|undefined; if(!value) throw new Error("Defold module is not registered: DmSdkEnumValue"); return value; }\nexport const DmSdkEnumValueId = {\n${ids}\n} as const;\n\n${functions}\n`;
}
const JSI = `// Generated by scripts/generate-dmsdk-enum-value-bindings.mjs. Do not edit.
#include <defold_hermes/generated_dmsdk_enum_value_jsi.hpp>
#if !defined(DM_PLATFORM_HTML5)
#include <defold_hermes/generated_dmsdk_enum_value_runtime.h>
#include <cmath>
namespace defold_hermes { namespace jsi=facebook::jsi; namespace {
bool integer(const jsi::Value& value) { return value.isNumber() && std::isfinite(value.asNumber()) && std::trunc(value.asNumber()) == value.asNumber(); }
uint64_t encode(jsi::Runtime& runtime, const jsi::Value& value, uint8_t kind) {
  if (kind == DEHERM_DMSDK_ENUM_BOOL) { if (!value.isBool()) throw jsi::JSError(runtime, "expected boolean"); return value.getBool(); }
  if (kind == DEHERM_DMSDK_ENUM_U64) { if (!value.isBigInt()) throw jsi::JSError(runtime, "expected u64 bigint"); auto bigint=value.getBigInt(runtime); if (!bigint.isUint64(runtime)) throw jsi::JSError(runtime, "u64 bigint out of range"); return bigint.asUint64(runtime); }
  if (!integer(value)) throw jsi::JSError(runtime, "expected integer enum/scalar");
  const double number=value.asNumber(); if (kind == DEHERM_DMSDK_ENUM_U32 && (number < 0 || number > 4294967295.0)) throw jsi::JSError(runtime, "u32 out of range");
  if (kind == DEHERM_DMSDK_ENUM_I32 && (number < -2147483648.0 || number > 2147483647.0)) throw jsi::JSError(runtime, "i32 out of range");
  return kind == DEHERM_DMSDK_ENUM_I32 ? static_cast<uint64_t>(static_cast<int64_t>(static_cast<int32_t>(number))) : static_cast<uint64_t>(number);
}
jsi::Value decode(jsi::Runtime& runtime, uint8_t kind, uint64_t raw) {
  if (kind == DEHERM_DMSDK_ENUM_VOID) return jsi::Value::undefined();
  if (kind == DEHERM_DMSDK_ENUM_BOOL) return jsi::Value(raw != 0);
  if (kind == DEHERM_DMSDK_ENUM_U64) return jsi::BigInt::fromUint64(runtime, raw);
  if (kind == DEHERM_DMSDK_ENUM_I32) return jsi::Value(static_cast<double>(static_cast<int64_t>(raw)));
  return jsi::Value(static_cast<double>(static_cast<uint32_t>(raw)));
}
}
void installDmSdkEnumValueModule(jsi::Runtime& runtime, jsi::Object& modules) {
  jsi::Object module(runtime);
  auto call=jsi::Function::createFromHostFunction(runtime,jsi::PropNameID::forAscii(runtime,"call"),2,[](jsi::Runtime& runtime,const jsi::Value&,const jsi::Value* args,size_t count){
    if (!count || !integer(args[0]) || args[0].asNumber() < 0.0 || args[0].asNumber() > 65535.0) throw jsi::JSError(runtime,"DmSdkEnumValue.call expects u16 id"); const uint16_t id=static_cast<uint16_t>(args[0].asNumber());
    if (id >= deherm_dmsdk_enum_count()) throw jsi::JSError(runtime,"unknown enum-value id"); const auto& descriptor=deherm_dmsdk_enum_descriptors()[id];
    if (count != static_cast<size_t>(descriptor.argument_count)+1) throw jsi::JSError(runtime,"wrong enum-value arity"); uint64_t raw[DEHERM_DMSDK_ENUM_MAX_ARGUMENTS]={};
    for(uint8_t i=0;i<descriptor.argument_count;++i) raw[i]=encode(runtime,args[i+1],descriptor.argument_kinds[i]); uint64_t result=0; const auto status=deherm_dmsdk_enum_dispatch(id,raw,descriptor.argument_count,&result);
    if(status != DEHERM_DMSDK_ENUM_OK) throw jsi::JSError(runtime,status == DEHERM_DMSDK_ENUM_INVALID_ENUM ? "enum value outside generated domain" : "enum-value dispatch failed"); return decode(runtime,descriptor.result_kind,result);
  }); module.setProperty(runtime,"call",std::move(call)); modules.setProperty(runtime,"DmSdkEnumValue",std::move(module));
}
}
#endif
`;
const JSI_HEADER = `// Generated by scripts/generate-dmsdk-enum-value-bindings.mjs. Do not edit.\n#pragma once\n#if !defined(DM_PLATFORM_HTML5)\n#include <jsi/jsi.h>\nnamespace defold_hermes { void installDmSdkEnumValueModule(facebook::jsi::Runtime&, facebook::jsi::Object&); }\n#endif\n`;
export function renderDmSdkEnumValueOutputs(facts) {
  const entries = entriesFrom(facts);
  const sources = {};
  for (const name of [...new Set(entries.map((e) => e.group.name))].sort()) {
    const selected = entries.filter((e) => e.group.name === name);
    sources[name] = renderSource(selected[0].group, selected);
  }
  return Object.freeze({
    header: renderHeader(entries),
    sources: Object.freeze(sources),
    runtimeHeader: renderRuntimeHeader(entries),
    runtime: renderRuntime(entries),
    jsiHeader: JSI_HEADER,
    jsi: JSI,
    typescript: renderTypeScript(entries),
  });
}

// These templates have no revision-dependent inputs.
export const DMSDK_ENUM_VALUE_STABLE_OUTPUTS = Object.freeze({
  ["defold/defold_hermes/include/defold_hermes/generated_dmsdk_enum_value_jsi.hpp"]: JSI_HEADER,
});

// Standalone host runners have no Defold engine. Link every current ABI entry,
// but never mistake these stand-ins for successful engine execution.
export function renderDmSdkEnumRuntimeLinkStubs(facts) {
  const definitions = entriesFrom(facts).map((entry) => {
    const result = cType(entry.result.kind);
    const parameters = entry.parameters.map(({ abi }) => cType(abi.kind));
    if (!result || parameters.some((type) => !type)) throw new Error("Invalid enum stub ABI kind");
    return `${result} ${entry.wrapper}(${parameters.join(", ") || "void"}) { std::abort(); }`;
  });
  return `// Generated standalone link stubs; never ship in Defold extensions.\n#include <defold_hermes/generated_dmsdk_enum_value.h>\n#include <cstdlib>\nextern "C" {\n${definitions.join("\n")}\n}\n`;
}
