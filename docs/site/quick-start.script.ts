import { component, ScriptComponent, go, property, vmath } from "@deherm/project";

class Player extends ScriptComponent {
  static readonly properties = { speed: property.number(180) } as const;
  declare speed: number;

  override update(dt: number): void {
    const p = go.getPosition();
    go.setPosition(vmath.vector3(p.x + this.speed * dt, p.y, p.z));
  }
}

export default component(Player);
