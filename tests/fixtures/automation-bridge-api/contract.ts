import { AutomationBridge, waitForObservation, type HttpProtocol } from "@ts-defold/deherm/testing";

declare const protocol: HttpProtocol;
const game = new AutomationBridge("http://127.0.0.1:8001", { protocol, timeoutMs: 1000 });
const health = await game.ready(["elements", "input.key"]);
const capabilityVersion: string | undefined = health.capability_versions["input.key"];
const receipt = await game.key("KEY_RIGHT");
const released: "released" = receipt.state;
const screenshot = await game.screenshot();
const complete: "complete" = screenshot.state;
const imagePath: string = screenshot.path;
const snapshot = await game.elements({ text: "SCORE", visible: true });
const score = await waitForObservation(() => snapshot.elements.length, (count) => count > 0);
const inferredNumber: number = score;

// @ts-expect-error Native special keys retain their KEY_ syntax.
await game.key("RIGHT");
// @ts-expect-error A returned key promise resolves only after release.
const pending: "accepted" = receipt.state;
// @ts-expect-error Native API capability versions are strings, not numeric tags.
const numericVersion: number = health.capability_versions["input.key"];
void [capabilityVersion, released, complete, imagePath, inferredNumber, pending, numericVersion];
