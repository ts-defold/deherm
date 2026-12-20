import { assertJsonPayload } from "../../../compiler/src/json-shape-ir.mjs";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";

export class AutomationBridgeError extends Error {
  constructor(message, { code, status, endpoint } = {}) {
    super(message);
    this.name = "AutomationBridgeError";
    this.code = code;
    this.status = status;
    this.endpoint = endpoint;
  }
}

function object(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new AutomationBridgeError(`${label}: expected a JSON object`, { code: "invalid_response" });
  }
  return value;
}

function number(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new AutomationBridgeError(`${label}: expected a nonnegative integer`, { code: "invalid_response" });
  }
  return value;
}

export async function waitForObservation(
  read,
  predicate,
  { timeoutMs = 10000, intervalMs = 40, description = "game state" } = {},
) {
  const deadline = performance.now() + timeoutMs;
  let observation;
  do {
    observation = await read();
    if (predicate(observation)) return observation;
    const remaining = deadline - performance.now();
    if (remaining <= 0) break;
    await delay(Math.min(intervalMs, remaining));
  } while (performance.now() < deadline);
  throw new AutomationBridgeError(
    `Timed out waiting for ${description}; last observation: ${JSON.stringify(observation).slice(0, 2048)}`,
    { code: "observation_timeout" },
  );
}

/** Versioned HTTP adapter. Defold input and application bindings remain engine-owned. */
export class AutomationBridge {
  #base;
  #routes;
  #definitions;
  #timeout;
  #engineId;
  #session = randomUUID();

  constructor(engineUrl, { protocol, timeoutMs = 10000 } = {}) {
    if (
      protocol?.schemaVersion !== 1 ||
      !Array.isArray(protocol.routes) ||
      !protocol.basePath?.startsWith("/") ||
      protocol.basePath.startsWith("//") ||
      /[?#\\]/u.test(protocol.basePath)
    )
      throw new TypeError(
        "Automation Bridge requires a generated HTTP protocol; run deherm generate-http-api on its extension sources",
      );
    this.#definitions = protocol.jsonDefinitions ?? {};
    this.#routes = new Map(protocol.routes.map((route) => [route.key, route]));
    const url = new URL(engineUrl);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
      throw new TypeError("Automation Bridge requires an HTTP(S) engine URL without embedded credentials");
    }
    this.#base = new URL(`${protocol.basePath.replace(/\/$/u, "")}/`, url);
    this.#timeout = timeoutMs;
  }

  async #request(endpoint, { method = "GET", query = {}, body } = {}) {
    const route = this.#routes.get(`${method} /${endpoint}`);
    if (!route)
      throw new AutomationBridgeError(`The generated extension does not declare ${method} /${endpoint}`, {
        code: "unsupported_operation",
      });
    const url = new URL(route.path.slice(1), this.#base);
    for (const [key, value] of Object.entries(query)) if (value !== undefined) url.searchParams.set(key, String(value));
    const response = await fetch(url, {
      method,
      signal: AbortSignal.timeout(this.#timeout),
      ...(body === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
    });
    let envelope;
    try {
      envelope = object(await response.json(), endpoint);
    } catch (error) {
      throw new AutomationBridgeError(`${endpoint}: HTTP ${response.status}, invalid JSON envelope: ${error.message}`, {
        code: "invalid_response",
        status: response.status,
        endpoint,
      });
    }
    if (!response.ok || envelope.ok !== true) {
      const failure = envelope.error ?? {};
      throw new AutomationBridgeError(`${endpoint}: ${failure.message ?? response.statusText}`, {
        code: failure.code ?? "http_error",
        status: failure.status ?? response.status,
        endpoint,
      });
    }
    const data = object(envelope.data, endpoint);
    if (this.#engineId && data.engine_instance_id !== undefined && data.engine_instance_id !== this.#engineId) {
      throw new AutomationBridgeError(`${endpoint}: the running engine was replaced`, {
        code: "engine_replaced",
        endpoint,
      });
    }
    assertJsonPayload(route.response, data, route.key, this.#definitions);
    return data;
  }

  /** Exact source-declared operation. Unknown JSON is deliberately not assigned an invented schema. */
  async request(operation, options = {}) {
    const route = this.#routes.get(operation);
    if (!route)
      throw new AutomationBridgeError(`The generated extension does not declare ${operation}`, {
        code: "unsupported_operation",
      });
    return this.#request(route.path.slice(1), { ...options, method: route.method });
  }

  async health(requiredCapabilities = []) {
    const data = await this.#request("health");
    if (
      data.debug !== true ||
      typeof data.engine_instance_id !== "string" ||
      !Array.isArray(data.capabilities) ||
      data.capabilities.some((capability) => typeof capability !== "string")
    ) {
      throw new AutomationBridgeError("health: invalid debug-engine identity or capabilities", {
        code: "invalid_response",
      });
    }
    if (String(data.version).split(".")[0] !== "2") {
      throw new AutomationBridgeError(`Unsupported Automation Bridge API ${data.version}`, { code: "unsupported_api" });
    }
    for (const capability of requiredCapabilities) {
      if (!data.capabilities.includes(capability)) {
        throw new AutomationBridgeError(`Engine does not provide ${capability}`, { code: "unsupported_capability" });
      }
    }
    this.#engineId = data.engine_instance_id;
    return data;
  }

  async ready(requiredCapabilities = []) {
    await waitForObservation(
      async () => {
        try {
          return await this.health();
        } catch (error) {
          // Only initial service/handler availability is pending. Protocol,
          // permission, engine replacement and subsequent request errors fail.
          if (error.status === 404 || error.cause?.code === "ECONNREFUSED") return null;
          throw error;
        }
      },
      (health) => health?.lifecycle?.current_stage === "initial_scene_ready",
      {
        timeoutMs: this.#timeout,
        description: "Automation Bridge initial scene",
      },
    );
    return this.health(requiredCapabilities);
  }

  async elements(query = {}) {
    const data = await this.#request("elements", { query });
    if (!Array.isArray(data.elements))
      throw new AutomationBridgeError("elements: missing element array", { code: "invalid_response" });
    for (const element of data.elements) {
      object(element, "element");
      for (const key of ["id", "name", "kind", "type"]) {
        if (typeof element[key] !== "string")
          throw new AutomationBridgeError(`element: missing ${key}`, { code: "invalid_response" });
      }
    }
    number(data.engine_frame, "elements.engine_frame");
    return data;
  }

  async frame() {
    const data = await this.#request("frame");
    number(data.engine_frame, "frame.engine_frame");
    return data;
  }

  async key(key) {
    const identity = { client_id: "deherm-test", session_id: this.#session, request_id: randomUUID() };
    const receipt = await this.#request("input/key", { method: "POST", body: { keys: `{${key}}`, ...identity } });
    number(receipt.input_id, "input.input_id");
    const completed = await waitForObservation(
      () => this.#request("input/status", { query: { input_id: receipt.input_id } }),
      (value) => !["accepted", "queued", "started", "running"].includes(value.state),
      { timeoutMs: this.#timeout, description: `input ${key} release` },
    );
    if (completed.state !== "released") {
      throw new AutomationBridgeError(`Input ${key} ended as ${completed.state}: ${completed.reason}`, {
        code: "input_failed",
      });
    }
    return completed;
  }

  async screenshot() {
    const receipt = await this.#request("screenshot");
    number(receipt.capture_id, "screenshot.capture_id");
    const completed = await waitForObservation(
      () => this.#request("screenshot/status", { query: { capture_id: receipt.capture_id } }),
      (value) => value.state !== "pending",
      { timeoutMs: this.#timeout, description: "rendered screenshot" },
    );
    if (
      completed.state !== "complete" ||
      typeof completed.path !== "string" ||
      !/^[a-f0-9]{64}$/u.test(completed.sha256 ?? "")
    ) {
      throw new AutomationBridgeError(`Screenshot failed: ${completed.failure_reason ?? completed.state}`, {
        code: "screenshot_failed",
      });
    }
    return completed;
  }

  async close() {
    await this.#request("input/flush", {
      method: "POST",
      body: { client_id: "deherm-test", session_id: this.#session, release: true },
    });
  }
}
