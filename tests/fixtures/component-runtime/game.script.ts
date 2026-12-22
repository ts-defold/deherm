import { component, ScriptComponent, property, type DefoldHash, type DefoldUrl } from "@ts-defold/deherm/component";
const host = (globalThis as typeof globalThis & {
  __defoldHostV1: { log(level: string, message: string): void };
}).__defoldHostV1;

class Game extends ScriptComponent {
  static readonly properties = { speed: property.number(120) };
  declare speed: number;
  #frames = 0;
  total = 0;
  reloads = 0;
  override init(): void {
    host.log("info", `game:init:${this.speed ?? 0}`);
  }
  override update(dt: number): void {
    this.#frames += 1;
    this.speed += dt;
    this.total = (this.total ?? 0) + dt;
    host.log("info", `game:update:${this.total.toFixed(2)}`);
  }
  override onMessage(messageId: DefoldHash, message: { damage: number }, sender: DefoldUrl): void {
    host.log("info", `game:message:${messageId}:${message.damage}:${sender}`);
  }
  override onInput(actionId: DefoldHash, action: {
    pressed: boolean;
    nested?: { label: string };
    samples?: readonly number[];
  }): boolean {
    if (action.nested) {
      host.log("info", `game:complex:${action.nested?.label}:${action.samples?.[1]}`);
    }
    host.log("info", `game:input:${actionId}:${action.pressed}`);
    return action.pressed;
  }
  override onReload(): void {
    this.reloads = (this.reloads ?? 0) + 1;
    host.log("info", `game:reload:${this.reloads}`);
  }
  override final(): void { host.log("info", "game:final:true"); }
}

export default component(Game);
