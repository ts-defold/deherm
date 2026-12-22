import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

test("Linux source preflight installs SDK headers and extra packages from distro sources only", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "deherm-native-prerequisites-"));
  try {
    const trace = path.join(root, "apt.log");
    await writeFile(path.join(root, "sudo"), '#!/bin/sh\nprintf "%s\\n" "$*" >> "$TRACE"\n', { mode: 0o755 });
    for (const tool of ["llvm-nm", "llvm-cxxfilt", "clang", "clang++", "cmake", "ninja"]) {
      await writeFile(path.join(root, tool), "#!/bin/sh\ncat >/dev/null\n", { mode: 0o755 });
    }
    const result = spawnSync("bash", ["scripts/ci/install-policy-native-toolchain.sh", "--install", "xvfb", "ffmpeg"], {
      cwd: repositoryRoot,
      env: { ...process.env, PATH: `${root}${path.delimiter}${process.env.PATH}`, TRACE: trace },
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr);
    const calls = (await readFile(trace, "utf8")).trim().split("\n");
    for (const call of calls) {
      assert.match(call, /Dir::Etc::sourcelist=sources\.list\.d\/ubuntu\.sources/u);
      assert.match(call, /Dir::Etc::sourceparts=-/u);
      assert.doesNotMatch(call, /AllowInsecure|AllowUnauthenticated/u);
    }
    assert.ok(calls.some((call) => call.endsWith(" update")));
    const install = calls.find((call) => call.includes(" install "));
    assert.match(install, /libgl-dev xvfb ffmpeg$/u);
    assert.match(result.stdout, /policy native toolchain: ready/u);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("policy resolution releases revision graphs under a bounded heap without skipping integrity checks", () => {
  const resolver = new URL("../scripts/check-policy-site-resolution.mjs", import.meta.url).href;
  const policyModule = new URL("../packages/compiler/src/api-policy.mjs", import.meta.url).href;
  const source = `
    import assert from "node:assert/strict";
    import { resolvePolicy } from ${JSON.stringify(resolver)};
    import { hashBytes } from ${JSON.stringify(policyModule)};
    const body = JSON.stringify({ values: Array.from({length:200000}, (_,i)=>i) });
    const objectHash = hashBytes(body);
    const root = JSON.stringify({ generator:"test",subtrees:{test:objectHash} });
    const rootHash = hashBytes(root);
    const entries = Array.from({length:80}, (_,i)=>({defoldRevision:i.toString(16).padStart(40,"0"),policyRoot:rootHash,generator:"test"}));
    const index = { base:{url:"https://example.test",index:"index/{defoldRevision}",artifacts:"artifacts/{defoldRevision}",policy:"policy/{policyRoot}",object:"object/{subtreeHash}"}, entries };
    const fetchImpl = async (url) => {
      const [kind,key] = new URL(url).pathname.slice(1).split("/");
      const text = kind === "index" ? JSON.stringify(entries.find(e=>e.defoldRevision===key))
        : kind === "artifacts" ? JSON.stringify({defoldRevision:key,artifacts:{}})
        : kind === "policy" ? root : body;
      return new Response(text);
    };
    let visited = 0;
    const result = await resolvePolicy({index,fetchImpl,onRevision:({subtrees})=>{
      assert.equal(subtrees.test.values.length,200000); visited++;
    }});
    assert.equal(visited,entries.length);
    assert.equal(result.results.length,entries.length);
    assert.ok(result.results.every(r=>!("subtrees" in r) && !("policy" in r)));
    await assert.rejects(resolvePolicy({index,fetchImpl:async url=>url.includes("/object/")?new Response("{}"):fetchImpl(url)}),/does not hash to its path/);
    console.log("bounded-resolution-ok");
  `;
  const result = spawnSync(process.execPath, ["--max-old-space-size=96", "--input-type=module", "-e", source], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /bounded-resolution-ok/u);
});

import {
  assertNoRevisionLeak,
  buildIndexEntry,
  buildPolicy,
  buildPolicyRealizer,
  canonicalize,
  dmsdkNamespaceOfHeader,
  hashBytes,
  indexPath,
  normalizePaths,
  objectPath,
  POLICY_REALIZER_CAPABILITIES,
  POLICY_REALIZER_CAPABILITY_REGISTRY,
  policyPath,
  scriptNamespaceOfModulePath,
  scriptNamespaceOfTypeName,
  sealObject,
  serializeObject,
} from "../packages/compiler/src/api-policy.mjs";
import {
  DMSDK_UNIVERSAL_STATIC_FRAME_CAPABILITY,
  DMSDK_UNIVERSAL_STATIC_FRAME_CAPACITY,
  DMSDK_UNIVERSAL_STATIC_FRAME_SCHEMA,
} from "../packages/compiler/src/dmsdk-universal-static-frame.mjs";
import { buildToolchainPins, parseSdkPins } from "../packages/compiler/src/defold-toolchain-pins.mjs";
import { canonicalGeneratedText, generatedTextMatches } from "../packages/compiler/src/generated-text.mjs";
import { isRevisionOutput, REVISION_OUTPUT_ROOTS } from "../packages/compiler/src/revision-output-layout.mjs";
import { manifestUrl, missingPlannedRevisions, missingPublishedEntries } from "../scripts/check-published-policy.mjs";
import { fetchPolicyText, validateRebuiltHandshake } from "../scripts/check-policy-site-resolution.mjs";
import { buildShippedIndex, canonicalizePolicyText, generatorRevision } from "../scripts/generate-api-policy.mjs";
import { apiPolicyGenerator } from "../scripts/lib/script-generator-pipeline.mjs";
import { policySurfaceArchivePaths, policySurfaceFingerprintRoots } from "../scripts/policy-surface.mjs";
import { planPolicyOptimizationIssueReconciliation } from "../scripts/reconcile-policy-optimization-issues.mjs";
import { resolveLlvmTool } from "../scripts/generate-dmsdk-symbol-evidence.mjs";
import { exactCallCxxWarnings } from "../scripts/check-defold-revision-matrix.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const generated = path.join(repositoryRoot, "packages", "bindings", "generated");
const node24ArtifactActions = {
  upload: "actions/upload-artifact@v6",
  download: "actions/download-artifact@v7",
};
const node24CacheAction = "actions/cache@v5";

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));

test("project-selected runtime variants never leak into revision policy", () => {
  assert.equal(isRevisionOutput("defold/defold_hermes/include/defold_hermes/generated_runtime_variant.h"), false);
  assert.equal(isRevisionOutput("defold/defold_hermes/include/defold_hermes/generated_scalar_lua_ids.hpp"), true);
});

test("headless conformance freshness is gated and regenerated for selected policy inputs", async () => {
  const manifest = await readJson(path.join(repositoryRoot, "package.json"));
  assert.ok(
    manifest.scripts.check.split("&&").some((command) => command.trim() === "pnpm check:headless-conformance"),
    "the aggregate check must validate the committed headless plan and harness",
  );

  const policy = YAML.parse(await readFile(path.join(repositoryRoot, ".github/workflows/policy.yml"), "utf8"));
  assert.equal(
    policy.jobs["engine-conformance"].env.GH_TOKEN,
    "${{ github.token }}",
    "release metadata consumers and their subprocesses must share authenticated CI access",
  );
  const steps = policy.jobs["engine-conformance"].steps;
  const surfaceInstall = steps.findIndex((step) => step.run?.includes("policy-surface.mjs install --archive"));
  const dependenciesInstall = steps.findIndex((step) => step.run === "pnpm install --frozen-lockfile --ignore-scripts");
  const nativeBootstrap = steps.findIndex((step) =>
    step.run?.startsWith("bash scripts/bootstrap-upstreams.sh defold "),
  );
  assert.ok(nativeBootstrap > surfaceInstall, "the engine lane consumes the selected authenticated surface");
  const nativeInputs = steps[nativeBootstrap].run.trim().split(/\s+/u).slice(2);
  assert.equal(
    nativeInputs.includes("ref-doc"),
    false,
    "engine execution must not redownload documentation already materialized in the policy",
  );
  for (const input of ["defold", "hermes", "defold-sdk"]) assert.ok(nativeInputs.includes(input));

  const properties = steps.findIndex((step) => step.run?.includes("--test-name-pattern='randomized|oracle'"));
  assert.ok(properties > dependenciesInstall, "synthetic source properties need the installed compiler dependencies");
  assert.equal(
    steps[properties].env.FC_SEED,
    "${{ github.run_number }}",
    "new policy runs explore new replayable seeds",
  );
  assert.ok(Number(steps[properties].env.FC_RUNS) >= 100);
  assert.match(
    steps[properties].run,
    /tests\/native-extension-generator\.test\.mjs tests\/lua-registration-surface\.test\.mjs/u,
  );
  assert.match(steps[properties].run, /pnpm test:compiler-lowering-properties/u);
  const generatePlan = steps.findIndex((step) => step.run === "pnpm generate:headless-conformance");
  const conformanceTest = steps.findIndex((step) => step.run === "pnpm test:headless-conformance");
  assert.ok(surfaceInstall >= 0 && dependenciesInstall > surfaceInstall);
  assert.ok(
    generatePlan > dependenciesInstall && generatePlan < conformanceTest,
    "the selected policy surface must own the plan used by its headless conformance test",
  );
});

test("policy host parity reproduces the Linux policy projection without obsolete source downloads", async () => {
  const workflow = await readFile(path.join(repositoryRoot, ".github/workflows/policy.yml"), "utf8");
  const bootstrap = await readFile(path.join(repositoryRoot, "scripts/bootstrap-upstreams.sh"), "utf8");
  const bobBootstrap = await readFile(path.join(repositoryRoot, "scripts/bootstrap-bob.sh"), "utf8");
  const checksumHelper = await readFile(path.join(repositoryRoot, "scripts/lib/sha256.sh"), "utf8");
  const importers = await Promise.all(
    ["scripts/import-defold-sdk.py", "scripts/import-defold-script-api.py"].map(async (relative) => [
      relative,
      await readFile(path.join(repositoryRoot, relative), "utf8"),
    ]),
  );
  const parity = workflow.slice(workflow.indexOf("  host-parity:"), workflow.indexOf("  engine-conformance:"));
  const engine = workflow.slice(workflow.indexOf("  engine-conformance:"), workflow.indexOf("  publish-site:"));
  const publish = workflow.slice(workflow.indexOf("  publish-site:"));
  const derive = workflow.slice(workflow.indexOf("  derive:"), workflow.indexOf("  host-parity:"));
  assert.match(derive, /bash scripts\/ci\/install-policy-native-toolchain\.sh --install/u);
  assert.match(engine, /bash scripts\/ci\/install-policy-native-toolchain\.sh --install/u);
  const installer = await readFile(path.join(repositoryRoot, "scripts/ci/install-policy-native-toolchain.sh"), "utf8");
  assert.match(installer, /libgl-dev/u);
  assert.match(installer, /#include <GL\/glx\.h>/u);
  assert.match(derive, /args=\(--revision "\$revision" --workspace "\$workspace" --verify-current --adopt\)/u);
  assert.match(parity, /role: Linux canonical bytes/u);
  assert.match(parity, /os: macos-15-intel\s+role: macOS reproduces Linux/u);
  assert.match(parity, /role: Windows reproduces Linux/u);
  assert.match(parity, /Verify policy cache lifecycle on this host[\s\S]*pnpm test:policy-cache/u);
  for (const { root: revisionRoot } of REVISION_OUTPUT_ROOTS) {
    assert.ok(
      policySurfaceArchivePaths.includes(revisionRoot),
      `policy-surface archive omits revision-derived root ${revisionRoot}`,
    );
  }
  assert.ok(
    policySurfaceArchivePaths.includes("packages/compiler/src/generated"),
    "policy-surface archive omits the revision-specific compiler recipe catalog",
  );
  for (const archived of policySurfaceArchivePaths) {
    assert.ok(
      policySurfaceFingerprintRoots.some((root) => archived === root || archived.startsWith(`${root}/`)),
      `policy-surface fingerprint omits transported path ${archived}`,
    );
  }
  assert.equal((workflow.match(/policy-surface\.mjs pack/gu) ?? []).length, 1);
  assert.equal((workflow.match(/policy-surface\.mjs install/gu) ?? []).length, 3);
  assert.doesNotMatch(workflow, /tar -[cx]zf[^\n]*policy-surface/u);
  assert.doesNotMatch(parity, /archive="\$\(cygpath/u);
  assert.ok(
    parity.indexOf("pnpm install --frozen-lockfile --ignore-scripts") <
      parity.indexOf("name: Install the generated surface"),
    "host setup must finish before canonical policy bytes replace checkout files",
  );
  assert.match(workflow, /check-policy-site-parity\.mjs --root build\/policy-site --write/u);
  assert.match(parity, /pnpm test:policy-surface-materializer/u);
  assert.ok(
    parity.indexOf("pnpm test:policy-surface-materializer") < parity.indexOf("name: Install the generated surface"),
    "pinned package fixtures must be checked before the revision-selected surface replaces them",
  );
  assert.match(parity, /build-policy-site\.mjs --out build\/policy-site --validation-only/u);
  assert.match(parity, /check-policy-site-parity\.mjs --root build\/policy-site/u);
  assert.match(parity, /--expected "\$RUNNER_TEMP\/policy-surface\/policy-site-parity\.json"/u);
  assert.doesNotMatch(parity, /bootstrap-upstreams\.sh|import-defold-sdk\.py/u);
  assert.match(engine, /bootstrap-upstreams\.sh defold hermes extender defold-sdk/u);
  assert.match(engine, /key: defold-sdk-\$\{\{ steps\.defold-sdk\.outputs\.digest \}\}/u);
  assert.match(checksumHelper, /deherm_require_node[\s\S]*command -v node/u);
  assert.match(checksumHelper, /createHash\("sha256"\)/u);
  for (const script of [bootstrap, bobBootstrap]) {
    assert.match(script, /source "\$repo_root\/scripts\/lib\/sha256\.sh"/u);
    assert.doesNotMatch(script, /\bshasum\b|createHash\("sha256"\)/u);
  }
  for (const [relative, importer] of importers) {
    for (const line of importer.split("\n").filter((candidate) => /\.(?:read|write)_text\(/u.test(candidate))) {
      assert.match(line, /encoding="utf-8"/u, `${relative}: platform-default text codec in: ${line.trim()}`);
    }
  }
  assert.match(publish, /needs: \[derive, host-parity\]/u);
  assert.match(publish, /needs\.host-parity\.result == 'success'/u);
  assert.ok(
    publish.indexOf("pnpm install --frozen-lockfile --ignore-scripts") <
      publish.indexOf("node scripts/collect-policy-artifact-history.mjs"),
    "artifact-history recovery imports package dependencies and must run after pnpm install",
  );
  assert.match(publish, /Select an authenticated artifact mapping for the policy store/u);
  assert.match(publish, /artifact-history\.json[\s\S]*const selected = history\[0\]/u);
  assert.doesNotMatch(publish, /find build\/published-policy-site\/v1\/artifacts/u);
  assert.doesNotMatch(
    publish,
    /packages\/toolchains\/release-tags\.json/u,
    "revision policy publication must derive desired artifacts from the installed surface",
  );
  assert.match(publish, /--artifact-references/u);
  assert.match(derive, /build-policy-site\.mjs --out build\/policy-site --validation-only/u);
  assert.ok(policySurfaceArchivePaths.includes("packages/toolchains/defold-bundle-targets.json"));
  assert.ok(policySurfaceArchivePaths.includes("packages/toolchains/defold-platform-pairs.json"));
  assert.match(derive, /scripts\/ci\/install-policy-native-toolchain\.sh --install/u);
  assert.match(installer, /command -v "\$executable"/u);
  assert.match(derive, /reconcile-policy-derivation-issues\.mjs/u);
  assert.match(derive, /reconcile-policy-optimization-issues\.mjs/u);
  assert.match(derive, /needs\.plan\.outputs\.any == 'true'/u);
  assert.doesNotMatch(derive, /title="policy: unproven Defold/u);
  assert.doesNotMatch(publish, /--validation-only/u);
  assert.match(workflow, /dispatch-end-to-end:[\s\S]*needs: \[plan, consumer-smoke\]/u);
  assert.match(workflow, /needs\.consumer-smoke\.result == 'success'/u);
  assert.match(workflow, /gh workflow run end-to-end\.yml/u);
  assert.match(workflow, /group: policy-v2-\$\{\{ github\.ref \}\}/u);
  const planJob = workflow.slice(workflow.indexOf("\n  plan:\n"), workflow.indexOf("\n  derive:\n"));
  assert.equal((planJob.match(/track-defold-channels\.mjs plan --json/gu) ?? []).length, 1);
  assert.match(
    planJob,
    /plan-policy-workflow\.mjs[\s\S]*--event "\$EVENT_NAME"[\s\S]*--channel-plan "\$channel_plan"/u,
  );
  assert.match(planJob, /endToEndCandidates/u);
  assert.match(
    planJob,
    /CALLBACK_COMPATIBILITY:[\s\S]*hydrate-policy-site\.mjs --from build\/published-policy-site[\s\S]*policy-native-artifact-inputs\.mjs --all[\s\S]*--callback-compatibility "\$CALLBACK_COMPATIBILITY"[\s\S]*--compatibility-index/u,
  );
  const dispatch = workflow.slice(workflow.indexOf("\n  dispatch-end-to-end:"));
  assert.match(dispatch, /needs: \[plan, consumer-smoke\]/u);
  assert.match(dispatch, /needs\.plan\.outputs\.end_to_end_candidates != '\[\]'/u);
  assert.doesNotMatch(dispatch, /github\.event_name == 'workflow_dispatch'|inputs\.artifact_refresh_only/u);
  assert.match(workflow, /manage-native-artifacts\.mjs pull --target x86_64-linux/u);
  assert.match(engine, /Wait for the content-addressed Linux archive/u);
  assert.match(engine, /manage-native-artifacts\.mjs tag/u);
  assert.match(engine, /hermes-x86_64-linux\.tar\.gz/u);
  assert.match(engine, /deadline=\$\(\(SECONDS \+ 2700\)\)/u);
  assert.doesNotMatch(workflow, /pnpm artifacts:pull/u);
  assert.match(engine, /pnpm check:exact-call-materializers/u);
  assert.match(engine, /DEHERM_REQUIRE_PACKAGED_HERMES: ["']1["']/u);
  assert.ok(
    engine.indexOf("Wait for the content-addressed Linux archive") <
      engine.indexOf("manage-native-artifacts.mjs pull --target x86_64-linux"),
    "the policy engine lane must wait for its exact content-addressed archive before pulling",
  );
  assert.ok(
    engine.indexOf("manage-native-artifacts.mjs pull --target x86_64-linux") <
      engine.indexOf("pnpm check:exact-call-materializers"),
    "the JSI exact-call gate must run after the packaged Hermes archive is installed",
  );
  assert.match(engine, /defold-hermes-static-dmsdk-exact-test/u);
  assert.match(engine, /defold-hermes-static-script-exact-test/u);
  assert.match(engine, /bash scripts\/bootstrap-emsdk\.sh/u);
  assert.match(engine, /pnpm test:dmsdk-browser-exact-call/u);
  assert.match(engine, /pnpm test:script-browser-exact-call/u);
  assert.match(engine, /continue-on-error: true/u);
  assert.doesNotMatch(
    engine,
    /policy: real-engine evidence unavailable/u,
    "missing optional engine evidence belongs in Actions/artifacts, not per-revision API issues",
  );
  assert.match(
    engine,
    /Enforce engine-lane infrastructure health[\s\S]*steps\.engine\.outcome != 'success'[\s\S]*exit 1/u,
  );
  assert.match(workflow, /consumer-smoke:[\s\S]*needs: \[plan, derive, publish-site\]/u);
  assert.match(workflow, /name: expected-policy-index[\s\S]*path: build\/policy-site\/v1\/index/u);
  assert.match(workflow, /name: expected-policy-index[\s\S]*path: \$\{\{ runner\.temp \}\}\/expected-policy-index/u);
  assert.match(workflow, /check-published-policy\.mjs --expected-index "\$RUNNER_TEMP\/expected-policy-index"/u);
  assert.match(
    workflow,
    /consumer-smoke:[\s\S]*PLANNED_REVISIONS: \$\{\{ needs\.plan\.outputs\.consumer_revisions \}\}/u,
  );
  const consumerSmoke = workflow.slice(
    workflow.indexOf("\n  consumer-smoke:"),
    workflow.indexOf("\n  dispatch-end-to-end:"),
  );
  assert.doesNotMatch(consumerSmoke, /policy-surface\.mjs install|name: policy-surface/u);
  assert.match(consumerSmoke, /check-published-policy\.mjs --expected-index "\$RUNNER_TEMP\/expected-policy-index"/u);
  assert.match(workflow, /check-published-policy\.mjs/u);
  assert.match(
    workflow,
    /request-native-artifacts:[\s\S]*needs: \[publish-site\][\s\S]*policy_defold_revision="\$revision"[\s\S]*policy_compatibility_sha256="\$compatibility"[\s\S]*policy_source_sha=/u,
  );
  assert.match(workflow, /native-artifact-worklist[\s\S]*native-work\.json/u);
  assert.doesNotMatch(workflow, /policy_run_id=/u);
  const nativeArtifacts = await readFile(path.join(repositoryRoot, ".github/workflows/native-artifacts.yml"), "utf8");
  assert.match(
    nativeArtifacts,
    /policy-native-artifact-inputs\.mjs[\s\S]*--revision "\$POLICY_REVISION"[\s\S]*--compatibility "\$POLICY_COMPATIBILITY"[\s\S]*--manifest-out packages\/toolchains\/defold-bundle-targets\.json/u,
  );
  assert.match(nativeArtifacts, /group: native-artifacts\s+queue: max/u);
  assert.doesNotMatch(nativeArtifacts, /cancel-in-progress:\s*false/u);
  assert.match(nativeArtifacts, /POLICY_COMPATIBILITY: \$\{\{ inputs\.policy_compatibility_sha256 \}\}/u);
  assert.match(nativeArtifacts, /\^\[a-f0-9\]\{64\}\$/u);
  const nativeDefinition = YAML.parse(nativeArtifacts);
  assert.deepEqual(nativeDefinition.concurrency, { group: "native-artifacts", queue: "max" });
});

test("generated-text checks accept host newlines without accepting content drift", () => {
  const canonical = '{\n  "value": 1\n}\n';
  assert.equal(canonicalGeneratedText('{\r\n  "value": 1\r\n}\r\n'), canonical);
  assert.equal(generatedTextMatches('{\r\n  "value": 1\r\n}\r\n', canonical), true);
  assert.equal(generatedTextMatches('{\r\n  "value": 2\r\n}\r\n', canonical), false);
});

test("LLVM tools resolve versioned Linux binaries and macOS xcrun without false archive failures", () => {
  const linuxCalls = [];
  const linux = resolveLlvmTool("llvm-nm", {
    platform: "linux",
    spawnSync(command) {
      linuxCalls.push(command);
      return command === "llvm-nm-18" ? { status: 0 } : { status: 1 };
    },
  });
  assert.deepEqual(linux, ["llvm-nm-18"]);
  assert.ok(linuxCalls.includes("llvm-nm-18"));

  const mac = resolveLlvmTool("llvm-cxxfilt", {
    platform: "darwin",
    spawnSync(command) {
      return command === "xcrun" ? { status: 0 } : { status: 1 };
    },
  });
  assert.deepEqual(mac, ["xcrun", "llvm-cxxfilt"]);

  const missing = resolveLlvmTool("llvm-nm", {
    platform: "linux",
    spawnSync() {
      return { status: 1 };
    },
  });
  assert.equal(missing, null);
});

test("policy workflow discovers changed channels on push and PR and reports incomplete derivation", async () => {
  const workflow = await readFile(path.join(repositoryRoot, ".github/workflows/policy.yml"), "utf8");
  assert.match(workflow, /cron: ["']0 12 \* \* \*["']/u, "daily discovery is scheduled for 08:00 EDT (12:00 UTC)");
  assert.match(workflow, /group: policy-v2-\$\{\{ github.ref \}\}\s+queue: max/u);
  const plan = workflow.slice(workflow.indexOf("\n  plan:\n"), workflow.indexOf("\n  derive:\n"));
  assert.match(plan, /github\.event_name \}\}" = push.*github\.event_name \}\}" = pull_request/u);
  assert.match(plan, /canary=\(--include-alpha-canary\)/u);
  assert.equal((plan.match(/track-defold-channels\.mjs plan --json/gu) ?? []).length, 1);
  assert.match(
    plan,
    /plan-policy-workflow\.mjs[\s\S]*--requested-revision "\$REQUESTED_REVISION"[\s\S]*--requested-channel "\$REQUESTED_CHANNEL"/u,
  );
  assert.match(plan, /--refresh-only "\$refresh_only"[\s\S]*--callback-revision "\$CALLBACK_REVISION"/u);
  assert.match(plan, /endToEndCandidates/u);
  assert.match(workflow, /if \[ "\$canary" != true \]; then generated=/u);
  assert.match(
    workflow,
    /row\.version \?\? "unknown"/u,
    "TSV fields must not be empty because Bash collapses adjacent tab separators",
  );
  assert.match(
    workflow,
    /derivation-completeness:[\s\S]*DERIVATION_FAILURES: \$\{\{ needs\.derive\.outputs\.failed \}\}/u,
  );
  assert.match(workflow, /if \[ "\$DERIVATION_FAILURES" != 0 \]/u);
});

test("exact-call C++ warnings retain signature errors while allowing upstream deprecation metadata", () => {
  const source = "[[deprecated]] int oldApi(int value) { return value; }\nint probe() { return oldApi(1); }\n";
  const accepted = spawnSync("clang++", ["-x", "c++", "-std=c++17", ...exactCallCxxWarnings, "-fsyntax-only", "-"], {
    input: source,
    encoding: "utf8",
  });
  assert.equal(accepted.status, 0, accepted.stderr);
  assert.match(accepted.stderr, /deprecated/u);
  const rejected = spawnSync("clang++", ["-x", "c++", "-std=c++17", ...exactCallCxxWarnings, "-fsyntax-only", "-"], {
    input: source.replace("oldApi(1)", "oldApi()"),
    encoding: "utf8",
  });
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /no matching function|too few arguments|requires (?:1|single) argument/u);
});

test("policy optimization withdrawals group by recipe family without blocking publication", () => {
  const actions = planPolicyOptimizationIssueReconciliation({
    existingIssues: [
      { number: 150, title: "policy optimization: script-borrowed-handle-classification", state: "CLOSED" },
      { number: 151, title: "policy optimization: stale-family", state: "OPEN" },
      { number: 99, title: "Ship playable War Battles", state: "OPEN" },
    ],
    withdrawals: [
      {
        input: "packages/bindings/overrides/script-borrowed-handle-classification.json",
        id: "script:b2d.body.get_world",
        reason: "withdrawn-handle-kind",
        unresolvedCodecs: ["b2Body"],
        revision: "a".repeat(40),
      },
      {
        input: "packages/bindings/overrides/script-borrowed-handle-classification.json",
        id: "script:b2d.body.get_position",
        reason: "withdrawn-handle-kind",
        unresolvedCodecs: ["b2Body"],
        revision: "a".repeat(40),
      },
    ],
    observedFamilies: new Set(["script-borrowed-handle-classification", "stale-family"]),
    closeResolved: true,
    runUrl: "https://example.test/run/2",
  });
  assert.deepEqual(
    actions.map(({ kind, number, title }) => ({ kind, number, title })),
    [
      { kind: "reopen", number: 150, title: undefined },
      { kind: "edit", number: 150, title: undefined },
      { kind: "close", number: 151, title: undefined },
    ],
  );
  const body = actions.find(({ kind }) => kind === "edit").body;
  assert.match(body, /universal routes/u);
  assert.match(body, /not an API support gap or publication blocker/u);
  assert.match(body, /script:b2d\.body\.get_world/u);
  assert.equal(
    actions.some(({ number }) => number === 99),
    false,
  );

  const partialActions = planPolicyOptimizationIssueReconciliation({
    existingIssues: [{ number: 151, title: "policy optimization: stale-family", state: "OPEN" }],
    withdrawals: [],
    observedFamilies: new Set(["stale-family"]),
    closeResolved: false,
    runUrl: "https://example.test/run/3",
  });
  assert.deepEqual(partialActions, []);
});

test("all workflow artifact actions use their Node 24-compatible official majors", async () => {
  const workflows = await Promise.all(
    ["commit-provenance.yml", "end-to-end.yml", "native-artifacts.yml", "policy.yml"].map(async (name) => [
      name,
      await readFile(path.join(repositoryRoot, ".github/workflows", name), "utf8"),
    ]),
  );
  const allWorkflowText = workflows.map(([, text]) => text).join("\n");
  const uploadRefs = [...allWorkflowText.matchAll(/actions\/upload-artifact@v\d+/gu)].map(([ref]) => ref);
  const downloadRefs = [...allWorkflowText.matchAll(/actions\/download-artifact@v\d+/gu)].map(([ref]) => ref);

  assert.ok(uploadRefs.length > 0, "workflows must retain artifact uploads");
  assert.ok(downloadRefs.length > 0, "workflows must retain artifact downloads");
  assert.ok(
    uploadRefs.every((ref) => ref === node24ArtifactActions.upload),
    `unexpected upload refs: ${uploadRefs.join(", ")}`,
  );
  assert.ok(
    downloadRefs.every((ref) => ref === node24ArtifactActions.download),
    `unexpected download refs: ${downloadRefs.join(", ")}`,
  );
});

test("all workflow cache actions use the official Node 24-compatible major", async () => {
  const workflows = await Promise.all(
    ["commit-provenance.yml", "end-to-end.yml", "native-artifacts.yml", "policy.yml"].map(async (name) => [
      name,
      await readFile(path.join(repositoryRoot, ".github/workflows", name), "utf8"),
    ]),
  );
  const allWorkflowText = workflows.map(([, text]) => text).join("\n");
  const cacheRefs = [...allWorkflowText.matchAll(/actions\/cache@v\d+/gu)].map(([ref]) => ref);

  assert.ok(cacheRefs.length > 0, "workflows must retain cache actions");
  assert.ok(
    cacheRefs.every((ref) => ref === node24CacheAction),
    `unexpected cache refs: ${cacheRefs.join(", ")}`,
  );
});

test("published immutable policy objects retry transient transport failures only", async () => {
  const sleeps = [];
  let attempts = 0;
  const text = await fetchPolicyText({
    url: "https://example.test/policies/v1/object/abc.json",
    label: "v1/object/abc.json",
    maxAttempts: 4,
    retryDelayMs: 10,
    sleep: async (milliseconds) => sleeps.push(milliseconds),
    fetchImpl: async () => {
      attempts += 1;
      if (attempts === 1) return { ok: false, status: 503 };
      if (attempts === 2) throw new Error("socket reset");
      return { ok: true, status: 200, text: async () => "policy-body" };
    },
  });
  assert.equal(text, "policy-body");
  assert.equal(attempts, 3);
  assert.deepEqual(sleeps, [10, 20]);

  let missingAttempts = 0;
  await assert.rejects(
    fetchPolicyText({
      url: "https://example.test/policies/v1/object/missing.json",
      label: "v1/object/missing.json",
      maxAttempts: 5,
      sleep: async () => assert.fail("a permanent 404 must not sleep or retry"),
      fetchImpl: async () => {
        missingAttempts += 1;
        return { ok: false, status: 404 };
      },
    }),
    /v1\/object\/missing\.json: HTTP 404/u,
  );
  assert.equal(missingAttempts, 1);
});

test("published smoke waits for the exact derived entries at the configured site", () => {
  const expected = {
    base: { url: "https://example.test/deherm/", pathPrefix: "policies", layoutVersion: "v1" },
    entries: [{ defoldRevision: "a", policyRoot: "root-a", generator: "gen-a" }],
  };
  assert.equal(manifestUrl(expected), "https://example.test/deherm/policies/v1/index/manifest.json");
  assert.deepEqual(missingPublishedEntries(expected, { entries: [] }), expected.entries);
  assert.deepEqual(
    missingPublishedEntries(expected, {
      entries: [{ defoldRevision: "a", policyRoot: "root-a", generator: "gen-a" }],
    }),
    [],
  );
  assert.deepEqual(
    missingPublishedEntries(expected, {
      entries: [{ defoldRevision: "a", policyRoot: "wrong", generator: "gen-a" }],
    }),
    expected.entries,
  );
});

test("published smoke rejects a planned revision omitted by a partial derivation", () => {
  const planned = [
    { channel: "beta", sha1: "a".repeat(40), version: "1.14.0" },
    { channel: "alpha", sha1: "b".repeat(40), version: "1.14.1" },
  ];
  const expected = { entries: [{ defoldRevision: planned[0].sha1 }] };
  assert.deepEqual(missingPlannedRevisions(planned, expected), [planned[1]]);
  assert.deepEqual(
    missingPlannedRevisions(planned, { entries: planned.map((row) => ({ defoldRevision: row.sha1 })) }),
    [],
  );
  assert.deepEqual(missingPlannedRevisions([], expected), []);
  assert.throws(
    () => missingPlannedRevisions([{ channel: "beta", sha1: "invalid" }], expected),
    /Invalid planned Defold revision/u,
  );
});

test("policy handshakes bind each resolved revision to its own profile facts", () => {
  const profilesFor = (routeCount) => ({
    catalogRecipe: {
      profileOrder: ["default-legacy-bullet"],
      profileFields: ["features", "capabilityBits", "routeSetSha256"],
    },
    profiles: {
      "default-legacy-bullet": {
        boundAtResolution: ["defoldRevision", "catalogSha256"],
        features: ["core"],
        runtimeHandshake: {
          schema: "deherm.script-route-capabilities/v1",
          profileId: "default-legacy-bullet",
          capabilityBits: 1,
          routeCount,
          routeSetSha256: String(routeCount).padStart(64, "0"),
        },
      },
    },
  });
  const stable = validateRebuiltHandshake({
    profiles: profilesFor(26),
    revision: "a".repeat(40),
    profileId: "default-legacy-bullet",
  });
  const alpha = validateRebuiltHandshake({
    profiles: profilesFor(27),
    revision: "b".repeat(40),
    profileId: "default-legacy-bullet",
  });
  assert.equal(stable.defoldRevision, "a".repeat(40));
  assert.equal(stable.routeCount, 26);
  assert.equal(alpha.defoldRevision, "b".repeat(40));
  assert.equal(alpha.routeCount, 27);
  assert.notEqual(stable.catalogSha256, alpha.catalogSha256);
});

// A deliberately tiny stand-in for the generated state, so the structural
// properties are tested against inputs a reader can hold in their head rather
// than against six megabytes of real surface. The real surface is exercised by
// `scripts/check-policy-site-resolution.mjs`.
function fixture(overrides = {}) {
  return {
    scriptIr: {
      defoldRevision: "a".repeat(40),
      functions: [
        { id: "script:gui.get_node", modulePath: ["gui"], rawName: "gui.get_node", parameters: [] },
        { id: "script:go.set_position", modulePath: ["go"], rawName: "go.set_position", parameters: [] },
      ],
      types: [
        { name: "defold_api.gui", fields: [] },
        { name: "defold_enum.go.PLAYBACK", fields: [] },
        { name: "hash", fields: [] },
      ],
      unresolvedTypes: [],
      ...overrides.scriptIr,
    },
    dmsdkIr: {
      defoldRevision: "a".repeat(40),
      parseEnvironment: {
        triple: "wasm32-unknown-unknown",
        platformNeutralOf: ["__APPLE__"],
        sysroot: "s",
        sysrootSha256: "b".repeat(64),
      },
      declarations: [
        {
          id: "dmsdk:dmGui::X",
          name: "dmGui::X",
          header: "upstream/defold/engine/gui/src/dmsdk/gui/gui.h",
          kind: "record",
        },
        {
          id: "dmsdk:dmGameObject::Y",
          name: "dmGameObject::Y",
          header: "upstream/defold/engine/gameobject/src/dmsdk/gameobject/gameobject.h",
          kind: "record",
        },
      ],
      opaqueTypes: [],
      unresolvedTypes: [],
      ...overrides.dmsdkIr,
    },
    registrationSurface: {
      contract: { groundTruth: "c" },
      targets: {
        "defold-engine": {
          id: "defold-engine",
          kind: "engine-tree",
          status: "verified",
          inputs: { root: "upstream/defold/engine", variantExclusions: [] },
          summary: { registeredRoutes: 2 },
          blockerHistogram: {},
          namespaces: { gui: { declared: true }, go: { declared: true }, "<globals>": { declared: false } },
          registrationEntryPoints: [],
          routes: [
            { name: "gui.get_node", module: "gui", cFunction: "GuiGetNode" },
            { name: "go.set_position", module: "go", cFunction: "GoSetPosition" },
          ],
          declaredButUnregistered: [],
          registeredButUndeclared: [],
          registeredConstants: [{ name: "_G", module: "", member: "_G" }],
          commentedOutRegistrations: [],
          blockers: [{ code: "ambiguous-registration-callee", path: "engine/x.cpp", line: 1 }],
          diagnostics: [],
          policyNotes: [],
        },
        "extension-thing": { id: "extension-thing", kind: "extension-root", status: "unverifiable", routes: [] },
      },
      ...overrides.registrationSurface,
    },
    routeProfiles: {
      defoldRevision: "a".repeat(40),
      handshakeContract: { schema: "s" },
      registrationAudit: [],
      manifestAudit: [],
      handleFeatures: {},
      handleProfiles: {},
      features: {
        core: {
          capabilityBit: 1,
          documentedRoutes: [{ id: "script:gui.get_node", stableId: 1, rawName: "gui.get_node" }],
        },
      },
      profiles: {
        only: {
          manifest: "m",
          manifestSha256: "d",
          features: ["core"],
          availableRoutes: [{ id: "script:gui.get_node", stableId: 1, rawName: "gui.get_node" }],
          unavailableRoutes: [{ id: "script:go.set_position", stableId: 2, rawName: "go.set_position" }],
          runtimeHandshake: {
            schema: "s",
            profileId: "only",
            defoldRevision: "a".repeat(40),
            capabilityBits: 1,
            routeCount: 1,
            routeSetSha256: "r",
            catalogSha256: "c",
          },
        },
      },
      ...overrides.routeProfiles,
    },
    resourceSchema: { derivation: [], resources: [], blockers: [], ...overrides.resourceSchema },
    toolchain: {
      source: "sdk.py",
      pins: { EMSCRIPTEN_VERSION_STR: "4.0.6" },
      platformKeys: [],
      ...overrides.toolchain,
    },
    compilerSurface: overrides.compilerSurface,
    generator: overrides.generator ?? "sha256:fixture",
    repositoryRoot: "/checkout",
  };
}

test("canonical serialization depends on content, not key order", () => {
  assert.equal(serializeObject({ b: 1, a: [{ d: 2, c: 3 }] }), serializeObject({ a: [{ c: 3, d: 2 }], b: 1 }));
  assert.deepEqual(Object.keys(canonicalize({ z: 1, a: 2 })), ["a", "z"]);
  const sealed = sealObject({ a: 1 });
  assert.equal(sealed.hash, createHash("sha256").update(sealed.bytes, "utf8").digest("hex"));
});

test("generator identity is independent of checkout newline encoding", async (t) => {
  const lf = await mkdtemp(path.join(tmpdir(), "deherm-generator-lf-"));
  const crlf = await mkdtemp(path.join(tmpdir(), "deherm-generator-crlf-"));
  t.after(async () =>
    Promise.all([rm(lf, { recursive: true, force: true }), rm(crlf, { recursive: true, force: true })]),
  );
  const sources = ["one.mjs", "two.json"];
  const texts = ["export const one = 1;\n", '{\n  "two": 2\n}\n'];
  await Promise.all(
    sources.flatMap((source, index) => [
      writeFile(path.join(lf, source), texts[index]),
      writeFile(path.join(crlf, source), texts[index].replace(/\n/g, "\r\n")),
    ]),
  );
  assert.equal(
    await generatorRevision({ sourceRoot: lf, sources }),
    await generatorRevision({ sourceRoot: crlf, sources }),
  );
});

test("content-addressed policy source snapshots are independent of checkout newline encoding", () => {
  const lf = "export const value = {\n  enabled: true\n};\n";
  const crlf = lf.replace(/\n/g, "\r\n");
  const legacyMac = lf.replace(/\n/g, "\r");
  const canonical = canonicalizePolicyText(lf);
  assert.equal(canonicalizePolicyText(crlf), canonical);
  assert.equal(canonicalizePolicyText(legacyMac), canonical);
  assert.equal(hashBytes(canonicalizePolicyText(crlf)), hashBytes(canonical));
});

test("namespace assignment follows the engine's own grouping", () => {
  assert.equal(scriptNamespaceOfModulePath(["b2d", "body"]), "b2d");
  assert.equal(scriptNamespaceOfModulePath("gui"), "gui");
  const modules = new Set(["gui", "go", "b2d"]);
  assert.equal(scriptNamespaceOfTypeName("defold_api.gui", modules), "gui");
  assert.equal(scriptNamespaceOfTypeName("defold_enum.go.PLAYBACK", modules), "go");
  assert.equal(scriptNamespaceOfTypeName("message.go.acquire_input_focus", modules), "go");
  assert.equal(scriptNamespaceOfTypeName("b2d.aabb", modules), "b2d");
  // No module owns these, and inventing one would create a namespace two
  // revisions could not share.
  assert.equal(scriptNamespaceOfTypeName("hash", modules), "@shared");
  assert.equal(scriptNamespaceOfTypeName("on_input.action", modules), "@shared");
  assert.equal(dmsdkNamespaceOfHeader("upstream/defold/engine/gui/src/dmsdk/gui/gui.h"), "gui");
  assert.equal(dmsdkNamespaceOfHeader("engine/x/src/private/x.h"), null);
});

test("absolute checkout paths are normalized out of policy content", () => {
  assert.equal(normalizePaths("/checkout/engine/x.h", "/checkout"), "engine/x.h");
  assert.deepEqual(normalizePaths({ a: ["/checkout/y"] }, "/checkout/"), { a: ["y"] });
});

test("deriving the same inputs twice produces identical hashes", () => {
  const first = buildPolicy(fixture());
  const second = buildPolicy(fixture());
  assert.equal(first.rootHash, second.rootHash);
  assert.deepEqual([...first.objects.keys()].sort(), [...second.objects.keys()].sort());
  for (const [hash, bytes] of first.objects) assert.equal(second.objects.get(hash), bytes);
  // Every object is addressed by the hash of its own bytes.
  for (const [hash, bytes] of first.objects) assert.equal(hashBytes(bytes), hash);
  assert.equal(hashBytes(first.rootBytes), first.rootHash);
});

test("policy roots carry only the realization capabilities their payload uses", () => {
  const compilerSurface = {
    documents: {},
    sdk: {
      "script/types.ts": { mode: "render-and-verify" },
      "dmsdk/types.ts": { mode: "render-and-verify" },
      "script/value-target-support.ts": { mode: "authenticated-compatibility-source" },
    },
    realizationRecipes: {
      documents: {},
      sdk: {
        "script/types.ts": "sdk.script.types.render.v1",
        "dmsdk/types.ts": "sdk.dmsdk.types.render.v1",
        "script/value-target-support.ts": "sdk.compatibility-source.copy.v1",
      },
    },
  };
  const policy = buildPolicy(fixture({ compilerSurface }));
  assert.deepEqual(policy.root.realizer, {
    minimumPackageVersion: "0.1.0",
    requiredCapabilities: [
      "policy.compiler-owned-outputs.v1",
      "policy.compiler-surface.references.v1",
      "policy.content-addressed-graph.v1",
      "sdk.compatibility-source.copy.v1",
      "sdk.dmsdk.types.render.v1",
      "sdk.script.types.render.v1",
    ],
  });
  assert.deepEqual(buildPolicyRealizer({ compilerSurface: undefined }), {
    minimumPackageVersion: "0.0.0",
    requiredCapabilities: ["policy.content-addressed-graph.v1"],
  });
  const introduced = Object.fromEntries(
    POLICY_REALIZER_CAPABILITIES.map((capability) => [
      capability,
      { introducedInVersion: capability === "sdk.script.types.render.v1" ? "2.4.0" : "1.3.0" },
    ]),
  );
  assert.equal(
    buildPolicyRealizer({ compilerSurface, capabilityRegistry: introduced }).minimumPackageVersion,
    "2.4.0",
    "the floor is the newest capability actually required, not the producer package version",
  );
});

test("dmSDK universal policies require the package-owned bounded Static Hermes frame", () => {
  for (const [name, recipe, minimumPackageVersion] of [
    ["defold-dmsdk-universal-bindings.json", "policy.compiler-document.dmsdk-universal.v1", "0.0.0"],
    ["defold-dmsdk-universal-recipe-facts.json", "policy.compiler-document.dmsdk-universal.v2", "0.1.0"],
  ]) {
    const compilerSurface = {
      documents: {
        [name]: {},
      },
      sdk: {},
      realizationRecipes: {
        documents: {
          [name]: recipe,
        },
        sdk: {},
      },
    };
    assert.deepEqual(buildPolicyRealizer({ compilerSurface }), {
      minimumPackageVersion,
      requiredCapabilities: [
        DMSDK_UNIVERSAL_STATIC_FRAME_CAPABILITY,
        recipe,
        "policy.compiler-surface.references.v1",
        "policy.content-addressed-graph.v1",
      ],
    });
  }
  assert.deepEqual(POLICY_REALIZER_CAPABILITY_REGISTRY[DMSDK_UNIVERSAL_STATIC_FRAME_CAPABILITY], {
    introducedInVersion: "0.0.0",
    schema: DMSDK_UNIVERSAL_STATIC_FRAME_SCHEMA,
    argumentCapacity: DMSDK_UNIVERSAL_STATIC_FRAME_CAPACITY,
  });
});

test("index entries and the shipped index preserve the root realization contract", () => {
  const policy = buildPolicy(fixture());
  const entry = buildIndexEntry({
    defoldRevision: "a".repeat(40),
    policyRoot: policy.rootHash,
    generator: policy.root.generator,
    realizer: policy.root.realizer,
  });
  assert.deepEqual(entry.realizer, policy.root.realizer);
  const shipped = buildShippedIndex({
    site: {
      baseUrl: "https://example.test/deherm",
      pathPrefix: "policies",
      layoutVersion: "v1",
      channels: ["stable"],
      channelInfoUrl: "https://example.test/{channel}/info.json",
    },
    entries: [entry],
  });
  assert.deepEqual(shipped.entries[0].realizer, policy.root.realizer);
});

test("two inputs differing in one namespace share every other subtree", () => {
  const base = buildPolicy(fixture());
  const moved = fixture();
  moved.scriptIr = {
    ...moved.scriptIr,
    functions: moved.scriptIr.functions.map((fn) =>
      fn.modulePath[0] === "gui" ? { ...fn, parameters: [{ rawName: "node", optional: true }] } : fn,
    ),
  };
  const changed = buildPolicy(moved);

  assert.notEqual(base.rootHash, changed.rootHash, "the root must move when a subtree moves");
  assert.notEqual(base.subtrees.gui, changed.subtrees.gui, "gui's subtree must move");
  const shared = Object.keys(base.subtrees).filter((key) => key !== "gui");
  assert.ok(shared.length > 3, "the fixture must have other subtrees to share");
  for (const key of shared) {
    assert.equal(base.subtrees[key], changed.subtrees[key], `${key} must be shared between the two revisions`);
  }
  // Storage is additive: the second revision contributes exactly the objects
  // that actually moved.
  const added = [...changed.objects.keys()].filter((hash) => !base.objects.has(hash));
  assert.deepEqual(added, [changed.subtrees.gui]);
});

test("a generator revision change moves the root but no subtree", () => {
  const base = buildPolicy(fixture());
  const newer = buildPolicy(fixture({ generator: "sha256:newer" }));
  assert.notEqual(base.rootHash, newer.rootHash);
  assert.deepEqual(base.subtrees, newer.subtrees);
});

test("no policy object may carry the Defold revision", () => {
  const revision = "a".repeat(40);
  const policy = buildPolicy(fixture());
  assert.doesNotThrow(() => assertNoRevisionLeak({ rootBytes: policy.rootBytes, objects: policy.objects, revision }));

  // The guard has to be able to fail, or it proves nothing. The runtime
  // handshake is the input that actually carried a revision.
  const leaky = fixture();
  leaky.routeProfiles.profiles.only.manifest = `manifest-for-${revision}`;
  const bad = buildPolicy(leaky);
  assert.throws(
    () => assertNoRevisionLeak({ rootBytes: bad.rootBytes, objects: bad.objects, revision }),
    /carries the Defold revision/,
  );
});

test("SDK manifest snapshots must hash revision-abstracted bytes", () => {
  const revision = "a".repeat(40);
  const compilerSurface = {
    documents: {},
    sdk: {
      "script/example.ts": {
        mode: "authenticated-compatibility-source",
        source: `export const revision = ${JSON.stringify(revision)};\n`,
        sha256: hashBytes(`export const revision = ${JSON.stringify(revision)};\n`),
        inputs: [],
      },
    },
    realizationRecipes: {
      documents: {},
      sdk: { "script/example.ts": "sdk.compatibility-source.copy.v1" },
    },
  };
  assert.throws(() => buildPolicy(fixture({ compilerSurface })), /digest is not over revision-abstracted source bytes/);
});

test("the runtime handshake's revision-keyed fields are stripped and reconstructible", () => {
  const policy = buildPolicy(fixture());
  const profiles = JSON.parse(policy.objects.get(policy.subtrees["@profiles"]));
  assert.equal(profiles.profiles.only.runtimeHandshake.defoldRevision, undefined);
  assert.equal(profiles.profiles.only.runtimeHandshake.catalogSha256, undefined);
  assert.deepEqual(profiles.profiles.only.boundAtResolution, ["defoldRevision", "catalogSha256"]);
  assert.deepEqual(profiles.catalogRecipe.profileFields, ["features", "capabilityBits", "routeSetSha256"]);
  assert.deepEqual(profiles.catalogRecipe.profileOrder, ["only"]);
});

test("only engine targets belong in a Defold revision's policy", () => {
  const input = fixture();
  input.registrationSurface.targets["defold-engine"].blockers[0].route = "gui.get_node";
  const policy = buildPolicy(input);
  const shared = JSON.parse(policy.objects.get(policy.subtrees["@shared"]));
  assert.deepEqual(Object.keys(shared.registration), ["defold-engine"]);
  // Refusals are the load-bearing part: they are what stops a later generation
  // from guessing.
  assert.equal(shared.registration["defold-engine"].blockers.length, 1);
  assert.equal(shared.registration["defold-engine"].blockers[0].route, "gui.get_node");
  const gui = JSON.parse(policy.objects.get(policy.subtrees.gui));
  assert.ok(gui.script.functions.some(({ id }) => id === "script:gui.get_node"));
  // `<globals>` is a parser marker, not a namespace, and must not become a key.
  assert.equal("<globals>" in policy.subtrees, false);
});

test("an unnamespaceable dmSDK declaration is sealed as a blocker without suppressing other declarations", () => {
  const bad = fixture();
  bad.dmsdkIr.declarations = [
    { id: "dmsdk:X", name: "X", header: "engine/x/src/private/x.h" },
    {
      id: "dmsdk:dmGui::Y",
      name: "dmGui::Y",
      header: "upstream/defold/engine/gui/src/dmsdk/gui/gui.h",
      kind: "record",
    },
  ];
  const policy = buildPolicy(bad);
  const shared = JSON.parse(policy.objects.get(policy.subtrees["@shared"]));
  assert.deepEqual(shared.dmsdk.blockers, [
    {
      code: "dmsdk-declaration-without-namespace",
      id: "dmsdk:X",
      header: "engine/x/src/private/x.h",
    },
  ]);
  const gui = JSON.parse(policy.objects.get(policy.subtrees.gui));
  assert.deepEqual(
    gui.dmsdk.declarations.map(({ id }) => id),
    ["dmsdk:dmGui::Y"],
  );
});

test("path templates carry the schema version and never a root-level segment", () => {
  assert.equal(indexPath("v1", "abc"), "v1/index/abc.json");
  assert.equal(policyPath("v1", "abc"), "v1/policy/abc.json");
  assert.equal(objectPath("v1", "abc"), "v1/object/abc.json");
  for (const value of [indexPath("v1", "a"), policyPath("v1", "a"), objectPath("v1", "a")]) {
    assert.equal(value.startsWith("/"), false);
    assert.equal(value.split("/")[0], "v1");
  }
});

// ── Defold's own toolchain pins ─────────────────────────────────────────────

test("sdk.py pins are read verbatim, including its derived compositions", () => {
  const source = [
    "import os",
    "DYNAMO_HOME=os.environ.get('DYNAMO_HOME', 'x')",
    'VERSION_XCODE="26.5" # comment',
    'VERSION_MACOSX="26.5"',
    "ANDROID_TARGET_API_LEVEL = 36",
    'ANDROID_PACKAGE = "android-%s" % ANDROID_TARGET_API_LEVEL',
    'EMSCRIPTEN_VERSION_STR  =  "4.0.6"',
    'PACKAGES_EMSCRIPTEN_SDK = f"emsdk-{EMSCRIPTEN_VERSION_STR}"',
    'PACKAGES_MACOS_SDK="MacOSX%s.sdk" % VERSION_MACOSX',
    "    LOCAL_ONLY='no'",
  ].join("\n");
  const { bound, refusals } = parseSdkPins(source);
  assert.equal(bound.VERSION_XCODE, "26.5");
  assert.equal(bound.ANDROID_PACKAGE, "android-36");
  assert.equal(bound.PACKAGES_EMSCRIPTEN_SDK, "emsdk-4.0.6");
  assert.equal(bound.PACKAGES_MACOS_SDK, "MacOSX26.5.sdk");
  assert.equal(bound.LOCAL_ONLY, undefined, "an indented assignment is a local, not a pin");
  assert.ok(refusals.some((row) => row.symbol === "DYNAMO_HOME"));
});

test("sdk.py pin parsing is independent of checkout newline encoding", () => {
  const source = [
    'VERSION_XCODE="26.5" # comment',
    'ANDROID_NDK_API_VERSION="19" # Android 4.4',
    'PACKAGES_XCODE_TOOLCHAIN="XcodeDefault%s.xctoolchain" % VERSION_XCODE',
  ].join("\r\n");
  const { bound, refusals } = parseSdkPins(source);
  assert.deepEqual(refusals, []);
  assert.deepEqual(bound, {
    VERSION_XCODE: "26.5",
    ANDROID_NDK_API_VERSION: "19",
    PACKAGES_XCODE_TOOLCHAIN: "XcodeDefault26.5.xctoolchain",
  });
});

test("only ABI-critical artifact pins are required while revision-specific toolchain names are discovered", () => {
  assert.throws(
    () => buildToolchainPins({ sdkSource: 'VERSION_XCODE="26.5"', buildInputPlatforms: [] }),
    /no longer declares/,
  );
  const source = [
    'VERSION_IPHONEOS_MIN="11.0"',
    'VERSION_MACOSX_MIN="10.15"',
    'ANDROID_NDK_VERSION="25b"',
    'ANDROID_NDK_API_VERSION="19"',
    'ANDROID_64_NDK_API_VERSION="21"',
    "ANDROID_TARGET_API_LEVEL=35",
    'VERSION_WINDOWS_SDK_10="10.0.20348.0"',
    'PACKAGES_WIN32_SDK_10=f"WindowsKits-{VERSION_WINDOWS_SDK_10}"',
  ].join("\n");
  const historical = buildToolchainPins({ sdkSource: source, buildInputPlatforms: [] });
  assert.equal(historical.pins.VERSION_WINDOWS_SDK, undefined);
  assert.equal(historical.pins.VERSION_WINDOWS_SDK_10, "10.0.20348.0");
  assert.equal(historical.pins.PACKAGES_WIN32_SDK_10, "WindowsKits-10.0.20348.0");
});

test("the real sdk.py yields every pin the decision names", async () => {
  const sdkSource = await readFile(path.join(repositoryRoot, "upstream/defold/build_tools/sdk.py"), "utf8");
  const toolchain = buildToolchainPins({ sdkSource, buildInputPlatforms: ["x86_64-linux", "common"] });
  for (const symbol of [
    "VERSION_IPHONEOS_MIN",
    "VERSION_MACOSX_MIN",
    "ANDROID_NDK_VERSION",
    "ANDROID_NDK_API_VERSION",
    "ANDROID_TARGET_API_LEVEL",
    "ANDROID_BUILD_TOOLS_VERSION",
    "VERSION_LINUX_CLANG",
    "VERSION_WINDOWS_SDK",
    "VERSION_WINDOWS_MSVC",
    "VISUAL_STUDIO_VERSION",
    "EMSCRIPTEN_VERSION_STR",
  ]) {
    assert.match(toolchain.pins[symbol], /\S/, `${symbol} must be read from Defold's own declaration`);
  }
  assert.equal(toolchain.source, "upstream/defold/build_tools/sdk.py");
});

// ── The committed store ─────────────────────────────────────────────────────

test("the ownership registry declares this lane's sources, inputs and artifacts", () => {
  for (const list of [apiPolicyGenerator.sources, apiPolicyGenerator.pinnedInputs, apiPolicyGenerator.artifacts]) {
    assert.equal(new Set(list).size, list.length);
    for (const value of list) {
      assert.equal(value.startsWith("/"), false);
      assert.equal(value.split("/").includes(".."), false);
    }
  }
  for (const step of apiPolicyGenerator.steps) assert.ok(apiPolicyGenerator.sources.includes(step.script));
  for (const artifact of apiPolicyGenerator.artifacts) {
    assert.equal(apiPolicyGenerator.sources.includes(artifact), false);
    assert.equal(apiPolicyGenerator.pinnedInputs.includes(artifact), false);
  }
});

test("the shipped index and the committed store agree", async () => {
  const index = await readJson(path.join(generated, "defold-policy-index.json"));
  const manifest = await readJson(path.join(generated, "defold-api-policy.json"));
  assert.equal(index.kind, "deherm.policy.index");
  assert.ok(index.entries.length >= 1);

  // The base is data. Nothing may be published at a root-level segment.
  const url = new URL(index.base.url);
  const segments = [...url.pathname.split("/"), ...String(index.base.pathPrefix ?? "").split("/")].filter(Boolean);
  assert.ok(segments.length >= 1, "the published base must sit beneath one owned segment");
  assert.match(index.base.layoutVersion, /^v\d+$/);
  for (const template of [index.base.index, index.base.policy, index.base.object]) {
    assert.equal(template.split("/")[0], index.base.layoutVersion);
  }

  const entry = index.entries.find((row) => row.defoldRevision === manifest.defoldRevision);
  assert.equal(entry.policyRoot, manifest.policyRoot);
  assert.equal(entry.generator, manifest.generator);

  const store = path.join(generated, "policy");
  const rootBytes = await readFile(path.join(store, policyPath(index.base.layoutVersion, entry.policyRoot)), "utf8");
  assert.equal(hashBytes(rootBytes), entry.policyRoot);
  const policyRoot = JSON.parse(rootBytes);
  assert.equal(policyRoot.kind, "deherm.policy.root");
  assert.equal(policyRoot.hash, "sha256");
  assert.equal(Object.keys(policyRoot.subtrees).length, manifest.counts.subtrees);
  for (const [namespace, hash] of Object.entries(policyRoot.subtrees)) {
    const bytes = await readFile(path.join(store, objectPath(index.base.layoutVersion, hash)), "utf8");
    assert.equal(hashBytes(bytes), hash, `${namespace} does not hash to its own path`);
  }
  // The revision lives in the index and nowhere else.
  assert.equal(rootBytes.includes(manifest.defoldRevision), false);
});

test("a base with no owned path segment is refused", async () => {
  const { readSiteConfig } = await import("../scripts/generate-api-policy.mjs");
  const { mkdtemp, writeFile } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const directory = await mkdtemp(path.join(tmpdir(), "deherm-policy-site-config-"));

  const write = async (config) => {
    const file = path.join(directory, "policy-site.json");
    await writeFile(file, JSON.stringify(config));
    return file;
  };
  // A top-level /v1/index/ would collide with whatever the shared organisation
  // domain routes now or later, so it is refused rather than published.
  await assert.rejects(
    readSiteConfig(await write({ baseUrl: "https://example.org", pathPrefix: "", layoutVersion: "v1" })),
    /no owned path segment/,
  );
  await assert.rejects(
    readSiteConfig(await write({ baseUrl: "https://example.org/", pathPrefix: "/", layoutVersion: "v1" })),
    /no owned path segment/,
  );
  // An org-site repository removes the repository-name prefix; `pathPrefix` is
  // what restores an owned segment without a code change.
  const viaPrefix = await readSiteConfig(
    await write({ baseUrl: "https://example.org", pathPrefix: "deherm", layoutVersion: "v1" }),
  );
  assert.deepEqual(viaPrefix.ownedSegments, ["deherm"]);
  const viaRepositoryName = await readSiteConfig(
    await write({ baseUrl: "https://example.org/deherm", pathPrefix: "", layoutVersion: "v1" }),
  );
  assert.deepEqual(viaRepositoryName.ownedSegments, ["deherm"]);
  await assert.rejects(
    readSiteConfig(await write({ baseUrl: "https://example.org/deherm", pathPrefix: "", layoutVersion: "1" })),
    /layoutVersion/,
  );
});

// ── Channel tracking ────────────────────────────────────────────────────────

test("a channel whose sha is already indexed derives nothing", async () => {
  const { planChannels } = await import("../scripts/track-defold-channels.mjs");
  const known = "b".repeat(40);
  const fresh = "c".repeat(40);
  const responses = {
    "https://example.test/stable/info.json": { version: "1.0.0", sha1: known },
    "https://example.test/beta/info.json": { version: "1.1.0", sha1: fresh },
    // Two channels resolving to one sha must contribute one derivation, not two.
    "https://example.test/alpha/info.json": { version: "1.1.0", sha1: fresh },
  };
  const fetchImpl = async (url) => ({ ok: url in responses, status: 404, json: async () => responses[url] });
  const plan = await planChannels({
    site: { channels: ["stable", "beta", "alpha"], channelInfoUrl: "https://example.test/{channel}/info.json" },
    index: { entries: [{ defoldRevision: known, policyRoot: "r", generator: "g" }] },
    fetchImpl,
  });
  assert.deepEqual(
    plan.covered.map((row) => row.channel),
    ["stable"],
  );
  assert.deepEqual(plan.indexedRevisions, [known]);
  assert.deepEqual(
    plan.derive.map((row) => row.sha1),
    [fresh],
  );
});

test("push canary rederives an indexed alpha without counting it as a new policy", async () => {
  const { planChannels } = await import("../scripts/track-defold-channels.mjs");
  const stable = "a".repeat(40);
  const alpha = "b".repeat(40);
  const site = { channels: ["stable", "alpha"], channelInfoUrl: "https://example.test/{channel}/info.json" };
  const index = { entries: [{ defoldRevision: stable }, { defoldRevision: alpha }] };
  const fetchImpl = async (url) => ({
    ok: true,
    json: async () => ({ sha1: url.includes("alpha") ? alpha : stable, version: "1.14.1" }),
  });
  const nightly = await planChannels({ site, index, fetchImpl });
  assert.deepEqual(nightly.derive, []);
  const push = await planChannels({ site, index, fetchImpl, includeAlphaCanary: true });
  assert.deepEqual(
    push.derive.map(({ channel, sha1, canary }) => ({ channel, sha1, canary })),
    [{ channel: "alpha", sha1: alpha, canary: true }],
  );
  const fresh = await planChannels({
    site,
    index: { entries: [{ defoldRevision: stable }] },
    fetchImpl,
    includeAlphaCanary: true,
  });
  assert.equal(fresh.derive.length, 1);
  assert.equal(fresh.derive[0].canary, undefined);
});

test("an unreachable channel is an error, never an empty plan", async () => {
  const { planChannels } = await import("../scripts/track-defold-channels.mjs");
  const site = { channels: ["stable"], channelInfoUrl: "https://example.test/{channel}/info.json" };
  const index = { entries: [] };
  await assert.rejects(planChannels({ site, index, fetchImpl: async () => ({ ok: false, status: 503 }) }), /HTTP 503/);
  await assert.rejects(
    planChannels({ site, index, fetchImpl: async () => ({ ok: true, json: async () => ({ sha1: "not-a-sha" }) }) }),
    /not a Defold revision/,
  );
});

test("channel planning can use the accumulated published manifest instead of the packaged index", async () => {
  const { planChannels } = await import("../scripts/track-defold-channels.mjs");
  const directory = await mkdtemp(path.join(tmpdir(), "deherm-published-index-"));
  const indexPath = path.join(directory, "manifest.json");
  const revision = "f".repeat(40);
  await writeFile(indexPath, JSON.stringify({ entries: [{ defoldRevision: revision, policyRoot: "root" }] }));
  const plan = await planChannels({
    site: { channels: ["stable"], channelInfoUrl: "https://example.test/{channel}/info.json" },
    indexPath,
    fetchImpl: async () => ({ ok: true, json: async () => ({ sha1: revision, version: "1.0.0" }) }),
  });
  assert.deepEqual(plan.derive, []);
  assert.equal(plan.covered[0].policyRoot, "root");
});

test("pinning a revision records the digest the archive actually served", async () => {
  const { pinRevision } = await import("../scripts/track-defold-channels.mjs");
  const revision = "d".repeat(40);
  const bodies = { "ref-doc.zip": "REFDOC", "defoldsdk.zip": "SDK", "bob.jar": "BOB" };
  const fetchImpl = async (url) => ({
    ok: true,
    arrayBuffer: async () =>
      Buffer.from(
        url.endsWith("bob.jar")
          ? bodies["bob.jar"]
          : url.endsWith("defoldsdk.zip")
            ? bodies["defoldsdk.zip"]
            : bodies["ref-doc.zip"],
      ),
  });
  const lock = [
    "DEFOLD_REV=" + "e".repeat(40),
    "DEFOLD_REF_DOC_URL=old",
    "DEFOLD_REF_DOC_SHA256=old",
    "DEFOLD_SDK_URL=old",
    "DEFOLD_SDK_SHA256=old",
    "DEFOLD_BOB_URL=old",
    "DEFOLD_BOB_SHA256=old",
    "HERMES_REV=keepme",
  ].join("\n");
  const fixture = await mkdtemp(path.join(tmpdir(), "deherm-pinned-bob-"));
  const bobOutput = path.join(fixture, "upstream/bob.jar");
  const { updated, replacements } = await pinRevision(revision, { fetchImpl, lock, bobOutput });
  assert.equal(replacements.DEFOLD_REV, revision);
  assert.equal(replacements.DEFOLD_REF_DOC_SHA256, createHash("sha256").update("REFDOC").digest("hex"));
  assert.equal(replacements.DEFOLD_SDK_SHA256, createHash("sha256").update("SDK").digest("hex"));
  assert.equal(replacements.DEFOLD_BOB_SHA256, createHash("sha256").update("BOB").digest("hex"));
  assert.equal(await readFile(bobOutput, "utf8"), "BOB");
  assert.match(updated, /^HERMES_REV=keepme$/m, "pins that are a separate decision must not move");
  await assert.rejects(pinRevision("nope", { fetchImpl, lock }), /Not a Defold revision/);
  const dryRun = spawnSync(
    process.execPath,
    ["scripts/track-defold-channels.mjs", "pin", revision, "--bob-output", bobOutput],
    {
      cwd: repositoryRoot,
      encoding: "utf8",
    },
  );
  assert.notEqual(dryRun.status, 0);
  assert.match(dryRun.stderr, /--bob-output requires --write/u);
  await rm(fixture, { recursive: true, force: true });
});
