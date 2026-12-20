// Test-controller compile inputs are the exact game SDK, not the repository pin.
import { mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { Unzip, UnzipInflate } from "fflate";
import { assertSafeArchiveEntryName, PUBLIC_EXTENSION_ZIP_LIMITS } from "../../packages/cli/src/project.mjs";
export async function prepareGameplaySourceSdk({ revision, output, environment = process.env }) {
  if (!/^[a-f0-9]{40}$/u.test(revision)) throw new Error("Payload extraction requires the exact game Defold SHA");
  let root = environment.DEHERM_AUTOMATION_SDK_ROOT;
  if (!root) {
    const response = await fetch(`https://d.defold.com/archive/${revision}/engine/defoldsdk.zip`, {
      signal: AbortSignal.timeout(180000),
    });
    if (!response.ok) throw new Error(`Cannot obtain the selected source SDK: HTTP ${response.status}`);
    const selected = (name) => /^defoldsdk\/(?:sdk\/include|ext\/include|include)\//u.test(name) && !name.endsWith("/");
    // Start every entry so skipped binary archives are streamed past, never
    // buffered or inflated. Only the SDK's small header subset is retained.
    class HeaderInflate {
      static compression = 8;
      constructor(name) {
        this.decoder = selected(name) ? new UnzipInflate(name) : null;
      }
      push(chunk, final) {
        if (this.decoder) {
          this.decoder.ondata = (...args) => this.ondata(...args);
          this.decoder.push(chunk, final);
        } else if (final) this.ondata(null, new Uint8Array(), true);
      }
    }
    let selectedBytes = 0,
      transferred = 0,
      entries = 0;
    const files = new Map();
    const unzip = new Unzip((file) => {
      if (++entries > PUBLIC_EXTENSION_ZIP_LIMITS.entries) throw new Error("SDK archive has too many entries");
      if (!selected(file.name)) {
        file.ondata = (error) => {
          if (error) throw error;
        };
        file.start();
        return;
      }
      assertSafeArchiveEntryName(file.name);
      const parts = [];
      let size = 0;
      file.ondata = (error, chunk, final) => {
        if (error) throw error;
        size += chunk.length;
        selectedBytes += chunk.length;
        if (
          size > PUBLIC_EXTENSION_ZIP_LIMITS.selectedEntryBytes ||
          selectedBytes > PUBLIC_EXTENSION_ZIP_LIMITS.selectedTotalBytes
        )
          throw new Error("SDK headers exceed the dependency extraction limit");
        parts.push(chunk);
        if (final) files.set(file.name, Buffer.concat(parts));
      };
      file.start();
    });
    unzip.register(HeaderInflate);
    for await (const chunk of response.body) {
      transferred += chunk.length;
      if (transferred > 1024 * 1024 * 1024) throw new Error("Selected Defold SDK exceeds the one-GiB transfer limit");
      unzip.push(chunk, false);
    }
    unzip.push(new Uint8Array(), true);
    for (const [relative, bytes] of files) {
      const target = path.join(output, ...relative.split("/"));
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, bytes);
    }
    root = path.join(output, "defoldsdk");
  }
  const includes = ["sdk/include", "include", "ext/include"].map((relative) => path.resolve(root, relative));
  for (const include of includes) await stat(include);
  return includes;
}
