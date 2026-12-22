import {
  camera,
  defold,
  component,
  ScriptComponent,
  go,
  hashLiteral,
  property,
  sys,
  vmath,
  type DefoldHash,
} from "@deherm/project";
import { LandwardCameraFramer, type CameraFrameTarget } from "../src/generated-war-battles/camera-framing";
import { arenaMatch } from "../src/arena-match";

/**
 * The follow target reports itself instead of being sampled.
 *
 * `go.get_position(id)` is declared for `String`, `Hash` and `Url` but only the
 * current-instance shape is implemented in the generated value bindings, so a
 * camera cannot read another game object's transform yet. A message carries the
 * target's world position instead, which is an implemented
 * `msg.post(String, String, Table)` shape.
 */
const PLAYER_AT = hashLiteral("#player_at");
const CAMERA_IMPACT = hashLiteral("#camera_impact");
const SHAKE_DURATION = 0.18;
const SHAKE_RADIUS = 360;
const MAX_SHAKE_PIXELS = 14;

interface PlayerAt {
  readonly x: number;
  readonly y: number;
  /** Snap when ownership moves to a newly spawned authoritative body. */
  readonly snap?: boolean;
}

interface CameraImpact {
  readonly x: number;
  readonly y: number;
  readonly strength: number;
}

interface CameraSelf {
  /** Editor properties: the world rectangle the view is clamped inside, in pixels. */
  worldMinX: number;
  worldMinY: number;
  worldMaxX: number;
  worldMaxY: number;
  /** Editor property: maximum look-ahead ahead of the target, in pixels. */
  lookAhead: number;
  /** Editor property: target speed at which look-ahead reaches its maximum. */
  lookAheadSpeed: number;
  /** Editor property: exponential rate at which look-ahead eases in and out. */
  lookAheadRate: number;
  /** Editor property: exponential rate at which the view converges on its target. */
  followRate: number;
  /** Editor property: seconds between camera trace lines, 0 disables them. */
  traceInterval: number;
  /** Editor property: fallback orthographic zoom when no camera component answers. */
  zoom: number;
  /** Editor property: minimum vertical camera overscan reserved for opaque HUD chrome. */
  hudVerticalOverscan: number;

  halfWidth: number;
  halfHeight: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  viewX: number;
  viewY: number;
  viewZ: number;
  leadX: number;
  leadY: number;
  targetX: number;
  targetY: number;
  previousTargetX: number;
  previousTargetY: number;
  clampedX: boolean;
  clampedY: boolean;
  traceElapsed: number;
  /** Fixed-lifetime deterministic camera impulse, in world pixels. */
  shakeRemaining: number;
  shakeElapsed: number;
  shakeAmplitude: number;
  shakePhase: number;
  landFramer?: LandwardCameraFramer;
  frameTarget: CameraFrameTarget;
}

function clamp(value: number, minimum: number, maximum: number): number {
  if (value < minimum) return minimum;
  if (value > maximum) return maximum;
  return value;
}

/**
 * Derive the clamp rectangle from the world bounds and the half view. A world
 * smaller than the view on an axis collapses that axis to its centre so the
 * camera never shows outside the map on one side while chasing the other.
 */
function resolveBounds(self: CameraSelf): void {
  self.minX = self.worldMinX + self.halfWidth;
  self.maxX = self.worldMaxX - self.halfWidth;
  if (self.minX > self.maxX) {
    const centre = (self.worldMinX + self.worldMaxX) * 0.5;
    self.minX = centre;
    self.maxX = centre;
  }
  // The top and bottom HUD occupy part of the visible canvas. An absolute
  // editor value alone is insufficient when auto-fit increases the world-space
  // view on a smaller browser window: the edge spawn can end up under the HUD
  // even though it fitted at the reference resolution. Keep the authored value
  // as a minimum and reserve half the actual vertical half-view at every size.
  // This is presentation-only; simulation bounds and spawn selection do not move.
  const hudOverscan = Math.max(self.hudVerticalOverscan, self.halfHeight * 0.5);
  self.minY = self.worldMinY + self.halfHeight - hudOverscan;
  self.maxY = self.worldMaxY - self.halfHeight + hudOverscan;
  if (self.minY > self.maxY) {
    const centre = (self.worldMinY + self.worldMaxY) * 0.5;
    self.minY = centre;
    self.maxY = centre;
  }
}

/** Write the smoothed view position, snapped to whole world pixels. */
function commit(self: CameraSelf): void {
  const baseX = clamp(self.viewX, self.minX, self.maxX);
  const baseY = clamp(self.viewY, self.minY, self.maxY);
  let shakeX = 0;
  let shakeY = 0;
  if (self.shakeRemaining > 0 && self.shakeAmplitude > 0) {
    const envelope = (self.shakeRemaining / SHAKE_DURATION) ** 2;
    const phase = self.shakePhase + self.shakeElapsed * 61;
    shakeX = Math.sin(phase * 1.7) * self.shakeAmplitude * envelope;
    shakeY = Math.cos(phase * 2.3) * self.shakeAmplitude * envelope;
  }
  // Clamp after applying the impulse so shake never reveals outside the map.
  const x = clamp(baseX + shakeX, self.minX, self.maxX);
  const y = clamp(baseY + shakeY, self.minY, self.maxY);
  self.clampedX = baseX !== self.viewX || x !== baseX + shakeX;
  self.clampedY = baseY !== self.viewY || y !== baseY + shakeY;
  // Keep the smoothed follow state free of the transient impulse. Otherwise
  // the next frame would chase the shaken position and the envelope would
  // become a second, unbounded follow offset.
  self.viewX = baseX;
  self.viewY = baseY;
  // The reference scale is a whole-pixel integer zoom, so the view origin is
  // snapped to whole world pixels; a fractional origin would shimmer the
  // tilemap at the authored scale.
  go.setPosition(vmath.vector3(Math.round(x), Math.round(y), self.viewZ));
}

class CameraComponent extends ScriptComponent implements CameraSelf {
  declare worldMinX: number;
  declare worldMinY: number;
  declare worldMaxX: number;
  declare worldMaxY: number;
  declare lookAhead: number;
  declare lookAheadSpeed: number;
  declare lookAheadRate: number;
  declare followRate: number;
  declare traceInterval: number;
  declare zoom: number;
  declare hudVerticalOverscan: number;
  declare halfWidth: number;
  declare halfHeight: number;
  declare minX: number;
  declare maxX: number;
  declare minY: number;
  declare maxY: number;
  declare viewX: number;
  declare viewY: number;
  declare viewZ: number;
  declare leadX: number;
  declare leadY: number;
  declare targetX: number;
  declare targetY: number;
  declare previousTargetX: number;
  declare previousTargetY: number;
  declare clampedX: boolean;
  declare clampedY: boolean;
  declare traceElapsed: number;
  declare shakeRemaining: number;
  declare shakeElapsed: number;
  declare shakeAmplitude: number;
  declare shakePhase: number;
  declare landFramer?: LandwardCameraFramer;
  declare frameTarget: CameraFrameTarget;

  static readonly properties = {
    worldMinX: property.number(0),
    worldMinY: property.number(0),
    worldMaxX: property.number(0),
    worldMaxY: property.number(0),
    lookAhead: property.number(56),
    lookAheadSpeed: property.number(180),
    lookAheadRate: property.number(3),
    followRate: property.number(7),
    traceInterval: property.number(1),
    zoom: property.number(2),
    hudVerticalOverscan: property.number(80),
  } as const;

  override init(): void {
    // The visible world rectangle is the reference display size divided by the
    // camera's effective orthographic zoom. Auto-fit contributes a
    // browser-size-dependent multiplier; reading it from the active camera
    // keeps clamp arithmetic and projection from drifting apart.
    const cameras = camera.getCameras();
    const active = cameras.length > 0 ? cameras[0] : undefined;
    const zoomMultiplier = active === undefined ? this.zoom : camera.getOrthographicZoom(active);
    // Defold specifies 1.0 for fixed mode, so this call covers every mode
    // without evaluating a generated script constant at runtime.
    const autoZoom = active === undefined ? 1 : camera.getOrthographicAutoZoom(active);
    const zoom = zoomMultiplier * autoZoom;
    const displayWidth = sys.getConfigNumber("display.width", 1280);
    const displayHeight = sys.getConfigNumber("display.height", 720);
    this.halfWidth = displayWidth / zoom / 2;
    this.halfHeight = displayHeight / zoom / 2;
    resolveBounds(this);
    defold.log(
      "info",
      `war-battles:camera-init:zoom=${zoom.toFixed(2)}:view=${(this.halfWidth * 2).toFixed(0)}x${(this.halfHeight * 2).toFixed(0)}` +
        `:cameras=${cameras.length}`,
    );
    defold.log(
      "info",
      `war-battles:camera-bounds:x=[${this.minX.toFixed(1)},${this.maxX.toFixed(1)}]:y=[${this.minY.toFixed(1)},${this.maxY.toFixed(1)}]`,
    );

    // The authored camera position seeds the view until the first target
    // report arrives, so a launch never starts from the world origin.
    const position = go.getPosition();
    this.viewZ = position.z;
    this.viewX = position.x;
    this.viewY = position.y;
    this.targetX = position.x;
    this.targetY = position.y;
    this.previousTargetX = position.x;
    this.previousTargetY = position.y;
    this.leadX = 0;
    this.leadY = 0;
    this.clampedX = false;
    this.clampedY = false;
    this.traceElapsed = 0;
    this.shakeRemaining = 0;
    this.shakeElapsed = 0;
    this.shakeAmplitude = 0;
    this.shakePhase = 0;
    this.landFramer = undefined;
    this.frameTarget = { x: this.targetX, y: this.targetY };
    commit(this);
  }

  override onMessage(messageId: DefoldHash, message: PlayerAt | CameraImpact): void {
    if (messageId === PLAYER_AT) {
      const player = message as PlayerAt;
      const plan = arenaMatch()?.world?.map.plan;
      if (plan !== undefined && this.landFramer?.seed !== plan.seed) this.landFramer = new LandwardCameraFramer(plan);
      if (plan === undefined) this.landFramer = undefined;
      if (this.landFramer !== undefined) {
        this.landFramer.frame(player.x, player.y, this.halfWidth, this.halfHeight, this.frameTarget);
      } else {
        this.frameTarget.x = player.x;
        this.frameTarget.y = player.y;
      }
      this.targetX = this.frameTarget.x;
      this.targetY = this.frameTarget.y;
      if (player.snap === true) {
        // Engagement, restart and respawn can relocate the authoritative
        // player by more than a whole screen. Easing from the title-camera
        // position leaves the tank clipped or absent while gameplay is already
        // accepting input, so ownership transitions snap exactly once. Normal
        // movement continues through the smoothed follow path below.
        this.viewX = this.targetX;
        this.viewY = this.targetY;
        this.previousTargetX = this.targetX;
        this.previousTargetY = this.targetY;
        this.leadX = 0;
        this.leadY = 0;
        commit(this);
        defold.log(
          "info",
          `war-battles:camera-snap:player=${player.x.toFixed(1)},${player.y.toFixed(1)}` +
            `:view=${this.viewX.toFixed(1)},${this.viewY.toFixed(1)}` +
            `:extent=${this.halfWidth.toFixed(1)},${this.halfHeight.toFixed(1)}`,
        );
      }
      return;
    }
    if (messageId !== CAMERA_IMPACT) return;
    const impact = message as CameraImpact;
    const dx = impact.x - this.viewX;
    const dy = impact.y - this.viewY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance >= SHAKE_RADIUS) return;
    const proximity = 1 - distance / SHAKE_RADIUS;
    const amplitude = Math.min(MAX_SHAKE_PIXELS, Math.max(0, impact.strength) * proximity);
    if (amplitude <= 0) return;
    this.shakeAmplitude = Math.max(this.shakeAmplitude, amplitude);
    this.shakeRemaining = Math.max(this.shakeRemaining, SHAKE_DURATION);
    this.shakeElapsed = 0;
    // The phase is an incrementing deterministic sequence, not a random
    // source, so replayed event streams produce identical camera motion.
    this.shakePhase += 1.61803398875;
    if (this.shakePhase > 1000) this.shakePhase -= 1000;
  }

  override update(dt: number): void {
    if (dt <= 0) return;

    // Look-ahead is derived from the target's own motion rather than from its
    // input, so the camera stays decoupled from the player component.
    const velocityX = (this.targetX - this.previousTargetX) / dt;
    const velocityY = (this.targetY - this.previousTargetY) / dt;
    this.previousTargetX = this.targetX;
    this.previousTargetY = this.targetY;

    const speed = Math.sqrt(velocityX * velocityX + velocityY * velocityY);
    let desiredLeadX = 0;
    let desiredLeadY = 0;
    if (speed > 1 && this.lookAhead > 0) {
      const reach = Math.min(1, speed / this.lookAheadSpeed) * this.lookAhead;
      desiredLeadX = (velocityX / speed) * reach;
      desiredLeadY = (velocityY / speed) * reach;
    }
    const leadBlend = 1 - Math.exp(-this.lookAheadRate * dt);
    this.leadX += (desiredLeadX - this.leadX) * leadBlend;
    this.leadY += (desiredLeadY - this.leadY) * leadBlend;

    if (this.shakeRemaining > 0) {
      this.shakeElapsed += dt;
      this.shakeRemaining -= dt;
      if (this.shakeRemaining <= 0) {
        this.shakeRemaining = 0;
        this.shakeElapsed = 0;
        this.shakeAmplitude = 0;
      }
    }

    const followBlend = 1 - Math.exp(-this.followRate * dt);
    this.viewX += (this.targetX + this.leadX - this.viewX) * followBlend;
    this.viewY += (this.targetY + this.leadY - this.viewY) * followBlend;
    commit(this);

    if (this.traceInterval <= 0) return;
    this.traceElapsed += dt;
    if (this.traceElapsed < this.traceInterval) return;
    this.traceElapsed = 0;
    const clamped = this.clampedX ? (this.clampedY ? "xy" : "x") : this.clampedY ? "y" : "none";
    defold.log(
      "info",
      `war-battles:camera:${this.viewX.toFixed(1)}:${this.viewY.toFixed(1)}` +
        `:target=${this.targetX.toFixed(1)},${this.targetY.toFixed(1)}:lead=${this.leadX.toFixed(1)},${this.leadY.toFixed(1)}:clamped=${clamped}`,
    );
  }
}

export default component(CameraComponent);
