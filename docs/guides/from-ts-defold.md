# From ts-defold to déherm

Keep building with Defold. Bring your TypeScript into a JavaScript runtime.

déherm is the next step from the ts-defold community: a generated project SDK,
Hermes integration, and a development workflow for VS Code and the terminal.
It is currently a **0.1 developer preview**, with the first npm release still
pending. Start with the [source setup](../../README.md#working-on-déherm) and
[Snake](../../examples/snake), then migrate a small part of your game.

## What changes

The original ts-defold toolkit made TypeScript a productive way to write Lua
scripts. It already offered types, completion, project templates, and debugging
with source maps. déherm builds on that work with a different execution model.

| Your workflow     | Original ts-defold                                                                                 | déherm                                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Game logic        | TypeScriptToLua emits Lua for Defold.                                                              | Hermes runs JavaScript on native targets; HTML5 uses the browser's JavaScript engine.                                    |
| Runtime semantics | JavaScript behavior is translated into Lua, with the documented TSTL caveats.                      | Game logic uses JavaScript semantics. Calls into Defold still obey the engine's API rules.                               |
| Project API       | Defold typings and extension type libraries, with `.script_api` generation or custom declarations. | A locally generated SDK joins the selected engine's source-derived policy with supported project extension inputs.       |
| Iteration         | A compiler watcher, with build and reload tools configured around it.                              | The development TUI coordinates generation, compilation, launch, hot reload, and runtime status.                         |
| Inspection        | TypeScript tooling and source-mapped debugging.                                                    | Defold resource navigation, component defaults, connected instance values, source-mapped debugging, and profile capture. |

Lua remains a good fit for Defold. A game already using the original toolkit
does not need to migrate to keep working. Choose déherm when JavaScript runtime
behavior, generated native bindings, and the integrated workflow fit your game.

## Port one component first

1. **Work on a branch.** Keep your collections, atlases, sprites, GUI resources,
   and `game.project`. Identify one small component with few dependencies.
2. **Set up the preview and inspect Snake.** Open the directory containing its
   `package.json` in VS Code. Run `pnpm dev`, press `p` to build and launch,
   and try the game before changing your own project.
3. **Install déherm in your game when a preview package is available.** Run the
   commands below from the directory containing `game.project`. Today, follow
   the source setup instead of fetching the unpublished npm package.
4. **Port the component.** Use generated imports from `@deherm/project` and
   `defineComponent` lifecycle methods. Declare editor properties with
   `property`. Attach the generated `.script` proxy to the game object in Defold.
5. **Check the running game.** Confirm input, messages, property overrides, and
   resource references. Move the next component only after this one behaves as
   expected.

After npm publication:

```sh
pnpm add -D @ts-defold/deherm
pnpm exec deherm generate
pnpm exec deherm dev
```

`dev` checks whether generation is current, so it also handles the ordinary
save/build loop. `generate` is available explicitly for CI or manual workflows.
Generation reuses unchanged inputs. It does not require an LLM or an upstream
Defold source checkout on the user's machine.

A game-object component can start like this:

```ts
import { defineComponent, go, property, vmath } from "@deherm/project";

interface Player {
  speed: number;
}

export default defineComponent({
  properties: { speed: property.number(180) },

  update(self: Player, dt: number): void {
    const position = go.getPosition();
    go.setPosition(vmath.vector3(position.x + self.speed * dt, position.y, position.z));
  },
});
```

Save it as `src/player.script.ts`; attach the generated
`/src/player.script` resource in Defold. Use `.gui.ts` for GUI components and
`.render.ts` for render scripts. The generated context projects typecheck the
APIs appropriate to each script kind. The language server adds Defold resource
navigation; ordinary TypeScript checking remains with the TypeScript tooling.

This is not a drop-in TSTL compiler replacement. Update lifecycle names, API
imports, and generated proxy attachments as you migrate. Avoid having TSTL and
déherm both generate the same script resource.

## Check your dependencies

- **JavaScript libraries:** use packages that fit the selected runtime and build
  mode. An npm package may depend on the DOM, Node.js, or native services that
  Hermes does not supply. Static Hermes also has a supported typed subset.
- **Lua libraries:** they do not become JavaScript imports automatically. Keep
  them in the Lua portion of the game or expose an explicit integration.
- **Defold native extensions:** déherm consumes supported extension metadata and
  source inputs. Inspect the generated API and test the targets your game uses.
  Custom or opaque APIs can require additional integration.
- **React Native packages:** package-format recognition is not runtime
  compatibility. `deherm module report <package>` identifies formats, target
  information, and adapter requirements; it does not make every TurboModule,
  Nitro, Expo, or JSI package work in Defold.

Bindings come from the selected Defold revision's source facts. Their names,
calling conventions, and context requirements follow that engine revision;
documentation supplies descriptions and cross-checks rather than overriding
source. Channel updates are offered explicitly, and accepted revisions are
recorded for repeatable builds. See [version selection](../../README.md#quick-start).

## Iterate, inspect, and bundle

Use Defold's visual editor for collections, components, and resources. Use
VS Code for TypeScript, with the [déherm extension](../../editors/vscode).
Start `deherm dev`, launch a development game, then select **déherm: Attach to
running game**. The editor can show connected instance values, source-mapped
breakpoints, scopes, and evaluation. CPU profiles and heap snapshots use
`.cpuprofile` and `.heapsnapshot` formats readable by standard developer tools.

On native targets, the dynamic development path lets you reload game code
without relinking the engine on every save. Changes to native code or extension
dependencies still require a native rebuild. Release builds can use dynamic
application mode or opt into Static Hermes with `--application-mode static` for
supported typed code. A release build does not automatically mean AOT.
HTML5 runs JavaScript in the browser and calls the Defold Wasm engine; it does
not embed Hermes in Wasm. See [build and runtime options](../../README.md#how-it-runs).

Hermes adds native binary size and calls across the engine boundary have a
cost. The [site's measurements](https://ts-defold.dev/deherm/docs/#performance)
distinguish release bundle samples from transport microbenchmarks. Profile
your game on its actual devices rather than treating a bridge benchmark as a
frame-rate prediction.

## Keep learning

- [Snake: a small game and an editor-tools walkthrough](../../examples/snake)
- [CLI setup and build options](../../README.md)
- [VS Code debugging and profiling](../../editors/vscode)
- [Original ts-defold extension workflow](https://ts-defold.dev/configuration/def-extensions/)
- [TypeScriptToLua runtime caveats](https://typescripttolua.github.io/docs/caveats/)
- [Defold building blocks](https://defold.com/manuals/building-blocks/)
