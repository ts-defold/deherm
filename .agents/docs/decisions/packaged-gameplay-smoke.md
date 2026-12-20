---
type: decision
title: Packaged gameplay smoke through Defold automation
description: Test an installed npm Snake game through native engine automation and standard TypeScript tests, with separate browser coverage and artifact provenance.
status: accepted
sources:
  - id: upstream-testing
    resource: https://defold.com/manuals/automated-testing/
    title: Defold automated testing and verification
  - id: bridge
    resource: https://github.com/defold/extension-automation-bridge/tree/2.7.0
    title: Pinned official Automation Bridge extension
  - id: runtime-api
    resource: https://defold.com/manuals/engine-service/
    title: Built-in engine service and extension runtime APIs
  - id: client
    resource: packages/cli/src/testing/automation-bridge.mjs
    title: Typed versioned HTTP testing adapter
  - id: scenario
    resource: tests/product/snake-gameplay.test.ts
    title: Real packaged Snake gameplay scenario
  - id: browser-followup
    resource: https://github.com/ts-defold/deherm/issues/154
    title: Installed-package HTML5 gameplay counterpart
generated:
  by: process:codex
  at: 2026-12-20T14:52:12Z
---

# Packaged gameplay smoke through Defold automation

## Interfaces and trust boundary

Defold has separate editor and running-engine HTTP services. The editor API can
build projects and operate editor resources; it is not required to run a packaged
game in CI. The engine service is built in. The official Automation Bridge is an
additional debug-only native extension providing scene queries, injected input,
rendered screenshots and optional application-defined state/events/commands.
Pin its archive at 2.7.0 for this test. Negotiate API version and runtime
capabilities instead of equating the archive release label with every native
version field; those labels differ in the pinned release.

The first product smoke uses a full Linux debug engine under Xvfb with software
OpenGL, not `DM_HEADLESS`. Real scene, graphics and HID contexts are required.
It also runs locally on macOS/Metal. The editor and Python wrapper are unnecessary:
a small HTTP adapter provides promises usable from TypeScript `node:test`, Vitest
or other host-side runners. The package export is `@ts-defold/deherm/testing`.
It is a Node testing entry point, not a game-runtime import.

Core editor/engine OpenAPI descriptions are useful for generated clients where
route/schema metadata exists. Do not claim that the whole Automation Bridge is
schema-generated: its pinned extension registers a plain HTTP handler, and its
versioned native contract is the authority for this initial focused adapter.
The adapter covers readiness/health, elements, frames, key receipts, screenshots
and input cleanup. It does not claim the full application-command, touch or video
API. Defold engine/Lua bindings remain owned by the normal generator.

## Scenario and causal completion

The test reads the actual GUI text and rendered game-object bounds. It does not
reach into Hermes globals, invoke a mocked engine, or add shortcut setters to the
Snake rules. It exercises:

1. Attract-mode sprite movement, food collection and score publication.
2. A real injected keyboard action taking over a new player game.
3. Player movement, then a stable paused world while engine frames continue.
4. Resumed movement and an actual wall collision producing the game-over UI.
5. Restarted score/state followed by input and movement in the new game.
6. Completed post-render PNG receipts with actual snake/food pixels on the board.

An input receipt reaching `released` proves delivery lifecycle, not gameplay
success. Every action is followed by its game/scene assertion. There is no fixed
sleep used as a success condition. Initial HTTP connection refusal or a not-yet
registered bridge handler may be pending during startup; the scene-ready lifecycle
must subsequently be observed. Unsupported capabilities, invalid API responses,
replacement engines and later request errors fail the test.

The parent supplies a run UUID and engine PID. Completion must match both, so an
old JSON file or another running game cannot satisfy a new attempt. The parent
always stops its engine, waits for process/stdio closure and bounds test-runner
lifetime. Unit tests cover live, already-exited, signalled and failed processes.

PNG completion uses the upstream capture receipt, not file-size polling. The test
checks its digest, decodes through FFmpeg, and inspects only the board region;
HUD/title colors cannot stand in for world sprites. It retains captures and JSON
state evidence separately from compilation and linkage results.

## Distribution and CI ownership

`prove-npm-snake.mjs --gameplay` copies only authored game inputs into an isolated
project and installs the retained archive without a workspace link. An explicit
`--defold-sdk=<sha>` selects the immutable revision; it does not silently mutate
the example's own lock. The Automation Bridge dependency is appended only to this
copied debug test project. The ordinary example and release projection are not
modified by the native test dependency.

The controller is another isolated npm consumer of that same archive. Its pinned
Node type dependencies live under the excluded build/test directory, not in the
game's TypeScript environment. The controller and public-export positive/negative
type fixture are typechecked before running the scenario.

Release-readiness consumes the package-candidate job's uploaded archive and checks
its SHA against the clean-source receipt before building/playing. The explicit
npm release-candidate workflow also plays its exact archive, using one stable
channel selection for both Snake and the clean-consumer bundle proof. Release
reconciliation now requires successful gameplay in addition to both Bob targets.
Artifacts include engine logs, native screenshots and structured completion, on
failure as well as success. No new policy-publication gate is introduced.

## Consumer example

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { AutomationBridge, waitForObservation } from "@ts-defold/deherm/testing";

test("pause", async () => {
  const game = new AutomationBridge("http://127.0.0.1:8001");
  await game.ready(["elements", "input.key", "input.receipts"]);
  try {
    await game.key("KEY_SPACE");
    const paused = await waitForObservation(
      () => game.elements({ text: "PAUSED" }),
      snapshot => snapshot.matched > 0,
      { description: "pause UI" },
    );
    assert.ok(paused.elements.length > 0);
  } finally {
    await game.close();
  }
});
```

Run TypeScript tests on a current Node 22+ runner with
`node --experimental-strip-types --test your-test.ts`, or use a TypeScript-aware
runner. The example assumes the game is already in a playing state. Attaching
uses an engine URL; it does not launch the editor or engine automatically.

## Evidence and remaining work

An initial real macOS/Metal run of the installed-package game passed the complete
scenario in about 9.4 seconds with two rendered captures. The first sandboxed
attempt built successfully but aborted in AppKit application registration; the
same binary ran outside the sandbox. This was not classified as missing Metal or
as passing gameplay. The final clean retained archive from `aed7667e` passed public-export and
controller typechecking, cold-cache generation, game compilation, both resource
projections and real native gameplay in about 9.5 seconds. Its SHA-256 was
`445292bff62b837c78e940340baa51468b4ffb69a4010b6cf608dcbc61c8101f`.
The run UUID and engine PID matched, and board-only visual checks found snake
and food pixels in both completed captures. Linux CI remains separate evidence
until its newly wired job completes.

Browser HTML5 tests use Playwright or the existing scoped CDP browser host with
actual canvas input and explicit game observations. The native HTTP extension is
not an HTML5 backend. [Issue 154](https://github.com/ts-defold/deherm/issues/154)
tracks that separate installed-package runtime gate; a build/launch alone must
not be promoted to browser gameplay evidence.
