// The controller installs and drives the public CLI, never the checkout's dev modules.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile, writeFile, realpath } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { pathToFileURL } from "node:url";

async function until(read, accept, description, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  let last;
  while (Date.now() < deadline) {
    last = await read();
    if (accept(last)) return last;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for ${description}: ${JSON.stringify(last)}`);
}

export async function startInstalledSnakeDev({ installedPackage, gameRoot, compiledRoot, environment, log }) {
  const reservation = createServer();
  await new Promise((resolve, reject) => {
    reservation.once("error", reject);
    reservation.listen(0, "127.0.0.1", resolve);
  });
  const servicePort = reservation.address().port;
  await new Promise((resolve) => reservation.close(resolve));
  const child = spawn(
    process.execPath,
    [
      path.join(installedPackage, "bin/deherm.mjs"),
      "dev",
      "--project",
      gameRoot,
      "--entry",
      "main/snake.script.ts",
      "--build-dir",
      compiledRoot,
      "--service-port",
      String(servicePort),
      "--no-launch",
      "--headless",
      "--json",
    ],
    { cwd: gameRoot, env: environment, stdio: ["ignore", "pipe", "pipe"] },
  );
  let tail = "";
  let resourceUri;
  let built = false;
  let defoldBuilt = false;
  let spawnFailure;
  child.once("error", (error) => {
    spawnFailure = error;
  });
  for (const stream of [child.stdout, child.stderr])
    stream.on("data", (bytes) => {
      log.write(bytes);
      tail = (tail + String(bytes)).slice(-128000);
      resourceUri ??= /serving [^\n]+ at (http:\/\/127\.0\.0\.1:\d+\/build)/u.exec(tail)?.[1];
      built ||= tail.includes('"type":"build-succeeded"');
      defoldBuilt ||= tail.includes('"type":"defold-build-succeeded"');
    });
  let ready;
  try {
    ready = await until(
      async () => {
        if (spawnFailure) throw spawnFailure;
        if (child.exitCode !== null) throw new Error(`Installed dev exited ${child.exitCode}: ${tail}`);
        if (!resourceUri || !built || !defoldBuilt) return null;
        try {
          const session = JSON.parse(await readFile(path.join(gameRoot, ".deherm/dev/inspector.json"), "utf8"));
          return { resourceUri, session };
        } catch (error) {
          if (error.code === "ENOENT") return null;
          throw error;
        }
      },
      Boolean,
      "installed development session",
    );
  } catch (error) {
    child.kill("SIGTERM");
    throw error;
  }
  const snapshot = async () => {
    const response = await fetch(ready.session.stateUrl, {
      headers: { authorization: `Bearer ${ready.session.authToken}` },
      signal: AbortSignal.timeout(3000),
    });
    assert.equal(response.status, 200, "installed dev-state endpoint rejected the controller");
    return response.json();
  };
  return { child, servicePort, ...ready, snapshot };
}

function snakeInstance(snapshot) {
  return snapshot.targets
    .flatMap((target) => target.instances ?? [])
    .find((instance) => instance.source?.endsWith("snake.script.ts"));
}

async function proveClassDebugger({ sessionFile, gameRoot, sourceFile, source }) {
  const { createDapAdapter } = await import(
    pathToFileURL(path.join(gameRoot, "node_modules/@ts-defold/deherm/packages/cli/src/dev/dap-adapter.mjs")).href
  );
  const events = [];
  const adapter = await createDapAdapter({ projectRoot: gameRoot, sessionFile, emit: (event) => events.push(event) });
  let sequence = 0;
  const request = async (command, args = {}) => {
    const message = { seq: ++sequence, type: "request", command, arguments: args };
    const answer = await adapter.handle(message);
    assert.equal(answer.success, true, `${command}: ${answer.message ?? "failed"}`);
    adapter.afterResponse(message, answer);
    return answer.body;
  };
  try {
    await request("initialize");
    await request("attach");
    const line =
      source.split("\n").findIndex((text) => text.includes('if (this.state.status !== "playing") return;')) + 1;
    assert.ok(line > 0, "class update breakpoint anchor is missing");
    const points = await request("setBreakpoints", {
      source: { path: sourceFile },
      breakpoints: [{ line, column: 5 }],
    });
    assert.equal(
      points.breakpoints[0]?.verified,
      true,
      `class breakpoint was not verified: ${JSON.stringify(points.breakpoints)}`,
    );
    await request("configurationDone");
    await until(async () => events.find((event) => event.event === "stopped"), Boolean, "class update breakpoint");
    const stack = await request("stackTrace", { threadId: 1 });
    const physicalSource = await realpath(sourceFile);
    let frame;
    for (const candidate of stack.stackFrames) {
      if (candidate.source?.path && (await realpath(candidate.source.path).catch(() => null)) === physicalSource) {
        frame = candidate;
        break;
      }
    }
    assert.ok(frame, "paused stack did not map to the authored class");
    const value = await request("evaluate", { frameId: frame.id, expression: "this.tickSeconds", context: "watch" });
    assert.ok(Math.abs(Number(value.result) - 0.2) < 0.000001, `class this value was ${value.result}`);
    const scopes = await request("scopes", { frameId: frame.id });
    assert.ok(
      scopes.scopes.some((scope) => scope.name === "this"),
      "class this scope was not exposed",
    );
    await request("setBreakpoints", { source: { path: sourceFile }, breakpoints: [] });
    await request("continue", { threadId: 1 });
    return {
      status: "passed",
      source: "main/snake.script.ts",
      line: frame.line,
      expression: "this.tickSeconds",
      value: value.result,
    };
  } finally {
    await request("disconnect").catch(() => {});
    await adapter.close();
  }
}

export async function proveInstalledClassReload({ sessionFile, gameRoot, evidenceRoot }) {
  const session = JSON.parse(await readFile(sessionFile, "utf8"));
  const dev = {
    snapshot: async () => {
      const response = await fetch(session.stateUrl, {
        headers: { authorization: `Bearer ${session.authToken}` },
        signal: AbortSignal.timeout(3000),
      });
      assert.equal(response.status, 200);
      return response.json();
    },
  };
  const initial = await until(dev.snapshot, (state) => snakeInstance(state), "live Snake class instance");
  const before = snakeInstance(initial);
  const tick = (instance) => instance.properties.find((property) => property.name === "tickSeconds");
  const originalValue = tick(before);
  assert.ok(originalValue, "live class editor property is missing");
  const sourceFile = path.join(gameRoot, "main/snake.script.ts");
  const source = await readFile(sourceFile, "utf8");
  const debuggerProof = await proveClassDebugger({ sessionFile, gameRoot, sourceFile, source });
  const changed = source.replace(
    /(minimumTickSeconds\(\): number\s*\{\s*return )0\.05;/u,
    (_match, prefix) => `${prefix}0.3;`,
  );
  assert.notEqual(changed, source, "Snake's timing helper was not edited");
  await writeFile(sourceFile, changed);
  const after = await until(
    dev.snapshot,
    (state) => {
      const instance = snakeInstance(state);
      return instance && tick(instance)?.value?.value === 0.3;
    },
    "class helper HMR and updated live property",
    90000,
  );
  const current = snakeInstance(after);
  assert.deepEqual(current.instanceId, before.instanceId, "HMR replaced the Defold attachment");
  assert.equal(current.componentId, before.componentId);
  const receipt = {
    kind: "deherm.snake-class-hmr",
    status: "passed",
    componentId: current.componentId,
    instanceId: current.instanceId,
    previousProperty: originalValue,
    property: tick(current),
    stateSource: "installed CLI authenticated dev-state projection",
    debugger: debuggerProof,
  };
  await writeFile(path.join(evidenceRoot, "class-hmr.json"), `${JSON.stringify(receipt, null, 2)}\n`);
  return receipt;
}
