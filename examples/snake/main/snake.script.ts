import {
  component,
  ScriptComponent,
  factory,
  go,
  msg,
  property,
  vmath,
  type DefoldHash,
  type OnInputAction,
} from "@deherm/project";
import {
  HEIGHT,
  WIDTH,
  attractDirection,
  newSnake,
  stepSnake,
  turnSnake,
  type Direction,
  type SnakeState,
  type Status,
} from "../src/snake";

const UP: DefoldHash = "#up";
const RIGHT: DefoldHash = "#right";
const DOWN: DefoldHash = "#down";
const LEFT: DefoldHash = "#left";
const PAUSE: DefoldHash = "#pause";
const RESTART: DefoldHash = "#restart";
const CELL = 24;
const LEFT_EDGE = 480 - (WIDTH * CELL) / 2 + CELL / 2;
const BOTTOM_EDGE = 258 - (HEIGHT * CELL) / 2 + CELL / 2;

interface SnakeSelf {
  tickSeconds: number;
  state: SnakeState;
  mode: "attract" | "player";
  attractSeed: number;
  head: DefoldHash;
  body: DefoldHash[];
  food: DefoldHash;
  elapsed: number;
  lastScore: number;
  lastStatus: Status | "attract" | "";
}

function position(cell: number): ReturnType<typeof vmath.vector3> {
  return vmath.vector3(LEFT_EDGE + (cell % WIDTH) * CELL, BOTTOM_EDGE + Math.floor(cell / WIDTH) * CELL, 0);
}

function syncSprites(self: SnakeSelf): void {
  go.setPosition(position(self.state.body[0]!), self.head);
  while (self.body.length < self.state.length - 1) {
    self.body.push(factory.create("#body_factory", position(self.state.body[self.body.length + 1]!)));
  }
  for (let index = 0; index < self.body.length; index++) {
    go.setPosition(position(self.state.body[index + 1]!), self.body[index]!);
  }
  if (self.state.food >= 0) go.setPosition(position(self.state.food), self.food);
  else msg.post(self.food, "disable");
  const status = self.mode === "attract" ? "attract" : self.state.status;
  if (self.lastScore === self.state.score && self.lastStatus === status) return;
  self.lastScore = self.state.score;
  self.lastStatus = status;
  msg.post("/hud#hud", "snake_state", { score: self.state.score, status });
}

function reset(self: SnakeSelf, mode: "attract" | "player"): void {
  if (self.head !== undefined) go.delete(self.head);
  if (self.food !== undefined) go.delete(self.food);
  if (self.body !== undefined) for (const id of self.body) go.delete(id);
  self.mode = mode;
  self.state = newSnake(mode === "attract" ? self.attractSeed : 0x5eedd00d);
  if (mode === "attract") self.state.status = "playing";
  self.head = factory.create("#head_factory", position(self.state.body[0]!));
  self.body = [];
  self.food = factory.create("#food_factory", position(self.state.food));
  self.elapsed = 0;
  self.lastScore = -1;
  self.lastStatus = "";
  syncSprites(self);
}

class Snake extends ScriptComponent implements SnakeSelf {
  declare tickSeconds: number;
  declare state: SnakeState;
  declare mode: "attract" | "player";
  declare attractSeed: number;
  declare head: DefoldHash;
  declare body: DefoldHash[];
  declare food: DefoldHash;
  declare elapsed: number;
  declare lastScore: number;
  declare lastStatus: Status | "attract" | "";

  static readonly properties = {
    tickSeconds: property.number(0.13),
  } as const;
  private minimumTickSeconds(): number {
    return 0.05;
  }

  private applyTiming(): void {
    this.tickSeconds = Math.max(this.minimumTickSeconds(), this.tickSeconds);
    this.elapsed = 0;
  }

  override onReload(): void {
    this.applyTiming();
  }

  override init(): void {
    this.applyTiming();
    this.attractSeed = 0x5eedd00d;
    reset(this, "attract");
    msg.post(".", "acquire_input_focus");
  }
  override update(dt: number): void {
    if (this.state.status !== "playing") return;
    this.elapsed += dt;
    if (this.elapsed < this.tickSeconds) return;
    this.elapsed = 0;
    if (this.mode === "attract") turnSnake(this.state, attractDirection(this.state));
    stepSnake(this.state);
    if (this.mode === "attract" && this.state.status !== "playing") {
      this.attractSeed = (this.attractSeed + 0x9e3779b9) >>> 0;
      reset(this, "attract");
      return;
    }
    syncSprites(this);
  }
  override onInput(actionId: DefoldHash, action: OnInputAction): boolean {
    if (!action.pressed) return false;
    if (actionId === RESTART) {
      reset(this, "player");
      return true;
    }
    if (actionId === PAUSE) {
      if (this.mode === "attract") return false;
      this.state.status =
        this.state.status === "paused" ? "playing" : this.state.status === "playing" ? "paused" : this.state.status;
      this.elapsed = 0;
      syncSprites(this);
      return true;
    }
    const direction: Direction | undefined =
      actionId === UP ? 0 : actionId === RIGHT ? 1 : actionId === DOWN ? 2 : actionId === LEFT ? 3 : undefined;
    if (direction === undefined) return false;
    if (this.mode === "attract") reset(this, "player");
    turnSnake(this.state, direction);
    this.elapsed = 0;
    syncSprites(this);
    return true;
  }
}

export default component(Snake);
