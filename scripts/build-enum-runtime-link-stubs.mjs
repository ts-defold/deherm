#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { renderDmSdkEnumRuntimeLinkStubs } from "../packages/compiler/src/dmsdk-enum-value-output-emitter.mjs";
const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error("Expected enum recipe facts and output source paths");
const facts = JSON.parse(await readFile(input, "utf8"));
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, renderDmSdkEnumRuntimeLinkStubs(facts));
