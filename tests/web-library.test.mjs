import assert from "node:assert/strict";
import { build } from "esbuild";
import path from "node:path";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

import { renderWebRuntimeVariant } from "../packages/cli/src/toolchains.mjs";
import { renderDmSdkScalarOutputs } from "../packages/compiler/src/dmsdk-scalar-output-emitter.mjs";

const extensionBootstrapSource = await readFile(
  new URL("../defold/defold_hermes/lib/web/library_defold_hermes.js", import.meta.url),
  "utf8",
);

test("release web runtime stripping preserves the surrounding source layout", () => {
  const source = [
    "var value = {",
    "  live: true,",
    "  /* DEHERM_DEBUG_SNAPSHOT_BEGIN */",
    "  debug: 1,",
    "  /* DEHERM_DEBUG_SNAPSHOT_END */",
    "  next: true",
    "};",
    "",
  ].join("\n");
  assert.equal(
    renderWebRuntimeVariant(source, "release"),
    ["var value = {", "  live: true,", "  next: true", "};", ""].join("\n"),
  );
});

test("browser bootstrap installs the generated universal script provider", () => {
  assert.match(extensionBootstrapSource, /["']\$DEFOLD_HERMES_SCRIPT_UNIVERSAL["']/);
  assert.match(extensionBootstrapSource, /__defoldScriptBridgeV1 = DEFOLD_HERMES_SCRIPT_UNIVERSAL\.install\(\)/);
  assert.doesNotMatch(extensionBootstrapSource, /__defoldScriptBridgeV1 = DEFOLD_HERMES_SCRIPT_BRIDGE\.install\(\)/);
});

async function loadLibrary(options = {}) {
  const source = renderWebRuntimeVariant(
    await readFile(new URL("../packages/cli/templates/web-runtime/library_defold_hermes.js", import.meta.url), "utf8"),
    "debug",
  );
  const componentSource = renderWebRuntimeVariant(
    await readFile(new URL("../packages/cli/templates/web-runtime/component_bridge.js", import.meta.url), "utf8"),
    "debug",
  );
  const logs = [];
  const record =
    (level) =>
    (...parts) =>
      logs.push({ level, text: parts.join(" ") });
  const context = vm.createContext({
    console: options.captureConsole ? { log: record("log"), warn: record("warn"), error: record("error") } : console,
    performance: { now: () => 0, memory: options.memory },
    UTF8ToString: () => options.bundleSource ?? "void 0",
    stringToUTF8: () => {},
    autoAddDeps() {},
    addToLibrary() {},
  });
  vm.runInContext(source, context, { filename: "library_defold_hermes.js" });
  vm.runInContext(componentSource, context, { filename: "component_bridge.js" });
  const library = context.LibraryDefoldHermes;
  context.DEFOLD_HERMES_WEB_CALLBACKS = library.$DEFOLD_HERMES_WEB_CALLBACKS;
  context.DEFOLD_HERMES_BRIDGE = library.$DEFOLD_HERMES_BRIDGE;
  // The component pool is a peer library in the same Emscripten link, so the
  // bridge reaches it as a bare global exactly as it does in a real build.
  context.DEFOLD_HERMES_COMPONENTS = context.LibraryDefoldHermesComponents.$DEFOLD_HERMES_COMPONENTS;
  context.DEFOLD_HERMES_SCRIPT_UNIVERSAL = { install: () => ({ call() {} }) };
  context.DEFOLD_HERMES_GENERATED_MODULES = { install: () => ({}) };
  return { context, library, logs };
}

test("web callback reset invalidates handles across runtime reloads", async () => {
  const { context } = await loadLibrary();
  const callbacks = context.DEFOLD_HERMES_WEB_CALLBACKS;
  const stale = callbacks.acquire(() => {});
  callbacks.reset();
  const current = callbacks.acquire(() => {});

  assert.equal(stale.slot, current.slot);
  assert.notEqual(stale.runtime, current.runtime);
  assert.equal(callbacks.resolve(stale), null);
  assert.equal(typeof callbacks.resolve(current), "function");
});

test("web reset disposes the generated universal scratch pool", async () => {
  const { context } = await loadLibrary();
  let disposals = 0;
  context.DEFOLD_HERMES_SCRIPT_UNIVERSAL = {
    dispose() {
      ++disposals;
    },
  };
  context.DEFOLD_HERMES_BRIDGE.reset();
  assert.equal(disposals, 1);
});

test("web finalization cleans roots and callbacks when the app hook throws", async () => {
  const { context } = await loadLibrary();
  const callbacks = context.DEFOLD_HERMES_WEB_CALLBACKS;
  const bridge = context.DEFOLD_HERMES_BRIDGE;
  const callback = callbacks.acquire(() => {});
  const error = new Error("final failed");

  bridge.app = {
    final() {
      throw error;
    },
  };
  context.__defoldAppV1 = bridge.app;
  context.__defoldHostV1 = {};
  context.__defoldModulesV1 = {};

  assert.throws(() => bridge.finalize(), /final failed/);
  assert.equal(bridge.app, null);
  assert.equal(context.__defoldAppV1, undefined);
  assert.equal(context.__defoldHostV1, undefined);
  assert.equal(context.__defoldModulesV1, undefined);
  assert.equal(callbacks.resolve(callback), null);
});

test("web callback storage enforces the same fixed capacity as native", async () => {
  const { context } = await loadLibrary();
  const callbacks = context.DEFOLD_HERMES_WEB_CALLBACKS;
  callbacks.capacity = 2;
  callbacks.acquire(() => {});
  callbacks.acquire(() => {});
  assert.throws(() => callbacks.acquire(() => {}), /pool is exhausted/);
});

test("generated web bindings execute the timer lifecycle through real callback hooks", async () => {
  const { context, library } = await loadLibrary();
  const source = await readFile(
    new URL("../defold/defold_hermes/lib/web/generated_modules.js", import.meta.url),
    "utf8",
  );
  const verification = JSON.parse(
    await readFile(
      new URL("../packages/bindings/generated/defold-script-special-call-verification.json", import.meta.url),
      "utf8",
    ),
  );
  const vectors = new Map(verification.separateModules.map((vector) => [vector.function, vector]));
  const scenario = verification.scenarios.find(({ module }) => module === "Timer");
  const calls = [];
  const timers = new Map();
  let nextHandle = scenario.firstHandle;
  context._defold_hermes_lua_timer_delay = (...args) => {
    calls.push({ function: "delay", args });
    const handle = nextHandle++;
    timers.set(handle, {
      repeating: args[1] !== 0,
      callback: { runtime: args[2], slot: args[3], generation: args[4], type: args[5] },
    });
    return handle;
  };
  context._defold_hermes_lua_timer_cancel = (handle) => {
    calls.push({ function: "cancel", args: [handle] });
    const timer = timers.get(handle);
    if (!timer) return 0;
    library.defoldHermesWebReleaseCallback(
      timer.callback.runtime,
      timer.callback.slot,
      timer.callback.generation,
      timer.callback.type,
    );
    timers.delete(handle);
    return 1;
  };
  context._defold_hermes_lua_timer_trigger = (handle) => {
    calls.push({ function: "trigger", args: [handle] });
    const timer = timers.get(handle);
    if (!timer) return 0;
    const invoked = library.defoldHermesWebInvokeCallback(
      timer.callback.runtime,
      timer.callback.slot,
      timer.callback.generation,
      timer.callback.type,
      handle,
      scenario.elapsed,
    );
    if (!timer.repeating) {
      library.defoldHermesWebReleaseCallback(
        timer.callback.runtime,
        timer.callback.slot,
        timer.callback.generation,
        timer.callback.type,
      );
      timers.delete(handle);
    }
    return invoked;
  };
  context.DEFOLD_HERMES_DMSDK_SCALAR = { install: () => ({ call() {} }) };
  const universal = { catalogSha256: "0".repeat(64), abi: {}, recipes: [], call() {} };
  context.DEFOLD_HERMES_DMSDK_UNIVERSAL = universal;
  vm.runInContext(source, context, { filename: "generated_modules.js" });

  const modules = context.LibraryDefoldHermesGeneratedModules.$DEFOLD_HERMES_GENERATED_MODULES.install();
  const callbackEvents = [];
  const callback = (handle, elapsed) => callbackEvents.push({ handle, elapsed });
  const oneShot = modules.Timer.delay(scenario.delay, false, callback);
  assert.equal(oneShot, scenario.firstHandle);
  assert.equal(calls[0].args[0], scenario.delay);
  assert.equal(calls[0].args[1], 0);
  assert.equal(calls[0].args.length, vectors.get("delay").cAbiArguments.length);
  const callbackHandle = {
    runtime: calls[0].args[2],
    slot: calls[0].args[3],
    generation: calls[0].args[4],
    type: calls[0].args[5],
  };
  assert.equal(context.DEFOLD_HERMES_WEB_CALLBACKS.resolve(callbackHandle), callback);
  assert.equal(modules.Timer.trigger(oneShot), true);
  assert.deepEqual(callbackEvents, [{ handle: scenario.firstHandle, elapsed: scenario.elapsed }]);
  assert.equal(context.DEFOLD_HERMES_WEB_CALLBACKS.resolve(callbackHandle), null);

  const repeating = modules.Timer.delay(scenario.delay, true, callback);
  assert.equal(repeating, scenario.secondHandle);
  const repeatingCallback = timers.get(repeating).callback;
  assert.equal(modules.Timer.trigger(repeating), true);
  assert.equal(context.DEFOLD_HERMES_WEB_CALLBACKS.resolve(repeatingCallback), callback);
  assert.equal(modules.Timer.cancel(repeating), true);
  assert.equal(context.DEFOLD_HERMES_WEB_CALLBACKS.resolve(repeatingCallback), null);
  assert.equal(modules.Timer.trigger(repeating), false);
  assert.equal(typeof modules.Timer.cancel(7), "boolean");
  assert.deepEqual(
    calls.map(({ function: name, args }) => [name, args[0]]),
    [
      ["delay", scenario.delay],
      ["trigger", scenario.firstHandle],
      ["delay", scenario.delay],
      ["trigger", scenario.secondHandle],
      ["cancel", scenario.secondHandle],
      ["trigger", scenario.secondHandle],
      ["cancel", 7],
    ],
  );

  let failedHandle;
  context._defold_hermes_lua_timer_delay = (...args) => {
    failedHandle = { runtime: args[2], slot: args[3], generation: args[4], type: args[5] };
    return vectors.get("delay").callbackFailureValue;
  };
  assert.throws(() => modules.Timer.delay(scenario.delay, false, () => {}), /Timer\.delay failed/);
  assert.equal(context.DEFOLD_HERMES_WEB_CALLBACKS.resolve(failedHandle), null);
  assert.equal(modules.DmSdkUniversalRaw, universal);
});

function assertScalarBrowserDispatch(source, declarations) {
  const context = vm.createContext({ autoAddDeps() {}, addToLibrary() {} });
  const calls = [];
  for (const declaration of declarations.filter(({ emitted }) => emitted)) {
    context[`_${declaration.wrapper}`] = (...args) => {
      calls.push({ wrapper: declaration.wrapper, args });
      return declaration.nativeSignature.startsWith("void ") ? undefined : 7;
    };
  }
  vm.runInContext(source, context, { filename: "generated_dmsdk_scalar.js" });
  const library = context.LibraryDefoldHermesDmSdkScalar;
  const bridge = library.$DEFOLD_HERMES_DMSDK_SCALAR.install();
  const browser = declarations.filter(({ policy }) => policy?.browserJsCallable);
  assert.deepEqual(
    Array.from(library.$DEFOLD_HERMES_DMSDK_SCALAR__deps).sort(),
    browser.map(({ wrapper }) => wrapper).sort(),
  );
  for (const declaration of browser) {
    const [, resultType, parameters] = /^(\w+) \((.*)\)$/u.exec(declaration.nativeSignature);
    const types = parameters === "" || parameters === "void" ? [] : parameters.split(/,\s*/u);
    const args = types.map((type, index) =>
      type === "bool" ? index % 2 === 0 : type === "float" ? index + 0.375 : index + 17,
    );
    calls.length = 0;
    const result = bridge.call(declaration.bindingId, ...args);
    assert.deepEqual(calls, [{ wrapper: declaration.wrapper, args }], declaration.symbol);
    assert.equal(result, resultType === "void" ? undefined : resultType === "bool" ? true : 7);
  }
  for (const declaration of declarations.filter(({ emitted, policy }) => emitted && !policy?.browserJsCallable)) {
    calls.length = 0;
    assert.throws(() => bridge.call(declaration.bindingId, 0), /not available in the browser host/);
    assert.deepEqual(calls, []);
  }
  const unknownId = Math.max(-1, ...declarations.map(({ bindingId }) => bindingId ?? -1)) + 1;
  calls.length = 0;
  assert.throws(() => bridge.call(unknownId), /not available in the browser host/);
  assert.deepEqual(calls, []);
}

test("generated browser dmSDK scalar adapter dispatches exactly the revision's eligible bindings", async () => {
  const report = JSON.parse(
    await readFile(new URL("../packages/bindings/generated/defold-dmsdk-scalar-thunks.json", import.meta.url), "utf8"),
  );
  const source = await readFile(
    new URL("../defold/defold_hermes/lib/web/generated_dmsdk_scalar.js", import.meta.url),
    "utf8",
  );
  assertScalarBrowserDispatch(source, report.declarations);
});

test("scalar browser dispatch verification tolerates API growth but detects incorrect routing", () => {
  const signatures = [
    ["float", []],
    ["bool", ["float", "uint32_t"]],
    ["void", ["bool"]],
    ["uint32_t", ["uint16_t", "uint32_t", "float"]],
    ["uint64_t", []],
  ];
  const entries = signatures.map(([returns, types], bindingId) => ({
    bindingId,
    wrapper: `test_scalar_${bindingId}`,
    declaration: {
      id: `test:${bindingId}`,
      name: `test::scalar${bindingId}`,
      type: "function",
      header: "upstream/defold/dmsdk/test.h",
      returns,
      parameters: types.map((type, index) => ({ name: `arg${index}`, type })),
    },
    semantics: { pureValueTransform: true, mayBlock: false },
  }));
  const declarations = entries.map(({ bindingId, wrapper, declaration }) => ({
    bindingId,
    wrapper,
    symbol: declaration.name,
    nativeSignature: `${declaration.returns} (${declaration.parameters.map(({ type }) => type).join(", ")})`,
    emitted: true,
    policy: { browserJsCallable: declaration.returns !== "uint64_t" },
  }));
  const render = (selected) =>
    renderDmSdkScalarOutputs({ schemaVersion: 1, kind: "deherm.recipe.dmsdk-scalar-output", entries: selected })
      .browser;
  assertScalarBrowserDispatch(render(entries.slice(0, 2)), declarations.slice(0, 2));
  const source = render(entries);
  assertScalarBrowserDispatch(source, declarations);
  for (const corrupted of [
    source.replace("case 0:", "case 99:"),
    source.replace("case 0: return _test_scalar_0()", "case 0: return _test_scalar_2()"),
    source.replace("arguments[1], arguments[2]", "arguments[2], arguments[1]"),
    source.replace("!== 0", "=== 0"),
  ]) {
    assert.notEqual(corrupted, source);
    assert.throws(() => assertScalarBrowserDispatch(corrupted, declarations));
  }
});

test("browser script bridge declares helpers, supports bounded stack reentrancy, and restores its Emscripten stack", async () => {
  const source = await readFile(new URL("../defold/defold_hermes/lib/web/script_bridge.js", import.meta.url), "utf8");
  const memory = new ArrayBuffer(256 * 1024);
  const HEAPU8 = new Uint8Array(memory);
  const HEAPU32 = new Uint32Array(memory);
  const HEAPF64 = new Float64Array(memory);
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let stack = 8;
  let nativeCalls = 0;
  let attemptReentry = false;
  let expectedInputString = "hello";
  let bridge;
  const context = vm.createContext({
    HEAPU8,
    HEAPU32,
    HEAPF64,
    autoAddDeps() {},
    addToLibrary() {},
    stackSave: () => stack,
    stackAlloc(size) {
      const result = stack;
      stack = (stack + size + 7) & ~7;
      return result;
    },
    stackRestore(value) {
      stack = value;
    },
    lengthBytesUTF8(value) {
      return encoder.encode(value).length;
    },
    stringToUTF8(value, pointer, capacity) {
      const bytes = encoder.encode(value).subarray(0, capacity - 1);
      HEAPU8.set(bytes, pointer);
      HEAPU8[pointer + bytes.length] = 0;
    },
    UTF8ToString(pointer, length) {
      const end = length === undefined ? HEAPU8.indexOf(0, pointer) : pointer + length;
      return decoder.decode(HEAPU8.subarray(pointer, end));
    },
    _defoldHermesScriptLastError: () => 0,
    _defoldHermesScriptCall(
      stableId,
      count,
      tags,
      handleKinds,
      numbers,
      payloads,
      offsets,
      lengths,
      strings,
      stringDataLength,
      outTag,
      outHandleKind,
      outNumber,
      outPayload,
    ) {
      nativeCalls += 1;
      if (attemptReentry) {
        attemptReentry = false;
        assert.equal(bridge.call(stableId, [12.5, true, "hello"]), 77);
        attemptReentry = true;
      }
      if (stableId === 0xa994c4c0) {
        assert.equal(count, 1);
        assert.equal(HEAPU8[tags], 5);
        assert.equal(HEAPU8[handleKinds], 1);
        assert.equal(HEAPU32[payloads >> 2], 0x89abcdef);
        assert.equal(HEAPU32[(payloads >> 2) + 1], 0x01234567);
        HEAPU8[outTag] = 5;
        HEAPU8[outHandleKind] = 1;
        HEAPU32[outPayload >> 2] = 0x7f580aab;
        HEAPU32[(outPayload >> 2) + 1] = 0xa2bc06d9;
        return 1;
      }
      assert.equal(stableId, 0x12345678);
      assert.equal(count, 3);
      assert.equal(stringDataLength, encoder.encode(expectedInputString).length);
      assert.deepEqual([...HEAPU8.subarray(tags, tags + count)], [3, 2, 4]);
      assert.equal(HEAPF64[numbers >> 3], 12.5);
      assert.equal(HEAPF64[(numbers >> 3) + 1], 1);
      const stringOffset = HEAPU32[(offsets >> 2) + 2];
      const stringLength = HEAPU32[(lengths >> 2) + 2];
      assert.equal(
        decoder.decode(HEAPU8.subarray(strings + stringOffset, strings + stringOffset + stringLength)),
        expectedInputString,
      );
      HEAPU8[outTag] = 3;
      HEAPF64[outNumber >> 3] = 77;
      return 1;
    },
  });
  vm.runInContext(source, context, { filename: "script_bridge.js" });
  assert.deepEqual(
    [...context.LibraryDefoldHermesScriptBridge.$DEFOLD_HERMES_SCRIPT_BRIDGE__deps],
    [
      "defoldHermesScriptCall",
      "defoldHermesScriptLastError",
      "$stackSave",
      "$stackAlloc",
      "$stackRestore",
      "$UTF8ToString",
      "$stringToUTF8",
      "$lengthBytesUTF8",
    ],
  );
  context.DEFOLD_HERMES_SCRIPT_BRIDGE = context.LibraryDefoldHermesScriptBridge.$DEFOLD_HERMES_SCRIPT_BRIDGE;
  bridge = context.DEFOLD_HERMES_SCRIPT_BRIDGE.install();
  assert.equal(bridge.call(0x12345678, [12.5, true, "hello"]), 77);
  assert.equal(nativeCalls, 1);
  assert.equal(stack, 8);
  assert.equal(bridge.call(0xa994c4c0, [0x0123456789abcdefn]), 0xa2bc06d97f580aabn);
  assert.equal(nativeCalls, 2);
  assert.equal(stack, 8);
  attemptReentry = true;
  assert.equal(bridge.call(0x12345678, [12.5, true, "hello"]), 77);
  assert.equal(nativeCalls, 4);
  assert.equal(stack, 8);
  attemptReentry = false;
  expectedInputString = "\ufffdA";
  assert.equal(bridge.call(0x12345678, [12.5, true, "\ud800A"]), 77);
  assert.equal(nativeCalls, 5);
  assert.equal(stack, 8);
  assert.throws(() => bridge.call(1, [{}]), /does not yet support tables/);
  assert.equal(stack, 8);
});

// The browser host's hot-reload transaction. HTML5 has no engine service, so a
// reload arrives through `__defoldHermesDevV1.activate` from the development
// control plane rather than as a Defold resource recreate. What is asserted
// here is the transaction, not the transport: ordering, rollback, component
// rebinding, and the fingerprint acknowledgement the CLI joins back to a build.

function bundle({ fingerprint, init = "", final = "", update = "", components = null }) {
  return `
    globalThis.__DEFOLD_HERMES_BUILD_FINGERPRINT__ = ${JSON.stringify(fingerprint)};
    globalThis.__defoldAppV1 = {
      init() { ${init} },
      update(dt) { ${update} },
      final() { ${final} }
    };
    ${components ? `globalThis.__defoldComponentsV1 = ${components};` : ""}
  `;
}

const fingerprintA = "a".repeat(64);
const fingerprintB = "b".repeat(64);

async function loadedBridge(options = {}) {
  const loaded = await loadLibrary({ captureConsole: true, ...options });
  loaded.context.DEFOLD_HERMES_BRIDGE.load(0, 0);
  return loaded;
}

test("browser activation commits a candidate and acknowledges its exact fingerprint", async () => {
  const marks = [];
  const { context, logs } = await loadedBridge({
    bundleSource: bundle({
      fingerprint: fingerprintA,
      init: "globalThis.mark('a:init')",
      final: "globalThis.mark('a:final')",
    }),
  });
  context.mark = (value) => marks.push(value);
  const bridge = context.DEFOLD_HERMES_BRIDGE;
  bridge.init();

  const result = bridge.activate(
    bundle({
      fingerprint: fingerprintB,
      init: "globalThis.mark('b:init')",
    }),
  );

  assert.equal(result.status, "activated");
  assert.equal(result.fingerprint, fingerprintB);
  assert.equal(result.generation, 2);
  assert.equal(bridge.generation, 2);
  // The candidate initializes before the outgoing generation finalizes, which
  // is what makes a rejected candidate survivable. Native orders it the same way.
  assert.deepEqual(marks, ["a:init", "b:init", "a:final"]);
  assert.ok(
    logs.some(({ text }) =>
      text.includes(
        `DEHERM_EVENT bundle-activated fingerprint=${fingerprintB} resource_generation=2 runtime_id=0 initial=false`,
      ),
    ),
  );
});

test("a browser candidate that throws leaves the running generation active", async () => {
  const marks = [];
  const { context, logs } = await loadedBridge({
    bundleSource: bundle({ fingerprint: fingerprintA, update: "globalThis.mark('a:update')" }),
  });
  context.mark = (value) => marks.push(value);
  const bridge = context.DEFOLD_HERMES_BRIDGE;
  bridge.init();
  const running = bridge.app;

  const result = bridge.activate(
    bundle({
      fingerprint: fingerprintB,
      init: "throw new Error('candidate init failed')",
    }),
  );

  assert.equal(result.status, "rejected");
  assert.match(result.diagnostic, /candidate init failed/);
  assert.equal(bridge.app, running, "the previous generation must still be the active one");
  assert.equal(bridge.generation, 1);
  assert.equal(context.__DEFOLD_HERMES_BUILD_FINGERPRINT__, fingerprintA);
  assert.equal(context.__defoldAppV1, running);
  bridge.update(0.016);
  assert.deepEqual(marks, ["a:update"]);
  // A rejection names the candidate's own fingerprint, so the control plane
  // can tell which pending build was refused rather than only that one was.
  assert.ok(
    logs.some(({ text }) =>
      text.includes(`DEHERM_EVENT bundle-rejected fingerprint=${fingerprintB} resource_generation=2`),
    ),
  );
});

test("a browser candidate without a fingerprint cannot be acknowledged", async () => {
  const { context } = await loadedBridge({ bundleSource: bundle({ fingerprint: fingerprintA }) });
  const bridge = context.DEFOLD_HERMES_BRIDGE;
  const result = bridge.activate("globalThis.__defoldAppV1 = { init() {} };");
  assert.equal(result.status, "rejected");
  assert.match(result.diagnostic, /no build fingerprint/);
  assert.equal(bridge.generation, 1);
});

test("browser activation rebinds live component attachments under their existing identities", async () => {
  const registry = `{
    "player": {
      schemaFingerprint: "schema-1",
      contextKind: "game-object",
      definition: { onReload(self) { self.reloaded = (self.reloaded || 0) + 1; } }
    }
  }`;
  const { context } = await loadedBridge({ bundleSource: bundle({ fingerprint: fingerprintA, components: registry }) });
  const components = context.DEFOLD_HERMES_COMPONENTS;
  const handle = components.attach("player", "schema-1", "game-object");
  components.setProperty(handle.slot, handle.generation, "speed", 4);
  const before = context.__defoldHermesDevV1.componentSnapshot();

  const result = context.DEFOLD_HERMES_BRIDGE.activate(bundle({ fingerprint: fingerprintB, components: registry }));

  assert.equal(result.status, "activated");
  assert.equal(result.reboundComponents, 1);
  const entry = components.resolve(handle.slot, handle.generation);
  assert.equal(entry.self.speed, 4, "the attachment's self table survives the swap");
  assert.equal(entry.self.reloaded, 1, "the new definition's onReload runs once");
  const after = context.__defoldHermesDevV1.componentSnapshot();
  assert.deepEqual(after.instances[0].instanceId, before.instances[0].instanceId);
  assert.equal(after.instances[0].properties[0].value.value, 4);
  assert.ok(after.sequence > before.sequence);
});

test("a component schema change is refused rather than rebound", async () => {
  const registryOf = (schema) => `{
    "player": { schemaFingerprint: ${JSON.stringify(schema)}, contextKind: "game-object", definition: {} }
  }`;
  const { context } = await loadedBridge({
    bundleSource: bundle({ fingerprint: fingerprintA, components: registryOf("schema-1") }),
  });
  const components = context.DEFOLD_HERMES_COMPONENTS;
  const handle = components.attach("player", "schema-1", "game-object");

  const result = context.DEFOLD_HERMES_BRIDGE.activate(
    bundle({ fingerprint: fingerprintB, components: registryOf("schema-2") }),
  );

  assert.equal(result.status, "rejected");
  assert.match(result.diagnostic, /schema fingerprint changed/);
  assert.equal(context.DEFOLD_HERMES_BRIDGE.generation, 1);
  assert.equal(components.resolve(handle.slot, handle.generation).schema, "schema-1");
});

test("browser telemetry reports measured counters and names every gap", async () => {
  const { context } = await loadedBridge({
    bundleSource: bundle({ fingerprint: fingerprintA }),
    memory: { usedJSHeapSize: 4096, totalJSHeapSize: 8192, jsHeapSizeLimit: 65536 },
  });
  context.DEFOLD_HERMES_WEB_CALLBACKS.acquire(() => {});
  context.DEFOLD_HERMES_BRIDGE.update(0.02);

  const telemetry = context.DEFOLD_HERMES_BRIDGE.telemetry();
  assert.equal(telemetry.runtime, "browser");
  assert.equal(telemetry.available.callbackRoots, 1);
  assert.equal(telemetry.available.frameDtMs, 20);
  assert.equal(telemetry.available.jsHeapBytes, 4096);
  assert.equal(telemetry.frames, 1);
  // Every native counter with no browser equivalent is named with its reason;
  // none of them is filled in with a number that means something else.
  for (const counter of ["hermesHeapBytes", "hermesHeapPeakBytes", "luaHandles", "arenaHighWaterBytes"]) {
    assert.equal(typeof telemetry.unavailable[counter], "string", `${counter} must carry a reason`);
  }
});

test("browser component snapshots encode only bounded declared own data properties", async () => {
  const registry = `{
    "player": { schemaFingerprint: "schema-1", contextKind: "game-object", definition: {} }
  }`;
  const { context } = await loadedBridge({
    bundleSource: bundle({ fingerprint: fingerprintA, components: registry }),
  });
  const components = context.DEFOLD_HERMES_COMPONENTS;
  const handle = components.attach("player", "schema-1", "game-object");
  const values = [
    ["nil", null],
    ["enabled", true],
    ["speed", 12.5],
    ["label", "é".repeat(128)],
    ["surrogate", "\ud800"],
    ["hash", 0x1234n],
    [
      "url",
      {
        __dehermUrlV1: true,
        socket: 1n,
        reserved: 2n,
        path: 3n,
        fragment: 0xffffffffffffffffn,
      },
    ],
    ["position", { __dehermValueKind: "vector3", x: 1, y: 2, z: 3 }],
    ["velocity", { __dehermValueKind: "vector3", x: 4, y: 5, z: 6 }],
    ["tint", { __dehermValueKind: "vector4", x: 1, y: 2, z: 3, w: 4 }],
    ["rotation", { __dehermValueKind: "quaternion", x: 0, y: 0, z: 0.5, w: 1 }],
    ["long", "é".repeat(129)],
    ["infinite", Infinity],
    ["unsupported", { arbitrary: true }],
    ["undefinedValue", undefined],
    ["invalidHash", -1n],
    ["invalidUrl", { __dehermUrlV1: true, socket: 1n }],
    ["invalidVector", { __dehermValueKind: "vector3", x: 1, y: Infinity, z: 3 }],
    ["functionValue", () => {}],
  ];
  for (const [name, value] of values) {
    components.setProperty(handle.slot, handle.generation, name, value);
  }
  let getterReads = 0;
  components.setProperty(handle.slot, handle.generation, "accessor", 1);
  const self = components.resolve(handle.slot, handle.generation).self;
  Object.defineProperty(self, "accessor", {
    get() {
      getterReads += 1;
      return 9;
    },
  });
  components.setProperty(handle.slot, handle.generation, "missing", 1);
  delete self.missing;
  Object.setPrototypeOf(self, { missing: 99 });
  let proxyDescriptorReads = 0;
  self.position = new Proxy(self.position, {
    getOwnPropertyDescriptor(target, name) {
      proxyDescriptorReads += 1;
      return Reflect.getOwnPropertyDescriptor(target, name);
    },
  });

  // The sampler captured the intrinsic before application code could replace
  // it. If it reached this poisoned method, the snapshot would throw.
  vm.runInContext(
    `
    globalThis.__snapshotPrototypeRuns = 0;
    Object.getOwnPropertyDescriptor = function() { throw new Error('poisoned'); };
    Object.defineProperty(Object.prototype, 'socket', {
      configurable: true,
      get() { globalThis.__snapshotPrototypeRuns += 1; return 'poisoned'; },
      set() { globalThis.__snapshotPrototypeRuns += 1; }
    });
    Object.defineProperty(Array.prototype, '0', {
      configurable: true,
      set() { globalThis.__snapshotPrototypeRuns += 1; }
    });
    Function.prototype.call = function() {
      globalThis.__snapshotPrototypeRuns += 1;
      throw new Error('poisoned Function.prototype.call');
    };
    globalThis.__snapshotBigIntRuns = 0;
    globalThis.BigInt = function() {
      globalThis.__snapshotBigIntRuns += 1;
      throw new Error('poisoned BigInt');
    };
  `,
    context,
  );
  const snapshot = context.__defoldHermesDevV1.componentSnapshot();

  assert.equal(snapshot.schemaVersion, 1);
  assert.equal(snapshot.type, "component-snapshot");
  assert.equal(snapshot.runtimeId, 1);
  assert.equal(snapshot.sequence, 1);
  assert.equal(typeof snapshot.sampledAt, "number");
  assert.equal(snapshot.complete, true, "unavailable values are not structural omissions");
  assert.deepEqual(JSON.parse(JSON.stringify(snapshot.omitted)), { instances: 0, properties: 0 });
  assert.equal(snapshot.instances.length, 1);
  const instance = snapshot.instances[0];
  assert.deepEqual(instance.instanceId, handle);
  assert.equal(instance.componentId, "player");
  assert.equal(instance.schemaFingerprint, "schema-1");
  assert.equal(instance.contextKind, "game-object");
  assert.equal(
    components.snapshotInstanceByteLength(instance),
    new TextEncoder().encode(JSON.stringify(instance)).length,
    "manual instance accounting must exactly match serialized UTF-8 bytes",
  );
  const properties = Object.fromEntries(instance.properties.map(({ name, value }) => [name, value]));
  assert.deepEqual(JSON.parse(JSON.stringify(properties.nil)), { kind: "nil" });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.enabled)), { kind: "boolean", value: true });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.speed)), { kind: "number", value: 12.5 });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.label)), { kind: "string", value: "é".repeat(128) });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.surrogate)), { kind: "string", value: "�" });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.hash)), { kind: "hash", value: "0000000000001234" });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.url)), {
    kind: "url",
    socket: "0000000000000001",
    reserved: "0000000000000002",
    path: "0000000000000003",
    fragment: "ffffffffffffffff",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.position)), {
    kind: "unavailable",
    reason: "untrusted-structured-value",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.velocity)), { kind: "vector3", value: [4, 5, 6] });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.tint)), { kind: "vector4", value: [1, 2, 3, 4] });
  assert.deepEqual(JSON.parse(JSON.stringify(properties.rotation)), { kind: "quaternion", value: [0, 0, 0.5, 1] });
  const unavailableReasons = {
    long: "string-too-long",
    infinite: "non-finite-number",
    unsupported: "unsupported-object",
    undefinedValue: "undefined",
    invalidHash: "bigint-out-of-range",
    invalidUrl: "invalid-url",
    invalidVector: "invalid-vector",
    functionValue: "unsupported-type",
    accessor: "accessor-property",
    missing: "missing-own-property",
  };
  for (const name of Object.keys(unavailableReasons)) {
    assert.equal(properties[name].kind, "unavailable", `${name} must fail closed`);
    assert.equal(properties[name].reason, unavailableReasons[name]);
  }
  assert.equal(getterReads, 0, "sampling must not invoke accessors");
  assert.equal(proxyDescriptorReads, 0, "sampling must reject replacement Proxies before reflection");
  assert.equal(
    context.__snapshotPrototypeRuns,
    0,
    "snapshot construction must not invoke authored Object, Array, or Function prototype hooks",
  );
  assert.equal(
    context.__snapshotBigIntRuns,
    0,
    "snapshot encoding must use captured bigint bounds rather than the authored global BigInt",
  );

  const entry = components.resolve(handle.slot, handle.generation);
  const rootsToRelease = ["velocity", "tint", "rotation"];
  entry.self.velocity.retainedGraph = { payload: Array.from({ length: 64 }, () => "retained") };
  entry.self.tint.retainedGraph = { payload: Array.from({ length: 64 }, () => "retained") };
  entry.self.rotation.retainedGraph = { payload: Array.from({ length: 64 }, () => "retained") };
  entry.self.velocity = 7;
  delete entry.self.tint;
  Object.defineProperty(entry.self, "rotation", {
    configurable: true,
    get() {
      getterReads += 1;
      return null;
    },
  });
  context.__defoldHermesDevV1.componentSnapshot();
  for (const name of rootsToRelease) {
    const index = entry.declaredProperties.indexOf(name);
    assert.equal(
      entry.trustedPropertyObjects[index],
      null,
      `${name} must release its trusted structured root when authored state stops referencing it`,
    );
  }
  assert.equal(getterReads, 0, "root release must not invoke a replacement accessor");
});

test("browser component snapshots retain at most 32 declarations and clear them on detach", async () => {
  const registry = `{
    "player": { schemaFingerprint: "schema-1", contextKind: "game-object", definition: {} }
  }`;
  const { context } = await loadedBridge({
    bundleSource: bundle({ fingerprint: fingerprintA, components: registry }),
  });
  const components = context.DEFOLD_HERMES_COMPONENTS;
  components.capacity = 1;
  const first = components.attach("player", "schema-1", "game-object");
  for (let index = 0; index < 33; ++index) {
    components.setProperty(first.slot, first.generation, `property${index}`, index);
  }
  components.setProperty(first.slot, first.generation, "property32", 3200);
  const bounded = context.__defoldHermesDevV1.componentSnapshot();
  assert.equal(bounded.instances[0].properties.length, 32);
  assert.deepEqual(JSON.parse(JSON.stringify(bounded.omitted)), { instances: 0, properties: 1 });
  assert.equal(bounded.complete, false);

  components.detach(first.slot, first.generation);
  const empty = context.__defoldHermesDevV1.componentSnapshot();
  assert.equal(empty.instances.length, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(empty.omitted)), { instances: 0, properties: 0 });
  const second = components.attach("player", "schema-1", "game-object");
  components.setProperty(second.slot, second.generation, "fresh", 7);
  const reused = context.__defoldHermesDevV1.componentSnapshot();
  assert.equal(reused.instances[0].instanceId.slot, first.slot);
  assert.notEqual(reused.instances[0].instanceId.generation, first.generation);
  assert.deepEqual(
    [...reused.instances[0].properties].map(({ name }) => name),
    ["fresh"],
  );
});

test("browser component snapshot frames omit whole instances at 512 KiB", async () => {
  const registry = `{
    "player": { schemaFingerprint: "schema-1", contextKind: "game-object", definition: {} }
  }`;
  const { context } = await loadedBridge({
    bundleSource: bundle({ fingerprint: fingerprintA, components: registry }),
  });
  const components = context.DEFOLD_HERMES_COMPONENTS;
  for (let index = 0; index < components.capacity; ++index) {
    const handle = components.attach("player", "schema-1", "game-object");
    for (let property = 0; property < 4; ++property) {
      components.setProperty(handle.slot, handle.generation, `label${property}`, "é".repeat(128));
    }
  }
  vm.runInContext(
    `
    globalThis.__snapshotToJSONReads = 0;
    Object.defineProperty(Object.prototype, "toJSON", { configurable: true, get() {
      globalThis.__snapshotToJSONReads += 1;
      return function() { return {}; };
    }});
  `,
    context,
  );
  const snapshot = context.__defoldHermesDevV1.componentSnapshot();
  assert.equal(context.__snapshotToJSONReads, 0, "snapshot sizing must not consult application prototypes");
  vm.runInContext("delete Object.prototype.toJSON", context);
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot)).length;
  assert.ok(bytes <= 512 * 1024, `snapshot frame used ${bytes} bytes`);
  assert.ok(snapshot.omitted.instances > 0);
  assert.equal(snapshot.complete, false);
  assert.equal(snapshot.instances.length + snapshot.omitted.instances, components.capacity);
  for (let index = 0; index < snapshot.instances.length; ++index) {
    assert.equal(snapshot.instances[index].instanceId.slot, index, "instances stay in deterministic slot order");
    assert.equal(snapshot.instances[index].properties.length, 4, "an included instance is never partial");
  }
});

test("navigation reset removes the development entry point and clears component snapshots", async () => {
  const registry = `{
    "player": { schemaFingerprint: "schema-1", contextKind: "game-object", definition: {} }
  }`;
  const { context } = await loadedBridge({
    bundleSource: bundle({ fingerprint: fingerprintA, components: registry }),
  });
  assert.equal(typeof context.__defoldHermesDevV1.activate, "function");
  assert.equal(typeof context.__defoldHermesDevV1.telemetry, "function");
  assert.equal(typeof context.__defoldHermesDevV1.componentSnapshot, "function");
  const handle = context.DEFOLD_HERMES_COMPONENTS.attach("player", "schema-1", "game-object");
  context.DEFOLD_HERMES_COMPONENTS.setProperty(handle.slot, handle.generation, "health", 10);
  assert.equal(context.__defoldHermesDevV1.componentSnapshot().instances.length, 1);
  context.DEFOLD_HERMES_BRIDGE.finalize();
  assert.equal(context.__defoldHermesDevV1, undefined);
  assert.equal(context.DEFOLD_HERMES_COMPONENTS.slots, null);

  context.DEFOLD_HERMES_BRIDGE.load(0, 0);
  const navigated = context.__defoldHermesDevV1.componentSnapshot();
  assert.equal(navigated.runtimeId, 2);
  assert.equal(navigated.sequence, 1);
  assert.equal(navigated.instances.length, 0);
});

test("class factories share live snapshot state and refresh HMR behavior on the browser host", async () => {
  const { context } = await loadedBridge({ bundleSource: bundle({ fingerprint: fingerprintA, components: "{}" }) });
  const compiled = await build({
    stdin: {
      loader: "ts",
      resolveDir: process.cwd(),
      contents: `
      import { component, ScriptComponent, property } from "@ts-defold/deherm/component";
      class First extends ScriptComponent {
        static properties = { speed: property.number(1) };
        #brand = 1;
        read = () => this.speed;
        helper() { return 1; }
        update() { this.speed += this.helper(); globalThis.brand = this.#brand; }
      }
      class Second extends ScriptComponent {
        static properties = { speed: property.number(1) };
        #brand = 9;
        read = () => this.speed;
        helper() { return 10; }
        update() { this.speed += this.helper(); globalThis.brand = this.#brand; }
      }
      globalThis.classFirst = component(First);
      globalThis.classSecond = component(Second);
    `,
    },
    alias: { "@ts-defold/deherm/component": path.resolve("packages/sdk/src/component.ts") },
    bundle: true,
    format: "iife",
    write: false,
  });
  vm.runInContext(compiled.outputFiles[0].text, context);
  const registry = (name) =>
    `{ player: { schemaFingerprint: "class-schema", contextKind: "game-object", definition: globalThis.${name} } }`;
  context.DEFOLD_HERMES_BRIDGE.activate(bundle({ fingerprint: fingerprintB, components: registry("classFirst") }));
  const host = context.DEFOLD_HERMES_COMPONENTS;
  const handle = host.attach("player", "class-schema", "game-object");
  host.setProperty(handle.slot, handle.generation, "speed", 5);
  host.dispatch(handle.slot, handle.generation, "init", []);
  host.dispatch(handle.slot, handle.generation, "update", [0]);
  const previous = host.resolve(handle.slot, handle.generation).self;
  const before = context.__defoldHermesDevV1.componentSnapshot();
  assert.equal(before.instances[0].properties[0].value.value, 6);
  context.DEFOLD_HERMES_BRIDGE.activate(bundle({ fingerprint: "c".repeat(64), components: registry("classSecond") }));
  host.dispatch(handle.slot, handle.generation, "update", [0]);
  const current = host.resolve(handle.slot, handle.generation).self;
  const after = context.__defoldHermesDevV1.componentSnapshot();
  assert.notEqual(current, previous);
  assert.equal(current.speed, 16);
  assert.equal(current.read(), 16);
  assert.equal(context.brand, 9);
  assert.equal(after.instances[0].properties[0].value.value, 16);
  assert.deepEqual(after.instances[0].instanceId, before.instances[0].instanceId);
});
