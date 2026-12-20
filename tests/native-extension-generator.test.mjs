import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import * as fc from "fast-check";

import {
  ingestNativeExtensionHeader,
  renderNativeExtensionBindings,
} from "../packages/compiler/src/native-extension-generator.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const fixture = path.join(root, "tests/fixtures/native-extension/sample_extension.h");

test("thirty evolving source revisions parse and compile through structural ABI templates", async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), "deherm-source-evolution-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const sources = [];
  for (let release = 1; release <= 30; release += 1) {
    const namespace = `revision_${release}`;
    const header = path.join(directory, `${namespace}.h`);
    // Namespace moves, overloads, enum expansion, renamed arguments and API
    // additions/removals use the same shapes, with no per-revision recipe.
    await writeFile(
      header,
      `#pragma once
#include <stdint.h>
namespace ${namespace} {
enum State : uint32_t { Idle = 0, Ready = ${release + 1} };
struct Token;
int32_t read(int32_t value_${release});
double read(double value_${release});
State state(uint32_t flags_${release});
void update(Token* token, uint32_t* output, uint32_t count);
Token* token(uint32_t id);
${release % 2 ? "const char* label(uint32_t id);" : "bool enabled(uint32_t id);"}
}
`,
    );
    const ir = ingestNativeExtensionHeader({ header, moduleName: namespace, language: "c++" });
    assert.equal(ir.routes.length, 6, namespace);
    const generated = renderNativeExtensionBindings(ir);
    assert.equal(generated.generatedRouteCount, ir.routes.length, namespace);
    assert.equal(generated.verification.vectorCount, ir.routes.length, namespace);
    const source = path.join(directory, `${namespace}.cpp`);
    await writeFile(source, generated.source);
    sources.push(source);
    const exactSource = path.join(directory, `${namespace}.verify.cpp`);
    const exactDriver = path.join(directory, `${namespace}.driver.cpp`);
    const executable = path.join(directory, `${namespace}.run`);
    await writeFile(exactSource, generated.verificationSource);
    await writeFile(exactDriver, generated.verificationDriver);
    execFileSync(
      process.env.CXX ?? "clang++",
      [
        "-std=c++17",
        "-I",
        directory,
        "-I",
        path.join(root, "defold/defold_hermes/include"),
        exactSource,
        exactDriver,
        "-o",
        executable,
      ],
      { encoding: "utf8", stdio: "pipe" },
    );
    execFileSync(executable, [], { encoding: "utf8", stdio: "pipe" });
  }
  execFileSync(
    process.env.CXX ?? "clang++",
    ["-std=c++17", "-fsyntax-only", "-I", directory, "-I", path.join(root, "defold/defold_hermes/include"), ...sources],
    { encoding: "utf8", stdio: "pipe" },
  );
});

test("arbitrary extension headers deterministically produce ABI IR, TypeScript, C glue, and explicit blockers", async () => {
  const first = ingestNativeExtensionHeader({ header: fixture, moduleName: "sample" });
  const second = ingestNativeExtensionHeader({ header: fixture, moduleName: "sample" });
  assert.deepEqual(first, second);
  assert.deepEqual(
    first.routes.map(({ symbol, disposition }) => [symbol, disposition]),
    [
      ["sample_accumulate", "generated-c-abi"],
      ["sample_apply", "generated-c-abi"],
      ["sample_label", "generated-c-abi"],
      ["sample_translate", "cataloged-needs-layout"],
      ["sample_variadic", "cataloged-needs-layout"],
    ],
  );
  assert.equal(
    first.routes.filter(({ symbol }) => symbol === "sample_label").length,
    1,
    "repeated compatible declarations deduplicate",
  );
  assert.deepEqual(first.routes.find(({ symbol }) => symbol === "sample_variadic").blockers, [
    "variadic:requires-typed-nonvariadic-facade",
  ]);
  assert.deepEqual(
    first.routes.map(({ symbol, numericId }) => [symbol, numericId]),
    [
      ["sample_accumulate", 2909348425],
      ["sample_apply", 2278323060],
      ["sample_label", 1125900017],
      ["sample_translate", 4093783932],
      ["sample_variadic", 2877018145],
    ],
    "C route identities remain stable while the C++ catalog evolves",
  );
  assert.equal(new Set(first.routes.map(({ numericId }) => numericId)).size, first.routes.length);
  assert.ok(
    first.routes.every(
      ({ id, numericId, stableId, signatureSha256 }) =>
        id === numericId &&
        Number.isSafeInteger(numericId) &&
        numericId >= 0 &&
        stableId.endsWith(`:${signatureSha256}`) &&
        /^native-extension:sample:[A-Za-z_][A-Za-z0-9_]*:[0-9a-f]{64}$/.test(stableId) &&
        /^[0-9a-f]{64}$/.test(signatureSha256),
    ),
  );
  assert.deepEqual(first.enums[0].values, [
    { name: "SAMPLE_MODE_ADD", value: 0 },
    { name: "SAMPLE_MODE_MULTIPLY", value: 1 },
  ]);
  const generated = renderNativeExtensionBindings(first);
  assert.equal(generated.generatedRouteCount, 3);
  assert.equal(generated.blockedRouteCount, 2);
  assert.equal(generated.verification.vectorCount, generated.generatedRouteCount);
  assert.deepEqual(
    generated.verification.vectors.map(({ stableId, numericId, symbol }) => ({ stableId, numericId, symbol })),
    first.routes
      .filter(({ disposition }) => disposition === "generated-c-abi")
      .map(({ stableId, numericId, symbol }) => ({ stableId, numericId, symbol })),
  );
  assert.match(generated.verificationSource, /deherm_ext_sample_exact_dispatch/);
  assert.match(generated.verificationDriver, /native-extension exact-call driver/);
  assert.match(generated.verificationDriver, /return deherm_exact_fail\("dispatch"/);
  assert.doesNotMatch(generated.verificationDriver, /ownership-effects|deherm_exact_effects/);
  assert.doesNotMatch(generated.verificationDriver, /return (?:[1-9][0-9]{2,}|256);/);
  for (const digest of Object.values(generated.verification.artifacts)) assert.match(digest, /^[0-9a-f]{64}$/);
  assert.equal(
    generated.verification.artifacts.productionSourceSha256,
    createHash("sha256").update(generated.source).digest("hex"),
  );
  assert.equal(
    generated.verification.artifacts.verificationSourceSha256,
    createHash("sha256").update(generated.verificationSource).digest("hex"),
  );
  assert.equal(
    generated.verification.artifacts.verificationDriverSha256,
    createHash("sha256").update(generated.verificationDriver).digest("hex"),
  );
  assert.match(generated.typescript, /accumulate\(value:number,delta:number\):number/);
  assert.match(generated.typescript, /blocked: parameter-0:record:SamplePoint/);
  assert.match(generated.source, /deherm_ext_sample_dispatch/);
  assert.ok(
    generated.verification.vectors.every(
      ({ compileTimeResolution, declaredOwnership, declaredOwnershipEffectMask }) =>
        compileTimeResolution.callingConvention === "extern-c" &&
        compileTimeResolution.signatureSha256 &&
        compileTimeResolution.callExpression &&
        Array.isArray(compileTimeResolution.parameterCppTypes) &&
        declaredOwnership.result &&
        Number.isSafeInteger(declaredOwnershipEffectMask),
    ),
  );
  assert.equal(
    generated.verification.vectors.find(({ symbol }) => symbol === "sample_label").declaredOwnership.result.effect,
    "returned-identity-unowned",
  );

  const output = await mkdtemp(path.join(tmpdir(), "deherm-native-extension-"));
  try {
    const shiftedHeader = path.join(output, "sample_extension.h");
    await writeFile(shiftedHeader, `\n\n${await readFile(fixture, "utf8")}`);
    const shifted = ingestNativeExtensionHeader({ header: shiftedHeader, moduleName: "sample" });
    assert.deepEqual(
      shifted.routes.map(({ symbol, numericId, stableId, signatureSha256 }) => ({
        symbol,
        numericId,
        stableId,
        signatureSha256,
      })),
      first.routes.map(({ symbol, numericId, stableId, signatureSha256 }) => ({
        symbol,
        numericId,
        stableId,
        signatureSha256,
      })),
      "content-derived identities must not change when declaration line numbers move",
    );

    const glue = path.join(output, "glue.cpp"),
      implementation = path.join(output, "implementation.cpp"),
      harness = path.join(output, "harness.cpp"),
      executable = path.join(output, "test");
    const exactGlue = path.join(output, "glue.verify.cpp"),
      exactDriver = path.join(output, "glue.verify.driver.cpp"),
      exactExecutable = path.join(output, "test-exact");
    await writeFile(glue, generated.source);
    await writeFile(
      implementation,
      `#include <sample_extension.h>\nextern "C" uint32_t sample_accumulate(uint32_t value,int32_t delta){return value+delta;}\nextern "C" double sample_apply(double value,SampleMode mode){return mode==SAMPLE_MODE_MULTIPLY?value*2:value+2;}\nextern "C" const char* sample_label(SampleMode mode){return mode==SAMPLE_MODE_ADD?"add":"multiply";}\nextern "C" SamplePoint sample_translate(SamplePoint point,float x,float y){return {point.x+x,point.y+y};}\n`,
    );
    const ids = Object.fromEntries(first.routes.map(({ symbol, numericId }) => [symbol, numericId]));
    await writeFile(
      harness,
      `#include <defold_hermes/generated_dmsdk_universal.h>\n#include <stdint.h>\n#include <string.h>\nextern "C" DehermDmSdkUniversalStatus deherm_ext_sample_dispatch(uint32_t,const DehermDmSdkUniversalValue*,uint32_t,DehermDmSdkUniversalValue*);\nint main(){DehermDmSdkUniversalValue a[2]={{7,0,DEHERM_DMSDK_UNIVERSAL_U64,0},{static_cast<uint64_t>(static_cast<int64_t>(-2)),0,DEHERM_DMSDK_UNIVERSAL_I64,0}},r={};if(deherm_ext_sample_dispatch(UINT32_C(${ids.sample_accumulate}),a,2,&r)!=DEHERM_DMSDK_UNIVERSAL_OK||r.payload!=5)return 1;double d=3.5;memcpy(&a[0].payload,&d,8);a[0].tag=DEHERM_DMSDK_UNIVERSAL_F64;a[1]={1,0,DEHERM_DMSDK_UNIVERSAL_I64,0};if(deherm_ext_sample_dispatch(UINT32_C(${ids.sample_apply}),a,2,&r)!=DEHERM_DMSDK_UNIVERSAL_OK)return 2;memcpy(&d,&r.payload,8);if(d!=7)return 3;if(deherm_ext_sample_dispatch(UINT32_C(${ids.sample_translate}),a,2,&r)!=DEHERM_DMSDK_UNIVERSAL_UNKNOWN_ID)return 4;return 0;}\n`,
    );
    await writeFile(exactGlue, generated.verificationSource);
    await writeFile(exactDriver, generated.verificationDriver);
    execFileSync(
      process.env.CXX ?? "clang++",
      [
        "-std=c++17",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-pedantic",
        `-I${path.join(root, "defold/defold_hermes/include")}`,
        `-I${path.dirname(fixture)}`,
        glue,
        implementation,
        harness,
        "-o",
        executable,
      ],
      { cwd: root, stdio: "pipe" },
    );
    execFileSync(executable, [], { stdio: "pipe" });
    execFileSync(
      process.env.CXX ?? "clang++",
      [
        "-std=c++17",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-pedantic",
        `-I${path.join(root, "defold/defold_hermes/include")}`,
        `-I${path.dirname(fixture)}`,
        exactGlue,
        exactDriver,
        "-o",
        exactExecutable,
      ],
      { cwd: root, stdio: "pipe" },
    );
    execFileSync(exactExecutable, [], { stdio: "pipe" });

    const baseRoute = first.routes.find(({ symbol }) => symbol === "sample_accumulate");
    const manyRoutes = Array.from({ length: 157 }, (_, index) => {
      const digest = createHash("sha256").update(`many-route-${index}`).digest("hex");
      return {
        ...structuredClone(baseRoute),
        id: index,
        numericId: index,
        stableId: `native-extension:sample:sample_many_${index}:${digest}`,
        signatureSha256: digest,
        symbol: `sample_many_${index}`,
        line: 1000 + index,
      };
    });
    const many = renderNativeExtensionBindings({ ...structuredClone(first), routes: manyRoutes });
    const lastFake = many.verification.vectors.at(-1).fakeCallee;
    const lastDefinition = `extern "C" uint32_t ${lastFake}(uint32_t arg0,int32_t arg1){`;
    const failingDriver = many.verificationDriver.replace(lastDefinition, `${lastDefinition}deherm_exact_failure=157;`);
    assert.notEqual(
      failingDriver,
      many.verificationDriver,
      "the large-suite regression must inject a failure in vector 156",
    );
    const manyGlue = path.join(output, "many.verify.cpp");
    const manyDriver = path.join(output, "many.verify.driver.cpp");
    const manyExecutable = path.join(output, "many-exact");
    await writeFile(manyGlue, many.verificationSource);
    await writeFile(manyDriver, failingDriver);
    execFileSync(
      process.env.CXX ?? "clang++",
      [
        "-std=c++17",
        "-w",
        `-I${path.join(root, "defold/defold_hermes/include")}`,
        `-I${path.dirname(fixture)}`,
        manyGlue,
        manyDriver,
        "-o",
        manyExecutable,
      ],
      { cwd: root, stdio: "pipe" },
    );
    const failed = spawnSync(manyExecutable, [], { encoding: "utf8" });
    assert.equal(failed.status, 1, `a failure in vector 156 must remain a nonzero process status\n${failed.stderr}`);
    assert.match(failed.stderr, /stage=arguments vector=156/);
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});

test("automatic header ingestion keeps exact C names and excludes transitive declarations", async (t) => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-native-extension-unfiltered-"));
  t.after(() => rm(output, { recursive: true, force: true }));
  await writeFile(path.join(output, "shared.inc"), "double SharedHelper(double value);\n");
  const header = path.join(output, "xmath.h");
  await writeFile(header, "#include <shared.inc>\ndouble XMathDot(double left, double right);\n");

  const ir = ingestNativeExtensionHeader({
    header,
    moduleName: "xmath",
    symbolPrefix: null,
    include: [output],
  });
  assert.equal(ir.symbolPrefix, null);
  assert.deepEqual(
    ir.routes.map(({ symbol, memberName }) => [symbol, memberName]),
    [["XMathDot", "XMathDot"]],
  );
  const generated = renderNativeExtensionBindings(ir);
  assert.match(generated.typescript, /XMathDot\(left:number,right:number\):number/);
  assert.doesNotMatch(generated.typescript, /SharedHelper/);
  assert.match(generated.source, /XMathDot\(/);
});

test("schema-selected C++ headers emit free functions and catalog methods/templates without changing the C ABI", async (t) => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-native-extension-cxx-"));
  t.after(() => rm(output, { recursive: true, force: true }));
  const header = path.join(output, "sample.hpp");
  await writeFile(
    header,
    `#pragma once
#include <stdint.h>
namespace sample {
uint32_t accumulate(uint32_t value, int32_t delta);
enum Mode : uint32_t { MODE_ADD = 3, MODE_MULTIPLY = 4 };
uint32_t mode_value(Mode mode);
struct Counter { uint32_t step(uint32_t amount) const; };
template <typename T> T identity(T value) { return value; }
template <typename T> struct Box { T get() const; };
}
namespace other { enum Mode : uint32_t { MODE_OTHER = 99 }; }
`,
  );

  const ir = ingestNativeExtensionHeader({
    header,
    moduleName: "sample",
    language: "c++",
    symbolPrefix: null,
    symbols: [
      "sample::accumulate",
      "sample::mode_value",
      "sample::Counter::step",
      "sample::identity",
      "sample::Box::get",
      "sample::missing",
    ],
  });
  assert.equal(ir.language, "c++");
  assert.deepEqual(
    ir.routes.map(({ symbol, invocation, disposition }) => ({ symbol, invocation, disposition })),
    [
      { symbol: "sample::accumulate", invocation: "free-function", disposition: "generated-c-abi" },
      { symbol: "sample::mode_value", invocation: "free-function", disposition: "generated-c-abi" },
      { symbol: "sample::Counter::step", invocation: "method", disposition: "cataloged-needs-layout" },
      { symbol: "sample::identity", invocation: "free-function", disposition: "cataloged-needs-layout" },
      { symbol: "sample::Box::get", invocation: "method", disposition: "cataloged-needs-layout" },
    ],
  );
  assert.ok(
    ir.routes
      .find(({ symbol }) => symbol === "sample::Counter::step")
      .blockers.includes("receiver:requires-handle-policy:Counter"),
  );
  assert.ok(
    ir.routes.find(({ symbol }) => symbol === "sample::identity").blockers.includes("template:requires-specialization"),
  );
  assert.ok(
    ir.routes.find(({ symbol }) => symbol === "sample::Box::get").blockers.includes("template:requires-specialization"),
  );
  assert.deepEqual(ir.blockers, [{ code: "schema-symbol-not-found", symbol: "sample::missing" }]);
  assert.deepEqual(
    ir.enums.map(({ name }) => name),
    ["sample::Mode"],
    "unqualified AST spellings resolve in their declaration scope",
  );

  const generated = renderNativeExtensionBindings(ir);
  assert.equal(generated.generatedRouteCount, 2);
  assert.equal(generated.blockedRouteCount, 3);
  assert.match(generated.typescript, /export const sample\$Mode=/);
  assert.match(generated.typescript, /mode_value\(mode:sample\$Mode\):number/);
  assert.equal(generated.verification.vectors[0].compileTimeResolution.callingConvention, "c++");
  assert.equal(generated.verification.vectors[0].compileTimeResolution.declaredNativeSymbol, "sample::accumulate");

  const glue = path.join(output, "glue.cpp");
  const implementation = path.join(output, "implementation.cpp");
  const harness = path.join(output, "harness.cpp");
  const executable = path.join(output, "test");
  await writeFile(glue, generated.source);
  await writeFile(
    implementation,
    "#include <sample.hpp>\nuint32_t sample::accumulate(uint32_t value,int32_t delta){return value+delta;}\nuint32_t sample::mode_value(sample::Mode mode){return static_cast<uint32_t>(mode);}\n",
  );
  const id = ir.routes.find(({ symbol }) => symbol === "sample::accumulate").numericId;
  await writeFile(
    harness,
    `#include <defold_hermes/generated_dmsdk_universal.h>
#include <stdint.h>
extern "C" DehermDmSdkUniversalStatus deherm_ext_sample_dispatch(uint32_t,const DehermDmSdkUniversalValue*,uint32_t,DehermDmSdkUniversalValue*);
int main(){DehermDmSdkUniversalValue a[2]={{7,0,DEHERM_DMSDK_UNIVERSAL_U64,0},{static_cast<uint64_t>(static_cast<int64_t>(-2)),0,DEHERM_DMSDK_UNIVERSAL_I64,0}},r={};return deherm_ext_sample_dispatch(UINT32_C(${id}),a,2,&r)==DEHERM_DMSDK_UNIVERSAL_OK&&r.payload==5?0:1;}
`,
  );
  execFileSync(
    process.env.CXX ?? "clang++",
    [
      "-std=c++17",
      "-Wall",
      "-Wextra",
      "-Werror",
      "-pedantic",
      `-I${path.join(root, "defold/defold_hermes/include")}`,
      `-I${output}`,
      glue,
      implementation,
      harness,
      "-o",
      executable,
    ],
    { cwd: root, stdio: "pipe" },
  );
  execFileSync(executable, [], { stdio: "pipe" });
});

test("C++ ingestion rejects implicit methods and applies symbol prefixes only to free-function member names", async (t) => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-native-extension-cxx-fail-closed-"));
  t.after(() => rm(output, { recursive: true, force: true }));
  const header = path.join(output, "prefixed.hpp");
  await writeFile(
    header,
    `#pragma once
#include <stdint.h>
namespace api {
uint32_t de_add(uint32_t left, uint32_t right);
struct Counter { uint32_t step(uint32_t amount) const; };
inline void force_implicit_methods() { Counter first{}; Counter second = first; second = first; }
}
`,
  );

  const ir = ingestNativeExtensionHeader({
    header,
    moduleName: "prefixed",
    language: "c++",
    symbolPrefix: "de_",
  });
  assert.deepEqual(
    ir.routes.map(({ symbol, memberName }) => [symbol, memberName]),
    [
      ["api::de_add", "add"],
      ["api::Counter::step", "step"],
    ],
  );
  assert.deepEqual(ir.blockers, []);
  assert.doesNotMatch(renderNativeExtensionBindings(ir).typescript, /operator=/);
});

test("CLI exposes header-to-IR generation and reports layout blockers", async () => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-native-extension-cli-"));
  try {
    const result = spawnSync(
      process.execPath,
      [
        "bin/deherm.mjs",
        "generate-extension-api",
        "--header",
        fixture,
        "--module",
        "sample",
        "--output",
        output,
        "--json",
      ],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(result.status, 2, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.deepEqual(
      { generated: report.generatedRouteCount, blocked: report.blockedRouteCount },
      { generated: 3, blocked: 2 },
    );
    assert.match(report.verificationManifestSha256, /^[0-9a-f]{64}$/);
    assert.equal(JSON.parse(await readFile(path.join(output, "extension.ir.json"), "utf8")).routes.length, 5);
    assert.match(await readFile(path.join(output, "sample_glue.cpp"), "utf8"), /deherm_ext_sample_dispatch/);
    assert.match(
      await readFile(path.join(output, "sample_glue.verify.cpp"), "utf8"),
      /deherm_ext_sample_exact_dispatch/,
    );
    assert.match(await readFile(path.join(output, "sample_glue.verify.driver.cpp"), "utf8"), /int main\(\)/);
    assert.equal(
      JSON.parse(await readFile(path.join(output, "sample_glue.verify.json"), "utf8")).manifestSha256,
      report.verificationManifestSha256,
    );
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});

// This oracle is authored from the source specification, not the generator's
// verificationSource/verificationDriver: a shared emitter bug must not bless itself.
const sourcePropertyOptions = {
  seed: Number(process.env.FC_SEED ?? 0xdeca20),
  numRuns: Number(process.env.FC_RUNS ?? 20),
  ...(process.env.FC_PATH ? { path: process.env.FC_PATH } : {}),
};
const scalarKinds = {
  u32: { cpp: "uint32_t", tag: "U64", value: (n) => n + 1 },
  i32: { cpp: "int32_t", tag: "I64", value: (n) => -n - 1 },
  f64: { cpp: "double", tag: "F64", value: (n) => n + 0.25 },
  bool: { cpp: "bool", tag: "BOOL", value: (n) => n % 2 },
};
const sourceRoute = fc.record({
  parameters: fc.array(fc.constantFrom(...Object.keys(scalarKinds)), { maxLength: 6 }),
  result: fc.constantFrom(...Object.keys(scalarKinds)),
});

async function sourceCallOracle(directory, spec) {
  const namespace = `sdk_${spec.revision}`;
  const header = path.join(directory, "evolving.h");
  const routeName = (i) => `added_${spec.revision}_${i}`;
  const declaration = (route, i) =>
    `${scalarKinds[route.result].cpp} ${routeName(i)}(${route.parameters.map((k, j) => `${scalarKinds[k].cpp} renamed_${j}`).join(",")});`;
  const declarations = spec.routes.map(declaration);
  await writeFile(
    header,
    `#pragma once\n#include <stdint.h>\nnamespace ${namespace} {\n${declarations.join("\n")}\n}\n`,
  );
  const ir = ingestNativeExtensionHeader({ header, moduleName: "evolving", language: "c++" });
  const generated = renderNativeExtensionBindings(ir);
  assert.equal(generated.generatedRouteCount, spec.routes.length);
  assert.equal(generated.blockedRouteCount, 0);
  // Reordering declarations, adding whitespace and duplicate declarations must
  // not change identity. Expected identities come from the same source names.
  await writeFile(
    header,
    `#pragma once\n#include <stdint.h>\n\nnamespace ${namespace} {\n${[...declarations].reverse().join("\n\n")}\n${declarations[0]}\n}\n`,
  );
  const reordered = ingestNativeExtensionHeader({ header, moduleName: "evolving", language: "c++" });
  const identities = (value) =>
    value.routes
      .map(({ symbol, stableId, numericId }) => ({ symbol, stableId, numericId }))
      .sort((a, b) => a.symbol.localeCompare(b.symbol));
  assert.deepEqual(identities(reordered), identities(ir));
  const encode = (kind, expression, cell) =>
    kind === "f64"
      ? `double bits_${cell}=${expression};memcpy(&args[${cell}].payload,&bits_${cell},8);args[${cell}].tag=DEHERM_DMSDK_UNIVERSAL_F64;`
      : `args[${cell}]={static_cast<uint64_t>(${expression}),0,DEHERM_DMSDK_UNIVERSAL_${scalarKinds[kind].tag},0};`;
  const definitions = [];
  const checks = [];
  for (const [i, route] of spec.routes.entries()) {
    const values = route.parameters.map((kind, j) => scalarKinds[kind].value(spec.revision + j * 7));
    const result = scalarKinds[route.result].value(spec.revision + i * 11);
    definitions.push(
      `${scalarKinds[route.result].cpp} ${namespace}::${routeName(i)}(${route.parameters.map((kind, j) => `${scalarKinds[kind].cpp} a${j}`).join(",")}){++calls;seen=${i};${values.map((v, j) => `if(a${j}!=${v})bad=true;`).join("")}return ${result};}`,
    );
    const id = ir.routes.find(({ symbol }) => symbol === `${namespace}::${routeName(i)}`)?.numericId;
    assert.ok(Number.isInteger(id), `new source symbol ${routeName(i)} must be discovered`);
    checks.push(`{
      DehermDmSdkUniversalValue args[7]={},out={};
      ${route.parameters.map((kind, j) => encode(kind, values[j], j)).join("\n")}
      calls=0;bad=false;seen=-1;
      if(deherm_ext_evolving_dispatch(UINT32_C(${id}),args,${values.length},&out)!=DEHERM_DMSDK_UNIVERSAL_OK)return 10;
      if(calls!=1||seen!=${i}||bad)return 11;
      if(out.tag!=DEHERM_DMSDK_UNIVERSAL_${scalarKinds[route.result].tag})return 12;
      ${route.result === "f64" ? `double returned;memcpy(&returned,&out.payload,8);if(returned!=${result})return 13;` : `if(out.payload!=static_cast<uint64_t>(${result}))return 13;`}
      calls=0;
      if(deherm_ext_evolving_dispatch(UINT32_C(${id}),args,${values.length + 1},&out)==DEHERM_DMSDK_UNIVERSAL_OK||calls)return 14;
      ${values.length ? `args[0].tag=DEHERM_DMSDK_UNIVERSAL_ADDRESS;if(deherm_ext_evolving_dispatch(UINT32_C(${id}),args,${values.length},&out)==DEHERM_DMSDK_UNIVERSAL_OK||calls)return 15;` : ""}
    }`);
  }
  const harness = path.join(directory, "oracle.cpp");
  await writeFile(
    harness,
    `#include <evolving.h>
#include <defold_hermes/generated_dmsdk_universal.h>
#include <stdint.h>
#include <string.h>
static int calls=0,seen=-1;static bool bad=false;
${definitions.join("\n")}
extern "C" DehermDmSdkUniversalStatus deherm_ext_evolving_dispatch(uint32_t,const DehermDmSdkUniversalValue*,uint32_t,DehermDmSdkUniversalValue*);
int main(){${checks.join("\n")}return 0;}
`,
  );
  return {
    generated,
    namespace,
    ir,
    run: async (source) => {
      const glue = path.join(directory, "production.cpp");
      const executable = path.join(directory, "oracle");
      await writeFile(glue, source);
      execFileSync(
        process.env.CXX ?? "clang++",
        [
          "-std=c++17",
          "-I",
          directory,
          "-I",
          path.join(root, "defold/defold_hermes/include"),
          glue,
          harness,
          "-o",
          executable,
        ],
        { encoding: "utf8", stdio: "pipe" },
      );
      return spawnSync(executable, [], { encoding: "utf8" });
    },
  };
}

test("new randomized source APIs compile and call the exact independent callee with ordered ABI values", async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), "deherm-source-property-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await fc.assert(
    fc.asyncProperty(
      fc.record({
        revision: fc.integer({ min: 1, max: 100000 }),
        routes: fc.array(sourceRoute, { minLength: 1, maxLength: 8 }),
      }),
      async (spec) => {
        const oracle = await sourceCallOracle(directory, spec);
        const execution = await oracle.run(oracle.generated.source);
        assert.equal(execution.status, 0, execution.stderr);
      },
    ),
    {
      ...sourcePropertyOptions,
      examples: [
        [
          {
            revision: 17,
            routes: [
              { parameters: [], result: "bool" },
              { parameters: ["u32", "i32", "f64", "bool", "u32", "i32"], result: "f64" },
              { parameters: ["f64"], result: "i32" },
              { parameters: ["bool"], result: "u32" },
            ],
          },
        ],
      ],
    },
  );
});

test("independent source oracle kills wrong-symbol, argument-order, result-tag and missing-route mutants", async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), "deherm-source-mutation-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const oracle = await sourceCallOracle(directory, {
    revision: 31,
    routes: [
      { parameters: ["u32", "u32"], result: "u32" },
      { parameters: ["u32", "u32"], result: "u32" },
    ],
  });
  const source = oracle.generated.source;
  assert.equal((await oracle.run(source)).status, 0);
  const symbol = `${oracle.namespace}::added_31_0(`;
  const firstRoute = source.split("\n").find((line) => line.includes(symbol));
  assert.ok(firstRoute);
  const firstId = oracle.ir.routes.find(({ symbol: name }) => name === `${oracle.namespace}::added_31_0`).numericId;
  const mutants = {
    "wrong-symbol": source.replace(symbol, `${oracle.namespace}::added_31_1(`),
    "argument-order": source.replace(
      firstRoute,
      firstRoute.replaceAll(/arguments\[([01])\]/gu, (_, n) => `arguments[${1 - Number(n)}]`),
    ),
    "result-tag": source.replace("result->tag=DEHERM_DMSDK_UNIVERSAL_U64", "result->tag=DEHERM_DMSDK_UNIVERSAL_I64"),
    "missing-route": source.replace(`case UINT32_C(${firstId}):`, "case UINT32_C(0):"),
  };
  for (const [name, mutated] of Object.entries(mutants)) {
    assert.notEqual(mutated, source, `${name} must change the production glue`);
    const execution = await oracle.run(mutated);
    assert.equal(execution.signal, null, `${name} must report a mismatch, not crash`);
    assert.ok(Number.isInteger(execution.status) && execution.status > 0, `${name} survived the independent oracle`);
  }
});
