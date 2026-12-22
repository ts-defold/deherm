import { component, ScriptComponent, go, msg, property, vmath, type DefoldHash } from "@deherm/project";

import { arenaMatch, projectedX, projectedY } from "../src/arena-match";
import {
  INFANTRY_FIRE_COOLDOWN_TICKS,
  PLAYER_MODE_DEAD,
  PLAYER_MODE_INFANTRY,
  PLAYER_MODE_TANK,
  VELOCITY_SCALE,
  driverByPlayerId,
  isometricSortZ,
  isometricDirectionX,
  isometricDirectionY,
  isometricDirectionIndexHysteretic,
  hexReliefLiftAtSimulation,
  type PlayerTransform,
} from "../src/generated-war-battles/index";
import {
  tankHullAnimation,
  tankHullIdleAnimation,
  tankTurretAnimation,
  tankWreckAnimation,
} from "../src/generated-tank-art";
import { heroAnimation, heroDeathAnimation, heroFireAnimation, heroHitAnimation } from "../src/generated-hero-art";
import { nextHeroHitSeconds } from "../src/hero-presentation";
import { REMOTE_CUE_NONE, remoteLifecycleCue } from "../src/generated-war-battles/remote-lifecycle";

/**
 * One remote tank game object owns both hull and turret sprites. Both layers
 * receive the same sampled pose and cannot split across Defold update order.
 * The local player's authored object uses the same arrangement.
 */

interface TankSelf {
  /** Editor property: the simulation slot this part belongs to. */
  slot: number;
  colour: number;
  mode: number;
  generation: number;
  chassis: number;
  direction: number;
  turretDirection: number;
  moving: boolean;
  heroDirection: number;
  heroMoving: boolean;
  heroFiring: boolean;
  heroHitActive: boolean;
  heroHitSeconds: number;
  heroPreviousHealth: number;
  heroDead: boolean;
  z: number;
  transform: PlayerTransform;
}

/**
 * Colour is decided by team when there are teams and by slot otherwise, so a
 * free-for-all still hands four visibly different tanks to the eye. The local
 * slot always takes colour zero.
 */
export function tankColour(slot: number, team: number, localSlot: number): number {
  if (slot === localSlot) return 0;
  if (team !== 0) return team === 1 ? 1 : 2;
  return 1 + (slot % 3);
}

function play(animation: DefoldHash): void {
  msg.post("#sprite", "play_animation", { id: animation });
}

function showHero(show: boolean): void {
  msg.post("#hero", show ? "enable" : "disable");
  msg.post("#sprite", show ? "disable" : "enable");
  msg.post("#turret", show ? "disable" : "enable");
}

class TankComponent extends ScriptComponent implements TankSelf {
  declare slot: number;
  declare colour: number;
  declare mode: number;
  declare generation: number;
  declare chassis: number;
  declare direction: number;
  declare turretDirection: number;
  declare moving: boolean;
  declare heroDirection: number;
  declare heroMoving: boolean;
  declare heroFiring: boolean;
  declare heroHitActive: boolean;
  declare heroHitSeconds: number;
  declare heroPreviousHealth: number;
  declare heroDead: boolean;
  declare z: number;
  declare transform: PlayerTransform;

  static readonly properties = {
    slot: property.number(0),
  } as const;

  override init(): void {
    this.mode = -1;
    this.generation = -1;
    // The first authoritative update selects the real chassis. Keeping an
    // invalid sentinel here also makes a respawn and a chassis change follow
    // the same deterministic selection path.
    this.chassis = 0;
    this.direction = -1;
    this.turretDirection = -1;
    this.moving = false;
    this.heroDirection = -1;
    this.heroMoving = false;
    this.heroFiring = false;
    this.heroHitActive = false;
    this.heroHitSeconds = 0;
    this.heroPreviousHealth = 0;
    this.heroDead = false;
    this.z = go.getPosition().z;
    this.transform = {
      x: 0,
      y: 0,
      hullX: 0,
      hullY: 0,
      turretX: 0,
      turretY: 0,
      active: 0,
      generation: 0,
      mode: PLAYER_MODE_DEAD,
      chassis: 0,
      velocityX: 0,
      velocityY: 0,
    };
    const match = arenaMatch();
    const world = match?.world;
    const team = world === undefined ? 0 : world.playerTeam[Math.trunc(this.slot)]!;
    this.colour = tankColour(Math.trunc(this.slot), team, match === undefined ? -1 : match.localSlot);
    msg.post("#hero", "disable");
    msg.post("#turret", "disable");
    play(tankHullIdleAnimation(this.colour, 1, 4));
  }

  override update(dt: number): void {
    const match = arenaMatch();
    const world = match?.world;
    if (world === undefined) return;
    const slot = Math.trunc(this.slot);
    if (!(match?.samplePlayerTransform(slot, this.transform) ?? false)) return;
    if (this.transform.active === 0) {
      go.delete();
      return;
    }
    const colour = tankColour(slot, world.playerTeam[slot]!, match === undefined ? -1 : match.localSlot);
    const colourChanged = colour !== this.colour;
    this.colour = colour;
    const chassis = this.transform.chassis;
    const chassisChanged = chassis !== this.chassis;
    this.chassis = chassis;
    const mode = this.transform.mode;
    const modeChanged = mode !== this.mode;
    if (match?.mode === "online") {
      const cue = remoteLifecycleCue(this.mode, this.generation, mode, this.transform.generation);
      if (cue !== REMOTE_CUE_NONE) {
        msg.post("/arena#arena", "remote_lifecycle_cue", {
          x: this.transform.x,
          y: this.transform.y,
          cue,
        });
      }
    }
    this.generation = this.transform.generation;
    if (modeChanged) {
      const wasInfantry = this.mode === PLAYER_MODE_INFANTRY;
      this.mode = mode;
      this.heroDead = mode === PLAYER_MODE_DEAD && wasInfantry;
      showHero(mode === PLAYER_MODE_INFANTRY || this.heroDead);
      if (mode === PLAYER_MODE_INFANTRY) {
        this.heroDirection = -1;
        this.heroHitActive = false;
        this.heroHitSeconds = 0;
        this.heroPreviousHealth = world.playerHealth[slot]!;
      }
      if (mode !== PLAYER_MODE_TANK) msg.post("#turret", "disable");
      else {
        msg.post("#turret", "enable");
        this.direction = -1;
        this.turretDirection = -1;
      }
      if (this.heroDead) {
        const direction = this.heroDirection >= 0 ? this.heroDirection : 1;
        msg.post("#hero", "play_animation", {
          id: heroDeathAnimation(direction, driverByPlayerId(slot + 1).variant),
        });
      } else if (mode === PLAYER_MODE_DEAD) play(tankWreckAnimation(this.colour, chassis));
    } else if (mode === PLAYER_MODE_DEAD && colourChanged && !this.heroDead) {
      play(tankWreckAnimation(this.colour, chassis));
    }

    const drawZ = isometricSortZ(this.transform.x, this.transform.y);
    go.setPosition(
      vmath.vector3(
        projectedX(this.transform.x, this.transform.y),
        projectedY(this.transform.x, this.transform.y) + hexReliefLiftAtSimulation(this.transform.x, this.transform.y),
        drawZ,
      ),
    );
    if (mode === PLAYER_MODE_DEAD) return;
    if (mode === PLAYER_MODE_TANK) {
      const moving =
        Math.abs(this.transform.velocityX) >= VELOCITY_SCALE || Math.abs(this.transform.velocityY) >= VELOCITY_SCALE;
      const movementChanged = moving !== this.moving;
      const direction = isometricDirectionIndexHysteretic(
        isometricDirectionX(this.transform.hullX, this.transform.hullY),
        isometricDirectionY(this.transform.hullX, this.transform.hullY),
        this.direction,
      );
      if (direction !== this.direction || colourChanged || chassisChanged || modeChanged || movementChanged) {
        this.direction = direction;
        this.moving = moving;
        play(
          moving
            ? tankHullAnimation(this.colour, chassis, direction)
            : tankHullIdleAnimation(this.colour, chassis, direction),
        );
      }
      const turretDirection = isometricDirectionIndexHysteretic(
        isometricDirectionX(this.transform.turretX, this.transform.turretY),
        isometricDirectionY(this.transform.turretX, this.transform.turretY),
        this.turretDirection,
      );
      if (turretDirection !== this.turretDirection || colourChanged || chassisChanged || modeChanged) {
        this.turretDirection = turretDirection;
        msg.post("#turret", "play_animation", { id: tankTurretAnimation(this.colour, chassis, turretDirection) });
      }
      go.setRotation(vmath.quatRotationZ(0));
    } else {
      const health = world.playerHealth[slot]!;
      this.heroHitSeconds = nextHeroHitSeconds(this.heroPreviousHealth, health, this.heroHitSeconds, dt, modeChanged);
      this.heroPreviousHealth = health;
      const heroHit = this.heroHitSeconds > 0;
      const heroDirection = isometricDirectionIndexHysteretic(
        isometricDirectionX(this.transform.hullX, this.transform.hullY),
        isometricDirectionY(this.transform.hullX, this.transform.hullY),
        this.heroDirection,
      );
      const heroMoving =
        Math.abs(this.transform.velocityX) >= VELOCITY_SCALE || Math.abs(this.transform.velocityY) >= VELOCITY_SCALE;
      const heroFiring = world.playerCooldown[slot]! > INFANTRY_FIRE_COOLDOWN_TICKS - 10;
      if (
        heroDirection !== this.heroDirection ||
        heroMoving !== this.heroMoving ||
        heroFiring !== this.heroFiring ||
        heroHit !== this.heroHitActive ||
        modeChanged
      ) {
        this.heroDirection = heroDirection;
        this.heroMoving = heroMoving;
        this.heroFiring = heroFiring;
        this.heroHitActive = heroHit;
        msg.post("#hero", "play_animation", {
          id: heroHit
            ? heroHitAnimation(heroDirection, driverByPlayerId(slot + 1).variant)
            : heroFiring
              ? heroFireAnimation(heroDirection, driverByPlayerId(slot + 1).variant)
              : heroAnimation(heroDirection, heroMoving, driverByPlayerId(slot + 1).variant),
        });
      }
      go.setRotation(vmath.quatRotationZ(0));
    }
  }
}

export default component(TankComponent);
