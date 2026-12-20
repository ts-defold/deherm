import { jsonShapeFromEffects, joinJsonShapes } from "./json-shape-ir.mjs";
const unknown = () => ({ kind: "value", shape: { type: "unknown" } });
const text = (value) => ({ kind: "text", value });
const choice = (branches) => ({ kind: "choice", branches });
const leaf = (name) => name?.split("::").at(-1);
const clone = (env) => ({
  buffers: new Map(env.buffers),
  values: new Map(env.values),
  stopped: env.stopped,
  resets: new Set(env.resets ?? []),
  returned: env.returned,
});
function mergeEvents(a = [], b = []) {
  let shared = 0;
  while (shared < a.length && a[shared] === b[shared]) shared++;
  return [...a.slice(0, shared), choice([a.slice(shared), b.slice(shared)])];
}
function join(envs, retainReturns = false) {
  const alive = retainReturns ? envs : envs.filter((env) => !env.stopped);
  const selected = alive.length ? alive : envs;
  const result = clone(selected[0]);
  for (const env of selected.slice(1)) {
    for (const id of new Set([...result.buffers.keys(), ...env.buffers.keys()]))
      result.buffers.set(id, mergeEvents(result.buffers.get(id), env.buffers.get(id)));
    for (const id of new Set([...result.values.keys(), ...env.values.keys()])) {
      const a = result.values.get(id),
        b = env.values.get(id);
      if (a !== b) result.values.set(id, [choice([a ?? [unknown()], b ?? [unknown()]])]);
    }
  }
  result.resets = new Set([...(selected[0].resets ?? [])].filter((id) => selected.every((env) => env.resets?.has(id))));
  result.stopped = !retainReturns && envs.every((env) => env.stopped);
  return result;
}
function reference(expr) {
  if (!expr) return null;
  if (expr.kind === "unary") return reference(expr.operand);
  if (["variable", "parameter"].includes(expr.kind)) return expr.binding ?? expr.name;
  return null;
}
function stringLiteral(expr) {
  if (expr?.kind !== "string") return null;
  try {
    return JSON.parse(expr.value);
  } catch {
    return null;
  }
}
export function extractJsonSerializerShapes(definitions, routes, config) {
  const functions = new Map();
  for (const definition of definitions) {
    for (const item of [definition, ...(definition.reachableDefinitions ?? [])]) {
      if (!item.program) continue;
      if (!functions.has(item.identity)) functions.set(item.identity, item);
    }
  }
  const byLeaf = new Map();
  for (const definition of functions.values()) {
    const name = leaf(definition.name);
    const matches = byLeaf.get(name) ?? [];
    matches.push(definition);
    byLeaf.set(name, matches);
  }
  const resolve = (name, identity) => {
    if (functions.has(identity)) return functions.get(identity);
    const candidates = byLeaf.get(leaf(name)) ?? [];
    const exact = candidates.filter((candidate) => candidate.name === name);
    const selected = exact.length ? exact : candidates;
    const unique = new Map(
      selected.map((candidate) => [JSON.stringify({ type: candidate.type, program: candidate.program }), candidate]),
    );
    return unique.size === 1 ? [...unique.values()][0] : null;
  };
  const builder = config.builder;
  const diagnostics = [];
  const jsonDefinitions = {};
  const recursive = new Set();
  let serial = 0;
  const senders = new Set([config.send.function]);
  let senderChanged = true;
  while (senderChanged) {
    senderChanged = false;
    for (const def of functions.values())
      if (
        !senders.has(def.identity) &&
        def.calls.some(
          (call) => senders.has(call.callee) || senders.has(resolve(call.callee, call.calleeIdentity)?.identity),
        )
      ) {
        senders.add(def.identity);
        senderChanged = true;
      }
  }
  function id(expr, scope) {
    const name = reference(expr);
    return name ? (scope.names.get(name) ?? `${scope.serial}:${name}`) : null;
  }
  function evaluate(expr, env, scope) {
    if (!expr) return [unknown()];
    const string = stringLiteral(expr);
    if (string !== null) return [text(string)];
    if (expr.kind === "boolean") return [text(String(expr.value))];
    if (["integer", "number"].includes(expr.kind)) return [text(String(expr.value))];
    if (expr.kind === "character") return [text(String.fromCodePoint(expr.value))];
    if (expr.kind === "conditional")
      return [choice([evaluate(expr.whenTrue, env, scope), evaluate(expr.whenFalse, env, scope)])];
    if (expr.kind === "member" && expr.name === builder.dataMember)
      return env.buffers.get(id(expr.base, scope)) ?? [unknown()];
    const name = id(expr, scope);
    if (name && env.values.has(name)) return env.values.get(name);
    if (expr.kind === "unary") return evaluate(expr.operand, env, scope);
    return [unknown()];
  }
  function append(env, output, effects) {
    if (output) env.buffers.set(output, [...(env.buffers.get(output) ?? []), ...effects]);
  }
  function invoke(name, args, env, parent, captures, stack, identity) {
    const def = resolve(name, identity);
    if (!def || stack.includes(def.identity)) {
      for (const arg of args) {
        const target = id(arg, parent);
        if (env.buffers.has(target))
          append(env, target, [def ? { kind: "value", shape: { type: "reference", id: def.identity } } : unknown()]);
      }
      if (def) recursive.add(def.identity);
      else
        diagnostics.push({
          code: "unresolved-json-helper",
          callee: name,
          detail: "missing or ambiguous source definition",
        });
      return env;
    }
    const output = id(args[0], parent);
    const before = env.buffers.get(output) ?? [];
    const scope = { serial: ++serial, names: new Map() };
    for (let index = 0; index < def.parameters.length; index++) {
      const param = def.parameters[index];
      const argument = args[index] ?? param.defaultValue;
      const caller = id(argument, parent);
      const local = caller && env.buffers.has(caller) ? caller : `${scope.serial}:${param.name}`;
      scope.names.set(param.name, local);
      if (!env.buffers.has(local)) env.values.set(local, evaluate(argument, env, parent));
    }
    const children = def.program.kind === "sequence" ? def.program.children : [];
    const first = children[0]?.value,
      last = children.at(-1)?.value;
    const isQuote = (call) =>
      call?.kind === "call" &&
      call.callee === builder.appendChar &&
      call.arguments[1]?.kind === "character" &&
      call.arguments[1].value === 34;
    // The complete source function supplies unconditional enclosing quotes.
    // Interior escaping is owned by the serializer implementation, like the
    // engine implementation behind an ordinary generated native binding.
    if (isQuote(first) && isQuote(last) && reference(first.arguments[0]) === reference(last.arguments[0])) {
      const argument = args[1] ?? def.parameters[1]?.defaultValue;
      const literal = stringLiteral(argument);
      append(env, id(first.arguments[0], scope), [
        { kind: "value", shape: { type: "string" }, ...(literal !== null ? { key: literal } : {}) },
      ]);
      return env;
    }
    const returns = [];
    env = execute(def.program, env, scope, captures, [...stack, def.identity], returns);
    const combined = join([...returns, ...(!env.stopped ? [env] : [])], true);
    combined.stopped = false;
    delete combined.returned;
    if (/^bool\s*\(/u.test(def.type)) {
      const possible = (truth) => returns.filter((env) => env.returned === truth || env.returned === undefined);
      combined.predicate = { whenTrue: possible(true), whenFalse: possible(false) };
    }
    if (recursive.has(def.identity)) {
      const after = combined.buffers.get(output) ?? [];
      let shared = 0;
      while (shared < before.length && after[shared] === before[shared]) shared++;
      const summary = jsonShapeFromEffects(after.slice(shared));
      if (shared === before.length && summary.diagnostics.length === 0) jsonDefinitions[def.identity] = summary.shape;
      else diagnostics.push({ code: "unresolved-recursive-json-fragment", callee: def.name });
    }
    return combined;
  }
  function effects(expr, env, scope, captures, stack) {
    if (!expr) return env;
    if (expr.kind === "conditional") {
      env = effects(expr.condition, env, scope, captures, stack);
      return join([
        effects(expr.whenTrue, clone(env), scope, captures, stack),
        effects(expr.whenFalse, clone(env), scope, captures, stack),
      ]);
    }
    if (expr.kind === "unary") {
      if (expr.operator === "--" && expr.operand?.kind === "member" && expr.operand.name === builder.sizeMember) {
        const output = id(expr.operand.base, scope);
        const events = [...(env.buffers.get(output) ?? [])];
        const last = events.at(-1);
        if (last?.kind === "text") events[events.length - 1] = text(last.value.slice(0, -1));
        else diagnostics.push({ code: "unresolved-json-buffer-trim" });
        env.buffers.set(output, events);
        return env;
      }
      return effects(expr.operand, env, scope, captures, stack);
    }
    if (expr.kind === "binary") {
      env = effects(expr.left, env, scope, captures, stack);
      if (["&&", "||"].includes(expr.operator))
        return join([clone(env), effects(expr.right, clone(env), scope, captures, stack)]);
      env = effects(expr.right, env, scope, captures, stack);
      if (expr.operator === "=") {
        const target = id(expr.left, scope);
        if (target) env.values.set(target, evaluate(expr.right, env, scope));
      }
      return env;
    }
    if (expr.kind !== "call") return env;
    delete env.predicate;
    const args = expr.arguments;
    const name = expr.callee;
    const target = id(args[0], scope);
    if (name === builder.init) {
      if (target) {
        env.buffers.set(target, []);
        (env.resets ??= new Set()).add(target);
      }
      return env;
    }
    if ([builder.free, builder.detach].includes(name)) return env;
    if (name === builder.append || name === builder.appendChar) {
      append(env, target, evaluate(args[1], env, scope));
      return env;
    }
    if (name === config.format.function) {
      const format = stringLiteral(args[config.format.format]);
      const output = id(args[config.format.output], scope);
      const events = [];
      if (format) {
        let cursor = 0;
        for (const match of format.matchAll(/%(?:[-+ #0]*\d*(?:\.\d+)?(?:ll|l|h|z|j|t)?)([diuoxXfFeEgGsc%])/gu)) {
          events.push(text(format.slice(cursor, match.index)));
          events.push(
            match[1] === "%"
              ? text("%")
              : { kind: "value", shape: /[diufFeEgG]/u.test(match[1]) ? { type: "number" } : { type: "unknown" } },
          );
          cursor = match.index + match[0].length;
        }
        events.push(text(format.slice(cursor)));
      } else events.push(unknown());
      if (output) env.values.set(output, events);
      return env;
    }
    if (name === config.send.function) {
      const status = evaluate(args[config.send.status], env, scope);
      const code = status.length === 1 && status[0].kind === "text" ? Number(status[0].value) : NaN;
      if (code >= 200 && code < 300) captures.push(env.buffers.get(id(args[config.send.buffer], scope)) ?? [unknown()]);
      return env;
    }
    for (const arg of args) env = effects(arg, env, scope, captures, stack);
    if (
      senders.has(resolve(name, expr.calleeIdentity)?.identity) ||
      args.some((arg) => env.buffers.has(id(arg, scope)))
    )
      env = invoke(name, args, env, scope, captures, stack, expr.calleeIdentity);
    return env;
  }
  function execute(node, env, scope, captures, stack, returns) {
    if (!node || env.stopped) return env;
    if (node.kind === "sequence") {
      for (const child of node.children) {
        env = execute(child, env, scope, captures, stack, returns);
        if (env.stopped) break;
      }
      return env;
    }
    if (node.kind === "if") {
      delete env.predicate;
      env = effects(node.condition, env, scope, captures, stack);
      const negated = node.condition?.kind === "unary" && node.condition.operator === "!";
      const direct = node.condition?.kind === "call" || (negated && node.condition.operand?.kind === "call");
      if (direct && env.predicate) {
        const { whenTrue, whenFalse } = env.predicate;
        const yes = negated ? whenFalse : whenTrue,
          no = negated ? whenTrue : whenFalse;
        const branches = [
          ...yes.map((state) => execute(node.whenTrue, clone(state), scope, captures, stack, returns)),
          ...no.map((state) => execute(node.whenFalse, clone(state), scope, captures, stack, returns)),
        ];
        if (branches.length) return join(branches);
      }
      return join([
        execute(node.whenTrue, clone(env), scope, captures, stack, returns),
        execute(node.whenFalse, clone(env), scope, captures, stack, returns),
      ]);
    }
    if (node.kind === "repeat") {
      const before = clone(env),
        work = clone(env);
      work.resets = new Set();
      const iteration = execute(node.body, work, scope, captures, stack, []);
      for (const [output, events] of iteration.buffers) {
        const prior = before.buffers.get(output) ?? [];
        if (iteration.resets?.has(output)) {
          env.buffers.set(output, node.minimum ? events : [choice([prior, events])]);
        } else {
          let shared = 0;
          while (shared < prior.length && events[shared] === prior[shared]) shared++;
          const body = events.slice(shared);
          if (body.length) env.buffers.set(output, [...prior, { kind: "repeat", minimum: node.minimum ?? 0, body }]);
        }
      }
      return env;
    }
    if (node.kind === "declare") {
      env = effects(node.value, env, scope, captures, stack);
      const target = `${scope.serial}:${node.binding ?? node.name}`;
      scope.names.set(node.binding ?? node.name, target);
      const detached = node.value?.kind === "call" && node.value.callee === builder.detach;
      env.values.set(
        target,
        detached
          ? (env.buffers.get(id(node.value.arguments[0], scope)) ?? [unknown()])
          : evaluate(node.value, env, scope),
      );
      return env;
    }
    if (node.kind === "expression") return effects(node.value, env, scope, captures, stack);
    if (node.kind === "return") {
      env = effects(node.value, env, scope, captures, stack);
      const result = evaluate(node.value, env, scope);
      env.returned =
        result.length === 1 && result[0].kind === "text" && ["true", "false"].includes(result[0].value)
          ? result[0].value === "true"
          : undefined;
      returns.push(clone(env));
      env.stopped = true;
      return env;
    }
    if (node.kind === "stop") {
      env.stopped = true;
      return env;
    }
    if (node.kind === "unresolved-control")
      diagnostics.push({ code: "unresolved-json-control", sourceKind: node.sourceKind });
    return env;
  }
  function requestShape(root) {
    const properties = Object.create(null);
    const strengths = Object.create(null);
    const visited = new Set();
    const readers = new Map((config.readers ?? []).map((reader) => [reader.function, reader]));
    function subst(expression, args) {
      return expression?.kind === "parameter" ? (args[expression.index] ?? expression) : expression;
    }
    function inspect(def, args = []) {
      if (!def) return;
      const signature = def.identity + JSON.stringify(args);
      if (visited.has(signature)) return;
      visited.add(signature);
      for (const call of def.calls) {
        const actual = call.arguments.map((argument) => subst(argument, args));
        const reader = readers.get(call.callee);
        if (reader) {
          const name = stringLiteral(actual[reader.key]);
          const target = resolve(call.callee, call.calleeIdentity);
          if (name !== null && target) {
            const native =
              reader.value === "return" ? target.type.split("(")[0] : target.parameters[reader.value]?.type;
            const cleaned = (native ?? "").replace(/\bconst\b|[*&]/gu, "").trim();
            const kind =
              /^(?:float|double|u?int[0-9]+_t|unsigned(?: int| long(?: long)?)?|signed(?: int| long(?: long)?)?|int|long(?: long)?|size_t)$/u.test(
                cleaned,
              )
                ? "number"
                : cleaned === "bool"
                  ? "boolean"
                  : cleaned === "char"
                    ? "string"
                    : "unknown";
            const strength = reader.value === "return" ? 0 : 1;
            if (!(name in properties) || strength > (strengths[name] ?? 0)) {
              properties[name] =
                kind === "unknown"
                  ? { type: kind }
                  : kind === "string"
                    ? { type: "union", anyOf: [{ type: "string" }, { type: "number" }, { type: "boolean" }] }
                    : { type: "union", anyOf: [{ type: kind }, { type: "string" }] };
              strengths[name] = strength;
            }
          }
        } else inspect(resolve(call.callee, call.calleeIdentity), actual);
      }
    }
    inspect(root);
    return { type: "object", properties, required: [], additionalProperties: { type: "unknown" } };
  }
  const output = routes.map((route) => {
    const start = diagnostics.length;
    const captures = [];
    invoke(
      route.handler,
      [],
      { buffers: new Map(), values: new Map(), stopped: false },
      { serial: 0, names: new Map() },
      captures,
      [],
    );
    let response;
    for (const capture of captures) {
      const observed = jsonShapeFromEffects(capture);
      for (const issue of observed.diagnostics) diagnostics.push({ code: issue, operation: route.key });
      const shape = observed.shape.type === "object" ? observed.shape.properties.data : null;
      response = joinJsonShapes(response, shape ?? { type: "unknown" });
    }
    if (!response) diagnostics.push({ code: "unresolved-json-response", operation: route.key });
    const issues = diagnostics.slice(start);
    for (const issue of issues) issue.operation ??= route.key;
    const proven = issues.length === 0;
    return {
      ...route,
      request: requestShape(resolve(route.handler)),
      response: proven ? (response ?? { type: "unknown" }) : { type: "unknown" },
      payloadSelection: proven
        ? { pattern: "source-json-shape" }
        : { pattern: "generic-json", reasons: issues.map((issue) => issue.code), candidate: response },
    };
  });
  return {
    routes: output,
    jsonDefinitions,
    diagnostics: [...new Map(diagnostics.map((item) => [JSON.stringify(item), item])).values()],
  };
}
