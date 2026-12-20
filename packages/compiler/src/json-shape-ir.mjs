// JSON wire shapes are source-derived facts. No documentation or API inventories.
export function joinJsonShapes(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (JSON.stringify(a) === JSON.stringify(b)) return a;
  if (a.type === "unknown" || b.type === "unknown") return { type: "unknown" };
  if (a.type === "object" && b.type === "object") {
    const properties = { ...a.properties };
    for (const [name, value] of Object.entries(b.properties))
      Object.defineProperty(properties, name, {
        value: joinJsonShapes(Object.prototype.hasOwnProperty.call(properties, name) ? properties[name] : null, value),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    return {
      type: "object",
      properties,
      required: a.required.filter((name) => b.required.includes(name)),
      ...(a.additionalProperties || b.additionalProperties
        ? { additionalProperties: joinJsonShapes(a.additionalProperties, b.additionalProperties) }
        : {}),
    };
  }
  if (a.type === "array" && b.type === "array") return { type: "array", items: joinJsonShapes(a.items, b.items) };
  const alternatives = [...(a.type === "union" ? a.anyOf : [a]), ...(b.type === "union" ? b.anyOf : [b])];
  const types = new Map();
  for (const shape of alternatives) {
    const identity = shape.type === "reference" ? `reference:${shape.id}` : shape.type;
    const prior = types.get(identity);
    types.set(identity, prior ? joinJsonShapes(prior, shape) : shape);
  }
  if (types.size === 1) return { type: a.type };
  return { type: "union", anyOf: [...types.values()].sort((x, y) => x.type.localeCompare(y.type)) };
}
function attach(state, shape) {
  const frame = state.stack.at(-1);
  if (!frame) {
    state.root = joinJsonShapes(state.root, shape);
    return [];
  }
  const node = frame.node;
  if (frame.kind === "array") {
    node.items = joinJsonShapes(node.items, shape);
    return true;
  }
  if (frame.key === undefined) {
    state.diagnostics.add("unknown-field-name");
    node.additionalProperties = { type: "unknown" };
    return null;
  }
  const name = frame.key;
  frame.key = undefined;
  if (name === "*") {
    node.additionalProperties = joinJsonShapes(node.additionalProperties, shape);
    return null;
  }
  Object.defineProperty(node.properties, name, {
    value: joinJsonShapes(
      Object.prototype.hasOwnProperty.call(node.properties, name) ? node.properties[name] : null,
      shape,
    ),
    enumerable: true,
    writable: true,
    configurable: true,
  });
  if (!node.required.includes(name)) node.required.push(name);
  return true;
}
function value(state, shape, keyValue) {
  if (state.string !== null) {
    state.dynamicString = true;
    return;
  }
  const frame = state.stack.at(-1);
  if (frame?.kind === "object" && frame.key === undefined) {
    frame.key = keyValue ?? "*";
    return;
  }
  attach(state, shape);
}
function literal(state, fragment) {
  for (let at = 0; at < fragment.length;) {
    const char = fragment[at];
    if (state.string !== null) {
      if (char === "\\") {
        state.string += fragment.slice(at, at + 2);
        at += 2;
        continue;
      }
      if (char === '"') {
        const name = state.dynamicString ? undefined : JSON.parse(`"${state.string}"`);
        state.string = null;
        state.dynamicString = false;
        value(state, { type: "string" }, name);
      } else state.string += char;
      at++;
      continue;
    }
    if (/\s/u.test(char) || char === "," || char === ":") {
      at++;
      continue;
    }
    if (char === '"') {
      state.string = "";
      at++;
      continue;
    }
    if (char === "{" || char === "[") {
      const kind = char === "{" ? "object" : "array";
      state.stack.push({
        kind,
        node: kind === "object" ? { type: kind, properties: {}, required: [] } : { type: kind, items: null },
      });
      at++;
      continue;
    }
    if (char === "}" || char === "]") {
      const completed = state.stack.pop();
      if (completed) attach(state, completed.node);
      else state.diagnostics.add("unmatched-json-close");
      at++;
      continue;
    }
    const token = /^(true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/u.exec(fragment.slice(at));
    if (!token) {
      value(state, { type: "unknown" });
      state.diagnostics.add("unresolved-json-fragment");
      return;
    }
    const parsed = JSON.parse(token[0]);
    value(state, { type: parsed === null ? "null" : typeof parsed });
    at += token[0].length;
  }
}
function mergeStates(states) {
  const result = structuredClone(states[0]);
  for (const state of states.slice(1)) result.root = joinJsonShapes(result.root, state.root);
  const position = (state) =>
    JSON.stringify({
      stack: state.stack.map((frame) => ({ kind: frame.kind, key: frame.key })),
      string: state.string === null,
    });
  for (const state of states) {
    for (const issue of state.diagnostics) result.diagnostics.add(issue);
    if (position(state) !== position(states[0])) {
      result.diagnostics.add("unresolved-json-control-join");
      for (const frame of result.stack)
        if (frame.node.type === "object") {
          frame.node.required = [];
          frame.node.additionalProperties = { type: "unknown" };
        }
    }
  }
  for (let index = 0; index < result.stack.length; index++) {
    const compatible = states.filter((state) => state.stack[index]?.kind === result.stack[index].kind);
    result.stack[index].node = compatible.map((state) => state.stack[index].node).reduce(joinJsonShapes, null);
  }
  return result;
}
function consume(state, events) {
  for (const event of events) {
    if (event.kind === "text") literal(state, event.value);
    else if (event.kind === "value") value(state, event.shape, event.key);
    else if (event.kind === "choice")
      state = mergeStates(event.branches.map((branch) => consume(structuredClone(state), branch)));
    else if (event.kind === "repeat") {
      const once = consume(structuredClone(state), event.body);
      state = mergeStates([...(event.minimum ? [] : [state]), once, consume(structuredClone(once), event.body)]);
    }
  }
  return state;
}
export function jsonShapeFromEffects(effects) {
  const result = consume(
    { root: null, stack: [], string: null, dynamicString: false, diagnostics: new Set() },
    effects,
  );
  if (result.stack.length || result.string !== null) result.diagnostics.add("incomplete-json-structure");
  return { shape: result.root ?? { type: "unknown" }, diagnostics: [...result.diagnostics].sort() };
}
export function renderJsonShape(shape, references = {}) {
  if (shape?.type === "reference") return references[shape.id] ?? "unknown";
  if (!shape || shape.type === "unknown") return "unknown";
  if (shape.type === "union") return shape.anyOf.map((item) => renderJsonShape(item, references)).join(" | ");
  if (shape.type === "array") return `Array<${renderJsonShape(shape.items, references)}>`;
  if (shape.type === "object")
    return `{ ${Object.entries(shape.properties)
      .map(
        ([name, type]) =>
          `${JSON.stringify(name)}${shape.required.includes(name) ? "" : "?"}: ${renderJsonShape(type, references)};`,
      )
      .join(
        " ",
      )}${shape.additionalProperties ? ` [key: string]: ${Object.keys(shape.properties).length ? "unknown" : renderJsonShape(shape.additionalProperties, references)};` : ""} }`;
  return shape.type;
}

// Standalone by design: the emitter embeds this package-owned implementation,
// while schemas remain source facts. It never imports a producer snapshot.
export function assertJsonPayload(shape, value, location = "payload", definitions = {}) {
  if (shape?.type === "reference") {
    assertJsonPayload(definitions[shape.id], value, location, definitions);
    return;
  }
  if (!shape || shape.type === "unknown") return;
  if (shape.type === "union") {
    for (const alternative of shape.anyOf) {
      try {
        assertJsonPayload(alternative, value, location, definitions);
        return;
      } catch {}
    }
    throw new TypeError(`${location}: does not match the source-derived union`);
  }
  if (shape.type === "null") {
    if (value === null) return;
  } else if (shape.type === "array") {
    if (Array.isArray(value)) {
      value.forEach((item, index) => assertJsonPayload(shape.items, item, `${location}[${index}]`, definitions));
      return;
    }
  } else if (shape.type === "object") {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      for (const name of shape.required)
        if (!Object.prototype.hasOwnProperty.call(value, name))
          throw new TypeError(`${location}.${name}: source-required field is missing`);
      for (const [name, item] of Object.entries(value)) {
        const field = Object.prototype.hasOwnProperty.call(shape.properties, name)
          ? shape.properties[name]
          : shape.additionalProperties;
        if (field) assertJsonPayload(field, item, `${location}.${name}`, definitions);
      }
      return;
    }
  } else if (typeof value === shape.type) return;
  throw new TypeError(`${location}: expected source type ${shape.type}`);
}
