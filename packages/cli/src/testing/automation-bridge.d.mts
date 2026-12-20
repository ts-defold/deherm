export interface WaitOptions {
  timeoutMs?: number;
  intervalMs?: number;
  description?: string;
}
export interface EngineObservation {
  engine_instance_id: string;
  engine_frame: number;
  scene_sequence: number;
}
export interface AutomationHealth extends EngineObservation {
  version: string;
  debug: true;
  identity?: { process_id?: number };
  lifecycle?: { current_stage?: string };
  capabilities: string[];
  capability_versions: Record<string, string>;
}
export interface AutomationElement {
  id: string;
  name: string;
  kind: string;
  type: string;
  text?: string;
  resource?: string;
  logical_id?: string;
  bounds?: { center: { x: number; y: number }; screen: { x: number; y: number; w: number; h: number } };
  properties?: Record<string, unknown>;
}
export interface ElementSnapshot extends EngineObservation {
  elements: AutomationElement[];
  count: number;
  matched: number;
  truncated: boolean;
  next_cursor: number | null;
}
export interface InputReceipt extends EngineObservation {
  input_id: number;
  state: "released";
  release_frame: number;
}
export interface ScreenshotReceipt extends EngineObservation {
  capture_id: number;
  state: "complete";
  path: string;
  width: number;
  height: number;
  sha256: string;
}
export class AutomationBridgeError extends Error {
  readonly code?: string;
  readonly status?: number;
  readonly endpoint?: string;
  constructor(message: string, details?: { code?: string; status?: number; endpoint?: string });
}
export function waitForObservation<T>(
  read: () => T | Promise<T>,
  predicate: (observation: T) => boolean,
  options?: WaitOptions,
): Promise<T>;
export class AutomationBridge {
  constructor(engineUrl: string | URL, options?: { timeoutMs?: number });
  health(requiredCapabilities?: readonly string[]): Promise<AutomationHealth>;
  ready(requiredCapabilities?: readonly string[]): Promise<AutomationHealth>;
  elements(query?: Readonly<Record<string, string | number | boolean | undefined>>): Promise<ElementSnapshot>;
  frame(): Promise<EngineObservation>;
  key(key: `KEY_${string}`): Promise<InputReceipt>;
  screenshot(): Promise<ScreenshotReceipt>;
  close(): Promise<void>;
}
