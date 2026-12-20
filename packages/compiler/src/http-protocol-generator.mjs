import { renderJsonShape, assertJsonPayload } from "./json-shape-ir.mjs";
// Source-table frontend for HTTP extension APIs. No extension names or routes live here.
// This deliberately extracts literal declarations, not arbitrary C++ execution.
function tokens(source) {
  const result = [];
  let offset = 0;
  while (offset < source.length) {
    const rest = source.slice(offset);
    const ignored = /^(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)/u.exec(rest);
    if (ignored) {
      offset += ignored[0].length;
      continue;
    }
    const raw = /^R"([^ ()\\\t\r\n]{0,16})\(/u.exec(rest);
    if (raw) {
      const end = source.indexOf(`)${raw[1]}"`, offset + raw[0].length);
      if (end < 0) throw new Error(`Unterminated C++ raw string at ${offset}`);
      result.push({ kind: "string", value: source.slice(offset + raw[0].length, end), offset });
      offset = end + raw[1].length + 2;
      continue;
    }
    if (rest[0] === '"' || rest[0] === "'") {
      const quote = rest[0];
      let end = 1;
      for (; end < rest.length; end++) {
        if (rest[end] === "\\") {
          end++;
          continue;
        }
        if (rest[end] === quote) break;
      }
      if (end >= rest.length) throw new Error(`Unterminated C++ string at ${offset}`);
      const literal = rest.slice(0, end + 1);
      let value;
      try {
        value = quote === '"' ? JSON.parse(literal) : null;
      } catch {
        value = null;
      }
      result.push({ kind: quote === '"' ? "string" : "character", value, offset });
      offset += end + 1;
      continue;
    }
    const identifier = /^[A-Za-z_][A-Za-z0-9_]*/u.exec(rest);
    const value = identifier ? identifier[0] : rest[0];
    result.push({ kind: identifier ? "identifier" : "punctuation", value, offset });
    offset += value.length;
  }
  return result;
}
function group(stream, start) {
  const endToken = { "{": "}", "[": "]", "(": ")" }[stream[start]?.value];
  if (!endToken) throw new Error("Expected a grouped C++ initializer");
  const entries = [];
  for (let at = start + 1; at < stream.length; at++) {
    if (stream[at].kind === "punctuation" && stream[at].value === endToken) return { entries, end: at };
    if (stream[at].kind === "punctuation" && ["{", "[", "("].includes(stream[at].value)) {
      const nested = group(stream, at);
      entries.push(...stream.slice(at, nested.end + 1));
      at = nested.end;
    } else entries.push(stream[at]);
  }
  throw new Error("Unterminated C++ initializer");
}
function split(stream) {
  const fields = [[]];
  for (let at = 0; at < stream.length; at++) {
    const token = stream[at];
    if (token.kind === "punctuation" && ["{", "[", "("].includes(token.value)) {
      const nested = group(stream, at);
      fields.at(-1).push(...stream.slice(at, nested.end + 1));
      at = nested.end;
    } else if (token.kind === "punctuation" && token.value === ",") fields.push([]);
    else fields.at(-1).push(token);
  }
  return fields.filter((field) => field.length);
}
function literal(stream) {
  return stream.length && stream.every((token) => token.kind === "string" && token.value !== null)
    ? stream.map((token) => token.value).join("")
    : null;
}
function initializer(source, name) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/u.test(name)) throw new Error("Source selectors must name C++ identifiers");
  const stream = tokens(source);
  const matches = [];
  for (let at = 0; at < stream.length; at++) {
    if (stream[at].kind !== "identifier" || stream[at].value !== name) continue;
    let next = at + 1;
    if (stream[next]?.value === "[") next = group(stream, next).end + 1;
    if (stream[next]?.value !== "=") continue;
    if (stream[next + 1]?.value === "{") matches.push(group(stream, next + 1).entries);
    else {
      const end = stream.findIndex(
        (token, index) => index > next && token.value === ";" && token.kind === "punctuation",
      );
      if (end < 0) throw new Error(`Unterminated initializer for ${name}`);
      matches.push(stream.slice(next + 1, end));
    }
  }
  if (matches.length !== 1) throw new Error(`Expected one initializer for ${name}, found ${matches.length}`);
  return matches[0];
}
export function ingestHttpProtocol({ sources, recipe }) {
  if (recipe?.schemaVersion !== 1) throw new Error("Expected HTTP recipe schemaVersion 1");
  const read = (selector) => {
    if (!selector || typeof sources[selector.file] !== "string")
      throw new Error(`Missing selected HTTP source: ${selector?.file}`);
    return initializer(sources[selector.file], selector.symbol);
  };
  const basePath = literal(read(recipe.basePath));
  if (!basePath || !basePath.startsWith("/") || basePath.startsWith("//") || /[?#\\]/u.test(basePath))
    throw new Error("HTTP base path must be a literal absolute path without an origin/query/fragment");
  const diagnostics = [];
  const routes = [];
  const columns = recipe.routes.columns ?? { path: 0, method: 1, handler: 2 };
  for (const column of [columns.path, columns.method, columns.handler])
    if (!Number.isSafeInteger(column) || column < 0) throw new Error("HTTP table columns must be nonnegative integers");
  for (const row of split(read(recipe.routes))) {
    const fields = row[0]?.value === "{" ? split(group(row, 0).entries) : [];
    const path = literal(fields[columns.path] ?? []);
    const method = literal(fields[columns.method] ?? []);
    const handler = (fields[columns.handler] ?? []).map((token) => token.value).join("");
    if (
      !path ||
      !method ||
      !path.startsWith("/") ||
      path.startsWith("//") ||
      /[?#\\]/u.test(path) ||
      !/^[A-Z]+$/u.test(method)
    ) {
      diagnostics.push({
        code: "unresolved-http-table-row",
        file: recipe.routes.file,
        offset: row[0]?.offset,
        detail: "Literal method/path could not be recovered; recognized operations remain available.",
      });
      continue;
    }
    const key = `${method} ${path}`;
    if (routes.some((route) => route.key === key)) throw new Error(`Duplicate HTTP operation ${key}`);
    routes.push({ key, method, path, handler, source: { file: recipe.routes.file, offset: row[0].offset } });
  }
  routes.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return {
    schemaVersion: 1,
    basePath,
    routes,
    diagnostics,
    responseTyping: "unknown: source route declarations do not define JSON payload schemas",
  };
}
export function renderHttpProtocol(protocol) {
  const references = Object.fromEntries(
    Object.keys(protocol.jsonDefinitions ?? {})
      .sort()
      .map((id, index) => [id, `JsonValue${index}`]),
  );
  const definitions = Object.entries(references)
    .map(([id, name]) => `export type ${name} = ${renderJsonShape(protocol.jsonDefinitions[id], references)};`)
    .join("\n");
  const routeTypes = protocol.routes
    .map(
      (route) =>
        `  ${JSON.stringify(route.key)}(options?: ${route.request ? `Omit<HttpRequestOptions, "query" | "body"> & { query?: ${renderJsonShape(route.request, references)}; body?: ${renderJsonShape(route.request, references)} }` : "HttpRequestOptions"}): Promise<${renderJsonShape(route.response, references)}>;`,
    )
    .join("\n");
  const responses = protocol.routes
    .map((route) => `  ${JSON.stringify(route.key)}: ${renderJsonShape(route.response, references)};`)
    .join("\n");
  const generated = "// Generated by deherm generate-http-api. Do not edit.\n";
  return {
    javascript: `${generated}${protocol.routes.some((route) => route.response) ? assertJsonPayload.toString() + "\n" : ""}export const protocol = Object.freeze(JSON.parse(${JSON.stringify(JSON.stringify(protocol))}));\nexport function bind(transport) {\n  return Object.freeze(Object.fromEntries(protocol.routes.map(route => [route.key, async (options) => { const value = await transport.request(route.key, options); ${protocol.routes.some((route) => route.response) ? "assertJsonPayload(route.response,value,route.key,protocol.jsonDefinitions);" : ""} return value; }])));\n}\n`,
    declarations: `${generated}import type { HttpOperation, HttpRequestOptions } from "@ts-defold/deherm/testing";\nexport declare const protocol: {\n  readonly schemaVersion: 1;\n  readonly basePath: ${JSON.stringify(protocol.basePath)};\n  readonly routes: readonly HttpOperation[];\n};\n${definitions}\nexport interface Responses {\n${responses}\n}\nexport interface Operations {\n${routeTypes}\n}\nexport declare function bind(transport: { request(operation: string, options?: HttpRequestOptions): Promise<unknown> }): Operations;\n`,
  };
}
