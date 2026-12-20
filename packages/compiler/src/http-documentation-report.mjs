// Documentation is a diagnostic input only. This module cannot emit API types.
export function crossCheckHttpDocumentation(protocol, markdown) {
  const routes = new Map(protocol.routes.map((route) => [route.key, route.response]));
  const findings = [];
  let checked = 0,
    unresolved = 0;
  let operation = null;
  let context = [];
  function alternatives(shape) {
    return shape?.type === "union" ? shape.anyOf : [shape];
  }
  function compare(schema, example, location) {
    if (!schema || schema.type === "unknown") {
      unresolved++;
      return;
    }
    if (schema.type === "union") {
      const kind = example === null ? "null" : Array.isArray(example) ? "array" : typeof example;
      const compatible = schema.anyOf.find((shape) => shape.type === kind || shape.type === "unknown");
      if (compatible) compare(compatible, example, location);
      else
        findings.push({
          operation,
          location,
          code: "documentation-type-disagreement",
          source: schema.type,
          documented: kind,
        });
      return;
    }
    const kind = example === null ? "null" : Array.isArray(example) ? "array" : typeof example;
    checked++;
    if (schema.type !== kind) {
      findings.push({
        operation,
        location,
        code: "documentation-type-disagreement",
        source: schema.type,
        documented: kind,
      });
      return;
    }
    if (kind === "object")
      for (const [name, value] of Object.entries(example)) {
        const field = Object.prototype.hasOwnProperty.call(schema.properties, name)
          ? schema.properties[name]
          : schema.additionalProperties;
        if (field) compare(field, value, `${location}.${name}`);
        else findings.push({ operation, location: `${location}.${name}`, code: "documentation-field-not-in-source" });
      }
    if (kind === "array") for (const item of example) compare(schema.items, item, `${location}[]`);
  }
  const lines = markdown.split(/\r?\n/u);
  for (let at = 0; at < lines.length; at++) {
    const line = lines[at];
    const endpoint = /^#{1,6}\s+`?(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+([^`\s]+)/u.exec(line);
    if (endpoint) {
      const raw = endpoint[2];
      const path = raw.startsWith(protocol.basePath) ? raw.slice(protocol.basePath.length) || "/" : raw;
      operation = `${endpoint[1]} ${path}`;
      context = [];
    } else if (/^#{1,6}\s/u.test(line)) {
      operation = null;
      context = [];
    }
    if (!operation || !routes.has(operation)) continue;
    const bullet = /^\s*[-*]\s+((?:`[A-Za-z_][A-Za-z0-9_]*`(?:,?\s*|\s+and\s+)?)+):/u.exec(line);
    if (bullet && context.some((text) => /response\s+`?data`?\s+includes/iu.test(text))) {
      for (const name of bullet[1].matchAll(/`([^`]+)`/gu)) {
        const possible = alternatives(routes.get(operation)).filter((shape) => shape?.type === "object");
        if (!possible.length || alternatives(routes.get(operation)).some((shape) => shape?.type === "unknown")) {
          unresolved++;
          continue;
        }
        checked++;
        if (
          !possible.some(
            (shape) => Object.prototype.hasOwnProperty.call(shape.properties, name[1]) || shape.additionalProperties,
          )
        )
          findings.push({ operation, location: `data.${name[1]}`, code: "documentation-field-not-in-source" });
      }
    }
    if (/^```json\s*$/u.test(line)) {
      let body = "";
      while (++at < lines.length && !lines[at].startsWith("```")) body += lines[at] + "\n";
      if (context.slice(-8).some((text) => /response|returns?|receipt/iu.test(text))) {
        try {
          compare(routes.get(operation), JSON.parse(body), "data");
        } catch {
          findings.push({ operation, code: "documentation-example-not-json" });
        }
      }
    }
    context.push(line);
  }
  return {
    kind: "deherm.http-documentation-cross-check",
    authority: "source",
    checked,
    unresolved,
    findings,
    limitation: "Endpoint response examples and named response fields only; prose is never generation evidence.",
  };
}
