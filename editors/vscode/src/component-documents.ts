/** déherm-owned authoring suffixes, independent of an engine revision. */
export const componentDocumentKinds = [
  { suffix: ".script.ts", kind: "script" },
  { suffix: ".gui.ts", kind: "gui" },
  { suffix: ".gui_script.ts", kind: "gui" },
  { suffix: ".render.ts", kind: "render" },
] as const;

export function componentDocumentKind(file: string): "script" | "gui" | "render" | undefined {
  return componentDocumentKinds.find(({ suffix }) => file.endsWith(suffix))?.kind;
}

/** Property availability belongs to the project's selected engine policy. */
export function componentPropertySupport(contract: unknown, file: string): boolean | undefined {
  const kind = componentDocumentKind(file);
  const contextKind =
    kind === "script"
      ? "game-object"
      : kind === "gui"
        ? "gui-scene"
        : kind === "render"
          ? "render-instance+graphics"
          : undefined;
  if (
    !contextKind ||
    !contract ||
    typeof contract !== "object" ||
    !("contexts" in contract) ||
    !Array.isArray(contract.contexts)
  )
    return undefined;
  const context = contract.contexts.find(
    (item: unknown) => item && typeof item === "object" && "contextKind" in item && item.contextKind === contextKind,
  );
  return typeof context?.supportsProperties === "boolean" ? context.supportsProperties : undefined;
}
