import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

// Package algorithms change independently of Defold facts. Compute this once
// per process, never by walking generated outputs during project generation.
// Versioned generated fixtures are not part of the installed implementation.
export function compilerEmitterIdentity(root = import.meta.dirname) {
  const hash = createHash("sha256");
  function visit(relative) {
    for (const entry of readdirSync(path.join(root, relative), { withFileTypes: true }).sort((a, b) =>
      a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
    )) {
      if (entry.name === "generated") continue;
      const name = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory()) visit(name);
      else if (entry.isFile() && entry.name.endsWith(".mjs")) {
        const source = readFileSync(path.join(root, name), "utf8").replace(/\r\n/gu, "\n");
        hash.update(name).update("\0").update(source).update("\0");
      }
    }
  }
  visit("");
  return hash.digest("hex");
}

export const POLICY_EMITTER_IDENTITY = compilerEmitterIdentity();
