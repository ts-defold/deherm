import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import {
  createEnumValueTypeResolver,
  inferEnumValueSemantics,
} from "../scripts/generate-dmsdk-enum-value-bindings.mjs";
import {
  renderDmSdkEnumRuntimeLinkStubs,
  renderDmSdkEnumValueOutputs,
} from "../packages/compiler/src/dmsdk-enum-value-output-emitter.mjs";
import { uniqueBindingIdentifiers } from "../packages/compiler/src/names.mjs";
import { compileEnumValueTranslationUnits } from "../scripts/check-defold-revision-matrix.mjs";

test("enum ABI casts use lexical declaration scope rather than the unqualified source spelling", async (context) => {
  const members = [{ name: "ONE", value: 1 }];
  const resolveAbi = createEnumValueTypeResolver({
    declarations: [
      { id: "global", kind: "enum", name: "Family", members },
      { id: "outer", kind: "enum", name: "outer::Family", members },
      { id: "other", kind: "enum", name: "other::Family", members },
      { id: "alias", kind: "type-alias", name: "outer::Alias", type: "Family" },
    ],
  });
  const abi = resolveAbi("Family", "outer::inner::Install");
  assert.equal(abi.native, "outer::Family");
  assert.equal(abi.enum.id, "outer");
  assert.equal(resolveAbi("outer::Alias", "other::Use").native, "outer::Family");
  assert.equal(resolveAbi("::Family", "outer::Use").enum.id, "global");
  const facts = {
    schemaVersion: 1,
    kind: "deherm.recipe.dmsdk-enum-value-output",
    entries: [
      {
        id: 0,
        declaration: { id: "test:install", name: "outer::inner::Install" },
        result: abi,
        parameters: [{ parameter: { name: "family" }, abi }],
        group: { name: "test", include: "dmsdk/test.h" },
        wrapper: "test_install",
      },
    ],
  };
  const rendered = renderDmSdkEnumValueOutputs(facts);
  const directory = await mkdtemp(join(tmpdir(), "deherm-qualified-enum-"));
  context.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, "dmsdk"));
  await mkdir(join(directory, "defold_hermes"));
  await writeFile(
    join(directory, "dmsdk/test.h"),
    `
    enum Family { GLOBAL = 1 };
    namespace outer { enum Family { ONE = 1 }; namespace inner {
      inline Family Install(Family value) { return value; }
    } }
  `,
  );
  await writeFile(join(directory, "defold_hermes/generated_dmsdk_enum_value.h"), rendered.header);
  const source = join(directory, "defold/defold_hermes/src/generated_dmsdk_enum_value_test.cpp");
  await mkdir(dirname(source), { recursive: true });
  const factsPath = join(directory, "packages/bindings/generated/defold-dmsdk-enum-value-recipe-facts.json");
  await mkdir(dirname(factsPath), { recursive: true });
  await writeFile(factsPath, JSON.stringify(facts));
  await writeFile(source, rendered.sources.test + "\nint main() { return test_install(1) == 1 ? 0 : 1; }\n");
  const executable = join(directory, process.platform === "win32" ? "test.exe" : "test");
  run(compiler, ["-std=c++17", "-Wall", "-Wextra", "-Werror", `-I${directory}`, source, "-o", executable]);
  run(executable, []);
  await compileEnumValueTranslationUnits(directory, [`-I${directory}`], compiler);
  await writeFile(source, rendered.sources.test.replace("static_cast<outer::Family>", "static_cast<Family>"));
  await assert.rejects(
    compileEnumValueTranslationUnits(directory, [`-I${directory}`], compiler),
    /compile generated enum wrapper/u,
  );
});

test("binding names are stable under reordering and avoid natural suffixes and keyword synonyms", () => {
  const entries = [
    { name: "overload", identity: "void()" },
    { name: "overload", identity: "void(int)" },
    { name: "default", identity: "keyword" },
    { name: "defaultValue", identity: "natural" },
  ];
  const names = uniqueBindingIdentifiers(entries);
  assert.equal(new Set(names).size, entries.length);
  assert.deepEqual(uniqueBindingIdentifiers([...entries].reverse()).reverse(), names);
  const extended = [...entries, { name: names[0], identity: "natural-suffix" }];
  const extendedNames = uniqueBindingIdentifiers(extended);
  assert.equal(new Set(extendedNames).size, extended.length);
  assert.equal(extendedNames.at(-1), names[0]);
});

test("enum overloads and normalized-name collisions compile and retain exact dispatch IDs", async (context) => {
  const facts = JSON.parse(
    await readFile(
      new URL("../packages/bindings/generated/defold-dmsdk-enum-value-recipe-facts.json", import.meta.url),
      "utf8",
    ),
  );
  const template = facts.entries[0];
  facts.entries = [
    ["dmGraphics::InstallAdapter", []],
    ["dmGraphics::InstallAdapter", template.parameters],
    ["dmGraphics::Install_Adapter", []],
    ["module", []],
    [
      "dmGraphics::Unrelated",
      ["function", "callback", "arguments", "eval", "implements", "module", "DmSdkEnumValueId"].map((name) => ({
        parameter: { name },
        abi: { kind: "u32", native: "uint32_t" },
      })),
    ],
  ].map(([name, parameters], id) => ({
    ...structuredClone(template),
    id,
    declaration: { id: `test:${id}`, name },
    parameters: structuredClone(parameters),
    wrapper: `deherm_test_enum_${id}`,
  }));
  const source = renderDmSdkEnumValueOutputs(facts).typescript;
  const names = [...source.matchAll(/export function (\w+)\(/gu)].map((match) => match[1]);
  assert.equal(new Set(names).size, facts.entries.length);
  assert.equal(names.at(-1), "dmGraphicsUnrelated");
  const directory = await mkdtemp(join(tmpdir(), "deherm-enum-overloads-"));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const file = join(directory, "enum-value.ts");
  await writeFile(file, source);
  run(process.execPath, [
    join(repositoryRoot, "node_modules/typescript/bin/tsc"),
    "--ignoreConfig",
    "--strict",
    "--skipLibCheck",
    "--target",
    "ES2022",
    "--module",
    "esnext",
    "--outDir",
    directory,
    file,
  ]);
  const calls = [];
  const previous = globalThis.__defoldModulesV1;
  context.after(() => {
    globalThis.__defoldModulesV1 = previous;
  });
  globalThis.__defoldModulesV1 = {
    DmSdkEnumValue: {
      call: (...args) => {
        calls.push(args);
        return 0;
      },
    },
  };
  const module = await import(
    `data:text/javascript;base64,${Buffer.from(await readFile(join(directory, "enum-value.js"))).toString("base64")}`
  );
  for (const [id, name] of names.entries()) {
    const args = facts.entries[id].parameters.map((_, index) => index + 1);
    module[name](...args);
    assert.deepEqual(calls.at(-1), [id, ...args]);
  }
});

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const reportPath = join(repositoryRoot, "packages/bindings/generated/defold-dmsdk-enum-value-bindings.json");
const sdkRoot = join(
  repositoryRoot,
  "upstream/extender/server/app/sdk/7f0f554f41f9dce1e0ddff99bf08200657d1ee05/defoldsdk",
);
const compiler = process.env.CXX || "clang++";
const cCompiler = process.env.CC || "clang";

function run(command, args) {
  return execFileSync(command, args, { cwd: repositoryRoot, encoding: "utf8", stdio: "pipe" });
}

function includeArgs() {
  return [
    `-I${join(repositoryRoot, "defold/defold_hermes/include")}`,
    "-isystem",
    join(sdkRoot, "sdk/include"),
    "-isystem",
    join(sdkRoot, "include"),
    `-I${join(repositoryRoot, "upstream/hermes/API/jsi")}`,
    '-DDLIB_LOG_DOMAIN="deherm"',
  ];
}

test("enum-value policy contains codec recipes, not Defold revision facts", async () => {
  const content = await readFile(
    join(repositoryRoot, "packages/bindings/overrides/dmsdk-enum-value-bindings.json"),
    "utf8",
  );
  assert.doesNotMatch(content, /"entries"|dmsdk:|dmBuffer|dmGraphics|dmLog|dmSound|comp_gui|expected/u);
});

test("enum-value discovery comes from ABI roles and revision semantics, not tranche labels", async () => {
  const [ir, shapes] = await Promise.all([
    readFile(join(repositoryRoot, "packages/bindings/generated/defold-sdk-ir.json"), "utf8").then(JSON.parse),
    readFile(join(repositoryRoot, "packages/bindings/generated/defold-dmsdk-abi-shapes.json"), "utf8").then(JSON.parse),
  ]);
  const declarations = new Map(ir.declarations.map((declaration) => [declaration.id, declaration]));
  const inferred = shapes.rows
    .map((row) => ({
      row,
      semantics: inferEnumValueSemantics(declarations.get(row.id), { ...row, tranche: "ignored" }),
    }))
    .filter(({ semantics }) => semantics);
  assert.equal(inferred.length, 10);
  assert.deepEqual(
    inferred
      .filter(({ semantics }) => semantics.capabilityBlocker)
      .map(({ semantics }) => semantics.capabilityBlocker)
      .sort(),
    [
      "engine-lifecycle-capability-required",
      "extension-registry-capability-required",
      "extension-registry-capability-required",
    ],
  );
});

test("enum-value generator is byte deterministic", async () => {
  const output = await mkdtemp(join(tmpdir(), "deherm-dmsdk-enum-value-"));
  try {
    run(process.execPath, ["scripts/generate-dmsdk-enum-value-bindings.mjs", "--out-root", output]);
    const report = JSON.parse(await readFile(reportPath, "utf8"));
    for (const artifact of [...report.artifacts, "packages/bindings/generated/defold-dmsdk-enum-value-bindings.json"]) {
      assert.equal(
        await readFile(join(output, artifact), "utf8"),
        await readFile(join(repositoryRoot, artifact), "utf8"),
        artifact,
      );
    }
    run(process.execPath, ["scripts/generate-dmsdk-enum-value-bindings.mjs", "--out-root", output, "--check"]);
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});

test("all ten mechanically discovered enum-value candidates have an honest disposition", async () => {
  const report = JSON.parse(await readFile(reportPath, "utf8"));
  assert.deepEqual(report.coverage, {
    baselineRuntimePending: 1361,
    previouslyEmittedScalar: 26,
    discovered: 10,
    emitted: 7,
    blocked: 3,
    hostRuntimeVerified: 4,
    engineContextPending: 3,
    remainingWithoutGeneratedAdapters: 1328,
  });
  assert.equal(new Set(report.declarations.map(({ id }) => id)).size, 10);
  assert.equal(new Set(report.declarations.filter(({ emitted }) => emitted).map(({ bindingId }) => bindingId)).size, 7);
  assert.ok(report.declarations.every(({ patternDecision }) => patternDecision === "value.enum-domain-direct"));
  assert.ok(
    report.declarations.every(
      ({ semanticEvidence }) => semanticEvidence.source === "revision-ir-abi+public-documentation",
    ),
  );
  assert.deepEqual(
    report.declarations
      .filter(({ emitted }) => !emitted)
      .map(({ blocker }) => blocker)
      .sort(),
    [
      "engine-lifecycle-capability-required",
      "extension-registry-capability-required",
      "extension-registry-capability-required",
    ],
  );
  assert.equal(Object.keys(report.artifactHashes).length, report.artifacts.length);
  for (const digest of [...Object.values(report.sourceHashes), ...Object.values(report.artifactHashes)])
    assert.match(digest, /^[a-f0-9]{64}$/);
});

test("every emitted C++ and JSI translation unit compiles against the complete pinned packaged SDK", async () => {
  const report = JSON.parse(await readFile(reportPath, "utf8"));
  const output = await mkdtemp(join(tmpdir(), "deherm-dmsdk-enum-objects-"));
  try {
    const sources = report.artifacts.filter((path) => path.endsWith(".cpp"));
    for (const [index, source] of sources.entries()) {
      run(compiler, [
        "-std=c++17",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-pedantic",
        ...includeArgs(),
        "-c",
        source,
        "-o",
        join(output, `${index}.o`),
      ]);
    }
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});

test("C ABI links to the packaged dmSDK and host-safe routes execute with zero warmed allocations", async (context) => {
  if (process.platform !== "darwin" || process.arch !== "arm64") {
    context.skip(
      `pinned packaged-library runtime harness requires arm64-macos, got ${process.arch}-${process.platform}`,
    );
    return;
  }
  const output = await mkdtemp(join(tmpdir(), "deherm-dmsdk-enum-host-"));
  try {
    const cObject = join(output, "c-caller.o");
    run(cCompiler, [
      "-std=c11",
      "-Wall",
      "-Wextra",
      "-Werror",
      "-pedantic",
      `-I${join(repositoryRoot, "defold/defold_hermes/include")}`,
      "-c",
      "native/dmsdk_enum_c_header_test.c",
      "-o",
      cObject,
    ]);
    const libraryArgs = [
      join(sdkRoot, "lib/arm64-macos/libdlib.a"),
      join(sdkRoot, "lib/arm64-macos/libprofile_null.a"),
      "-framework",
      "CoreFoundation",
      "-framework",
      "Foundation",
      "-framework",
      "Security",
    ];
    const cExecutable = join(output, "c-abi");
    run(compiler, [
      "-std=c++17",
      ...includeArgs(),
      "defold/defold_hermes/src/generated_dmsdk_enum_value_buffer.cpp",
      cObject,
      ...libraryArgs,
      "-o",
      cExecutable,
    ]);
    run(cExecutable, []);

    const executable = join(output, "host-runtime");
    run(compiler, [
      "-std=c++17",
      "-Wall",
      "-Wextra",
      "-Werror",
      "-pedantic",
      ...includeArgs(),
      "defold/defold_hermes/src/generated_dmsdk_enum_value_buffer.cpp",
      "defold/defold_hermes/src/generated_dmsdk_enum_value_log.cpp",
      "defold/defold_hermes/src/generated_dmsdk_enum_value_runtime.cpp",
      "native/dmsdk_enum_pending_stubs.cpp",
      "native/dmsdk_enum_host_test.cpp",
      ...libraryArgs,
      "-o",
      executable,
    ]);
    run(executable, []);
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});

test("generated glue contains no heap ownership primitive", async () => {
  const report = JSON.parse(await readFile(reportPath, "utf8"));
  for (const source of report.artifacts.filter((path) => path.endsWith(".cpp"))) {
    const content = await readFile(join(repositoryRoot, source), "utf8");
    assert.doesNotMatch(content, /\b(?:new|delete|malloc|calloc|realloc|free)\b/, source);
  }
});

test("standalone enum linking follows evolving recipe entries without a handwritten symbol inventory", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "deherm-enum-stub-evolution-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const facts = JSON.parse(
    await readFile(
      new URL("../packages/bindings/generated/defold-dmsdk-enum-value-recipe-facts.json", import.meta.url),
      "utf8",
    ),
  );
  await mkdir(join(directory, "defold_hermes"));
  for (let revision = 0; revision < 8; revision += 1) {
    facts.entries.push({
      id: facts.entries.length,
      declaration: { id: `fixture:${revision}`, name: `Fixture::Added${revision}` },
      group: { name: `fixture_${revision}` },
      wrapper: `deherm_dmsdk_enum_fixture_${revision}`,
      result: { kind: revision % 2 ? "u32" : "void" },
      parameters: [],
    });
    const generated = renderDmSdkEnumValueOutputs(facts);
    await writeFile(join(directory, "defold_hermes/generated_dmsdk_enum_value.h"), generated.header);
    await writeFile(join(directory, "defold_hermes/generated_dmsdk_enum_value_runtime.h"), generated.runtimeHeader);
    await writeFile(join(directory, "runtime.cpp"), generated.runtime);
    await writeFile(join(directory, "stubs.cpp"), renderDmSdkEnumRuntimeLinkStubs(facts));
    await writeFile(
      join(directory, "main.cpp"),
      `#include <defold_hermes/generated_dmsdk_enum_value_runtime.h>\nint main(){return deherm_dmsdk_enum_count()==${facts.entries.length}?0:1;}\n`,
    );
    const binary = join(directory, `enum-${revision}${process.platform === "win32" ? ".exe" : ""}`);
    execFileSync(
      process.env.CXX || "clang++",
      [
        "-std=c++17",
        "-I",
        directory,
        join(directory, "runtime.cpp"),
        join(directory, "stubs.cpp"),
        join(directory, "main.cpp"),
        "-o",
        binary,
      ],
      { stdio: "pipe" },
    );
    execFileSync(binary, [], { stdio: "pipe" });
  }
});
