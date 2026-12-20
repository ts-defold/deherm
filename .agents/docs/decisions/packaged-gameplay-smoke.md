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
the HTTP testing tooling provides promises usable from TypeScript `node:test`, Vitest
or other host-side runners. The package export is `@ts-defold/deherm/testing`.
It is a Node testing entry point, not a game-runtime import.

## Generated operations and tooling boundary

Automation Bridge's HTTP API is not a dmSDK C ABI. Its C++ `ROUTES` table is
nevertheless authoritative, mechanically readable input. `generate-http-api`
accepts an extension directory or ZIP and a recipe selecting the table, its
method/path/handler columns, and the base-path declaration. The recipe contains
source selectors, not a copied route list. The compiler emits `protocol.json`,
`protocol.mjs`, and `protocol.d.mts`. The generated `bind(transport)` exposes exact
keys such as `"GET /frame"` and `"POST /input/key"`; distinct HTTP methods remain
distinct even when they share a path. No historical route census gates emission.

The full payload command, including source compiler inputs, is shown below.


The pinned extension uses
`API_PREFIX` in its private header and `ROUTES` in its HTTP implementation.
The recipe selects source declarations, source roots, and serializer ABI roles; it contains no per-operation field/type inventory.
The installed-package Snake controller generates from the actual resolved ZIP
in the game's Bob dependency cache, through the installed package CLI, before
its TypeScript checks or engine launch. It retains the resulting protocol JSON
with gameplay evidence. Neither the main package nor the test runner embeds a
second list of upstream routes.

HTTP transport, envelope handling, instance checks, semantic waits, key-release
polling and capture polling are ordinary testing tooling. The convenience
`AutomationBridge` class requires the generated protocol. Source-derived payload
schemas drive validation in both this transport and the generated `bind` surface.
The bound operations expose generated response types and source-observed request
fields. Request fields are conservatively optional; query/string coercion and
unclassified structured inputs retain a permissive index instead of withholding
an operation. Source guards and runtime parameter validation remain authoritative.

Payload inference uses the existing Clang implementation-fact frontend, extended
with an opt-in ordered-effects representation. The default dmSDK fact schema and
its emitters are unchanged. Complete compiler ASTs establish local declaration
identity, ordered writes, branches, loops, helper calls and native parameter
types. A reusable JSON-builder effect projection recovers nested records,
arrays, dynamic maps, nullable/optional values, recursive references, printf
scalar output, buffer trims, boolean-guarded output and loops that reset a
snapshot. Primitive writer roles come from a library recipe; payload names and
types come from source. There is no second handwritten C++ interpreter.

The `payload.sourceDirectories` selector discovers adjacent compilation units
and their header trees, so ordinary added helpers/header includes do not need a
new per-function list. The caller provides actual include roots and build
defines (`--include`/`--define`). The test controller obtains the exact game's
SDK headers and compiles the resolved extension, never a guessed prototype or
recovery AST. The SDK archive contains large binary libraries, so the test
bootstrap streams past those entries and retains only bounded headers. This is
extension source-analysis input; core policy materialization is unchanged and
no SDK libraries or HTTP tooling enter the game bundle.

The emitted `Responses` and `Operations` types, recursive aliases, and runtime
validators all project the same JSON shape IR. Opaque application-provided JSON
remains `unknown` where its source implementation permits arbitrary values;
known surrounding records still emit. Missing source/unsupported effects emit
diagnostics and keep the raw operation. No reference-doc statement supplies a
payload type. Optional documentation cross-checking runs after source emission
and writes only `documentation-report.json`; disagreement does not rewrite the
IR, block an operation, or gate publication. A regression deliberately changes
documentation while asserting byte-identical type/code emission.

```sh
deherm generate-http-api --source extension.zip \
  --recipe node_modules/@ts-defold/deherm/packages/cli/src/testing/recipes/automation-bridge.json \
  --include /path/to/defoldsdk/sdk/include \
  --include /path/to/defoldsdk/include \
  --include /path/to/defoldsdk/ext/include \
  --define DM_PLATFORM_OSX --output build/automation
```

Use the build-selected platform define for the inspected extension. The
installed-package smoke supplies the host's actual native test profile.

The source frontend currently recognizes literal C++ table initializers, adjacent
strings, raw strings and source comments. Unresolved rows produce diagnostics
without discarding recognized rows. Ambiguous base-path declarations and duplicate
method/path identities are input contradictions. Do not describe this bounded
frontend as an interpreter for arbitrary C++ or preprocessor configurations.
Property tests add source routes, preserve exact methods/paths and check stable
emission; generated binders are executed against an independently recording
transport. Archive ingestion reuses the existing extension archive size/safety
limits. No LLM creates generated operations.

Automation Bridge also registers a separate in-game Lua module. The existing
source-registration interpreter discovers `emit`, `publish`, `command`,
`describe`, `acknowledge_input` and `annotate` from its C++ source with no
registration blockers. Project extension generation still primarily joins
`.script_api` metadata and public C headers: discovering these Lua registrations
is not yet equivalent to emitting their runtime bindings. This is a separate
integration gap; do not force the host HTTP client through Lua or claim the
HTTP generator closes that in-game extension gap.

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
import { protocol } from "./build/automation/protocol.mjs";

test("pause", async () => {
  const game = new AutomationBridge("http://127.0.0.1:8001", { protocol });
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

The source-generated routing correction was subsequently exercised from archive
`0ca0bb0aab67079fb4ce3e4beb3a58d629ff4062cfda3c481f2c37fc89aaa1ad`
(producer commit `09e88c5a`). The installed CLI generated its protocol directly
from Bob's resolved 2.7.0 dependency ZIP: 34 operations, zero source diagnostics.
The controller typechecked its generated method keys and rejected `POST /frame`
as intended. All six native gameplay phases and pixel checks passed in 9.35s;
run identity `a95a6cda-f374-4fa1-8b4e-9e828faa0609`. The protocol IR is retained as
`build/snake-gameplay/automation-protocol.json`. This supersedes the handwritten
route authority of the first experiment, while retaining transport and semantic
waits as explicitly maintained testing tooling. It does not establish browser
execution or source-derived JSON payload schemas.

Payload generation was exercised from installed archive
`94b92733edbcf8a7f4483e468a15f219f3ab129455eae74d90dcc75a5de80e05`
(producer `e60079fe`) on the same exact game revision. No workspace link or
repository generator supplied the controller API. Its installed CLI compiled
the actual resolved extension with the exact SDK headers, emitted typed payloads
and validated the real HTTP responses. All six native phases and pixel checks
passed in 9.45s, run `a47af5f9-e783-432a-b178-ae6828ed4b25`.
Generated payload IR and declarations are available under `build/snake-gameplay/`;
the doc report is a separate artifact. Initial declarations were rematerialized
from the actual retained IR with the same emitter; subsequent harness runs retain
the original declaration/report files directly. All current operations had
source-derived payloads, with no unresolved source diagnostics. The bounded docs
report checked 28 fields/examples and found no disagreement. These observations
are not a fixed API census or a claim that prose parsing establishes truth.

Unresolved serializer effects select generic JSON transport with a per-route
reason and candidate facts; they do not impose a speculative validator on live
responses. Arbitrary JSON property names are preserved as data through the IR,
generated declarations and runtime descriptor. Documentation checks distinguish
unresolved extraction from an actual disagreement with source facts.

The hardened emitter/fallback replay used clean producer `b5da1f67` and archive
`208e518ee06ab9da6d3c5bdbbffec0df4c6d2b5771000bbe471e2a8ba907c113`.
Installed-package run `cc34e0f5-2b0a-4d69-b67a-e68e032842a5` passed all six
native gameplay phases and both pixel checks with live source-generated payload
validation. The harness directly retained the generated declarations and docs
report; no repository generator supplied the installed controller's API.
