import { proveInstalledClassReload } from "./class-hmr.mjs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import { AutomationBridge, waitForObservation } from "@ts-defold/deherm/testing";
import { countSnakeWorldPixels } from "./snake-pixels.mjs";

import { protocol, bind } from "./protocol.mjs";

const base = process.env.DEHERM_AUTOMATION_URL;
assert.ok(base, "Run the packaged Snake gameplay driver; DEHERM_AUTOMATION_URL is required");
const evidence = path.resolve(process.env.DEHERM_GAMEPLAY_EVIDENCE ?? "build/gameplay-evidence");
const runId = process.env.DEHERM_GAMEPLAY_RUN_ID;
assert.ok(runId, "The gameplay runner must supply a unique invocation id");
const game = new AutomationBridge(base, { protocol });
const api = bind(game);
// @ts-expect-error The generated API preserves the method; /frame is GET, not POST.
export type WrongMethod = import("./protocol.mjs").Operations["POST /frame"];
const stages: string[] = [];

async function hud() {
  const snapshot = await api["GET /elements"]({ query: { kind: "gui_node", limit: 100 } });
  assert.equal(snapshot.truncated, false);
  const texts = snapshot.elements.flatMap((element) => (element.text ? [element.text] : []));
  const scoreText = texts.find((text) => /^SCORE \d+$/u.test(text));
  const hint = texts.find((text) =>
    /DEMO PLAYING|GAME OVER|BOARD CLEARED|PAUSED|PRESS ARROWS|ARROWS \/ WASD TO TURN/u.test(text),
  );
  return { frame: snapshot.engine_frame, score: scoreText ? Number(scoreText.slice(6)) : -1, hint: hint ?? "" };
}

async function world() {
  const snapshot = await api["GET /elements"]({
    query: { kind: "game_object", has_bounds: true, include: "bounds", limit: 500 },
  });
  assert.equal(snapshot.truncated, false);
  const positions = snapshot.elements
    .map((element) => {
      const center = element.bounds?.center;
      assert.ok(
        center && Number.isFinite(center.x) && Number.isFinite(center.y),
        "game object has no finite rendered bounds",
      );
      return [element.logical_id ?? element.id, center.x, center.y];
    })
    .sort((left, right) => String(left[0]).localeCompare(String(right[0])));
  assert.ok(positions.length >= 5, "board, head, body and food must exist in the engine scene");
  return {
    frame: snapshot.engine_frame,
    ids: JSON.stringify(positions.map(([id]) => id)),
    positions: JSON.stringify(positions),
  };
}

async function moves() {
  let before = await world();
  await waitForObservation(
    world,
    (next) => {
      if (next.ids !== before.ids) {
        before = next;
        return false;
      }
      return next.frame > before.frame && next.positions !== before.positions;
    },
    { timeoutMs: 10000, description: "rendered snake objects moving" },
  );
}

async function screenshot(name: string) {
  const receipt = await game.screenshot();
  const bytes = await readFile(receipt.path);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), receipt.sha256);
  assert.deepEqual(bytes.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const destination = path.join(evidence, `${name}.png`);
  await copyFile(receipt.path, destination);
  const pixels = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", destination, "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"],
    { maxBuffer: 32 * 1024 * 1024, timeout: 10000 },
  );
  const { snakePixels, foodPixels } = countSnakeWorldPixels(pixels, bytes.readUInt32BE(16), bytes.readUInt32BE(20));
  assert.ok(snakePixels > 100 && foodPixels > 30, `missing rendered snake/food pixels: ${snakePixels}/${foodPixels}`);
  return { name, sha256: receipt.sha256, frame: receipt.engine_frame, snakePixels, foodPixels };
}

function passed(name: string) {
  stages.push(name);
  console.log(`SNAKE_TEST ${JSON.stringify({ event: "stage", name })}`);
}

test(
  "installed-package Snake plays through attract, input, pause, death and restart in a real Defold engine",
  { timeout: 180000 },
  async () => {
    await mkdir(evidence, { recursive: true });
    const captures = [];
    let failure: unknown;
    let classHmr: unknown;
    let health: import("./protocol.mjs").Responses["GET /health"] | undefined;
    try {
      await game.ready(["elements", "input.key", "input.receipts", "screenshot", "frame.wait"]);
      health = await api["GET /health"]();
      const frameNumber: number = (await api["GET /frame"]()).engine_frame;
      assert.ok(frameNumber >= 0);
      assert.equal(
        health.identity?.process_id,
        Number(process.env.DEHERM_ENGINE_PID),
        "HTTP observations must belong to the launched game process",
      );
      await waitForObservation(hud, (value) => value.hint.startsWith("DEMO PLAYING"), {
        description: "attract screen",
      });
      await moves();
      await waitForObservation(hud, (value) => value.score >= 10, {
        timeoutMs: 15000,
        description: "attract-mode food and score",
      });
      captures.push(await screenshot("attract"));
      passed("attract-moves-scores-and-renders");

      await game.key("KEY_RIGHT");
      await waitForObservation(hud, (value) => value.score === 0 && value.hint.startsWith("ARROWS / WASD TO TURN"), {
        description: "keyboard takeover",
      });
      await moves();
      passed("keyboard-start-and-player-movement");

      await game.key("KEY_SPACE");
      await waitForObservation(hud, (value) => value.hint.startsWith("PAUSED"), { description: "pause" });
      const paused = await world();
      await waitForObservation(
        world,
        (next) => {
          assert.equal(next.positions, paused.positions, "snake moved while paused");
          return next.frame >= paused.frame + 60;
        },
        { description: "engine frames continuing while snake stays paused" },
      );
      passed("pause-freezes-world-with-engine-running");

      await game.key("KEY_SPACE");
      await waitForObservation(hud, (value) => value.hint.startsWith("ARROWS / WASD TO TURN"), {
        description: "resume",
      });
      await moves();
      passed("resume-movement");
      await waitForObservation(hud, (value) => value.hint.startsWith("GAME OVER"), {
        description: "wall collision and game over",
      });
      captures.push(await screenshot("game-over"));
      passed("wall-collision-and-game-over");

      await game.key("KEY_R");
      await waitForObservation(hud, (value) => value.score === 0 && value.hint.startsWith("PRESS ARROWS"), {
        description: "restart resets score and waits for input",
      });
      await game.key("KEY_UP");
      await waitForObservation(hud, (value) => value.hint.startsWith("ARROWS / WASD TO TURN"), {
        description: "restarted game accepts input",
      });
      await moves();
      passed("restart-and-replay");
      await game.key("KEY_SPACE");
      await waitForObservation(hud, (value) => value.hint.startsWith("PAUSED"), {
        description: "pause before class HMR",
      });
      const beforeReloadWorld = await world();
      const beforeReloadHud = await hud();
      assert.ok(process.env.DEHERM_DEV_SESSION_FILE && process.env.DEHERM_SNAKE_PROJECT);
      classHmr = await proveInstalledClassReload({
        sessionFile: process.env.DEHERM_DEV_SESSION_FILE,
        gameRoot: process.env.DEHERM_SNAKE_PROJECT,
        evidenceRoot: evidence,
      });
      const afterReloadWorld = await world();
      const afterReloadHud = await hud();
      assert.equal(afterReloadWorld.ids, beforeReloadWorld.ids, "class HMR respawned game objects");
      assert.equal(afterReloadWorld.positions, beforeReloadWorld.positions, "paused world moved during class HMR");
      assert.equal(afterReloadHud.score, beforeReloadHud.score, "class HMR reset game state");
      assert.ok(afterReloadHud.hint.startsWith("PAUSED"), "class HMR lost pause state");
      await game.key("KEY_SPACE");
      await moves();
      passed("class-helper-hmr-live-values-and-retained-game-state");
    } catch (error) {
      failure = error;
    } finally {
      try {
        await game.close();
      } catch (error) {
        failure ??= error;
      }
      await writeFile(
        path.join(evidence, "gameplay.json"),
        JSON.stringify(
          {
            schemaVersion: 1,
            kind: "deherm.snake-gameplay",
            runId,
            status: failure ? "failed" : "passed",
            health,
            stages,
            captures,
            classHmr,
            failure: failure ? String(failure) : null,
          },
          null,
          2,
        ),
      );
    }
    if (failure) throw failure;
  },
);
