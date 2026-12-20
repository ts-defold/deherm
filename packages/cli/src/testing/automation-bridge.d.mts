/** Source-derived routing only; this does not claim a generated JSON response schema. */
export interface HttpOperation {
  readonly key: string;
  readonly method: string;
  readonly path: string;
}
export interface HttpProtocol {
  readonly schemaVersion: 1;
  readonly basePath: string;
  readonly routes: readonly HttpOperation[];
  readonly jsonDefinitions?: Readonly<Record<string, unknown>>;
}
export interface HttpRequestOptions {
  query?: Readonly<Record<string, string | number | boolean | undefined>>;
  body?: unknown;
}
export interface WaitOptions {
  timeoutMs?: number;
  intervalMs?: number;
  description?: string;
}
export interface EngineObservation {
  engine_instance_id?: string;
  engine_frame: number;
  scene_sequence: number;
}
export interface AutomationHealth extends EngineObservation {
  version: string;
  debug: true;
  platform: string;
  native_version: string;
  api_version_min: string;
  api_version_max: string;
  backend: { headless: boolean; graphics: boolean; hid: boolean };
  identity?: { process_id?: number | null };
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
  next_cursor: string | null;
}
export interface InputReceipt extends EngineObservation {
  input_id: number;
  state: "released";
  release_frame: number | null;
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
/** Wait for a semantic observation with a deadline; request errors are not retried. */
export function waitForObservation<T>(
  read: () => T | Promise<T>,
  predicate: (observation: T) => boolean,
  options?: WaitOptions,
): Promise<T>;
export class AutomationBridge {
  constructor(engineUrl: string | URL, options: { protocol: HttpProtocol; timeoutMs?: number });
  /** Invoke an exact source-declared method/path; response schemas are not inferred from routing. */
  request(operation: string, options?: HttpRequestOptions): Promise<unknown>;
  /** Inspect API compatibility and capabilities, pinning this client to one engine instance. */
  health(requiredCapabilities?: readonly string[]): Promise<AutomationHealth>;
  /** Wait for the initial scene, then require the requested backend capabilities. */
  ready(requiredCapabilities?: readonly string[]): Promise<AutomationHealth>;
  /** Query live elements. Inspect `truncated`/`next_cursor` when reading a large scene. */
  elements(query?: Readonly<Record<string, string | number | boolean | undefined>>): Promise<ElementSnapshot>;
  frame(): Promise<EngineObservation>;
  /** Inject a native key and await release. Assert the resulting game state separately. */
  key(key: `KEY_${string}`): Promise<InputReceipt>;
  /** Await a completed post-render PNG receipt. Its path is on the engine host. */
  screenshot(): Promise<ScreenshotReceipt>;
  /** Flush this session's pending input. Does not terminate the engine process. */
  close(): Promise<void>;
}
