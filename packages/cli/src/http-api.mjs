import { mkdir, readFile, writeFile, stat, readdir } from "node:fs/promises";
import path from "node:path";
import { unzipSync } from "fflate";
import { PUBLIC_EXTENSION_ZIP_LIMITS, assertSafeArchiveEntryName } from "./project.mjs";
import { ingestHttpProtocol, renderHttpProtocol } from "../../compiler/src/http-protocol-generator.mjs";

async function selectedSources(archive, paths) {
  if ((await stat(archive)).size > PUBLIC_EXTENSION_ZIP_LIMITS.archiveBytes)
    throw new Error("HTTP source archive exceeds the dependency archive size limit");
  let entries = 0;
  let selectedBytes = 0;
  return unzipSync(await readFile(archive), {
    filter: (entry) => {
      if (++entries > PUBLIC_EXTENSION_ZIP_LIMITS.entries) throw new Error("HTTP source archive has too many entries");
      const selected = paths.some((file) => entry.name === file || entry.name.endsWith(`/${file}`));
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
export async function generateHttpApi({ source, recipe: recipePath, output }) {
  const recipe = JSON.parse(await readFile(recipePath, "utf8"));
  const selected = [...new Set([recipe.basePath?.file, recipe.routes?.file])];
  for (const file of selected) {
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
  } else {
    const archives = await selectedSources(source, selected);
    let root;
    for (const file of selected) {
      const matches = Object.keys(archives).filter((name) => name === file || name.endsWith(`/${file}`));
      if (matches.length !== 1) throw new Error(`Expected one archive source ${file}, found ${matches.length}`);
      const prefix = matches[0].slice(0, -file.length);
      if (root !== undefined && prefix !== root) throw new Error("HTTP sources must come from the same archive root");
      root = prefix;
      sources[file] = new TextDecoder("utf-8", { fatal: true }).decode(archives[matches[0]]);
    }
  }
  const ir = ingestHttpProtocol({ sources, recipe });
  const emitted = renderHttpProtocol(ir);
  await mkdir(output, { recursive: true });
  await Promise.all([
    writeFile(path.join(output, "protocol.json"), `${JSON.stringify(ir, null, 2)}\n`),
    writeFile(path.join(output, "protocol.mjs"), emitted.javascript),
    writeFile(path.join(output, "protocol.d.mts"), emitted.declarations),
  ]);
  return { output, routeCount: ir.routes.length, diagnostics: ir.diagnostics };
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
