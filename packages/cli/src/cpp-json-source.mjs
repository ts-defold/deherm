import path from "node:path";
import { readCompleteClangAst } from "../../compiler/src/clang-json-ast.mjs";
import { extractCppImplementationFacts } from "../../compiler/src/cpp-semantic-facts.mjs";
import { extractJsonSerializerShapes } from "../../compiler/src/json-serializer-effects.mjs";

export async function deriveCppJsonSourceFacts({ root, sourceFiles, recipe, includeRoots = [], defines = [] }) {
  const definitions = [];
  const diagnostics = [];
  for (const relative of sourceFiles.filter((file) => /\.(?:c|cc|cpp|cxx)$/u.test(file))) {
    const absolute = path.resolve(root, relative);
    const args = [
      "-x",
      "c++",
      "-std=c++17",
      "-fsyntax-only",
      "-Wno-deprecated-declarations",
      "-Xclang",
      "-ast-dump=json",
      ...includeRoots.map((directory) => `-I${directory}`),
      ...defines.map((define) => `-D${define}`),
      absolute,
    ];
    const parsed = await readCompleteClangAst({ args, cwd: root });
    if (!parsed.complete) {
      diagnostics.push({ code: "incomplete-json-source-ast", file: relative, detail: parsed.diagnostics });
      continue;
    }
    const selected = [];
    function collect(node, scope = []) {
      const namespace = node.kind === "NamespaceDecl" && node.name ? [...scope, node.name] : scope;
      if (
        node.kind === "FunctionDecl" &&
        node.name &&
        node.inner?.some((child) => child.kind === "CompoundStmt") &&
        recipe.payload.namespaces.includes(scope.join("::"))
      )
        selected.push([...scope, node.name].join("::"));
      for (const child of node.inner ?? []) collect(child, namespace);
    }
    collect(parsed.ast);
    definitions.push(...extractCppImplementationFacts(parsed.ast, selected, relative, { orderedEffects: true }));
  }
  return { definitions, diagnostics };
}
export async function deriveHttpPayloadTypes(options) {
  const admitted = await deriveCppJsonSourceFacts(options);
  const shaped = extractJsonSerializerShapes(admitted.definitions, options.routes, options.recipe.payload);
  return {
    routes: shaped.routes,
    jsonDefinitions: shaped.jsonDefinitions,
    diagnostics: [...admitted.diagnostics, ...shaped.diagnostics],
  };
}
