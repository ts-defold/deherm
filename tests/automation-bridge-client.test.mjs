import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readFile, mkdtemp, writeFile, rm } from "node:fs/promises";
import YAML from "yaml";

import { addAutomationBridge, gameplayTarget, stopGameProcess } from "../scripts/lib/snake-gameplay.mjs";

import { AutomationBridge, waitForObservation } from "../packages/cli/src/testing/automation-bridge.mjs";

async function bridgeServer(t, handle) {
  const requests = [];
  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    const url = new URL(request.url, "http://127.0.0.1");
    const row = {
      method: request.method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      body: text ? JSON.parse(text) : undefined,
    };
    requests.push(row);
    const result = handle(row);
    response.writeHead(result.status ?? 200, { "content-type": "application/json" });
    response.end(JSON.stringify(result));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(
    () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(resolve);
      }),
  );
  return {
    client: new AutomationBridge(`http://127.0.0.1:${server.address().port}`, { protocol, timeoutMs: 5000 }),
    requests,
  };
}
import * as fc from "fast-check";
import { tmpdir } from "node:os";
import path from "node:path";
import { zipSync, strToU8 } from "fflate";
import { generateHttpApi } from "../packages/cli/src/http-api.mjs";
import { ingestHttpProtocol, renderHttpProtocol } from "../packages/compiler/src/http-protocol-generator.mjs";
const protocol = ingestHttpProtocol({
  sources: {
    "fixture.cpp": `static const char* PREFIX = "/automation-bridge/v2";
    static const Route routes[] = {
      {"/health", "GET", Health}, {"/elements", "GET", Elements}, {"/frame", "GET", Frame},
      {"/input/key", "POST", Key}, {"/input/status", "GET", Status}, {"/input/flush", "POST", Flush},
      {"/screenshot", "GET", Capture}, {"/screenshot/status", "GET", CaptureStatus}
    };`,
  },
  recipe: {
    schemaVersion: 1,
    basePath: { file: "fixture.cpp", symbol: "PREFIX" },
    routes: { file: "fixture.cpp", symbol: "routes" },
  },
});
import { countSnakeWorldPixels } from "./product/snake-pixels.mjs";

const health = {
  version: "2.0.0",
  debug: true,
  platform: "linux",
  native_version: "2.0.0",
  api_version_min: "1",
  api_version_max: "1",
  backend: { headless: false, graphics: true, hid: true },
  engine_instance_id: "engine-one",
  engine_frame: 10,
  scene_sequence: 1,
  capabilities: ["elements", "input.key", "input.receipts", "screenshot"],
  capability_versions: { "input.key": "2" },
};

test("native HTTP client negotiates capabilities, injects one real key and waits for its release receipt", async (t) => {
  let polls = 0;
  const { client, requests } = await bridgeServer(t, ({ path }) => {
    if (path.endsWith("/health")) return { ok: true, data: health };
    if (path.endsWith("/input/key"))
      return { ok: true, data: { input_id: 7, state: "accepted", engine_instance_id: "engine-one" } };
    if (path.endsWith("/input/status"))
      return {
        ok: true,
        data: { input_id: 7, state: ++polls === 1 ? "started" : "released", engine_instance_id: "engine-one" },
      };
    return { ok: true, data: {} };
  });
  await client.health(["input.key"]);
  const receipt = await client.key("KEY_RIGHT");
  assert.equal(receipt.state, "released");
  const input = requests.filter(({ path }) => path.endsWith("/input/key"));
  assert.equal(input.length, 1, "polling must never repeat a mutating input request");
  assert.equal(input[0].body.keys, "{KEY_RIGHT}");
  assert.match(input[0].body.session_id, /^[0-9a-f-]+$/u);
  assert.equal(requests.at(-1).query.input_id, "7");
  await client.close();
  assert.equal(requests.at(-1).path, "/automation-bridge/v2/input/flush");
  assert.equal(requests.at(-1).body.session_id, input[0].body.session_id);
});

test("API errors, absent capabilities and replacement engines remain distinct failures", async (t) => {
  const { client } = await bridgeServer(t, ({ path }) =>
    path.endsWith("/health")
      ? { ok: true, data: health }
      : path.endsWith("/elements")
        ? { ok: false, error: { status: 501, code: "unsupported_capability", message: "no scene backend" } }
        : { ok: true, data: { engine_instance_id: "engine-two", engine_frame: 11 } },
  );
  await assert.rejects(client.health(["input.device.touch"]), { code: "unsupported_capability" });
  await client.health();
  await assert.rejects(client.elements(), { code: "unsupported_capability", status: 501 });
  await assert.rejects(client.frame(), { code: "engine_replaced" });
});

test("screenshots require a completed receipt rather than a file existing", async (t) => {
  let polls = 0;
  const { client } = await bridgeServer(t, ({ path }) =>
    path.endsWith("/screenshot")
      ? { ok: true, data: { capture_id: 3, state: "pending", path: "/tmp/not-complete.png" } }
      : {
          ok: true,
          data: {
            capture_id: 3,
            state: ++polls === 1 ? "pending" : "complete",
            path: "/tmp/complete.png",
            sha256: "a".repeat(64),
          },
        },
  );
  assert.equal((await client.screenshot()).path, "/tmp/complete.png");
  assert.equal(polls, 2);
});

test("waits require their condition and never turn an HTTP failure into a successful retry", async () => {
  let reads = 0;
  await assert.rejects(
    waitForObservation(
      () => ++reads,
      () => false,
      { timeoutMs: 15, intervalMs: 1, description: "player movement" },
    ),
    { code: "observation_timeout" },
  );
  assert.ok(reads >= 1);
  const error = new Error("connection closed");
  reads = 0;
  await assert.rejects(
    waitForObservation(
      () => {
        reads++;
        throw error;
      },
      () => true,
    ),
    (actual) => actual === error,
  );
  assert.equal(reads, 1);
});

test("gameplay uses a pinned debug-only dependency and preserves existing project libraries", () => {
  const project =
    "[project]\ntitle = Snake\ndependencies#0 = https://example.test/other.zip\n\n[bootstrap]\nmain_collection = /main/main.collectionc\n";
  const configured = addAutomationBridge(project);
  assert.match(configured, /dependencies#0 = https:\/\/example\.test\/other\.zip/u);
  assert.match(
    configured,
    /dependencies#1 = https:\/\/github\.com\/defold\/extension-automation-bridge\/archive\/refs\/tags\/2\.7\.0\.zip/u,
  );
  assert.match(configured, /\[bootstrap\]\nmain_collection = \/main\/main\.collectionc/u);
  assert.equal(gameplayTarget("linux", "x64"), "x86_64-linux");
  assert.equal(gameplayTarget("darwin", "arm64"), "arm64-osx");
});

test("release CI plays the exact retained archive in a real desktop and retains failure evidence", async () => {
  const workflow = YAML.parse(
    await readFile(new URL("../.github/workflows/release-readiness.yml", import.meta.url), "utf8"),
  );
  const job = workflow.jobs["gameplay-smoke"];
  assert.equal(job.needs, "package-candidate");
  const download = job.steps.find((step) => step.uses?.startsWith("actions/download-artifact@"));
  assert.equal(download.with.name, "npm-premerge-candidate");
  const nativePreflight = job.steps.findIndex((step) =>
    step.run?.includes("scripts/ci/install-policy-native-toolchain.sh --install"),
  );
  assert.ok(nativePreflight >= 0, "source payloads need the same GLX headers as the engine toolchain");
  assert.ok(nativePreflight < job.steps.findIndex((step) => step.run?.includes("--gameplay")));
  const play = job.steps.find((step) => step.run?.includes("--gameplay"));
  assert.match(play.run, /xvfb-run/u);
  assert.match(play.run, /--candidate-proof=build\/gameplay-candidate\/npm-consumer-proof\.json/u);
  assert.match(play.run, /resolveDefoldChannelRevision\("stable"\)/u);
  assert.match(play.run, /--defold-sdk=/u);
  const evidence = job.steps.find((step) => step.uses?.startsWith("actions/upload-artifact@"));
  assert.equal(evidence.if, "always()");
});

test("public testing exports preserve inferred observations and negative TypeScript contracts", () => {
  execFileSync(
    process.execPath,
    [
      fileURLToPath(new URL("../node_modules/typescript/bin/tsc", import.meta.url)),
      "--project",
      fileURLToPath(new URL("./fixtures/automation-bridge-api/tsconfig.json", import.meta.url)),
    ],
    { encoding: "utf8", stdio: "pipe" },
  );
});

test(
  "game process cleanup handles running, normally exited, signalled and failed launches",
  { timeout: 30000 },
  async () => {
    const active = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    active.stdout.resume();
    active.stderr.resume();
    await once(active, "spawn");
    await stopGameProcess(active);
    assert.ok(active.exitCode !== null || active.signalCode !== null);

    const exited = spawn(process.execPath, ["-e", "console.log('done')"], { stdio: ["ignore", "pipe", "pipe"] });
    exited.stdout.resume();
    exited.stderr.resume();
    await once(exited, "close");
    await stopGameProcess(exited);
    assert.equal(exited.exitCode, 0);

    const signalled = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    signalled.stdout.resume();
    signalled.stderr.resume();
    await once(signalled, "spawn");
    const closed = once(signalled, "close");
    signalled.kill("SIGKILL");
    await closed;
    await stopGameProcess(signalled);

    const missing = spawn("deherm-deliberately-absent-game-executable", [], { stdio: ["ignore", "pipe", "pipe"] });
    await new Promise((resolve) => missing.once("error", resolve));
    await stopGameProcess(missing);
  },
);

test("readiness waits for the actual initial scene, but fails permanent API errors", async (t) => {
  let requests = 0;
  const { client } = await bridgeServer(t, () => {
    requests++;
    if (requests === 1) return { status: 404, ok: false, error: { status: 404, code: "not_found" } };
    return {
      ok: true,
      data: { ...health, lifecycle: { current_stage: requests < 3 ? "bridge_healthy" : "initial_scene_ready" } },
    };
  });
  const ready = await client.ready(["input.key"]);
  assert.equal(ready.lifecycle.current_stage, "initial_scene_ready");
  assert.equal(requests, 4);
  const denied = await bridgeServer(t, () => ({ status: 401, ok: false, error: { status: 401, code: "denied" } }));
  await assert.rejects(denied.client.ready(), { code: "denied", status: 401 });
  assert.equal(denied.requests.length, 1);
});

test("render evidence cannot confuse a colored HUD with missing world sprites", () => {
  const width = 200,
    height = 120;
  const image = Buffer.alloc(width * height * 3);
  const paint = (x, y, rgb) => image.set(rgb, (y * width + x) * 3);
  for (let x = 60; x < 140; x++) {
    paint(x, 10, [139, 240, 146]);
    paint(x, 110, [255, 114, 103]);
  }
  assert.deepEqual(countSnakeWorldPixels(image, width, height), { snakePixels: 0, foodPixels: 0 });
  paint(90, 60, [139, 240, 146]);
  paint(100, 70, [255, 114, 103]);
  assert.deepEqual(countSnakeWorldPixels(image, width, height), { snakePixels: 1, foodPixels: 1 });
  assert.throws(() => countSnakeWorldPixels(image.subarray(3), width, height), /dimensions/u);
});

test("HTTP table projection survives source evolution with exact methods, paths and callable generated operations", async () => {
  const recipe = {
    schemaVersion: 1,
    basePath: { file: "api.cpp", symbol: "PREFIX" },
    routes: { file: "api.cpp", symbol: "routes" },
  };
  fc.assert(
    fc.property(fc.uniqueArray(fc.integer({ min: 0, max: 100000 }), { minLength: 1, maxLength: 40 }), (ids) => {
      const rows = ids.map((id) => ({
        key: `${id % 2 ? "POST" : "GET"} /added_${id}`,
        path: `/added_${id}`,
        method: id % 2 ? "POST" : "GET",
      }));
      const source = `// {"/fake", "GET", Fake}\nconst char* PREFIX = "/source/v9";
      const Route routes[] = { ${rows.map((row) => `{${JSON.stringify(row.path)}, ${JSON.stringify(row.method)}, Handle}`).join(",")} };`;
      const ir = ingestHttpProtocol({ sources: { "api.cpp": source }, recipe });
      assert.deepEqual(ir.routes.map(({ key }) => key).sort(), rows.map(({ key }) => key).sort());
      assert.equal(ir.basePath, "/source/v9");
      assert.deepEqual(ir.diagnostics, []);
      assert.deepEqual(
        renderHttpProtocol(ir),
        renderHttpProtocol(ingestHttpProtocol({ sources: { "api.cpp": source }, recipe })),
      );
    }),
    { numRuns: 100 },
  );
  const root = await mkdtemp(path.join(tmpdir(), "deherm-http-projection-"));
  try {
    const recipePath = path.join(root, "recipe.json");
    await writeFile(recipePath, JSON.stringify(recipe));
    const source = `const char* PREFIX = "/fixture"; const Route routes[] = {
      {"/same", "GET", Read}, {"/same", "PUT", Write}, {"/same", "DELETE", Delete}
    };`;
    const archive = path.join(root, "extension.zip");
    await writeFile(archive, zipSync({ "library/api.cpp": strToU8(source) }));
    await generateHttpApi({ source: archive, recipe: recipePath, output: root });
    const { bind, protocol: generated } = await import(pathToFileURL(path.join(root, "protocol.mjs")));
    const calls = [];
    const api = bind({
      request: async (operation, options) => {
        calls.push({ operation, options });
        return { recorded: true };
      },
    });
    for (const route of generated.routes) await api[route.key]({ body: { retained: "payload" } });
    assert.deepEqual(
      calls,
      generated.routes.map((route) => ({ operation: route.key, options: { body: { retained: "payload" } } })),
    );
    const declarations = await readFile(path.join(root, "protocol.d.mts"), "utf8");
    assert.match(declarations, /Promise<unknown>/u);
    assert.match(declarations, /"DELETE \/same"/u);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("HTTP source projection reports unresolved rows without losing callable literals and rejects contradictory identities", () => {
  const recipe = {
    schemaVersion: 1,
    basePath: { file: "api.cpp", symbol: "PREFIX" },
    routes: { file: "api.cpp", symbol: "routes" },
  };
  const derive = (rows) =>
    ingestHttpProtocol({
      recipe,
      sources: {
        "api.cpp": `const char* PREFIX = R"(/real)";
    /* PREFIX = "/wrong"; */ const Route routes[] = {${rows}};`,
      },
    });
  const result = derive(`{"/ok", "GET", Good}, {DYNAMIC_PATH, "POST", Dynamic}`);
  assert.deepEqual(
    result.routes.map((route) => route.key),
    ["GET /ok"],
  );
  assert.equal(result.diagnostics[0].code, "unresolved-http-table-row");
  assert.throws(() => derive(`{"/same", "GET", A}, {"/same", "GET", B}`), /Duplicate HTTP operation/u);
});
