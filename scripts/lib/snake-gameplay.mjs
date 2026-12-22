import { startInstalledSnakeDev } from "./snake-gameplay-dev.mjs";
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { copyFile, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { prepareGameplaySourceSdk } from "./gameplay-source-sdk.mjs";
import { findHttpSourceArchive } from "../../packages/cli/src/http-api.mjs";

export const automationBridgeDependency =
  "https://github.com/defold/extension-automation-bridge/archive/refs/tags/2.7.0.zip";

export function gameplayTarget(platform = process.platform, arch = process.arch) {
  const target = {
    "darwin:arm64": "arm64-osx",
    "darwin:x64": "x86_64-osx",
    "linux:x64": "x86_64-linux",
    "win32:x64": "x86_64-win32",
  }[`${platform}:${arch}`];
  assert.ok(target, `No native gameplay runner for ${platform}/${arch}`);
  return target;
}

export function addAutomationBridge(project) {
  const indices = [...project.matchAll(/^dependencies#(\d+)\s*=/gmu)].map((match) => Number(match[1]));
  const index = indices.length ? Math.max(...indices) + 1 : 0;
  assert.match(project, /^\[project\]\s*$/mu);
  return project.replace(/^(\[project\]\s*)$/mu, `$1\ndependencies#${index} = ${automationBridgeDependency}`);
}

async function bundleExecutables(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory() && !entry.name.endsWith(".dSYM")) result.push(...(await bundleExecutables(file)));
    if (entry.isFile() && /^Snake(?:\.exe|\.x86_64)?$/u.test(entry.name)) {
      const info = await stat(file);
      if (process.platform === "win32" || info.mode & 0o111) result.push(file);
    }
  }
  return result;
}

export async function stopGameProcess(child) {
  if (!child.pid) return;
  const exited = child.exitCode !== null || child.signalCode !== null;
  const drained = (stream) => stream.readableEnded || stream.destroyed;
  if (exited && drained(child.stdout) && drained(child.stderr)) return;
  await new Promise((resolve) => {
    const timer = setTimeout(() => child.kill("SIGKILL"), 5000);
    child.once("close", () => {
      clearTimeout(timer);
      resolve();
    });
    if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
  });
}

async function enginePort(child, log) {
  return new Promise((resolve, reject) => {
    let tail = "";
    const timer = setTimeout(() => reject(new Error(`Engine did not open its HTTP service:\n${tail}`)), 30000);
    const collect = (chunk) => {
      log.write(chunk);
      tail = (tail + String(chunk)).slice(-32768);
      const port = /Engine service started on port (\d+)/u.exec(tail)?.[1];
      if (port) {
        clearTimeout(timer);
        resolve(Number(port));
      }
    };
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);
    child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.once("exit", (code, signal) => {
      clearTimeout(timer);
      reject(new Error(`Engine exited ${code ?? signal}:\n${tail}`));
    });
  });
}

export async function runSnakeGameplay({
  repositoryRoot,
  archive,
  gameRoot,
  bundleRoot,
  evidenceRoot,
  environment = process.env,
  defoldRevision,
  compiledRoot,
}) {
  const executables = await bundleExecutables(bundleRoot);
  assert.equal(executables.length, 1, `Expected one Snake executable in ${bundleRoot}: ${executables}`);
  await mkdir(evidenceRoot, { recursive: true });
  const testFile = path.join(gameRoot, "build", "automation", "gameplay.test.ts");
  await mkdir(path.dirname(testFile), { recursive: true });
  await copyFile(path.join(repositoryRoot, "tests", "product", "snake-gameplay.test.ts"), testFile);
  await copyFile(
    path.join(repositoryRoot, "tests", "product", "snake-pixels.mjs"),
    path.join(path.dirname(testFile), "snake-pixels.mjs"),
  );
  const runnerRoot = path.dirname(testFile);
  await writeFile(path.join(runnerRoot, "package.json"), JSON.stringify({ private: true, type: "module" }));
  assert.ok(archive, "The gameplay controller must install the same retained archive as the game");
  execFileSync(
    "npm",
    [
      "install",
      "--prefix",
      runnerRoot,
      archive,
      "@types/node@22.19.0",
      "undici-types@6.21.0",
      "--no-audit",
      "--no-fund",
      "--ignore-scripts",
    ],
    { env: environment, stdio: "inherit", timeout: 120000 },
  );
  await copyFile(
    path.join(repositoryRoot, "scripts/lib/snake-gameplay-dev.mjs"),
    path.join(runnerRoot, "class-hmr.mjs"),
  );
  const installedPackage = path.join(runnerRoot, "node_modules", "@ts-defold", "deherm");
  const recipe = path.join(installedPackage, "packages", "cli", "src", "testing", "recipes", "automation-bridge.json");
  const sourceArchive = await findHttpSourceArchive(path.join(gameRoot, ".internal", "lib"), recipe);
  const includes = await prepareGameplaySourceSdk({
    revision: defoldRevision,
    output: path.join(runnerRoot, "source-sdk"),
    environment,
  });
  const platformDefine = { darwin: "DM_PLATFORM_OSX", linux: "DM_PLATFORM_LINUX", win32: "DM_PLATFORM_WINDOWS" }[
    process.platform
  ];
  assert.ok(platformDefine, "No source build profile for this gameplay host");
  execFileSync(
    process.execPath,
    [
      path.join(installedPackage, "bin", "deherm.mjs"),
      "generate-http-api",
      "--source",
      sourceArchive,
      ...includes.flatMap((directory) => ["--include", directory]),
      "--define",
      platformDefine,
      "--recipe",
      recipe,
      "--output",
      runnerRoot,
    ],
    { env: environment, stdio: "inherit", timeout: 120000 },
  );
  const extractedProtocol = JSON.parse(await readFile(path.join(runnerRoot, "protocol.json"), "utf8"));
  assert.equal(
    extractedProtocol.responseTyping,
    "source-derived-serializer-effects",
    "Gameplay requires the source payload frontend",
  );
  for (const [source, target] of [
    ["protocol.json", "automation-protocol.json"],
    ["protocol.d.mts", "automation-protocol.d.mts"],
    ["documentation-report.json", "automation-docs-report.json"],
  ])
    await copyFile(path.join(runnerRoot, source), path.join(evidenceRoot, target));
  for (const name of ["contract.ts", "tsconfig.json"]) {
    await copyFile(
      path.join(repositoryRoot, "tests", "fixtures", "automation-bridge-api", name),
      path.join(runnerRoot, name),
    );
  }
  const config = JSON.parse(await readFile(path.join(runnerRoot, "tsconfig.json"), "utf8"));
  config.compilerOptions.allowJs = true;
  config.compilerOptions.types = ["node"];
  config.files = ["contract.ts", "gameplay.test.ts", "snake-pixels.mjs"];
  await writeFile(path.join(runnerRoot, "tsconfig.json"), JSON.stringify(config));
  execFileSync(
    process.execPath,
    [
      path.join(runnerRoot, "node_modules", "typescript", "bin", "tsc"),
      "--project",
      path.join(runnerRoot, "tsconfig.json"),
    ],
    { env: environment, stdio: "inherit", timeout: 60000 },
  );
  const log = createWriteStream(path.join(evidenceRoot, "engine.log"));
  const devLog = createWriteStream(path.join(evidenceRoot, "dev.log"));
  const dev = await startInstalledSnakeDev({ installedPackage, gameRoot, compiledRoot, environment, log: devLog });
  const engine = spawn(
    executables[0],
    [
      "--config=engine.run_while_iconified=1",
      `--config=defold_hermes.inspector_port=${dev.session.enginePort}`,
      `--config=resource.uri=${dev.resourceUri}`,
    ],
    {
      cwd: path.dirname(executables[0]),
      env: { ...environment, DM_SERVICE_PORT: String(dev.servicePort) },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  try {
    const port = await enginePort(engine, log);
    const runId = randomUUID();
    await new Promise((resolve, reject) => {
      const runner = spawn(process.execPath, ["--experimental-strip-types", "--test", testFile], {
        cwd: runnerRoot,
        env: {
          ...environment,
          DEHERM_SNAKE_PROJECT: gameRoot,
          DEHERM_DEV_SESSION_FILE: path.join(gameRoot, ".deherm/dev/inspector.json"),
          DEHERM_AUTOMATION_URL: `http://127.0.0.1:${port}`,
          DEHERM_GAMEPLAY_EVIDENCE: evidenceRoot,
          DEHERM_ENGINE_PID: String(engine.pid),
          DEHERM_GAMEPLAY_RUN_ID: runId,
        },
        stdio: "inherit",
      });
      const timeout = setTimeout(() => runner.kill("SIGKILL"), 200000);
      runner.once("error", (error) => {
        clearTimeout(timeout);
        reject(error);
      });
      runner.once("exit", (code, signal) => {
        clearTimeout(timeout);
        if (code === 0) resolve();
        else reject(new Error(`Snake gameplay test exited ${code ?? signal}`));
      });
    });
    const report = JSON.parse(await readFile(path.join(evidenceRoot, "gameplay.json"), "utf8"));
    assert.equal(report.status, "passed");
    assert.equal(report.kind, "deherm.snake-gameplay");
    assert.equal(report.runId, runId, "gameplay completion belongs to a different invocation");
    assert.equal(report.health.identity.process_id, engine.pid, "gameplay evidence belongs to a different process");
    await writeFile(path.join(evidenceRoot, "gameplay.json"), `${JSON.stringify(report, null, 2)}\n`);
    return report;
  } finally {
    await stopGameProcess(engine);
    await stopGameProcess(dev.child);
    await new Promise((resolve) => devLog.end(resolve));
    await new Promise((resolve, reject) => {
      log.once("error", reject);
      log.end(resolve);
    });
  }
}
