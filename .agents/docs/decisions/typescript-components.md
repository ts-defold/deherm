---
type: Architecture Decision
title: TypeScript game-object components
description: Preserve Defold's attach-a-script workflow with generated proxy resources before graduating to a native component type.
tags: [defold, hermes, typescript, components, lifecycle]
status: accepted-for-first-game
generated: { by: codex/gpt-5, at: 2026-09-17T00:00:00-04:00 }
sources:
  - id: dmsdk-component
    resource: upstream/defold/engine/gameobject/src/dmsdk/gameobject/component.h
    title: Defold component type API
    author: team:defold
---

# Decision

The authored game-object component resource is `*.script.ts`. GUI and render
components use the parallel `*.gui.ts` and `*.render.ts` conventions. The first
production backend generates sibling Defold `.script`, `.gui_script`, and
`.render_script` proxies whose only job is to bind the correct Defold execution
context to the TypeScript component instance.
Application authors attach the generated resource exactly as they attach any
other Defold script. They write no proxy Lua and no gameplay Lua.

Generated proxies call a private `_deherm_` Lua global installed by the native
extension. The implementation-shaped `defold_hermes` global is forbidden, and
the short public-looking `deherm` name stays unclaimed so a future deliberate
Lua compatibility API can use it without exposing proxy/bootstrap internals.
The extension directory, C/C++ namespace, include paths, log domain, and C ABI
symbols remain `defold_hermes`; this decision concerns only Lua's global table.

A later backend may register a native `.deherm` component/resource type through
dmSDK. Both backends consume the same component manifest and present the same
TypeScript contract, so game code does not change when the native component is
ready.

# Authoring contract

An application module exports a component definition rather than process-wide
singleton hooks. The object form remains the smallest data-oriented shape:

```ts
export default defineComponent({
  properties: {
    speed: property.number(120),
    projectile: property.factory("/main/projectile.factory"),
  },
  init(self) {},
  update(self, dt) {},
  final(self) {},
  onMessage(self, messageId, message, sender) {},
  onInput(self, actionId, action) {},
  onReload(self) {},
});
```

The same generated manifest, proxy, registry, and runtime ABI also accept an
idiomatic class adapter:

```ts
class Player extends ScriptComponent {
  static readonly properties = {
    speed: property.number(120),
    team: property.hash("blue"),
  } as const;

  declare speed: number;
  declare team: DefoldHash;
  private elapsed = 0;

  init(): void {
    this.elapsed = this.speed;
  }

  update(dt: number): void {
    this.elapsed += dt;
  }
}

export default component(Player);
```

`*.script.ts`, `*.gui.ts`, and `*.render.ts` classes directly extend
`ScriptComponent`, `GuiComponent`, and `RenderComponent`, respectively. The
generator reads the named class declaration without executing it, accepts only
zero-argument construction, static literal property maps, and prototype
lifecycle methods, and rejects a context/base mismatch. Per-instance field
initializers run once. Authored Defold properties are then copied onto that
instance before `init`, so lifecycle methods receive the instance as typed
`this`; `this.props` is an allocation-free typed view when the base class is
parameterized by a property map.

Both authoring forms retain the same semantic requirements:

* one state object per Defold component instance;
* typed properties initialized from Defold's authored/spawned properties;
* correct current-instance behavior for Lua-only API calls;
* stable component and game-object URLs;
* deterministic destruction and callback/root release;
* hot reload that can migrate or recreate instances explicitly.

The class object is the runtime-owned state itself, so lifecycle mutations and
safe own-data-property live snapshots read the same object. Internal optional
`createState` and `reloadState` hooks on the shared definition ABI construct state
at attachment and compatible component-only HMR. Object-form `defineComponent`
definitions omit these hooks and retain their existing state identity.

Class HMR constructs the new class, then carries forward prior own data
properties except function values. New prototype helpers, arrow closures and
JavaScript private-field brands therefore belong to the new implementation.
Constructors and field initializers run again; `init` does not. Ordinary fields
retain data, including referenced arrays/objects; JavaScript `#private` state
reinitializes. Accessors are never evaluated while carrying state. Lifecycle-owned
external subscriptions/resources should be managed through `init`, `onReload`
and `final`, rather than constructor side effects. These are explicit HMR
semantics, not general object-graph or subscription migration.

Native bundle HMR stages every candidate definition/state before committing;
a construction error preserves all active slots. Exactly one deferred `onReload`
is delivered inside the owning native proxy context. A later proxy reload is an
idempotent acknowledgement. The browser host likewise stages every state before
commit. Stable Defold attachment IDs survive component HMR. Full application
replacement creates a new runtime and remains a wider transaction boundary.
State construction/copying is cold-path work; lifecycle dispatch adds no per-frame
state synchronization or extra allocation.

# Class authoring and verification

Project generation keys include the package-owned component SDK template along
with the other copied SDK templates, so compatible adapter updates invalidate
stale generated copies automatically. The hash and copy inventory share one list.

Classes are the default in the README, site quick start, project scaffold, Snake
and War Battles. `defineComponent` remains a documented equivalent option.
Lifecycle methods receive `this` automatically, with no `self` parameter or
manual binding. The parser requires a named class in the same file, a direct
context base (`ScriptComponent`, `GuiComponent`, `RenderComponent`), static
literal properties, zero-argument construction and prototype lifecycle methods.
Ordinary private fields/helpers are permitted.

[Issue 155](https://github.com/ts-defold/deherm/issues/155) owns this parity work.
Focused SDK/browser tests cover helper refresh, fresh closures/private brands,
state carry and live values. Native Hermes tests cover lifecycle/property
behavior, state retention, context/schema rollback, a 1,000-cycle HMR soak and
own-data snapshots after class mutation. ASan/UBSan passed the same native
class/HMR scenarios. Installed npm archive `e199502c` ran Snake in a real native
Defold debug engine: helper HMR changed the live property from approximately
`0.2` to `0.3`, retained attachment/game-object identity, score and pause state,
then resumed movement. The installed DAP adapter also verified an authored
class breakpoint, mapped the paused stack, exposed `this` and evaluated
`this.tickSeconds`. Existing-file source-map aliases resolve by physical file
identity, including macOS `/var` and `/private/var`. This does not establish
packaged HTML5 or static-AOT
gameplay; the browser-host adapter has its own executable regression test.

# Generated artifacts

For each context-suffixed entry, generation emits:

1. a component manifest with the module id, schema fingerprint, lifecycle
   capabilities, property codecs, and target availability;
2. a minimal sibling proxy of the matching Defold resource kind with lifecycle
   forwarding; only `.script` proxies may contain generated `go.property(...)`
   declarations;
3. a bundled TypeScript module-registration record;
4. native and browser dispatch metadata keyed by stable component type id;
5. compile-time TypeScript types for the component's `self`, properties,
   messages, inputs, and spawned-property overrides.

Render scripts expose no `final` or `on_input` callback in the pinned Defold
function table. The generator rejects those hooks in `*.render.ts`, emits no
fake finalizer, and records teardown as requiring an unimplemented render
attachment provider. GUI and game-object contexts support all six ordinary
lifecycle callbacks.

The native/browser registration records and manifests live below
`.deherm/generated/` and are safe to delete and regenerate. The proxy is
placed beside its source so `player.script.ts` has the editor-facing
`player.script` path Defold users expect. It contains a generator marker,
source-relative path, source hash, schema fingerprint, and no user-owned
regions. Generation refuses to overwrite a sibling that lacks the marker.
Check mode fails on missing or stale proxies.

The bundle TypeScript project must include the fixed
`.deherm/generated/components/registry.ts` even when the SDK is generated into
a custom root. Its default `.deherm/**/*.ts` include already covers that
registry; generation does not add a redundant include, because changing a
generated tsconfig's bytes invalidates a locked Static Hermes application
source even when the selected files and emitted JavaScript are unchanged.

VS Code owns source editing, TypeScript diagnostics, hovers, transforms, and
debugging. Without a Defold editor plugin, the Defold editor indexes the
generated `.script`, not the `.script.ts` source. A future editor plugin may
associate the two resources, but the build does not depend on it.

The VS Code property/default-value inlays and live-instance navigation are
source-path and property-declaration based, not tied to `defineComponent`.
A focused class-source regression checks static `properties` anchors, `= value`
inlays, and authenticated live-value lens/hint projection. Generator and SDK
tests also cover class metadata, proxy lowering, instance state and HMR.
Class property anchors and live-value projection share the existing editor
pipeline; there is no separate class language server or debugger ABI.

# Runtime model

This section defines the runtime model. The generated capability gate now finds
all six Lua entry points installed and executable in the native Lua and Dynamic
Hermes harnesses (`attachComponent`, lifecycle, message, input, reload, and
detach). Packaged-engine status remains a separate evidence field; Static
Hermes component C-ABI projection remains fail-closed rather than inheriting
Dynamic Hermes evidence.

Instance identity is a 64-bit logical value represented as index plus
generation. Dense SoA storage tracks the native/Lua instance reference,
TypeScript root, component type, lifecycle mask, and state flags. Destruction
increments the generation before a slot is reused, making stale queued events
fail closed.

Game-object and GUI proxies forward create/init, update, final, message, input,
and reload. Render proxies forward init, update, message, and reload; their
provider owns teardown because Defold supplies no render-script final callback.
Hot
paths enqueue fixed-layout events into bounded per-world buffers; a single
bridge entry drains a dense batch into Hermes. Initialization and calls that
must synchronously return a Defold result can use a direct path. No normal-frame
operation may allocate native heap storage after pool warm-up.

For Lua-backed API calls, dispatch temporarily restores the exact proxy script
instance before invoking the cached Lua closure, then restores the prior stack
and instance even when the call fails.

# Why the proxy comes first

The proxy preserves behavior Defold already implements for script components:

* editor attachment to game objects and collections;
* factory/collection-factory creation;
* script property authoring and spawned-property overrides;
* message/input routing and component URLs;
* script lifecycle timing and reload callbacks.

Registering a custom native component is technically possible through dmSDK,
but it also requires resource loading, component world ownership, creation,
update, message/input routing, property get/set/iteration, reload behavior,
inspection, and build/editor asset handling. That backend becomes eligible only
after its generated harness reproduces the proxy backend's observable contract.

# Performance boundary

The proxy adds one Lua-to-native dispatch at each forwarded lifecycle boundary.
It must not add one Lua transition per engine API call: once TypeScript owns the
instance, direct dmSDK bindings handle APIs with native equivalents, and the
cached Lua compatibility dispatcher handles only script-only behavior.

The generated conformance report records bridge transitions, batch sizes,
allocation counts, pool high-water marks, and time per lifecycle phase. A
native component backend is adopted when measurements show the proxy boundary
is material or when an engine feature cannot be represented correctly by a
normal script proxy.

# Release gates

* Two instances of one component retain independent state and properties.
* Factory-created and collection-created instances behave identically to
  editor-authored instances.
* Every lifecycle callback has ordering and exception tests.
* Messages, input, URLs, hashes, properties, and current-instance calls round
  trip with differential Lua fixtures.
* Destruction releases all Hermes roots and callback handles; stale handles are
  rejected after slot reuse.
* Native and browser profiles pass the same component trace.
* Sanitizers and repeated create/destroy soak tests report no leaks or invalid
  access, and hot update/message paths stay within their allocation budgets.

The current VSIX was also exercised visibly against the installed Snake game:
live class values and static property inlays, an authored `update` breakpoint,
expanded `this` state and two native step-over operations were recorded in
`build/release-media/raw/vscode-{live,debug}.mp4`. This is actual editor UI
evidence in addition to the installed DAP adapter assertions.
