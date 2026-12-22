import { defineComponent, go, property, vmath } from "@deherm/project";

export default defineComponent({
  properties: { speed: property.number(180) },
  update(self: { speed: number }, dt: number): void {
    const p = go.getPosition();
    go.setPosition(vmath.vector3(p.x + self.speed * dt, p.y, p.z));
  },
});
