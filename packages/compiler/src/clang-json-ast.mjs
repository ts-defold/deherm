import { execFile } from "node:child_process";
// Shared admission boundary: error/recovery trees provide diagnostics, never facts.
export function readCompleteClangAst({ args, cwd, executable = "clang++" }) {
  return new Promise((resolve, reject) =>
    execFile(executable, args, { cwd, encoding: "utf8", maxBuffer: 512 * 1024 * 1024 }, (error, stdout, stderr) => {
      const diagnostics = stderr.replaceAll(cwd, "<repository>");
      if (error) {
        resolve({ ast: null, diagnostics, complete: false });
        return;
      }
      if (!stdout.trim()) {
        reject(new Error(`Clang produced no AST: ${diagnostics}`));
        return;
      }
      try {
        resolve({ ast: JSON.parse(stdout), diagnostics, complete: true });
      } catch (error) {
        reject(new Error(`Clang produced invalid AST JSON: ${error.message}`));
      }
    }),
  );
}
