export const reservedParameterSynonyms = new Map([
  ["arguments", "argumentsValue"],
  ["await", "awaitedValue"],
  ["break", "breakValue"],
  ["case", "caseValue"],
  ["catch", "caughtValue"],
  ["class", "classValue"],
  ["const", "constantValue"],
  ["continue", "continueValue"],
  ["debugger", "debugValue"],
  ["default", "defaultValue"],
  ["delete", "deletedValue"],
  ["do", "doValue"],
  ["else", "elseValue"],
  ["enum", "enumValue"],
  ["eval", "evaluatedValue"],
  ["export", "exportedValue"],
  ["extends", "baseValue"],
  ["false", "falseValue"],
  ["finally", "finalValue"],
  ["for", "iterationValue"],
  ["function", "callback"],
  ["if", "condition"],
  ["import", "importedValue"],
  ["implements", "implementedValue"],
  ["in", "input"],
  ["instanceof", "instanceValue"],
  ["interface", "interfaceValue"],
  ["let", "letValue"],
  ["new", "newValue"],
  ["null", "nullValue"],
  ["package", "packageValue"],
  ["private", "privateValue"],
  ["protected", "protectedValue"],
  ["public", "publicValue"],
  ["return", "returnValue"],
  ["static", "staticValue"],
  ["super", "base"],
  ["switch", "switchValue"],
  ["this", "receiver"],
  ["throw", "thrownValue"],
  ["true", "trueValue"],
  ["try", "tryValue"],
  ["typeof", "typeValue"],
  ["var", "value"],
  ["void", "voidValue"],
  ["while", "whileValue"],
  ["with", "withValue"],
  ["yield", "yieldedValue"],
]);

export function safeParameterIdentifier(candidate, index) {
  if (reservedParameterSynonyms.has(candidate)) return reservedParameterSynonyms.get(candidate);
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(candidate) ? candidate : `arg${index + 1}`;
}

// Preserve unambiguous names; allocate collision suffixes from semantic
// identities, not traversal order. Reserve natural names before adding suffixes.
export function uniqueBindingIdentifiers(entries, reserved = []) {
  const bases = entries.map(({ name }) => safeParameterIdentifier(name, 0));
  const counts = new Map();
  for (const base of bases) counts.set(base, (counts.get(base) ?? 0) + 1);
  const reservedNames = new Set(reserved);
  const used = new Set([...bases, ...reservedNames]);
  const result = [...bases];
  const ordered = entries
    .map(({ identity }, index) => ({ identity, index }))
    .sort((a, b) => (a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0));
  for (const { identity, index } of ordered) {
    const base = bases[index];
    if (counts.get(base) === 1 && !reservedNames.has(base)) continue;
    let hash = 2166136261;
    for (let offset = 0; offset < identity.length; offset++)
      hash = Math.imul(hash ^ identity.charCodeAt(offset), 16777619) >>> 0;
    const stem = `${base}Binding${hash.toString(16).padStart(8, "0")}`;
    let candidate = stem;
    for (let suffix = 2; used.has(candidate); suffix++) candidate = `${stem}_${suffix}`;
    used.add(candidate);
    result[index] = candidate;
  }
  return result;
}
