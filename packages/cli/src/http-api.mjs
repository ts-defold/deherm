import { mkdir, readFile, writeFile, stat, readdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import { crossCheckHttpDocumentation } from "../../compiler/src/http-documentation-report.mjs";
import { deriveHttpPayloadTypes } from "./cpp-json-source.mjs";
import { unzipSync } from "fflate";
import { PUBLIC_EXTENSION_ZIP_LIMITS, assertSafeArchiveEntryName } from "./project.mjs";
import { ingestHttpProtocol, renderHttpProtocol } from "../../compiler/src/http-protocol-generator.mjs";

function sourceDirectoryMember(name, directories) {
  return directories.some((directory) => {
    const marker = `${directory}/`;
    const position = name.startsWith(marker) ? 0 : name.indexOf(`/${marker}`) + 1;
    if (position < 0 || (position === 0 && !name.startsWith(marker))) return false;
    const suffix = name.slice(position + marker.length);
    return (
      /\.(?:h|hpp|hh|hxx|inl|inc)$/u.test(suffix) || (!suffix.includes("/") && /\.(?:c|cpp|cc|cxx)$/u.test(suffix))
    );
  });
}
async function selectedSources(archive, paths, directories = []) {
  if ((await stat(archive)).size > PUBLIC_EXTENSION_ZIP_LIMITS.archiveBytes)
    throw new Error("HTTP source archive exceeds the dependency archive size limit");
  let entries = 0;
  let selectedBytes = 0;
  return unzipSync(await readFile(archive), {
    filter: (entry) => {
      if (++entries > PUBLIC_EXTENSION_ZIP_LIMITS.entries) throw new Error("HTTP source archive has too many entries");
      const selected =
        paths.some((file) => entry.name === file || entry.name.endsWith(`/${file}`)) ||
        sourceDirectoryMember(entry.name, directories);
      if (!selected) return false;
      assertSafeArchiveEntryName(entry.name);
      selectedBytes += entry.originalSize;
      if (
        entry.originalSize > PUBLIC_EXTENSION_ZIP_LIMITS.selectedEntryBytes ||
        selectedBytes > PUBLIC_EXTENSION_ZIP_LIMITS.selectedTotalBytes
      )
        throw new Error("HTTP sources exceed the dependency selected-source size limit");
      return true;
    },
  });
}

// A recipe selects declarations; it contains no copied route names or payload facts.
export async function generateHttpApi({ source, recipe: recipePath, output, includeRoots = [], defines = [] }) {
  const recipe = JSON.parse(await readFile(recipePath, "utf8"));
  const directories = recipe.payload?.sourceDirectories ?? [];
  const selected = [
    ...new Set([
      recipe.basePath?.file,
      recipe.routes?.file,
      ...(recipe.payload?.sources ?? []),
      ...(recipe.documentation ?? []),
    ]),
  ];
  for (const file of [...selected, ...directories]) {
    if (
      typeof file !== "string" ||
      !file ||
      path.posix.isAbsolute(file) ||
      file.split("/").some((p) => p === ".." || p === ".") ||
      file.includes("\\")
    )
      throw new Error("HTTP recipe files must be safe relative source paths");
  }
  const status = await stat(source);
  const sources = {};
  if (status.isDirectory()) {
    for (const file of selected) {
      const input = path.join(source, ...file.split("/"));
      if ((await stat(input)).size > PUBLIC_EXTENSION_ZIP_LIMITS.selectedEntryBytes)
        throw new Error("HTTP source exceeds the selected-source size limit");
      sources[file] = await readFile(input, "utf8");
    }
    for (const directory of directories) {
      async function scan(relative) {
        for (const entry of await readdir(path.join(source, relative), { withFileTypes: true })) {
          const name = path.posix.join(relative, entry.name);
          if (entry.isDirectory()) await scan(name);
          else if (sourceDirectoryMember(name, [directory])) {
            const input = path.join(source, name);
            if ((await stat(input)).size > PUBLIC_EXTENSION_ZIP_LIMITS.selectedEntryBytes)
              throw new Error("Selected source exceeds the dependency size limit");
            sources[name] = await readFile(input, "utf8");
          }
        }
      }
      await scan(directory);
    }
  } else {
    const archives = await selectedSources(source, selected, directories);
    let root;
    for (const file of selected) {
      const matches = Object.keys(archives).filter((name) => name === file || name.endsWith(`/${file}`));
      if (matches.length !== 1) throw new Error(`Expected one archive source ${file}, found ${matches.length}`);
      const prefix = matches[0].slice(0, -file.length);
      if (root !== undefined && prefix !== root) throw new Error("HTTP sources must come from the same archive root");
      root = prefix;
      sources[file] = new TextDecoder("utf-8", { fatal: true }).decode(archives[matches[0]]);
    }
    for (const [name, bytes] of Object.entries(archives)) {
      if (!name.startsWith(root)) throw new Error("Source archive entries disagree on their extension root");
      sources[name.slice(root.length)] = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
  }
  let ir = ingestHttpProtocol({ sources, recipe });
  if (recipe.payload) {
    const temporary = await mkdtemp(path.join(tmpdir(), "deherm-http-source-"));
    try {
      for (const [relative, contents] of Object.entries(sources)) {
        const file = path.join(temporary, ...relative.split("/"));
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, contents);
      }
      const payloads = await deriveHttpPayloadTypes({
        root: temporary,
        sourceFiles: Object.keys(sources).sort(),
        recipe,
        routes: ir.routes,
        includeRoots,
        defines: [...(recipe.payload.defines ?? []), ...defines],
      });
      ir = {
        ...ir,
        routes: payloads.routes,
        jsonDefinitions: payloads.jsonDefinitions,
        diagnostics: [...ir.diagnostics, ...payloads.diagnostics],
        responseTyping: "source-derived-serializer-effects",
      };
    } finally {
      await rm(temporary, { recursive: true, force: true });
    }
  }
  const emitted = renderHttpProtocol(ir);
  const documentation = (recipe.documentation ?? []).map((file) => ({
    file,
    ...crossCheckHttpDocumentation(ir, sources[file]),
  }));
  await mkdir(output, { recursive: true });
  await Promise.all([
    writeFile(path.join(output, "protocol.json"), `${JSON.stringify(ir, null, 2)}\n`),
    writeFile(path.join(output, "protocol.mjs"), emitted.javascript),
    writeFile(path.join(output, "protocol.d.mts"), emitted.declarations),
    writeFile(path.join(output, "documentation-report.json"), `${JSON.stringify(documentation, null, 2)}\n`),
  ]);
  return { output, routeCount: ir.routes.length, diagnostics: ir.diagnostics, documentation };
}

export async function findHttpSourceArchive(directory, recipePath) {
  const recipe = JSON.parse(await readFile(recipePath, "utf8"));
  const suffix = recipe.routes.file;
  const matches = [];
  for (const name of (await readdir(directory)).filter((name) => name.endsWith(".zip"))) {
    const archive = path.join(directory, name);
    const selected = await selectedSources(archive, [suffix]);
    if (Object.keys(selected).length) matches.push(archive);
  }
  if (matches.length !== 1) throw new Error(`Expected one resolved HTTP extension archive, found ${matches.length}`);
  return matches[0];
}
