import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import { generate, loadGenerationInputs } from "../scripts/generate-script-value-bindings.mjs";
import { generateScriptValueRealEngineProbes } from "../scripts/generate-script-value-real-engine-probes.mjs";
import {
  guiNodeUserdataCapability,
  parseCanonicalLuaRegistrationSurface,
} from "../scripts/lib/defold-lua-structural-capabilities.mjs";
import { stableBindingId } from "../scripts/lib/binding-identity.mjs";
import { sourceContainsCppTokens } from "../packages/compiler/src/script-value-binding-operation-templates.mjs";

test("C++ operation evidence tolerates formatting but preserves token semantics", () => {
  const anchor = "Matrix4::rotationX((float) luaL_checknumber(L, 1))";
  assert.ok(
    sourceContainsCppTokens("PushResult(L, Matrix4 :: rotationX((float)/* radians */luaL_checknumber(L,1)));", anchor),
  );
  for (const [source, expected] of [
    ["// f(x)", "f(x)"],
    ['"f(x)"', "f(x)"],
    ["other_f(x)", "f(x)"],
    ["foobar", "foo bar"],
    ["a + +b", "a++b"],
    ['f("a b")', 'f("ab")'],
    ['R"tag(f(x))tag"', "f(x)"],
  ])
    assert.equal(sourceContainsCppTokens(source, expected), false, source);
  assert.ok(sourceContainsCppTokens('f("a b")', 'f ( "a b" )'));
});

const root = new URL("../", import.meta.url);

test("Defold value and handle bindings are deterministic structured descriptors", async () => {
  execFileSync(process.execPath, ["scripts/generate-script-value-bindings.mjs", "--check"], {
    cwd: root,
    stdio: "pipe",
  });
  const report = JSON.parse(
    await readFile(new URL("packages/bindings/generated/defold-script-value-bindings.json", root), "utf8"),
  );
  const nativeSource = await readFile(
    new URL("defold/defold_hermes/src/generated_script_value_bindings.cpp", root),
    "utf8",
  );
  assert.equal(report.bindingCount, 78);
  assert.equal(report.callShapeCount, 236);
  const familyBindings = report.bindings.filter(({ generatedFamily }) => generatedFamily === "gui-node-setters");
  assert.equal(familyBindings.length, 39);
  const vmathFamily = report.bindings.filter(({ generatedFamily }) => generatedFamily === "vmath-fixed-pod");
  assert.equal(vmathFamily.length, 11);
  assert.equal(
    vmathFamily.reduce((count, binding) => count + binding.implementedCallShapes.length, 0),
    14,
  );
  const matrixFamily = report.bindings.filter(({ generatedFamily }) => generatedFamily === "vmath-matrix4");
  assert.equal(matrixFamily.length, 14);
  assert.equal(
    matrixFamily.reduce((count, binding) => count + binding.implementedCallShapes.length, 0),
    16,
  );
  assert.deepEqual(
    report.bindings
      .filter(({ generatedFamily }) => !generatedFamily)
      .map(({ id }) => id)
      .sort(),
    [
      "script:factory.create",
      "script:go.delete",
      "script:go.get_position",
      "script:go.set_position",
      "script:go.set_rotation",
      "script:gui.get_node",
      "script:gui.set_text",
      "script:hash",
      "script:msg.post",
      "script:vmath.length",
      "script:vmath.normalize",
      "script:vmath.quat",
      "script:vmath.quat_rotation_z",
      "script:vmath.vector3",
    ],
  );
  const vector3 = report.bindings.find(({ id }) => id === "script:vmath.vector3");
  assert.deepEqual(vector3.callShapes, [[], ["Number"], ["Vector3"], ["Number", "Number", "Number"]]);
  const quaternion = report.bindings.find(({ id }) => id === "script:vmath.quat");
  assert.deepEqual(quaternion.callShapes, [[], ["Quaternion"], ["Number", "Number", "Number", "Number"]]);
  const hash = report.bindings.find(({ id }) => id === "script:hash");
  assert.deepEqual(hash.callShapes, [["String"]]);
  assert.equal(hash.resultCodec, "Hash");
  assert.deepEqual(hash.operation, {
    template: "hash-string",
    parameters: {
      algorithm: "dmHashBuffer64",
      termination: "nul-or-length",
      coercionPolicy: "documented-string-only",
    },
  });
  assert.deepEqual(report.operationTemplateVocabulary, [
    "hash-string",
    "value-constructor",
    "value-unary",
    "quaternion-axis-rotation",
    "vmath-fixed-pod",
    "vmath-matrix4",
    "current-instance-transform-get",
    "current-instance-transform-set",
    "message-post",
    "factory-spawn",
    "game-object-delete",
    "gui-node-lookup",
    "gui-node-text-set",
    "gui-node-setter",
  ]);
  assert.deepEqual(report.bindings.find(({ id }) => id === "script:gui.set_color").implementedCallShapes, [
    ["Node", "Vector3"],
    ["Node", "Vector4"],
  ]);
  assert.deepEqual(report.bindings.find(({ id }) => id === "script:gui.set_parent").implementedCallShapes, [
    ["Node"],
    ["Node", "Node"],
    ["Node", "Node", "Boolean"],
  ]);
  const guiNode = report.bindings.find(({ id }) => id === "script:gui.get_node");
  assert.deepEqual(guiNode.structuralCapabilities.registration, {
    route: "gui.get_node",
    module: "gui",
    cFunction: "LuaGetNode",
    sourcePath: "gui/src/gui_script.cpp",
    registrationArray: "Gui_methods",
    registrationLine: 4986,
  });
  assert.equal(guiNode.structuralCapabilities.context.capability.evidence, "registered-instance-userdata-check");
  assert.equal(guiNode.structuralCapabilities.userdata.kind, "full-userdata");
  assert.equal(guiNode.structuralCapabilities.userdata.metatable, "NODE_PROXY_TYPE_NAME");
  assert.deepEqual(guiNode.structuralCapabilities.userdata.metamethods, ["__index", "__newindex", "__eq"]);
  assert.deepEqual(report.bindings.find(({ id }) => id === "script:gui.set_material").implementedCallShapes, [
    ["Node", "String"],
    ["Node", "Hash"],
  ]);
  const factory = report.bindings.find(({ id }) => id === "script:factory.create");
  assert.equal(factory.structuralCapabilities.operation.replayBoundary.transport, "registered-lua-call");
  assert.equal(
    report.bindings.find(({ id }) => id === "script:msg.post").structuralCapabilities.operation.replayBoundary.context,
    "current-script-sender-url",
  );
  assert.equal(
    report.bindings.find(({ id }) => id === "script:gui.set_text").structuralCapabilities.operation.transportedHandle
      .sceneIdentity,
    true,
  );
  assert.ok(
    factory.implementedCallShapes.some((shape) => JSON.stringify(shape) === JSON.stringify(["String", "Vector3"])),
  );
  assert.ok(
    factory.implementedCallShapes.some(
      (shape) => JSON.stringify(shape) === JSON.stringify(["String", "Vector3", "Nil", "Table"]),
    ),
  );
  assert.ok(
    factory.implementedCallShapes.some(
      (shape) => JSON.stringify(shape) === JSON.stringify(["Hash", "Nil", "Nil", "Nil", "Vector3"]),
    ),
  );
  assert.equal(
    familyBindings.every(({ operation }) => operation.template === "gui-node-setter"),
    true,
  );
  assert.deepEqual(report.bindings.find(({ id }) => id === "script:vmath.euler_to_quat").implementedCallShapes, [
    ["Vector3"],
    ["Number", "Number", "Number"],
  ]);
  assert.match(nativeSource, /constexpr bool kBindingAllowsUniversalFallback\[\]/);
  assert.match(nativeSource, /if \(kBindingAllowsUniversalFallback\[binding\]\) return DispatchStatus::kMissing;/);
  assert.equal(report.bindings.find(({ id }) => id === "script:go.delete").unhandledShapePolicy, "universal-fallback");
  assert.equal(report.bindings.find(({ id }) => id === "script:vmath.euler_to_quat").unhandledShapePolicy, "error");
  assert.deepEqual(report.bindings.find(({ id }) => id === "script:vmath.length_sqr").implementedCallShapes, [
    ["Vector3"],
    ["Vector4"],
    ["Quaternion"],
  ]);
  assert.equal(
    vmathFamily.every(
      ({ operation }) => operation.template === "vmath-fixed-pod" && operation.parameters.normalization === "none",
    ),
    true,
  );
  assert.equal(
    vmathFamily.every(
      ({ generatedProbe }) => generatedProbe?.key.startsWith("vmath-fixed-pod.") && generatedProbe.expectation,
    ),
    true,
  );
  assert.equal(
    matrixFamily.every(
      ({ operation, generatedProbe, targetSupport }) =>
        operation.template === "vmath-matrix4" &&
        operation.parameters.layout === "column-major-16-float32" &&
        operation.parameters.storage === "generation-checked-frame-arena" &&
        generatedProbe?.state === "planned" &&
        // The Matrix4 lane has no Emscripten primitive C ABI of its own, so the
        // browser reaches these routes through the universal transport instead.
        targetSupport.html5BrowserHost.status === "generated-executable" &&
        targetSupport.html5BrowserHost.backend === "universal-direct-memory-transport",
    ),
    true,
  );
  assert.deepEqual(report.bindings.find(({ id }) => id === "script:vmath.matrix4_compose").implementedCallShapes, [
    ["Vector3", "Quaternion", "Vector3"],
    ["Vector4", "Quaternion", "Vector3"],
  ]);
  assert.deepEqual(report.bindings.find(({ id }) => id === "script:vmath.matrix4_translation").implementedCallShapes, [
    ["Vector3"],
    ["Vector4"],
  ]);
  assert.equal(
    report.sourceEvidence.some(
      ({ path, sha256 }) =>
        path.endsWith("engine/dlib/src/dlib/hash.cpp") &&
        sha256 === "fb3577778af004b43b0585fafb5369bd18b89b0a0aa4b7eb322555ccda9a8c51",
    ),
    true,
  );
  assert.match(report.allocationClaim, /fixed-capacity table staging/i);
  assert.match(report.allocationClaim, /reverse-hash table/i);
  assert.equal(
    report.bindings.find(({ id }) => id === "script:hash").targetSupport.html5BrowserHost.status,
    "generated-executable",
  );
  // Only the primitive hash template has its own Emscripten C ABI. Every other
  // route in this family is declared executable in the browser through the
  // universal direct-memory transport, never through this family's lane.
  assert.equal(
    report.bindings
      .filter(({ id }) => id !== "script:hash")
      .every(
        ({ targetSupport }) =>
          targetSupport.html5BrowserHost.status === "generated-executable" &&
          targetSupport.html5BrowserHost.backend === "universal-direct-memory-transport",
      ),
    true,
  );
});

test("GUI node structural capability preserves irrelevant body edits and withdraws on metatable loss", async () => {
  const fixture = await loadGenerationInputs();
  const guiInputIndex = fixture.inputs.findIndex((input) =>
    JSON.parse(input.definitionText).bindings.some(({ id }) => id === "script:gui.get_node"),
  );
  assert.notEqual(guiInputIndex, -1);
  const original = fixture.inputs[guiInputIndex];
  const surface = parseCanonicalLuaRegistrationSurface(original.registrationSurfaceText);
  const originalCapability = guiNodeUserdataCapability(surface, original.sourceText, {
    returns: ["node"],
  });
  assert.ok(originalCapability);

  const renamed = [...fixture.inputs];
  renamed[guiInputIndex] = {
    ...original,
    sourceText: original.sourceText.replaceAll("node_proxy", "proxy"),
  };
  const preserved = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, renamed).report,
  ).bindings.find(({ id }) => id === "script:gui.get_node");
  assert.deepEqual(preserved.structuralCapabilities, originalCapability);

  const withdrawn = [...fixture.inputs];
  withdrawn[guiInputIndex] = {
    ...original,
    sourceText: original.sourceText.replace("lua_setmetatable(L, -2);", ""),
  };
  assert.equal(
    guiNodeUserdataCapability(surface, withdrawn[guiInputIndex].sourceText, { returns: ["node"] }),
    null,
    "a full-userdata return without the registered type metatable is not a Node capability",
  );
  const commentedOutTypeCheck = [...fixture.inputs];
  commentedOutTypeCheck[guiInputIndex] = {
    ...original,
    sourceText: original.sourceText.replace(
      "dmScript::CheckUserType(L, index, NODE_PROXY_TYPE_HASH, 0)",
      "lua_touserdata(L, index) /* dmScript::CheckUserType(L, index, NODE_PROXY_TYPE_HASH, 0) */",
    ),
  };
  assert.notEqual(commentedOutTypeCheck[guiInputIndex].sourceText, original.sourceText);
  assert.equal(
    guiNodeUserdataCapability(surface, commentedOutTypeCheck[guiInputIndex].sourceText, { returns: ["node"] }),
    null,
    "a commented-out userdata type check is not structural evidence",
  );
  const previousRevision = process.env.DEHERM_DERIVED_REVISION;
  const previousAudit = process.env.DEHERM_REVISION_AUDIT;
  const auditDirectory = await mkdtemp(path.join(tmpdir(), "deherm-gui-node-capability-"));
  process.env.DEHERM_DERIVED_REVISION = JSON.parse(fixture.irText).defoldRevision;
  process.env.DEHERM_REVISION_AUDIT = path.join(auditDirectory, "audit.ndjson");
  try {
    const generated = JSON.parse(
      generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, withdrawn).report,
    );
    assert.equal(
      generated.bindings.some(({ id }) => id === "script:gui.get_node"),
      false,
    );
    assert.equal(
      JSON.parse(fixture.irText).functions.some(({ id }) => id === "script:gui.get_node"),
      true,
      "withdrawal removes only the optimization recipe; the authoritative API route remains",
    );
    const commentedOutReport = JSON.parse(
      generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, commentedOutTypeCheck).report,
    );
    assert.equal(
      commentedOutReport.bindings.some(({ id }) => id === "script:gui.get_node"),
      false,
    );
    assert.equal(
      commentedOutReport.bindings.some(({ id }) => id === "script:gui.set_text"),
      false,
    );
  } finally {
    if (previousRevision === undefined) delete process.env.DEHERM_DERIVED_REVISION;
    else process.env.DEHERM_DERIVED_REVISION = previousRevision;
    if (previousAudit === undefined) delete process.env.DEHERM_REVISION_AUDIT;
    else process.env.DEHERM_REVISION_AUDIT = previousAudit;
    await rm(auditDirectory, { recursive: true, force: true });
  }
});

test("structured replay survives private body changes and withdraws when registration proof disappears", async () => {
  const fixture = await loadGenerationInputs();
  const renamed = fixture.inputs.map((input) => {
    const source = JSON.parse(input.definitionText).source;
    let sourceText = input.sourceText;
    if (source.endsWith("script_factory.cpp")) {
      sourceText = sourceText
        .replaceAll("FactoryComp_Create", "SpawnFactoryInstance")
        .replaceAll("CompFactorySpawn", "SpawnThroughBackend")
        .replaceAll("PropertyContainerCreateFromLua", "DecodeSpawnProperties")
        .replaceAll("Properties of size", "Property payload size");
    } else if (source.endsWith("script_msg.cpp")) {
      sourceText = sourceText
        .replaceAll("Msg_Post", "PostRegisteredMessage")
        .replaceAll("ResolveURL", "ResolveMessageEndpoints")
        .replaceAll("Could not send message", "Message queue rejected payload");
    } else if (source.endsWith("gui_script.cpp")) {
      sourceText = sourceText
        .replaceAll("LuaGetNode", "LookupRegisteredNode")
        .replaceAll("LuaSetText", "ReplaceRegisteredNodeText")
        .replaceAll("GuiScriptInstance_Check", "CheckedGuiSceneFromState")
        .replaceAll("NodeProxy_Check", "CheckedNodeUserdata")
        .replaceAll("LuaCheckNodeInternal", "CheckedInternalNode")
        .replaceAll("InternalNode", "GuiNodeStorage")
        .replaceAll("int index", "int slot")
        .replaceAll("(L, index", "(L, slot")
        .replaceAll("m_Scene", "scene_storage")
        .replaceAll("strdup", "CopyNodeText")
        .replaceAll("free", "ReleaseNodeText")
        .replaceAll("No such node", "Unknown GUI identity");
    }
    return { ...input, sourceText };
  });
  const surface = JSON.parse(renamed[0].registrationSurfaceText);
  const callableNames = new Map([
    ["factory.create", "SpawnFactoryInstance"],
    ["msg.post", "PostRegisteredMessage"],
    ["gui.get_node", "LookupRegisteredNode"],
    ["gui.set_text", "ReplaceRegisteredNodeText"],
  ]);
  for (const route of surface.targets["defold-engine-box2d-v3"].routes) {
    if (callableNames.has(route.name)) route.cFunction = callableNames.get(route.name);
  }
  const registrationSurfaceText = JSON.stringify(surface);
  for (const input of renamed) input.registrationSurfaceText = registrationSurfaceText;
  const preserved = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, renamed).report,
  );
  for (const id of ["script:factory.create", "script:msg.post", "script:gui.get_node", "script:gui.set_text"]) {
    assert.ok(
      preserved.bindings.some((binding) => binding.id === id),
      `${id} survives private spelling changes`,
    );
  }

  const withdrawn = structuredClone(fixture.inputs);
  const missingSurface = JSON.parse(withdrawn[0].registrationSurfaceText);
  missingSurface.targets["defold-engine-box2d-v3"].routes.find(({ name }) => name === "msg.post").cFunction =
    "MissingRegisteredMessageCallable";
  for (const input of withdrawn) input.registrationSurfaceText = JSON.stringify(missingSurface);
  const previousRevision = process.env.DEHERM_DERIVED_REVISION;
  const previousAudit = process.env.DEHERM_REVISION_AUDIT;
  const auditDirectory = await mkdtemp(path.join(tmpdir(), "deherm-structured-replay-capability-"));
  process.env.DEHERM_DERIVED_REVISION = JSON.parse(fixture.irText).defoldRevision;
  process.env.DEHERM_REVISION_AUDIT = path.join(auditDirectory, "audit.ndjson");
  try {
    const report = JSON.parse(
      generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, withdrawn).report,
    );
    assert.equal(
      report.bindings.some(({ id }) => id === "script:msg.post"),
      false,
    );
    assert.ok(report.bindings.some(({ id }) => id === "script:factory.create"));
    assert.ok(JSON.parse(fixture.irText).functions.some(({ id }) => id === "script:msg.post"));

    const lostSceneIdentity = fixture.inputs.map((input) => {
      const source = JSON.parse(input.definitionText).source;
      return source.endsWith("gui_script.cpp")
        ? {
            ...input,
            sourceText: input.sourceText.replace(
              "if (np->m_Scene != GetScene(L))",
              "if (NodeSceneRelationWasRemoved(L))",
            ),
          }
        : input;
    });
    const lostSceneReport = JSON.parse(
      generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, lostSceneIdentity).report,
    );
    assert.equal(
      lostSceneReport.bindings.some(({ id }) => id === "script:gui.set_text"),
      false,
    );
    assert.ok(lostSceneReport.bindings.some(({ id }) => id === "script:gui.get_node"));
    assert.ok(JSON.parse(fixture.irText).functions.some(({ id }) => id === "script:gui.set_text"));
  } finally {
    if (previousRevision === undefined) delete process.env.DEHERM_DERIVED_REVISION;
    else process.env.DEHERM_DERIVED_REVISION = previousRevision;
    if (previousAudit === undefined) delete process.env.DEHERM_REVISION_AUDIT;
    else process.env.DEHERM_REVISION_AUDIT = previousAudit;
    await rm(auditDirectory, { recursive: true, force: true });
  }
});

test("generated value families consume canonical registration identity, not source spelling", async () => {
  const fixture = await loadGenerationInputs();
  const vmathInputIndex = fixture.inputs.findIndex(
    ({ definitionText }) => JSON.parse(definitionText).source === "engine/script/src/script_vmath.cpp",
  );
  assert.notEqual(vmathInputIndex, -1);
  const original = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, fixture.inputs).report,
  );
  const respelled = [...fixture.inputs];
  respelled[vmathInputIndex] = {
    ...respelled[vmathInputIndex],
    sourceText: respelled[vmathInputIndex].sourceText.replace('{"cross", Cross}', '{  "cross" , Cross  }'),
  };
  const preserved = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, respelled).report,
  );
  assert.deepEqual(
    preserved.bindings.find(({ id }) => id === "script:vmath.cross"),
    original.bindings.find(({ id }) => id === "script:vmath.cross"),
  );

  // Registration discovery and both operation-evidence checks must agree:
  // Defold's closure conversion also removed whitespace after this cast.
  const reformatted = structuredClone(fixture.inputs);
  const before = reformatted[vmathInputIndex].sourceText;
  reformatted[vmathInputIndex].sourceText = before.replace(
    "Matrix4::rotationX((float) luaL_checknumber(L, 1))",
    "Matrix4 :: rotationX((float)/* radians */luaL_checknumber(L,1))",
  );
  assert.notEqual(reformatted[vmathInputIndex].sourceText, before);
  const reformattedReport = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, reformatted).report,
  );
  assert.deepEqual(
    reformattedReport.bindings.find(({ id }) => id === "script:vmath.matrix4_rotation_x"),
    original.bindings.find(({ id }) => id === "script:vmath.matrix4_rotation_x"),
  );

  const changedRegistration = structuredClone(fixture.inputs);
  const surface = JSON.parse(changedRegistration[vmathInputIndex].registrationSurfaceText);
  surface.targets["defold-engine-box2d-v3"].routes.find(({ name }) => name === "vmath.cross").registration.path =
    "script/src/registration_moved.cpp";
  for (const input of changedRegistration) input.registrationSurfaceText = JSON.stringify(surface);
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, changedRegistration),
    /no pinned vmath methods registration was found/,
  );
});

test("generated value implementation stays POD-native and fail-closed", async () => {
  const [source, types, generator, targetSupport, arena, jsiBridge] = await Promise.all([
    readFile(new URL("defold/defold_hermes/src/generated_script_value_bindings.cpp", root), "utf8"),
    readFile(new URL("packages/sdk/src/generated/script/types.ts", root), "utf8"),
    readFile(new URL("scripts/generate-script-value-bindings.mjs", root), "utf8"),
    readFile(new URL("packages/sdk/src/generated/script/value-target-support.ts", root), "utf8"),
    readFile(new URL("defold/defold_hermes/include/defold_hermes/script_matrix4_arena.hpp", root), "utf8"),
    readFile(new URL("defold/defold_hermes/src/script_jsi_bridge.cpp", root), "utf8"),
  ]);
  assert.match(source, /Defold value arguments do not match a generated call shape/);
  assert.match(source, /dmVMath::Normalize/);
  assert.match(source, /dmHashBuffer64/);
  assert.match(source, /matrix4Elements/);
  assert.match(source, /elements\[column \* 4 \+ row\] = value\.getElem\(column, row\)/);
  assert.match(source, /Matrix4 frame arena is exhausted/);
  assert.match(source, /input\.length \? std::memchr\(bytes, 0, input\.length\) : nullptr/);
  assert.match(source, /while \(count != 0\)[\s\S]*kStableIds\[index\] < stableId/);
  assert.doesNotMatch(source, /for \(size_t index = 0; index < kBindingCount; \+\+index\)/);
  assert.doesNotMatch(source, /lua_newuserdata|luaL_ref|new\s|malloc/);
  assert.doesNotMatch(generator, /binding\.id\s*===/);
  assert.match(types, /defoldValueBrand: unique symbol/);
  assert.match(types, /\[defoldValueBrand\]: "vector3"/);
  assert.match(types, /\[defoldValueBrand\]: "quaternion"/);
  // The specialized POD lane is native-only, but every one of its routes still
  // reaches the browser through the generated universal direct-memory provider,
  // so this family's browser gate carries no route. The browser blockers that
  // remain are machine-derived by the universal generator.
  assert.doesNotMatch(targetSupport, /is not executable in the HTML5 browser host/);
  assert.match(targetSupport, /if \(target !== "html5-browser-host"\) return;/);
  assert.match(arena, /struct alignas\(16\) ScriptMatrix4Arena/);
  assert.match(arena, /value\.data != &slot/);
  assert.match(arena, /generation != slot\.generation/);
  assert.match(arena, /for \(uint32_t index = mark; index < used; \+\+index\) bump/);
  assert.doesNotMatch(arena, /new\s|malloc|vector</);
  assert.match(jsiBridge, /array\.size\(runtime\) == 16/);
  assert.match(jsiBridge, /frame\.matrix4Arena = &slot->matrix4Arena/);
  assert.match(jsiBridge, /slot_->matrix4Arena\.rewind\(0\)/);
});

function mutateBinding(inputs, id, mutate) {
  let found = false;
  const updated = inputs.map((input) => {
    const definition = JSON.parse(input.definitionText);
    const binding = definition.bindings.find((candidate) => candidate.id === id);
    if (!binding) return input;
    found = true;
    mutate(binding);
    return { ...input, definitionText: `${JSON.stringify(definition, null, 2)}\n` };
  });
  assert.equal(found, true, `missing fixture binding ${id}`);
  return updated;
}

function mutateFamily(inputs, familyId, mutate) {
  let found = false;
  const updated = inputs.map((input) => {
    const definition = JSON.parse(input.definitionText);
    const family = definition.families?.find((candidate) => candidate.id === familyId);
    if (!family) return input;
    found = true;
    mutate(family);
    return { ...input, definitionText: `${JSON.stringify(definition, null, 2)}\n` };
  });
  assert.equal(found, true, `missing fixture family ${familyId}`);
  return updated;
}

test("value operation templates fail closed for unknown and mismatched metadata", async () => {
  const fixture = await loadGenerationInputs();
  const unknown = mutateBinding(fixture.inputs, "script:vmath.vector3", (binding) => {
    binding.operation.template = "agent-invented-native-code";
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, unknown),
    /script:vmath\.vector3: unknown operation template agent-invented-native-code/,
  );

  const mismatched = mutateBinding(fixture.inputs, "script:vmath.vector3", (binding) => {
    binding.operation = { template: "quaternion-axis-rotation", parameters: { axis: "z" } };
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, mismatched),
    /quaternion-axis-rotation parameters require implemented call shapes/,
  );

  const unreviewedParameters = mutateBinding(fixture.inputs, "script:vmath.vector3", (binding) => {
    binding.operation.parameters.scalarSplat = false;
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, unreviewedParameters),
    /parameters do not match reviewed value-constructor template/,
  );

  const wrongSourceFunction = mutateBinding(fixture.inputs, "script:vmath.normalize", (binding) => {
    binding.sourceSymbol = "Length";
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, wrongSourceFunction),
    /value-unary source anchor .*Normalize/,
  );

  const unregisteredDelete = fixture.inputs.map((input) => {
    const definition = JSON.parse(input.definitionText);
    if (!definition.bindings.some(({ id }) => id === "script:go.delete")) return input;
    return {
      ...input,
      sourceText: input.sourceText.replace(
        '{"delete",                  Script_Delete}',
        '{"removed_delete",          Script_Delete}',
      ),
    };
  });
  assert.doesNotThrow(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, unregisteredDelete),
    "the canonical registration surface, not a second source regex, owns registration identity",
  );

  const wrongDeleteShape = mutateBinding(fixture.inputs, "script:go.delete", (binding) => {
    binding.implementedCallShapes = [[], ["Url"]];
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, wrongDeleteShape),
    /game-object-delete parameters require implemented call shapes \[\[\],\["Hash"\]\]/,
  );

  const wrongDeleteResult = mutateBinding(fixture.inputs, "script:go.delete", (binding) => {
    binding.resultCodec = "Hash";
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, wrongDeleteResult),
    /reviewed result codec Hash differs from pinned IR None/,
  );

  const missingHashEvidence = fixture.inputs.map((input) => {
    const definition = JSON.parse(input.definitionText);
    if (!definition.bindings.some(({ id }) => id === "script:hash")) return input;
    delete definition.additionalSourceEvidence;
    return { ...input, definitionText: `${JSON.stringify(definition, null, 2)}\n`, additionalSources: [] };
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, missingHashEvidence),
    /hash-string requires pinned dmHashString64 implementation evidence/,
  );

  const wrongMessageBound = mutateBinding(fixture.inputs, "script:msg.post", (binding) => {
    binding.operation.parameters.maxPayloadBytes = 4096;
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, wrongMessageBound),
    /parameters do not match reviewed message-post template/,
  );

  const wrongNodePolicy = mutateBinding(fixture.inputs, "script:gui.get_node", (binding) => {
    binding.operation.parameters.handlePolicy = "raw-pointer";
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, wrongNodePolicy),
    /parameters do not match reviewed gui-node-lookup template/,
  );

  const missingVmathChecks = fixture.inputs.map((input) => {
    const definition = JSON.parse(input.definitionText);
    if (!definition.bindings.some(({ id }) => id === "script:vmath.length")) return input;
    delete definition.additionalSourceEvidence;
    return { ...input, definitionText: `${JSON.stringify(definition, null, 2)}\n`, additionalSources: [] };
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, missingVmathChecks),
    /requires pinned Defold component validation evidence/,
  );

  const wrongFamilyCount = mutateFamily(fixture.inputs, "gui-node-setters", (family) => {
    family.selector.expectedRouteCount = 38;
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, wrongFamilyCount),
    /gui-node-setters family metadata is not the reviewed finite selector/,
  );

  const missingEnumCodec = mutateFamily(fixture.inputs, "gui-node-setters", (family) => {
    delete family.selector.typeCodecs["gui.PIVOT"];
  });
  const baseline = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, fixture.inputs).report,
  );
  const codecChanged = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, missingEnumCodec).report,
  );
  assert.equal(
    codecChanged.bindings.some(({ id }) => id === "script:gui.set_pivot"),
    false,
  );
  assert.deepEqual(
    codecChanged.bindings.map(({ id }) => id),
    baseline.bindings.filter(({ id }) => id !== "script:gui.set_pivot").map(({ id }) => id),
  );

  const wrongVmathCount = mutateFamily(fixture.inputs, "vmath-fixed-pod", (family) => {
    family.selector.expectedRouteCount = 10;
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, wrongVmathCount),
    /vmath-fixed-pod family metadata is not the reviewed finite selector/,
  );

  const staleVmathTerminal = mutateFamily(fixture.inputs, "vmath-fixed-pod", (family) => {
    family.selector.terminalOperations.find(({ operator }) => operator === "vector3-cross").sourceAnchor =
      "dmVMath::CrossReviewedByAnAgent";
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, staleVmathTerminal),
    /script:vmath\.cross: expected exactly one reviewed vmath terminal operation, found 0/,
  );

  const widenedEuler = mutateFamily(fixture.inputs, "vmath-fixed-pod", (family) => {
    family.selector.terminalOperations
      .find(({ operator }) => operator === "euler-to-quaternion")
      .implementedCallShapes.push(["Number", "Number"]);
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, widenedEuler),
    /vmath-fixed-pod parameters require implemented call shapes/,
  );

  const reclassifiedPatterns = JSON.parse(fixture.patternsText);
  reclassifiedPatterns.bindings.find(({ id }) => id === "script:vmath.cross").loweringFamily = "scalar";
  const reclassified = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, `${JSON.stringify(reclassifiedPatterns)}\n`, fixture.inputs)
      .report,
  );
  assert.equal(
    reclassified.bindings.some(({ id }) => id === "script:vmath.cross"),
    false,
  );
  assert.deepEqual(
    reclassified.bindings.map(({ id }) => id),
    baseline.bindings.filter(({ id }) => id !== "script:vmath.cross").map(({ id }) => id),
  );

  const wrongMatrixCount = mutateFamily(fixture.inputs, "vmath-matrix4", (family) => {
    family.selector.expectedCallShapeCount = 15;
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, wrongMatrixCount),
    /vmath-matrix4 family metadata is not the reviewed finite selector/,
  );

  const staleMatrixTerminal = mutateFamily(fixture.inputs, "vmath-matrix4", (family) => {
    family.selector.terminalOperations.find(({ id }) => id === "script:vmath.inv").sourceAnchor =
      "dmVMath::InverseReviewedByAnAgent";
  });
  assert.throws(
    () => generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, staleMatrixTerminal),
    /script:vmath\.inv: invalid or stale reviewed Matrix4 terminal operation/,
  );
});

test("game-object transform specialization follows semantic calls across Defold collection ABI changes", async () => {
  const fixture = await loadGenerationInputs();
  const inputs = fixture.inputs.map((input) => {
    const definition = JSON.parse(input.definitionText);
    if (!definition.bindings.some(({ id }) => id === "script:go.get_position")) return input;
    const sourceText = input.sourceText
      .replace(
        "Instance* instance = ResolveInstance(L, 1);",
        "Collection* collection;\n        Instance* instance = ResolveInstance(L, 1, &collection);",
      )
      .replace("dmGameObject::GetPosition(instance)", "dmGameObject::GetPosition(collection, instance)")
      .replace(
        "Instance* instance = ResolveInstance(L, 2);\n        dmVMath::Vector3* v",
        "Collection* collection;\n        Instance* instance = ResolveInstance(L, 2, &collection);\n        dmVMath::Vector3* v",
      )
      .replace(
        "dmGameObject::SetPosition(instance, dmVMath::Point3(*v))",
        "dmGameObject::SetPosition(collection, instance, dmVMath::Point3(*v))",
      )
      .replace(
        "Instance* instance = ResolveInstance(L, 2);\n        dmVMath::Quat* q",
        "Collection* collection;\n        Instance* instance = ResolveInstance(L, 2, &collection);\n        dmVMath::Quat* q",
      )
      .replace("dmGameObject::SetRotation(instance, *q)", "dmGameObject::SetRotation(collection, instance, *q)")
      .replace(
        "if (receiver.m_Socket != dmGameObject::GetMessageSocket(i->m_Instance->m_Collection->m_HCollection))",
        "if (receiver.m_Socket != dmGameObject::GetMessageSocket(hcollection))",
      )
      .replace(
        "// Resolve argument #1 url\n        dmGameObject::HInstance instance = ResolveInstance(L, 1);\n        if(dmGameObject::IsBone(instance))",
        "// Resolve argument #1 url\n        Collection* collection;\n        Instance* instance = ResolveGameObjectForDeleteVNext(L, 1, &collection);\n        if(dmGameObject::IsBone(instance))",
      )
      .replace(
        "dmGameObject::HCollection collection = instance->m_Collection->m_HCollection;\n        dmGameObject::Delete(collection, instance, recursive);",
        "dmGameObject::Delete(collection, instance, recursive);",
      );
    return { ...input, sourceText };
  });

  const generated = JSON.parse(
    generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, inputs).report,
  );
  for (const id of ["script:go.delete", "script:go.get_position", "script:go.set_position", "script:go.set_rotation"]) {
    assert.ok(
      generated.bindings.some((binding) => binding.id === id),
      `${id} should retain its specialization`,
    );
  }
});

test("declared revisions withdraw stale fast paths instead of aborting universal generation", async () => {
  const fixture = await loadGenerationInputs();
  const ir = JSON.parse(fixture.irText);
  const inputs = fixture.inputs.map((input) => {
    const definition = JSON.parse(input.definitionText);
    if (!definition.bindings.some(({ id }) => id === "script:hash")) return input;
    return { ...input, sourceText: input.sourceText.replace("luaL_checkstring(L, 1)", "luaL_optstring(L, 1, 0)") };
  });
  const previousRevision = process.env.DEHERM_DERIVED_REVISION;
  const previousAudit = process.env.DEHERM_REVISION_AUDIT;
  const auditDirectory = await mkdtemp(path.join(tmpdir(), "deherm-value-specialization-"));
  process.env.DEHERM_DERIVED_REVISION = ir.defoldRevision;
  process.env.DEHERM_REVISION_AUDIT = path.join(auditDirectory, "audit.ndjson");
  try {
    const generated = JSON.parse(
      generate(fixture.irText, fixture.scalarDispatchText, fixture.patternsText, inputs).report,
    );
    assert.ok(
      ir.functions.some(({ id }) => id === "script:hash"),
      "the authoritative route remains present",
    );
    assert.ok(!generated.bindings.some(({ id }) => id === "script:hash"), "only the stale specialization is withdrawn");
  } finally {
    if (previousRevision === undefined) delete process.env.DEHERM_DERIVED_REVISION;
    else process.env.DEHERM_DERIVED_REVISION = previousRevision;
    if (previousAudit === undefined) delete process.env.DEHERM_REVISION_AUDIT;
    else process.env.DEHERM_REVISION_AUDIT = previousAudit;
    await rm(auditDirectory, { recursive: true, force: true });
  }
});

test("value generation rejects numeric stable-ID overlap with scalar dispatch", async () => {
  const fixture = await loadGenerationInputs();
  const scalar = JSON.parse(fixture.scalarDispatchText);
  scalar.bindings[0].stableId = stableBindingId("script:hash");
  assert.throws(
    () => generate(fixture.irText, `${JSON.stringify(scalar)}\n`, fixture.patternsText, fixture.inputs),
    /script:hash: stable ID collides with scalar binding/,
  );
});

test("every generated value binding has a deterministic packaged-engine probe disposition", async () => {
  execFileSync(process.execPath, ["scripts/generate-script-value-real-engine-probes.mjs", "--check"], {
    cwd: root,
    stdio: "pipe",
  });
  const [report, bindings] = await Promise.all([
    readFile(new URL("packages/bindings/generated/defold-script-value-real-engine-probes.json", root), "utf8").then(
      JSON.parse,
    ),
    readFile(new URL("packages/bindings/generated/defold-script-value-bindings.json", root), "utf8").then(JSON.parse),
  ]);
  assert.equal(report.target, "arm64-macos-dynamic-hermes");
  assert.equal(report.uniqueBindingCount, bindings.bindingCount);
  // One binding may carry several probes: every implemented call shape of an
  // addressed route is probed separately, so dispositions exceed bindings.
  assert.equal(report.routeDispositionCount, report.probeCount + report.plannedFamilyProbeCount);
  assert.equal(new Set([...report.probes, ...report.plannedProbes].map(({ id }) => id)).size, bindings.bindingCount);
  assert.equal(report.probeCount, 49);
  assert.equal(report.generatedProbeCount, 25);
  assert.equal(report.instrumentedProbeCount, 30);
  assert.equal(report.explicitPlannedProbeCount, 19);
  assert.equal(report.plannedFamilyProbeCount, 39);
  assert.equal(report.plannedProbeCount, 58);
  assert.equal(
    report.probes.every(({ expectedMarker }) => expectedMarker.endsWith(":ok")),
    true,
  );
  const source = await readFile(
    new URL("examples/runtime-smoke/src/generated/script-value-real-engine-probes.ts", root),
    "utf8",
  );
  assert.match(source, /Math\.abs\(result_3\.x - 0\.6\) <= 0\.000001/);
  assert.match(source, /vmath\.quatRotationZ\(3\.141592653589793\)/);
  assert.match(source, /defold\.hash\("my_hash"\)/);
  assert.match(source, /BigInt\("0xa2bc06d97f580aab"\)/);
  assert.match(source, /go\.setPosition\(vmath\.vector3\(13, 21, 34\)\)/);
  assert.match(source, /go\.setRotation\(vmath\.quat\(0, 0, 0\.7071067811865476, 0\.7071067811865476\)\)/);
  assert.doesNotMatch(source, /msg\.post\("\.", "deherm_probe_message"\)/);
  assert.doesNotMatch(source, /factory\.create\("#probe_factory"\)/);
  assert.doesNotMatch(source, /gui\.setText\(gui\.getNode\("status"\), "DEHERM_PROBE_TEXT"\)/);
  assert.equal(
    report.probes.filter(({ state }) => state === "planned").every(({ reason }) => reason.length > 0),
    true,
  );
  assert.equal(
    report.plannedProbes.every(({ state, expectedMarker }) => state === "planned-only" && expectedMarker === undefined),
    true,
  );
  assert.deepEqual(report.plannedProbes.find(({ id }) => id === "script:gui.set_parent").implementedCallShapes, [
    ["Node"],
    ["Node", "Node"],
    ["Node", "Node", "Boolean"],
  ]);
  assert.deepEqual(report.probes.find(({ id }) => id === "script:vmath.euler_to_quat").callShape, ["Vector3"]);
  assert.match(source, /vmath\.eulerToQuat\(vmath\.vector3\(0, 0, 90\)\)/);
  assert.match(source, /vmath\.project\(vmath\.vector3\(1, 1, 0\), vmath\.vector3\(2, 0, 0\)\)/);
});

test("value probes reject unimplemented overloads and marker aliases", async () => {
  const [probeText, bindingsText] = await Promise.all([
    readFile(new URL("packages/bindings/probes/defold-script-value-real-engine-probes.json", root), "utf8"),
    readFile(new URL("packages/bindings/generated/defold-script-value-bindings.json", root), "utf8"),
  ]);
  const addressed = JSON.parse(probeText);
  // One trailing address is an implemented shape; two are not.
  addressed.probes.find(({ id }) => id === "script:go.set_position").arguments.push("other_go", "another_go");
  assert.throws(
    () => generateScriptValueRealEngineProbes(`${JSON.stringify(addressed)}\n`, bindingsText),
    /do not match an implemented call shape/,
  );

  const aliased = JSON.parse(probeText);
  aliased.probes.find(({ id }) => id === "script:go.set_position").expectation.marker =
    "DEBUG:SCRIPT: script-value:go.set_rotation.current:ok";
  assert.throws(
    () => generateScriptValueRealEngineProbes(`${JSON.stringify(aliased)}\n`, bindingsText),
    /marker must be derived from the probe key/,
  );

  const missingFamilyRecipe = JSON.parse(probeText);
  missingFamilyRecipe.plannedFamilyRecipes = [];
  assert.throws(
    () => generateScriptValueRealEngineProbes(`${JSON.stringify(missingFamilyRecipe)}\n`, bindingsText),
    /Every generated value binding requires a real-engine probe/,
  );

  const mismatchedFamilyContext = JSON.parse(probeText);
  mismatchedFamilyContext.plannedFamilyRecipes[0].context = "active-script-instance";
  assert.throws(
    () => generateScriptValueRealEngineProbes(`${JSON.stringify(mismatchedFamilyContext)}\n`, bindingsText),
    /planned family context active-script-instance does not match generated route context/,
  );

  const invalidGeneratedFixture = JSON.parse(bindingsText);
  invalidGeneratedFixture.bindings.find(({ id }) => id === "script:vmath.cross").generatedProbe.arguments = [
    { codec: "Quaternion", components: [0, 0, 0, 1] },
  ];
  assert.throws(
    () => generateScriptValueRealEngineProbes(probeText, `${JSON.stringify(invalidGeneratedFixture)}\n`),
    /argument codecs \["Quaternion"\] do not match an implemented call shape/,
  );

  const changedInstrumentedSemantics = JSON.parse(probeText);
  changedInstrumentedSemantics.probes.find(({ id }) => id === "script:vmath.length").expectation.value = 6;
  const changed = generateScriptValueRealEngineProbes(
    `${JSON.stringify(changedInstrumentedSemantics)}\n`,
    bindingsText,
  );
  const baseline = JSON.parse(generateScriptValueRealEngineProbes(probeText, bindingsText).report);
  const report = JSON.parse(changed.report);
  assert.notEqual(report.expectedInputMarker, baseline.expectedInputMarker);
  assert.equal(report.instrumentedSemanticSha256, report.expectedInputMarker.split(":").at(-1));
  assert.ok(changed.typescript.includes(report.expectedInputMarker.replace("INFO:DEFOLD_HERMES: ", "")));
  assert.deepEqual(
    report.probes.map(({ id }) => id),
    baseline.probes.map(({ id }) => id),
  );
});
