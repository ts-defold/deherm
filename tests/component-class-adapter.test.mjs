import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";

import { build } from "esbuild";

const componentSdk = path.resolve("packages/sdk/src/component.ts");

test("class factories retain plain state while refreshing helpers, callbacks and private brands", async () => {
  const result = await build({
    absWorkingDir: process.cwd(),
    stdin: {
      resolveDir: process.cwd(),
      sourcefile: "component-class-runtime.ts",
      loader: "ts",
      contents: `
        import { component, defineComponent, property, ScriptComponent } from "@ts-defold/deherm/component";

        const properties = { speed: property.number(3) } as const;
        let constructors = 0;

        class First extends ScriptComponent<typeof properties> {
          static readonly properties = properties;
          declare speed: number;
          counter = 0;
          #brand = 2;
          read = () => this.counter;
          helper(): number { return 1; }
          brand(): number { return this.#brand; }
          constructor() { super(); constructors += 1; }
          init(): void { this.counter = this.props.speed; }
          update(dt: number): void { this.counter += dt; }
          onInput(): boolean { return this.counter > 0; }
        }

        class Reloaded extends ScriptComponent<typeof properties> {
          static readonly properties = properties;
          counter = -1000;
          #brand = 9;
          read = () => this.counter * 2;
          helper(): number { return 10; }
          brand(): number { return this.#brand; }
          constructor() { super(); constructors += 1; }
          update(dt: number): void { this.counter += dt * this.helper(); this.props.speed += 1; }
          onReload(): void { this.counter += 100; }
        }

        class ConstructorOnly extends ScriptComponent {
          constructor() { super(); constructors += 1; }
        }

        const first = component(First);
        const reloaded = component(Reloaded);
        const constructorOnly = component(ConstructorOnly);
        const backing = first.createState!() as First;
        backing.speed = 7;
        first.init?.(backing);
        first.update?.(backing, 2);
        const consumed = first.onInput?.(backing, 1n as never, {});
        const refreshed = reloaded.reloadState!(backing) as Reloaded;
        reloaded.update?.(refreshed, 3);
        reloaded.onReload?.(refreshed);

        const secondBacking = first.createState!() as First;
        secondBacking.props.speed = 4;
        first.init?.(secondBacking);
        first.update?.(secondBacking, 1);
        constructorOnly.init?.(constructorOnly.createState!());

        const objectDefinition = defineComponent({ init(self: { value?: number }) { self.value = 9; } });
        const objectSelf: { value?: number } = {};
        objectDefinition.init?.(objectSelf);

        (globalThis as any).__classAdapterResult = {
          constructors,
          consumed,
          retainedCounter: refreshed.counter,
          secondCounter: secondBacking.counter,
          liveSpeed: Object.getOwnPropertyDescriptor(refreshed, "speed")?.value,
          callbackValue: refreshed.read(),
          privateBrand: refreshed.brand(),
          oldInstanceUnchanged: backing.counter,
          differentGeneration: refreshed !== backing,
          objectIdentity: objectSelf.value,
        };
      `,
    },
    alias: {
      "@ts-defold/deherm/component": componentSdk,
    },
    bundle: true,
    format: "iife",
    platform: "neutral",
    target: "es2020",
    write: false,
  });
  const context = { globalThis: null };
  context.globalThis = context;
  vm.runInNewContext(result.outputFiles[0].text, context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.__classAdapterResult)), {
    constructors: 4,
    consumed: true,
    retainedCounter: 139,
    secondCounter: 5,
    liveSpeed: 8,
    callbackValue: 278,
    privateBrand: 9,
    oldInstanceUnchanged: 9,
    differentGeneration: true,
    objectIdentity: 9,
  });
});

test("all class context bases refresh this-bound behavior while object callbacks retain self", async () => {
  const result = await build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "ts",
      contents: `
      import { component, defineComponent, ScriptComponent, GuiComponent, RenderComponent } from "@ts-defold/deherm/component";
      const results = [];
      for (const Base of [ScriptComponent, GuiComponent, RenderComponent]) {
        class Before extends Base { count = 0; update(dt: number) { this.count += dt; } }
        class After extends Base { count = -1; update(dt: number) { this.count += dt * 2; } onReload() { this.count += 10; } }
        const before = component(Before), after = component(After);
        const old = before.createState();
        before.update(old, 2);
        const next = after.reloadState(old);
        after.onReload(next);
        after.update(next, 3);
        const object = defineComponent({ update(self: { count: number }, dt: number) { self.count += dt; }, onReload(self: { count: number }) { self.count += 10; } });
        const self = { count: 2 };
        object.onReload(self);
        object.update(self, 3);
        results.push([old.count, next.count, self.count, Object.getPrototypeOf(next) === After.prototype]);
      }
      globalThis.results = results;
    `,
    },
    alias: { "@ts-defold/deherm/component": componentSdk },
    bundle: true,
    write: false,
    format: "iife",
    platform: "neutral",
    target: "es2020",
  });
  const context = {};
  vm.runInNewContext(result.outputFiles[0].text, context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.results)), [
    [2, 18, 15, true],
    [2, 18, 15, true],
    [2, 18, 15, true],
  ]);
});
