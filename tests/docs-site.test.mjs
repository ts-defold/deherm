import assert from "node:assert/strict";
import { mkdtemp, readFile, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import { buildDocsSite } from "../scripts/build-docs-site.mjs";
import { buildPolicySite } from "../scripts/build-policy-site.mjs";

test("docs lead with truthful new- and existing-project quick starts", async () => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-docs-site-"));
  const result = await buildDocsSite({ output });
  const page = await readFile(path.join(output, "index.html"), "utf8");
  const visibleText = page
    .replaceAll(/<[^>]+>/gu, "")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
  const metrics = JSON.parse(await readFile(path.join(output, "metrics.json"), "utf8"));
  const modules = JSON.parse(await readFile(path.join(output, "modules.json"), "utf8"));

  assert.match(visibleText, /pnpm dlx @ts-defold\/deherm create my-game --name/u);
  assert.match(visibleText, /pnpm add -D @ts-defold\/deherm/u);
  assert.match(visibleText, /pnpm exec deherm generate/u);
  assert.match(visibleText, /pnpm exec deherm dev/u);
  assert.match(visibleText, /class Player extends ScriptComponent/u);
  assert.match(visibleText, /Prefer functions\? Use defineComponent/u);
  assert.doesNotMatch(page, /deherm init/u);
  assert.match(page, /Press <code>p<\/code> to build and launch native Defold/u);
  assert.match(page, /press <code>w<\/code> for HTML5/u);
  assert.match(page, /generated as \/src\/player\.script/u);
  assert.match(page, /src\/player\.script\.ts/u);
  assert.match(page, /class="syntax syntax-typescript" data-language="typescript"/u);
  assert.match(page, /class="syntax syntax-shell" data-language="shellscript"/u);
  assert.match(page, /class="shiki github-dark-default"/u);
  assert.match(page, /<span style="color:/u);
  assert.match(page, /Build, launch, inspect, reload/u);
  assert.match(page, /Your game, alive in the editor/u);
  assert.match(page, /Native module directory/u);
  assert.match(page, /Choose extensions with confidence/u);
  assert.match(page, /deherm module report &lt;package&gt; --directory/u);
  assert.match(page, /<summary>Target evidence<\/summary>/u);
  assert.match(page, /blob\/main\/\.agents\/docs\/log\.md#2026-09-23/u);
  assert.match(page, /class="shot shot-vscode"/u);
  assert.match(page, /data-section-link/u);
  assert.match(page, /aria-current/u);
  assert.match(page, /prefers-reduced-motion:reduce/u);
  assert.match(page, /@keyframes ambient-glow/u);
  assert.match(page, /\.cpuprofile/u);
  assert.match(page, /\.heapsnapshot/u);
  assert.match(page, /Measured in Release/u);
  assert.match(page, /Every headline uses nanoseconds/u);
  assert.match(page, /Protected Lua alone measured 211\.0 ns/u);
  assert.match(page, /déherm added 70\.9 ns/u);
  assert.match(page, /HTML5 \/ wasm-web release/u);
  assert.doesNotMatch(page, /All five host-tool bundles|Checked-out native archives|CI footprint/u);
  assert.match(page, /href="https:\/\/ts-defold\.dev\/"/u);
  assert.match(page, /href="https:\/\/discord\.gg\/eukcq5m"/u);
  assert.match(page, /TypeScript for Defold · MIT licensed/u);
  assert.doesNotMatch(page, /Evidence and source are linked/u);
  assert.equal(result.metrics.packageVersion, "0.1.0");
  assert.equal(metrics.release.build.variant, "release");
  assert.equal(metrics.release.browserWasmWeb.embedsHermes, false);
  assert.equal(metrics.transport.build.cmakeBuildType, "Release");
  assert.equal(metrics.transport.build.profiling, false);
  assert.deepEqual(
    modules.entries.map(({ id, moduleKind }) => [id, moduleKind]),
    [["defold-webtransport", "headless"]],
  );
  assert.equal(modules.entries[0].platforms.length, 12);
  assert.equal(modules.entries[0].platforms.find(({ target }) => target === "arm64-osx").status, "runtime-verified");
  assert.ok(metrics.sourceInputs.every((input) => input.bytes > 0 && /^[0-9a-f]{64}$/u.test(input.sha256)));
});

test("the JavaScript-first product page distinguishes package compatibility and preview availability", async () => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-docs-adoption-"));
  await buildDocsSite({ output });
  const page = await readFile(path.join(output, "index.html"), "utf8");
  const site = JSON.parse(await readFile("docs/site/site.json", "utf8"));
  assert.equal(site.availability.npmPublished, false);
  assert.match(page, /id="why-deherm"/u);
  assert.match(page, /JavaScript ecosystem first/u);
  assert.match(page, /Bring your npm toolkit/u);
  assert.match(page, /runtime-compatible JavaScript packages/u);
  assert.doesNotMatch(page, /migrat|TypeScriptToLua|TSTL|Coming from ts-defold/iu);
  assert.match(page, /The package is not published to npm yet/u);
  assert.match(page, /After npm publication/u);
  assert.match(page, /Try Snake from source today/u);
  assert.ok(page.indexOf("Try Snake from source today") < page.indexOf("After npm publication"));
  assert.match(page, /release alone does not imply AOT/u);
  assert.match(page, /not automatically compatible with Defold/u);
  assert.match(page, /work-in-progress multiplayer tank game/u);
  assert.match(page, /Size sample recorded 2026-09-29/u);
  assert.doesNotMatch(page, /Playable in four commands|A complete Defold game written in TypeScript/u);
  for (const item of site.navigation) {
    assert.ok(page.includes(`id="${item.href.slice(1)}"`), `missing navigation target ${item.href}`);
  }
});

test("docs ship the exact TUI and VS Code evidence images", async () => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-docs-assets-"));
  await buildDocsSite({ output });
  assert.ok((await stat(path.join(output, "assets/deherm-tui.svg"))).size > 10000);
  assert.match(await readFile(path.join(output, "assets/deherm-tui.svg"), "utf8"), /<clipPath id="clip-/u);
  assert.ok((await stat(path.join(output, "assets/vscode-live-values.png"))).size > 100000);
  assert.ok((await stat(path.join(output, "assets/deherm-og.png"))).size > 10000);
});

test("release evidence distinguishes product size, overhead, and browser runtime", async () => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-docs-release-"));
  await buildDocsSite({ output });
  const metrics = JSON.parse(await readFile(path.join(output, "metrics.json"), "utf8"));
  assert.ok(metrics.release.nativeArm64Macos.packageLogicalBytes > metrics.release.nativeArm64Macos.engineBytes);
  assert.ok(metrics.release.nativeArm64Macos.engineOverheadBytes > 0);
  assert.ok(metrics.release.nativeArm64Macos.applicationBytecodeBytes > 0);
  assert.ok(metrics.release.browserWasmWeb.packageLogicalBytes > 0);
  assert.ok(metrics.release.browserWasmWeb.engineShellOverheadBytes > 0);
  assert.ok(metrics.transport.results.directCAbi.bestNanoseconds > 0);
  assert.ok(metrics.transport.results.typedNativeMedianNanoseconds > 0);
  assert.ok(metrics.transport.results.luaBridgeOwnedMedianNanoseconds > 0);
});

test("the policy landing page links to docs without changing immutable policy paths", async () => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-policy-with-docs-"));
  await buildPolicySite({ output });
  const page = await readFile(path.join(output, "index.html"), "utf8");
  assert.match(page, /href="docs\/"/u);
  assert.match(page, /0\.1 preview/u);
  assert.match(page, /Native targets use Hermes; HTML5 uses/u);
  assert.doesNotMatch(page, /Use TypeScript anywhere Defold runs|www\.npmjs\.com\/package\/@ts-defold\/deherm/u);
  assert.match(page, /v1\/policy\/&lt;root-hash&gt;/u);
});

test("policy CI mounts docs into the accumulated branch-served Pages tree", async () => {
  const workflow = await readFile(path.resolve(".github/workflows/policy.yml"), "utf8");
  const policyBuild = workflow.indexOf('node scripts/build-policy-site.mjs "${args[@]}"');
  const docsBuild = workflow.indexOf("node scripts/build-docs-site.mjs --out build/policy-site/docs");
  const accumulatedPublish = workflow.indexOf("cp -R build/policy-site/. /tmp/site/");
  const pagesBuild = workflow.indexOf('gh api -X POST "repos/${GITHUB_REPOSITORY}/pages/builds" --silent');
  assert.ok(policyBuild >= 0);
  assert.ok(policyBuild < docsBuild);
  assert.ok(docsBuild < accumulatedPublish);
  assert.ok(accumulatedPublish < pagesBuild);
  assert.doesNotMatch(workflow, /actions\/deploy-pages/u);
});

test("developer video and share cards ship through the docs site with canonical previews", async () => {
  const output = await mkdtemp(path.join(tmpdir(), "deherm-docs-video-"));
  await buildDocsSite({ output });
  const site = JSON.parse(await readFile("docs/site/site.json", "utf8"));
  const home = await readFile(path.join(output, "index.html"), "utf8");
  const watch = await readFile(path.join(output, "watch/index.html"), "utf8");
  for (const [page, image, canonical] of [
    [home, site.share.image, site.url],
    [watch, site.developerVideo.poster, new URL("watch/", site.url).href],
  ]) {
    assert.ok(page.includes(`<link rel="canonical" href="${canonical}">`));
    assert.ok(page.includes(`<meta property="og:image" content="${new URL(image, site.url).href}">`));
    assert.match(page, /name="twitter:card" content="summary_large_image"/u);
    assert.match(page, /property="og:image:width" content="1200"/u);
    assert.match(page, /property="og:image:height" content="630"/u);
    assert.match(page, /property="og:image:alt"/u);
    assert.match(page, /<video controls playsinline preload="none"/u);
    assert.doesNotMatch(page, /<video[^>]*autoplay/u);
  }
  assert.match(watch, /property="og:video:type" content="video\/mp4"/u);
  assert.ok(home.includes(`src="${site.developerVideo.src}"`));
  assert.ok(watch.includes(`src="../${site.developerVideo.src}"`));
  const original = await stat("docs/assets/media/deherm-developer-first.mp4");
  assert.equal((await stat(path.join(output, site.developerVideo.src))).size, original.size);
  for (const image of [site.share.image, site.developerVideo.poster]) {
    const bytes = await readFile(path.join(output, image));
    assert.equal(bytes.readUInt32BE(16), 1200);
    assert.equal(bytes.readUInt32BE(20), 630);
  }
  assert.ok((await readFile("README.md", "utf8")).includes(new URL("watch/", site.url).href));
});
