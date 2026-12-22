import {
  defold,
  component,
  ScriptComponent,
  go,
  hashLiteral,
  msg,
  property,
  vmath,
  type DefoldHash,
  type Vector3,
} from "@deherm/project";

import {
  MAX_PROJECTILES,
  WEAPON_MORTAR,
  isometricArcHeight,
  isometricSortZ,
  weaponById,
  weaponUpgradeById,
} from "../src/generated-war-battles/index";
import { arenaMatch, projectedDirectionRadians, projectedX, projectedY } from "../src/arena-match";

/**
 * A projectile, in either of the two shapes this scene needs.
 *
 * `slot < 0` is the tutorial rocket: a physics-driven object with a `dir`
 * vector3 property, a kinematic collision object in the `rockets` group, and the
 * once-forward explosion. It is the scripted demonstration the packaged runtime
 * gates observe, and its behaviour and its markers are deliberately unchanged.
 *
 * `slot >= 0` is an arena shot: a pure renderer bound to one authoritative
 * projectile slot, with no physics at all. Hits, bounces and splash are decided
 * by `BattleWorld`, identically on the server and on every client; Box2D has no
 * opinion about them.
 */

const COLLISION_RESPONSE = hashLiteral("#collision_response");
const ANIMATION_DONE = hashLiteral("#animation_done");
const EXPLOSION = hashLiteral("#explosion");

const SPEED = 400;
const LIFETIME = 1;

/** Arena projectile sprites, indexed by weapon id. */
const WEAPON_SPRITES: readonly DefoldHash[] = [
  hashLiteral("#proj-cannon"),
  hashLiteral("#proj-cannon"),
  hashLiteral("#proj-machinegun"),
  hashLiteral("#proj-railgun"),
  hashLiteral("#proj-scatter"),
  hashLiteral("#proj-mortar"),
  hashLiteral("#proj-ricochet"),
];

interface RocketSelf {
  /** Editor property written by `factory.create` on the tutorial rocket. */
  dir: Vector3;
  /** Editor property: authoritative projectile slot, or -1 for the tutorial rocket. */
  slot: number;
  /** Editor property: the slot's generation when this object was created. */
  generation: number;
  /** Editor property: weapon id, used to pick the sprite. */
  weapon: number;
  speed: number;
  life: number;
  exploded: boolean;
  arena: boolean;
  z: number;
  maximumLife: number;
}

class RocketComponent extends ScriptComponent implements RocketSelf {
  declare dir: Vector3;
  declare slot: number;
  declare generation: number;
  declare weapon: number;
  declare speed: number;
  declare life: number;
  declare exploded: boolean;
  declare arena: boolean;
  declare z: number;
  declare maximumLife: number;

  static readonly properties = {
    dir: property.vector3(0, 0, 0),
    slot: property.number(-1),
    generation: property.number(0),
    weapon: property.number(0),
  } as const;

  override init(): void {
    this.arena = Math.trunc(this.slot) >= 0;
    this.speed = SPEED;
    this.life = LIFETIME;
    this.exploded = false;
    this.maximumLife = 0;
    if (this.arena) {
      this.z = go.getPosition().z;
      const weapon = Math.trunc(this.weapon);
      const sprite = WEAPON_SPRITES[weapon >= 0 && weapon < WEAPON_SPRITES.length ? weapon : 0]!;
      msg.post("#sprite", "play_animation", { id: sprite });
      if (weapon === WEAPON_MORTAR) {
        const world = arenaMatch()?.world;
        const slot = Math.trunc(this.slot);
        const upgradeId = world?.projectileUpgrade[slot] ?? 0;
        this.maximumLife = Math.max(
          1,
          weaponById(weapon).lifetimeTicks + (upgradeId === 0 ? 0 : weaponUpgradeById(upgradeId).lifetimeDelta),
        );
      }
      return;
    }
    go.setRotation(vmath.quatRotationZ(Math.atan2(this.dir.y, this.dir.x)));
    defold.log("info", `war-battles:rocket-init:${this.dir.x.toFixed(2)}:${this.dir.y.toFixed(2)}`);
  }

  override update(dt: number): void {
    if (this.arena) {
      const world = arenaMatch()?.world;
      if (world === undefined) return;
      const slot = Math.trunc(this.slot);
      if (
        slot >= MAX_PROJECTILES ||
        world.projectileActive[slot] === 0 ||
        world.projectileGeneration[slot] !== Math.trunc(this.generation)
      ) {
        go.delete();
        return;
      }
      const worldX = world.projectileX[slot]!;
      const worldY = world.projectileY[slot]!;
      const arc = isometricArcHeight(world.projectileLife[slot]!, this.maximumLife, 48);
      go.setPosition(
        vmath.vector3(
          projectedX(worldX, worldY),
          projectedY(worldX, worldY) + arc,
          isometricSortZ(worldX, worldY, 0.003),
        ),
      );
      go.setRotation(
        vmath.quatRotationZ(
          projectedDirectionRadians(world.projectileDirectionX[slot]!, world.projectileDirectionY[slot]!),
        ),
      );
      return;
    }

    if (this.exploded) return;
    this.life -= dt;
    if (this.life <= 0) {
      defold.log("info", "war-battles:rocket-expired");
      go.delete();
      return;
    }
    const position = go.getPosition();
    go.setPosition(
      vmath.vector3(position.x + this.dir.x * this.speed * dt, position.y + this.dir.y * this.speed * dt, position.z),
    );
  }

  override onMessage(messageId: DefoldHash, message: { readonly other_id: DefoldHash }): void {
    if (this.arena) return;
    if (messageId === COLLISION_RESPONSE) {
      if (this.exploded) return;
      this.exploded = true;
      go.delete(message.other_id);
      msg.post("/gui#ui", "add_score", { score: 100 });
      msg.post("#sprite", "play_animation", { id: EXPLOSION });
      go.setRotation(vmath.quat(0, 0, 0, 1));
      defold.log("info", "war-battles:rocket-hit");
    } else if (messageId === ANIMATION_DONE) {
      defold.log("info", "war-battles:rocket-explosion-done");
      go.delete();
    }
  }
}

export default component(RocketComponent);
