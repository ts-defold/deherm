#!/usr/bin/env node

import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createHighlighter } from "shiki";
import {
  analyzeNativeModuleCompatibility,
  assertNativeModuleCatalog,
} from "../packages/compiler/src/native-module-compatibility.mjs";

export const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const defaultOutputDirectory = path.join(repositoryRoot, "build", "docs-site");

const html = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const digest = (value) => createHash("sha256").update(value).digest("hex");
const json = (value) => JSON.stringify(value, null, 2);
const syntaxTheme = "github-dark-default";
let docsHighlighter;

async function highlighter() {
  docsHighlighter ??= createHighlighter({
    themes: [syntaxTheme],
    langs: ["shellscript", "typescript"],
  });
  return docsHighlighter;
}

function syntaxBlock(renderer, sourceText, language, variant) {
  return `<div class="syntax syntax-${html(variant)}" data-language="${html(language)}">${renderer.codeToHtml(
    sourceText,
    {
      lang: language,
      theme: syntaxTheme,
    },
  )}</div>`;
}
const compactBytes = (value) => {
  if (!Number.isFinite(value)) return "not measured";
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(value >= 10 * 1024 * 1024 ? 1 : 2)} MiB`;
  if (value >= 1024) return `${(value / 1024).toFixed(1)} KiB`;
  return `${value} B`;
};

async function readJson(relative) {
  const raw = await readFile(path.join(repositoryRoot, relative), "utf8");
  return { value: JSON.parse(raw), bytes: Buffer.byteLength(raw), sha256: digest(raw) };
}

async function readText(relative) {
  return readFile(path.join(repositoryRoot, relative), "utf8");
}

function source(pathname, record) {
  return { path: pathname, bytes: record.bytes, sha256: record.sha256 };
}

function shareMetadata({
  site,
  url = site.url,
  title = site.share.title,
  description = site.share.description,
  image = site.share.image,
  imageAlt = site.share.imageAlt,
  video = false,
}) {
  const imageUrl = new URL(image, site.url).href;
  return `<link rel="canonical" href="${html(url)}">
  <meta property="og:type" content="${video ? "video.other" : "website"}">
  <meta property="og:site_name" content="déherm">
  <meta property="og:url" content="${html(url)}">
  <meta property="og:title" content="${html(title)}">
  <meta property="og:description" content="${html(description)}">
  <meta property="og:image" content="${html(imageUrl)}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${html(imageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${html(title)}">
  <meta name="twitter:description" content="${html(description)}">
  <meta name="twitter:image" content="${html(imageUrl)}">
  <meta name="twitter:image:alt" content="${html(imageAlt)}">
  ${video ? `<meta property="og:video" content="${html(new URL(site.developerVideo.src, site.url).href)}"><meta property="og:video:type" content="video/mp4"><meta property="og:video:width" content="1920"><meta property="og:video:height" content="1080">` : ""}`;
}

function videoPlayer(site, prefix = "") {
  return `<video controls playsinline preload="none" width="1920" height="1080" poster="${html(prefix + site.developerVideo.poster)}" aria-label="${html(site.developerVideo.title)}"><source src="${html(prefix + site.developerVideo.src)}" type="video/mp4"><a href="${html(prefix + site.developerVideo.src)}">Watch the developer tools video</a></video>`;
}

function renderWatchPage(site) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(site.developerVideo.title)} — déherm</title><meta name="description" content="${html(site.developerVideo.description)}">
  ${shareMetadata({ site, url: new URL("watch/", site.url).href, title: site.developerVideo.title, description: site.developerVideo.description, image: site.developerVideo.poster, imageAlt: site.developerVideo.posterAlt, video: true })}
  <style>:root{color-scheme:dark;font-family:ui-sans-serif,system-ui,sans-serif;background:#090b0f;color:#eeeae1}body{max-width:1180px;margin:auto;padding:30px 24px}nav{display:flex;justify-content:space-between;margin-bottom:60px}a{color:#67dce8;text-decoration:none}a:hover{text-decoration:underline}h1{font-size:clamp(36px,6vw,64px);letter-spacing:-.05em;margin-bottom:18px}p{color:#b1b5bf;line-height:1.6;max-width:800px}video{display:block;width:100%;height:auto;aspect-ratio:16/9;background:#080a0d;border:1px solid #353c47;border-radius:14px;margin:28px 0}footer{border-top:1px solid #2a313c;margin-top:40px;padding-top:20px;font-size:14px}</style></head><body><nav><a href="../">déherm</a><a href="${html(site.links.repository)}">GitHub ↗</a></nav><h1>Code. Inspect. Reload.</h1><p>${html(site.developerVideo.description)}</p>${videoPlayer(site, "../")}<p>42 seconds · Real VS Code, CLI and native Snake captures. Snake runs alongside debugging and hot reload.</p><footer><a href="../#quick-start">Try the developer preview →</a></footer></body></html>`;
}

function renderPage({ site, metrics, samples }) {
  const navigation = site.navigation
    .map((item) => `<a href="${html(item.href)}" data-section-link>${html(item.label)}</a>`)
    .join("");
  const preview = !site.availability.npmPublished;
  const release = metrics.release;
  const transport = metrics.transport;
  const directNanoseconds = transport.results.directCAbi.bestNanoseconds;
  const relativeToDirect = (nanoseconds) => `${(nanoseconds / directNanoseconds).toFixed(1)}× fastest direct ABI`;
  const overheadPercent = (
    (release.nativeArm64Macos.engineOverheadBytes / release.nativeArm64Macos.stockDefoldEngineBytes) *
    100
  ).toFixed(0);
  const webOverheadPercent = (
    (release.browserWasmWeb.engineShellOverheadBytes /
      (release.browserWasmWeb.stockDefoldEngineWasmBytes + release.browserWasmWeb.stockDefoldEngineJavaScriptBytes)) *
    100
  ).toFixed(0);
  const moduleCards = metrics.modules.entries
    .filter((entry) => entry.moduleKind !== "ui")
    .map((entry) => {
      const stages = Object.entries(entry.summary)
        .map(([stage, count]) => `<span>${html(String(count))} ${html(stage)}</span>`)
        .join("");
      const targets = entry.platforms
        .map(({ target, status, evidence }) => {
          const source = evidence?.source ?? "";
          const evidenceUrl = source.startsWith(".agents/")
            ? `${site.links.repository}/blob/main/${source}`
            : /^https?:\/\//u.test(source)
              ? source
              : null;
          const receipt = evidenceUrl
            ? `<a href="${html(evidenceUrl)}">${html(evidence.stage)} ↗</a>`
            : html(evidence?.stage ?? "unproven");
          return `<tr><th scope="row">${html(target)}</th><td>${html(status)}</td><td>${receipt}</td></tr>`;
        })
        .join("");
      return `<article class="module-card"><div class="module-title"><div><div class="kicker">${html(entry.moduleKind)}</div><h3>${html(entry.name)}</h3></div><a href="${html(entry.source)}">Source ↗</a></div><p>${html(entry.description)}</p><div class="pills">${stages}</div><details><summary>Target evidence</summary><div class="module-targets"><table><thead><tr><th scope="col">Defold target</th><th scope="col">Status</th><th scope="col">Evidence</th></tr></thead><tbody>${targets}</tbody></table></div></details><code>deherm module list</code></article>`;
    })
    .join("");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${html(site.product)} — ${html(site.tagline)}</title>
  <meta name="description" content="${html(site.description)}">
  <meta name="theme-color" content="#0b0d11">
  ${shareMetadata({ site })}
  <style>
    :root { color-scheme:dark; --bg:#090b0f; --panel:#12161d; --panel2:#171c24; --ink:#f4f5f6; --muted:#9ca5af; --line:#2a313c; --ember:#ff672e; --gold:#f1c66b; --cyan:#67dce8; --green:#82e8a5; }
    * { box-sizing:border-box; }
    html { scroll-behavior:smooth; }
    body { margin:0; color:var(--ink); background:var(--bg); font:16px/1.55 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; overflow-x:hidden; }
    a { color:inherit; } code,pre { font-family:"SFMono-Regular",Consolas,"Liberation Mono",monospace; }
    .syntax .shiki { margin:0; background:transparent!important; tab-size:2; }
    .syntax .line { min-height:1lh; }
    .syntax-shell .line { display:block; }
    .syntax-shell .line:before { content:"$ "; color:var(--green); user-select:none; }
    .shell { width:min(1180px,calc(100% - 40px)); margin:auto; }
    .nav { position:sticky; z-index:20; top:0; display:flex; justify-content:space-between; align-items:center; min-height:64px; background:#090b0fe8; backdrop-filter:blur(18px); border-bottom:1px solid #ffffff0b; }
    .nav-inner { display:flex; width:min(1180px,calc(100% - 40px)); margin:auto; align-items:center; gap:28px; }
    .brand { font-weight:850; text-decoration:none; letter-spacing:-.04em; font-size:1.12rem; margin-right:auto; }
    .nav-links { display:flex; gap:24px; } .nav-links a { position:relative; color:var(--muted); text-decoration:none; font-size:.86rem; transition:color 180ms ease; } .nav-links a:hover,.nav-links a[aria-current="location"] { color:#fff; } .nav-links a:after { content:""; position:absolute; left:0; right:0; bottom:-9px; height:2px; border-radius:999px; background:linear-gradient(90deg,var(--ember),var(--gold)); transform:scaleX(0); transform-origin:left; opacity:0; transition:transform 220ms ease,opacity 220ms ease; } .nav-links a[aria-current="location"]:after { transform:scaleX(1); opacity:1; }
    .github { border:1px solid var(--line); border-radius:999px; padding:8px 14px; text-decoration:none; font-size:.82rem; }
    .hero { overflow:clip; min-height:760px; display:grid; align-items:center; padding:110px 0 90px; position:relative; }
    .hero:before { content:""; position:absolute; width:900px; height:900px; left:46%; top:-360px; border-radius:50%; background:radial-gradient(circle,#fe6d3130 0,#6d4ada14 37%,transparent 68%); filter:blur(4px); pointer-events:none; animation:ambient-glow 11s ease-in-out infinite alternate; }
    .hero-grid { display:grid; grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr); gap:72px; align-items:center; position:relative; }
    .kicker { color:var(--ember); font-weight:750; text-transform:uppercase; letter-spacing:.16em; font-size:.72rem; }
    h1 { font-size:clamp(3.3rem,6.8vw,6rem); line-height:.86; letter-spacing:-.06em; margin:18px 0 28px; max-width:14ch; }
    h1 em { color:var(--ember); font-style:normal; }
    .lead { color:#c2c8ce; font-size:clamp(1.1rem,2vw,1.35rem); max-width:600px; line-height:1.55; }
    .actions { display:flex; gap:12px; margin-top:34px; flex-wrap:wrap; }
    .button { display:inline-flex; align-items:center; border-radius:10px; padding:13px 18px; text-decoration:none; font-weight:750; background:var(--ember); color:#130d0a; transition:transform 180ms ease,box-shadow 180ms ease,border-color 180ms ease; } .button:hover { transform:translateY(-2px); box-shadow:0 12px 30px #ff672e24; }
    .button.secondary { background:transparent; color:#fff; border:1px solid var(--line); }
    .terminal { min-width:0; background:#080a0d; border:1px solid #353c47; border-radius:16px; padding:13px; box-shadow:0 45px 100px #000b; transform:perspective(1000px) rotateY(-4deg) rotateX(1deg); animation:terminal-arrive 700ms cubic-bezier(.2,.75,.25,1) 120ms both; }
    .hero-note { color:var(--muted); font-size:.8rem; margin-top:24px; } .terminal-caption { padding:0 20px 12px; color:var(--muted); font: .75rem ui-monospace,monospace; }
    .traffic { display:flex; gap:7px; padding:4px 4px 13px; } .traffic i { width:10px; height:10px; border-radius:50%; background:#343b45; } .traffic i:first-child { background:#f1694d; } .traffic i:nth-child(2) { background:#e9bb4f; } .traffic i:nth-child(3) { background:#65ca72; }
    .terminal .shiki { white-space:pre-wrap; overflow-wrap:anywhere; }
    .terminal .syntax { border-radius:10px; padding:21px; background:#0c1015; font-size:.8rem; line-height:1.85; overflow:auto; }
    .demo { padding:0 0 88px; scroll-margin-top:85px; } .demo h2 { font-size:clamp(2rem,4vw,3rem); } .demo video { display:block; width:100%; height:auto; aspect-ratio:16/9; background:#080a0d; border:1px solid var(--line); border-radius:16px; } .demo .video-link { display:inline-block; margin-top:16px; color:var(--cyan); }
    .band { border-top:1px solid var(--line); padding:120px 0; scroll-margin-top:63px; }
    .band.soft { background:linear-gradient(180deg,#0c0f14,#11161d); }
    .section-head { max-width:760px; margin-bottom:56px; } h2 { font-size:clamp(2.65rem,6vw,5.2rem); line-height:.95; letter-spacing:-.065em; margin:14px 0 22px; } .section-head p { color:var(--muted); font-size:1.15rem; }
    .benefit-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:28px; } .benefit { border-top:1px solid var(--line); padding:26px 0; } .benefit-number { color:var(--ember); font: .85rem ui-monospace,monospace; } .benefit h3 { font-size:1.55rem; line-height:1.15; letter-spacing:-.035em; } .benefit p { color:var(--muted); } .benefit .detail { font-size:.87rem; } .familiar { display:flex; align-items:center; gap:38px; padding:30px; border:1px solid var(--line); border-radius:16px; margin-top:26px; } .familiar h3 { margin:0 0 8px; font-size:1.4rem; } .familiar p { margin:0; color:var(--muted); } .familiar a { flex:0 0 190px; color:var(--cyan); font-size:.87rem; } .install-options { margin:26px 0; border-top:1px solid var(--line); padding-top:22px; } .install-options summary { cursor:pointer; color:var(--gold); font-weight:650; } .setup-help a,.boundary a { color:var(--cyan); } .preview-note { border-left:3px solid var(--ember); padding:10px 22px; background:#ff672e08; margin-bottom:26px; } .preview-note p { margin:8px 0; color:var(--muted); } .setup-help { color:var(--muted); font-size:.88rem; margin:18px 0 30px; max-width:900px; } .install-options .setup-grid { margin-top:22px; } a:focus-visible,summary:focus-visible { outline:2px solid var(--cyan); outline-offset:5px; }
    .setup-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:20px; }
    .setup { background:#080a0d; border:1px solid var(--line); border-radius:16px; overflow:hidden; }
    .setup header { padding:14px 18px; color:var(--gold); border-bottom:1px solid var(--line); font-weight:750; font-size:.78rem; text-transform:uppercase; letter-spacing:.1em; }
    .setup .syntax { padding:20px; font-size:.78rem; line-height:1.85; overflow:auto; }
    .quick-grid { display:grid; grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr); gap:20px; align-items:stretch; }
    .steps { display:grid; gap:12px; } .step { border:1px solid var(--line); border-radius:14px; padding:22px; background:var(--panel); } .step strong { display:block; color:var(--gold); font-size:.82rem; text-transform:uppercase; letter-spacing:.12em; margin-bottom:7px; } .step p { margin:0; color:#c7cdd3; }
    .code { min-width:0; background:#080a0d; border:1px solid var(--line); border-radius:16px; overflow:hidden; } .code header { display:flex; justify-content:space-between; padding:13px 18px; color:var(--muted); border-bottom:1px solid var(--line); font-size:.78rem; } .code .syntax { padding:24px; overflow:auto; color:#e5e9ed; font-size:.78rem; line-height:1.65; }
    .feature { display:grid; grid-template-columns:1fr 1fr; gap:54px; align-items:center; margin:110px 0; } .feature.reverse .copy { order:2; } .copy h3 { font-size:clamp(2rem,4vw,3.7rem); line-height:1; letter-spacing:-.055em; margin:10px 0 20px; } .copy p { color:var(--muted); font-size:1.08rem; } .pills { display:flex; flex-wrap:wrap; gap:8px; margin-top:25px; } .pills span { border:1px solid var(--line); color:#bdc5ce; padding:7px 10px; border-radius:999px; font-size:.75rem; }
    .shot { background:#141820; border:1px solid #343c48; border-radius:18px; padding:10px; box-shadow:0 35px 80px #0009; overflow:hidden; transition:transform 260ms ease,border-color 260ms ease,box-shadow 260ms ease; } .shot:hover { transform:translateY(-3px); border-color:#495464; box-shadow:0 42px 90px #000b; } .shot img { display:block; width:100%; height:auto; border-radius:10px; }
    .shot-vscode { aspect-ratio:16/10; }
    .shot-vscode img { width:111%; max-width:none; transform:translateX(-10%); }
    .bench-grid,.size-grid,.target-grid,.example-grid,.module-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
    .metric { border:1px solid var(--line); border-radius:18px; padding:27px; background:var(--panel); min-height:220px; transition:transform 200ms ease,border-color 200ms ease,background-color 200ms ease; } .metric:hover { transform:translateY(-3px); border-color:#414b59; background:#151a22; } .metric strong { display:block; font-size:clamp(2rem,4vw,3.2rem); letter-spacing:-.06em; color:var(--gold); line-height:1; margin:20px 0 14px; } .metric h3 { margin:0; font-size:.9rem; } .metric p { color:var(--muted); font-size:.84rem; margin:0; }
    .boundary { margin-top:18px; color:#7f8994; font-size:.74rem; max-width:900px; }
    .size-grid { grid-template-columns:1fr 1fr; margin-top:80px; } .size-card { border-radius:20px; padding:32px; border:1px solid var(--line); background:linear-gradient(145deg,#181e27,#10141a); } .size-card .big { font-size:clamp(2.6rem,6vw,5rem); font-weight:850; letter-spacing:-.075em; line-height:1; margin:15px 0; } .size-card dl { display:grid; grid-template-columns:1fr auto; gap:9px 20px; color:var(--muted); font-size:.82rem; } .size-card dt,.size-card dd { margin:0; } .size-card dd { color:#e7ebee; font-family:ui-monospace,monospace; }
    .target-grid { grid-template-columns:repeat(3,1fr); } .target { min-height:290px; padding:28px; border:1px solid var(--line); background:var(--panel); border-radius:18px; } .target .symbol { font-size:2rem; color:var(--cyan); } .target h3 { font-size:1.35rem; margin:22px 0 10px; } .target p { color:var(--muted); font-size:.9rem; } .target code { color:var(--gold); font-size:.78rem; }
    .module-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .module-card { border:1px solid var(--line); border-radius:18px; padding:28px; background:var(--panel); } .module-card h3 { margin:5px 0 0; font-size:1.5rem; } .module-card p { color:var(--muted); } .module-card code { display:block; margin-top:22px; color:var(--gold); font-size:.78rem; } .module-title { display:flex; align-items:flex-start; justify-content:space-between; gap:18px; } .module-title a { color:var(--cyan); font-size:.78rem; text-decoration:none; white-space:nowrap; }
    .module-card details { margin-top:18px; } .module-card summary { color:var(--cyan); cursor:pointer; font-size:.85rem; } .module-targets { max-height:260px; overflow:auto; margin-top:12px; border:1px solid var(--line); border-radius:10px; } .module-targets table { border-collapse:collapse; width:100%; font-size:.75rem; } .module-targets th,.module-targets td { text-align:left; padding:8px 10px; border-bottom:1px solid var(--line); } .module-targets thead th { color:var(--gold); } .module-targets tbody th { font-weight:500; color:#d6dce2; }
    .module-targets a { color:var(--cyan); text-decoration:none; white-space:nowrap; }
    .example-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } .example { border:1px solid var(--line); border-radius:20px; padding:35px; min-height:310px; background:linear-gradient(135deg,#171c25,#0d1015); display:flex; flex-direction:column; justify-content:flex-end; position:relative; overflow:hidden; } .example:before { content:""; position:absolute; inset:-30% -20% 20% 40%; background:radial-gradient(circle,#ff672e30,transparent 65%); } .example h3,.example p,.example a { position:relative; } .example h3 { font-size:2rem; margin:0 0 8px; letter-spacing:-.04em; } .example p { color:var(--muted); } .example a { color:var(--cyan); text-decoration:none; font-weight:700; }
    footer { padding:25px 0; color:var(--muted); border-top:1px solid var(--line); font-size:.78rem; } footer .shell { display:flex; justify-content:space-between; align-items:center; gap:22px; } .footer-brand { display:flex; align-items:baseline; gap:9px; } .footer-brand strong { color:var(--ink); font-size:.93rem; letter-spacing:-.025em; } .footer-links { display:flex; align-items:center; gap:7px; } .footer-links a { display:inline-flex; align-items:center; gap:7px; min-height:34px; padding:6px 9px; border-radius:8px; color:#adb6bf; text-decoration:none; transition:color 160ms ease,background-color 160ms ease; } .footer-links a:hover { color:#fff; background:#ffffff0b; } .footer-links svg { width:15px; height:15px; fill:currentColor; flex:none; }
    @keyframes terminal-arrive { from { opacity:0; transform:perspective(1000px) rotateY(-4deg) rotateX(1deg) translateY(14px); } to { opacity:1; transform:perspective(1000px) rotateY(-4deg) rotateX(1deg) translateY(0); } }
    @keyframes ambient-glow { from { transform:translate3d(-12px,-4px,0) scale(.98); opacity:.78; } to { transform:translate3d(18px,12px,0) scale(1.04); opacity:1; } }
    @media (max-width:860px) { .nav-links { display:none; } .hero { min-height:auto; } .hero-grid,.setup-grid,.quick-grid,.feature,.size-grid,.example-grid,.module-grid,.benefit-grid { grid-template-columns:1fr; } .feature.reverse .copy { order:initial; } .bench-grid,.target-grid { grid-template-columns:1fr; } .terminal { transform:none; } .hero-grid { gap:45px; } .familiar { align-items:flex-start; flex-direction:column; gap:16px; } .familiar a { flex-basis:auto; } footer .shell { align-items:flex-start; flex-direction:column; gap:12px; } }
    @media (prefers-reduced-motion:reduce) { html { scroll-behavior:auto; } *,*:before,*:after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; } }
  </style>
</head>
<body>
  <nav class="nav"><div class="nav-inner"><a class="brand" href="#">déherm</a><div class="nav-links">${navigation}</div><a class="github" href="${html(site.links.repository)}">GitHub ↗</a></div></nav>
  <header class="hero"><div class="shell hero-grid"><div><div class="kicker">TypeScript × JavaScript × Defold</div><h1>Defold games.<br><em>TypeScript all the way.</em></h1><p class="lead">${html(site.description)}</p><div class="actions"><a class="button" href="#quick-start">${preview ? "Try the preview" : "Get started"}</a><a class="button secondary" href="#watch">Watch the tools</a></div><p class="hero-note">${html(site.availability.stage)} · Community-built by ts-defold · MIT licensed</p></div><div class="terminal"><div class="traffic"><i></i><i></i><i></i></div><div class="terminal-caption">src/player.script.ts</div>${samples.component}</div></div></header>

  <section class="shell demo" id="watch" aria-label="Developer tools video"><div class="kicker">42 seconds. Real tools.</div><h2>See it in action.</h2>${videoPlayer(site)}<a class="video-link" href="watch/">Open the developer tools video ↗</a></section>

  <section class="band" id="why-deherm"><div class="shell"><div class="section-head"><div class="kicker">JavaScript ecosystem first</div><h2>Your code. Your packages.<br>Your game.</h2><p>The next iteration of TypeScript-powered Defold. Write your game in TypeScript, use JavaScript libraries from npm, and build on Defold’s game objects, components, and visual tools.</p></div>
  <div class="benefit-grid"><article class="benefit"><span class="benefit-number">01</span><h3>Bring your npm toolkit.</h3><p>Bundle runtime-compatible JavaScript packages with your game. Share game rules, data models, and utilities across native and HTML5, with Hermes on native targets and the browser’s JavaScript engine on the web.</p><p class="detail">Use JavaScript libraries that fit the selected runtime. Browser and Node.js APIs still need a matching host integration or polyfill.</p></article><article class="benefit"><span class="benefit-number">02</span><h3>Bindings follow your game.</h3><p>Get a TypeScript SDK generated for your game’s selected Defold revision and supported extension inputs. Use typed engine imports and resource-aware tooling alongside your JavaScript dependencies.</p><p class="detail">Typed imports and TSDoc for the Script API and dmSDK. <code>dev</code> checks generation freshness so an omitted manual step doesn’t leave stale bindings.</p></article><article class="benefit"><span class="benefit-number">03</span><h3>One connected workflow.</h3><p>Keep scene and resource editing in Defold. Write TypeScript in VS Code. Watch, build, launch, and hot reload from the déherm terminal UI, then inspect breakpoints, game instances, and profiles in your editor.</p><p class="detail">A project-local toolchain connects the terminal, language server, and debugger.</p></article></div>
  <div class="familiar"><div><h3>Still Defold.</h3><p>Collections, game objects, components, message passing, atlases, tilemaps, GUI scenes, and native extensions remain your building blocks. déherm integrates through Defold’s extension system and generated script proxies.</p></div><a href="https://defold.com/manuals/building-blocks/">Explore Defold’s building blocks ↗</a></div>
  </div></section>

  <section class="band soft" id="quick-start"><div class="shell"><div class="section-head"><div class="kicker">Get started</div><h2>Meet your next game.</h2><p>Start with Snake to learn the workflow, then build your own game. Use Defold for scene editing and VS Code for TypeScript.</p></div>
  ${preview ? `<aside class="preview-note"><strong>Developer preview · npm release coming next.</strong><p>The package is not published to npm yet. Try the source checkout below; the npm commands are shown separately for the upcoming release. APIs may change during the preview.</p></aside><div class="setup"><header>${html(site.quickStart.sourcePreview.label)}</header>${samples.sourcePreview}</div><p class="setup-help">Source checkout requirements: Node.js 22.13+, pnpm, a Bob-compatible JDK, CMake, Ninja, and a host C/C++ toolchain. <a href="${html(site.links.setup)}">Read the setup guide →</a></p>` : ""}
  <details class="install-options" ${preview ? "" : "open"}><summary>${preview ? "After npm publication: create a game or add to a project" : "Install déherm"}</summary><div class="setup-grid"><div class="setup"><header>${html(site.quickStart.newProject.label)}</header>${samples.newProject}</div><div class="setup"><header>${html(site.quickStart.existingProject.label)}</header>${samples.existingProject}</div></div><p class="setup-help">Run these commands in the folder containing <code>game.project</code>. The CLI fetches the selected policy, host tools, and target libraries and reuses them from your user cache. Bob and Extender build the engine with your extensions.</p></details>
  <div class="quick-grid"><div class="steps"><div class="step"><strong>01 · Attach a component</strong><p>Save this as <code>src/player.script.ts</code>. Generation creates the <code>/src/player.script</code> proxy that you attach to a game object in Defold. The <code>speed</code> property is exposed in the Defold editor.</p></div><div class="step"><strong>02 · Build and play</strong><p><code>pnpm dev</code> opens the TUI in a scaffolded project. Press <code>p</code> to build and launch native Defold; press <code>w</code> for HTML5. In an existing project, use <code>pnpm exec deherm dev</code>.</p></div><div class="step"><strong>03 · Save and iterate</strong><p>The watcher rebuilds changed code and resources and coordinates hot reload. Use the TUI’s runtime status to see when the running game has activated your update.</p></div></div><div class="code"><header><span>src/player.script.ts</span><span>generated as /src/player.script</span></header>${samples.component}</div></div><details class="install-options"><summary>Prefer functions? Use defineComponent.</summary><p class="setup-help">The object form uses the same generated API, proxy resources, and lifecycle contract. Both authoring styles are supported.</p><div class="code">${samples.objectComponent}</div></details><p class="setup-help">Use <code>.script.ts</code> for game-object components, <code>.gui.ts</code> for GUI scripts, and <code>.render.ts</code> for render scripts. The generated TypeScript projects check the APIs available in each context. Open the folder containing <code>package.json</code> in VS Code.</p></div></section>

  <section class="band" id="developer-tools"><div class="shell"><div class="section-head"><div class="kicker">The loop</div><h2>Less setup between ideas.</h2><p>Change a script, see it in the game, and inspect what happened. déherm brings the development loop into your terminal and VS Code.</p></div><div class="feature"><div class="copy"><div class="kicker">TUI</div><h3>Build, launch, inspect, reload.</h3><p>The terminal UI brings together the file watcher, incremental compiler, build and launch controls, live logs, and runtime telemetry. See which bundle is active and whether the running game has accepted a hot reload.</p><div class="pills"><span>file watcher</span><span>incremental compiler</span><span>native + HTML5</span><span>HMR status</span><span>live logs</span><span>profiles</span></div></div><figure class="shot"><img src="assets/deherm-tui.svg" alt="Déherm development TUI showing build state, targets, logs, and metrics"></figure></div><div class="feature reverse"><div class="copy"><div class="kicker">VS Code</div><h3>Your game, alive in the editor.</h3><p>Complete resource paths, jump to Defold resources, and see property defaults beside your code. Connect a development game to inspect instance values and debug authored TypeScript. Capture portable CPU profiles and heap snapshots when you need to find a bottleneck.</p><div class="pills"><span>completion + hover</span><span>resource names</span><span>breakpoints</span><span>live instances</span><span>.cpuprofile</span><span>.heapsnapshot</span></div></div><figure class="shot shot-vscode"><img src="assets/vscode-live-values.png" alt="VS Code editing a Defold TypeScript component with live values"></figure></div><p class="setup-help">Install the <a href="${html(site.links.vscode)}">déherm VS Code extension</a>, keep <code>deherm dev</code> running, then select <strong>déherm: Attach to running game</strong>. Debugging and profiling use a development build.</p></div></section>

  <section class="band soft" id="performance"><div class="shell"><div class="section-head"><div class="kicker">Measured in Release</div><h2>Know what the boundary costs.</h2><p>Every headline uses nanoseconds per call. Compare the cost of generated native and Lua bridges below, then measure your game on its target devices. These are transport microbenchmarks, not frame-time or gameplay-speed claims.</p></div><div class="bench-grid"><article class="metric"><h3>Direct generated C ABI</h3><strong>${directNanoseconds.toFixed(1)} ns</strong><p><b>1.0× fastest direct ABI.</b> Fastest observed borrowed-handle frame; the measured range was ${transport.results.directCAbi.bestNanoseconds.toFixed(1)}–${transport.results.directCAbi.worstNanoseconds.toFixed(1)} ns.</p></article><article class="metric"><h3>Static Hermes typed-native</h3><strong>${transport.results.typedNativeMedianNanoseconds.toFixed(1)} ns</strong><p><b>${relativeToDirect(transport.results.typedNativeMedianNanoseconds)}.</b> Median across ${transport.results.typedNativeShapes} argument/result shapes; ${transport.results.typedNativeMinimumNanoseconds.toFixed(1)}–${transport.results.typedNativeMaximumNanoseconds.toFixed(1)} ns observed.</p></article><article class="metric"><h3>Complete generated Lua crossing</h3><strong>${transport.results.luaStackMedianNanoseconds.toFixed(1)} ns</strong><p><b>${relativeToDirect(transport.results.luaStackMedianNanoseconds)}.</b> Protected Lua alone measured ${transport.results.protectedLuaMedianNanoseconds.toFixed(1)} ns; déherm added ${transport.results.luaBridgeOwnedMedianNanoseconds.toFixed(1)} ns of staging and transport.</p></article></div><p class="boundary">${html(transport.evidenceBoundary)} Recorded ${html(transport.observedOn.slice(0, 10))}. Host: ${html(transport.host.cpu)}, ${transport.build.warmupCalls.toLocaleString("en-US")} warm-up calls, best of ${transport.build.repeats} × ${transport.build.callsPerRepeat.toLocaleString("en-US")} calls.</p>
  <div class="size-grid"><article class="size-card"><div class="kicker">arm64 macOS release</div><div class="big">${compactBytes(release.nativeArm64Macos.packageLogicalBytes)}</div><p>Recorded War Battles <code>.app</code>, uncompressed logical file bytes. This sample includes Hermes; it is not a minimum engine size.</p><dl><dt>Linked déherm engine</dt><dd>${compactBytes(release.nativeArm64Macos.engineBytes)}</dd><dt>Stock Defold release engine</dt><dd>${compactBytes(release.nativeArm64Macos.stockDefoldEngineBytes)}</dd><dt>Hermes + déherm engine delta</dt><dd>+${compactBytes(release.nativeArm64Macos.engineOverheadBytes)} (${overheadPercent}%)</dd><dt>Optimized game bytecode</dt><dd>${compactBytes(release.nativeArm64Macos.applicationBytecodeBytes)}</dd></dl></article><article class="size-card"><div class="kicker">HTML5 / wasm-web release</div><div class="big">${compactBytes(release.browserWasmWeb.packageLogicalBytes)}</div><p>Recorded browser bundle, uncompressed file bytes. It uses the browser’s JavaScript engine and does not embed Hermes.</p><dl><dt>Wasm engine</dt><dd>${compactBytes(release.browserWasmWeb.engineWasmBytes)}</dd><dt>Engine JavaScript</dt><dd>${compactBytes(release.browserWasmWeb.engineJavaScriptBytes)}</dd><dt>Déherm browser-host delta</dt><dd>+${compactBytes(release.browserWasmWeb.engineShellOverheadBytes)} (${webOverheadPercent}%)</dd><dt>Hermes embedded</dt><dd>no</dd></dl></article></div><p class="boundary">${html(release.evidenceBoundary)} Size sample recorded ${html(release.observedOn.slice(0, 10))}. <a href="metrics.json">Download the measurements →</a></p></div></section>

  <section class="band" id="targets"><div class="shell"><div class="section-head"><div class="kicker">One authored surface</div><h2>The runtime follows the target.</h2><p>Generate the compatible API for your project, then let the build select the target runtime. Reachable-code selection keeps unused generated bindings out of the application. Hermes adds native runtime size; HTML5 uses the browser’s existing JavaScript engine.</p></div><div class="target-grid"><article class="target"><div class="symbol">◆</div><h3>Native development</h3><p>Dynamic Hermes keeps iteration immediate: bundle JavaScript to Hermes bytecode, load it in the Defold extension, and hot reload without relinking the engine.</p><code>Hermes bytecode + JSI</code></article><article class="target"><div class="symbol">▲</div><h3>Native release</h3><p>Select static application mode to compile supported typed code with Static Hermes and generated C ABI bindings. Dynamic application mode remains available and is the CLI default. Choose the mode for your project; release alone does not imply AOT.</p><code>typed-native + generated fallback</code></article><article class="target"><div class="symbol">●</div><h3>HTML5</h3><p>Use the JavaScript engine already in the browser. Generated direct-memory bindings call into Defold’s Wasm engine without embedding another VM or using embind.</p><code>browser JS + Wasm direct memory</code></article></div></div></section>

  <section class="band soft" id="modules"><div class="shell"><div class="section-head"><div class="kicker">Native module directory</div><h2>Choose extensions with confidence.</h2><p>Inspect a dependency before bringing it into your game. <code>deherm module report &lt;package&gt; --directory</code> reports source formats, target compatibility, and missing adapters. Expo, TurboModule, Nitro, and JSI packages can be inspected; they are not automatically compatible with Defold. The entries below show the targets with recorded build or runtime checks.</p></div><div class="module-grid">${moduleCards}</div></div></section>

  <section class="band soft" id="examples"><div class="shell"><div class="section-head"><div class="kicker">Learn by building</div><h2>Start small. Build from there.</h2><p>Follow a small game from script to screen, explore a larger multiplayer experiment, or add networking to an existing Defold project.</p></div><div class="example-grid"><article class="example"><h3>Snake</h3><p>A small game with sprites, factories, message passing, and a GUI HUD. Try attract mode, take control, and inspect the TypeScript components and VS Code setup.</p><a href="${html(site.links.snake)}">Start with Snake →</a></article><article class="example"><h3>War Battles Online</h3><p>A work-in-progress multiplayer tank game exploring generated components, GUI, bots, WebTransport, and native and HTML5 builds. Explore the source and local server setup.</p><a href="${html(site.links.warBattles)}">Explore the project →</a></article><article class="example"><h3>WebTransport</h3><p>A standalone Defold extension for sessions, streams, and datagrams, with Lua and C APIs, a browser backend, native QUIC, and a minimal Deno server example. Usable without déherm.</p><a href="${html(site.links.webTransport)}">Use the extension →</a></article></div></div></section>
  <footer><div class="shell"><div class="footer-brand"><strong>déherm</strong><span>TypeScript for Defold · MIT licensed</span></div><nav class="footer-links" aria-label="Community links"><a href="${html(site.links.tsDefold)}" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 6h-3.1a15.8 15.8 0 0 0-1.3-3.1A8.1 8.1 0 0 1 18.9 8ZM12 4c.8 1 1.5 2.3 1.9 4h-3.8c.4-1.7 1.1-3 1.9-4ZM4.3 14a8 8 0 0 1 0-4h3.4a16.6 16.6 0 0 0 0 4H4.3Zm.8 2h3.1a15.8 15.8 0 0 0 1.3 3.1A8.1 8.1 0 0 1 5.1 16Zm3.1-8H5.1a8.1 8.1 0 0 1 4.4-3.1A15.8 15.8 0 0 0 8.2 8ZM12 20c-.8-1-1.5-2.3-1.9-4h3.8c-.4 1.7-1.1 3-1.9 4Zm2.3-6H9.7a14.8 14.8 0 0 1 0-4h4.6a14.8 14.8 0 0 1 0 4Zm.2 5.1a15.8 15.8 0 0 0 1.3-3.1h3.1a8.1 8.1 0 0 1-4.4 3.1Zm1.8-5.1a16.6 16.6 0 0 0 0-4h3.4a8 8 0 0 1 0 4h-3.4Z"/></svg><span>ts-defold</span></a><a href="${html(site.links.repository)}" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .7a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.2.8-.5v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.8 5.4-5.5 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.6.8.5A11.5 11.5 0 0 0 12 .7Z"/></svg><span>GitHub</span></a><a href="${html(site.links.discord)}" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 5.3A17.2 17.2 0 0 0 15.2 4l-.5 1a15.8 15.8 0 0 0-5.4 0l-.5-1a17.4 17.4 0 0 0-4.3 1.3C1.8 9.3 1.1 13.2 1.4 17a17.6 17.6 0 0 0 5.3 2.7l1.3-1.8-1.8-.9.4-.3c3.5 1.6 7.3 1.6 10.8 0l.5.3-1.9.9 1.3 1.8a17.6 17.6 0 0 0 5.3-2.7c.4-4.4-.7-8.2-3.1-11.7ZM8.3 14.7c-1.1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 2 1 1.9 2.2c0 1.2-.8 2.2-1.9 2.2Zm7.4 0c-1.1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 2 1 1.9 2.2c0 1.2-.8 2.2-1.9 2.2Z"/></svg><span>Discord</span></a></nav></div></footer>
  <script>
    (() => {
      const links = [...document.querySelectorAll("[data-section-link]")];
      const sections = links.map((link) => document.querySelector(link.hash)).filter(Boolean);
      let scheduled = false;
      const update = () => {
        scheduled = false;
        const marker = 64 + innerHeight * 0.28;
        let active = null;
        for (const section of sections) {
          if (section.getBoundingClientRect().top <= marker) active = section.id;
        }
        for (const link of links) {
          if (link.hash === \`#\${active}\`) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      };
      const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(update);
      };
      addEventListener("scroll", schedule, { passive: true });
      addEventListener("resize", schedule, { passive: true });
      update();
    })();
  </script>
</body></html>\n`;
}

export async function buildDocsSite({ output = defaultOutputDirectory } = {}) {
  const site = JSON.parse(await readText("docs/site/site.json"));
  const [packageJson, scriptAccounting, dmsdkAccounting, release, transport, vscode, moduleCatalog, targetMatrix] =
    await Promise.all([
      readJson("package.json"),
      readJson("packages/bindings/generated/defold-script-api-accounting.json"),
      readJson("packages/bindings/generated/defold-dmsdk-accounting.json"),
      readJson("docs/site/evidence/release-sizes.json"),
      readJson("docs/site/evidence/transport-overhead.json"),
      readJson("examples/war-battles-online/evidence/vscode-live-values.json"),
      readJson("packages/compiler/data/native-module-catalog.json"),
      readJson("packages/toolchains/defold-bundle-targets.json"),
    ]);
  assertNativeModuleCatalog(moduleCatalog.value, targetMatrix.value);
  const quickStartSource = await readText("docs/site/quick-start.script.ts");
  const objectComponentSource = await readText("docs/site/object-component.script.ts");
  const syntax = await highlighter();
  const samples = {
    sourcePreview: syntaxBlock(syntax, site.quickStart.sourcePreview.commands.join("\n"), "shellscript", "shell"),
    newProject: syntaxBlock(syntax, site.quickStart.newProject.commands.join("\n"), "shellscript", "shell"),
    existingProject: syntaxBlock(syntax, site.quickStart.existingProject.commands.join("\n"), "shellscript", "shell"),
    component: syntaxBlock(syntax, quickStartSource, "typescript", "typescript"),
    objectComponent: syntaxBlock(syntax, objectComponentSource, "typescript", "typescript"),
  };
  const metrics = {
    schemaVersion: 2,
    packageVersion: packageJson.value.version,
    defoldRevision: scriptAccounting.value.defoldRevision,
    surface: {
      scriptFunctions: scriptAccounting.value.functionCount,
      dmsdkDeclarations: dmsdkAccounting.value.declarationCount,
    },
    release: release.value,
    transport: transport.value,
    editor: { vscodeEvidenceKey: vscode.value.evidenceKey, screenshot: vscode.value.screenshot },
    modules: {
      schemaVersion: 1,
      entries: moduleCatalog.value.modules.map((entry) => {
        const report = analyzeNativeModuleCompatibility(
          {
            schemaVersion: 1,
            name: entry.name,
            sourceKind: "catalog",
            sourceDigest: null,
            frontends: entry.frontends,
            moduleKind: entry.moduleKind ?? "unknown",
          },
          targetMatrix.value,
          entry,
        );
        return {
          id: entry.id,
          name: entry.name,
          description: entry.description,
          moduleKind: entry.moduleKind ?? "unknown",
          source: entry.source,
          summary: report.summary,
          platforms: report.platforms.map(({ target, group, status, route, evidence }) => ({
            target,
            group,
            status,
            route,
            evidence,
          })),
        };
      }),
    },
    sourceInputs: [
      source("package.json", packageJson),
      source("packages/bindings/generated/defold-script-api-accounting.json", scriptAccounting),
      source("packages/bindings/generated/defold-dmsdk-accounting.json", dmsdkAccounting),
      source("docs/site/evidence/release-sizes.json", release),
      source("docs/site/evidence/transport-overhead.json", transport),
      source("examples/war-battles-online/evidence/vscode-live-values.json", vscode),
      source("packages/compiler/data/native-module-catalog.json", moduleCatalog),
      source("packages/toolchains/defold-bundle-targets.json", targetMatrix),
    ],
    evidenceBoundary:
      "Only release bundle records and unprofiled Release transport benchmarks are presented as size or overhead evidence. Development artifacts, repository totals, and CI cache sizes are excluded.",
  };
  await mkdir(path.join(output, "assets"), { recursive: true });
  await Promise.all([
    copyFile(
      path.join(repositoryRoot, "docs/assets/brand/deherm-dev-tui-preview-150x48.svg"),
      path.join(output, "assets/deherm-tui.svg"),
    ),
    copyFile(
      path.join(repositoryRoot, "examples/war-battles-online/evidence/vscode-live-values.png"),
      path.join(output, "assets/vscode-live-values.png"),
    ),
    copyFile(path.join(repositoryRoot, "docs/assets/brand/deherm-og.png"), path.join(output, "assets/deherm-og.png")),
  ]);
  for (const [input, name] of [
    ["docs/assets/media/deherm-developer-first.mp4", "deherm-developer-first.mp4"],
    ["docs/assets/brand/deherm-social.png", "deherm-social.png"],
    ["docs/assets/brand/deherm-developer-first-social.png", "deherm-developer-first-social.png"],
  ])
    await copyFile(path.join(repositoryRoot, input), path.join(output, "assets", name));
  await mkdir(path.join(output, "watch"), { recursive: true });
  await writeFile(path.join(output, "watch/index.html"), renderWatchPage(site));
  await writeFile(path.join(output, "index.html"), renderPage({ site, metrics, samples }));
  await writeFile(path.join(output, "metrics.json"), `${json(metrics)}\n`);
  await writeFile(path.join(output, "modules.json"), `${json(metrics.modules)}\n`);
  return { output, metrics };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outputIndex = process.argv.indexOf("--out");
  const output = outputIndex === -1 ? defaultOutputDirectory : path.resolve(process.argv[outputIndex + 1]);
  const result = await buildDocsSite({ output });
  console.log(`built docs site at ${result.output}; release evidence for ${result.metrics.packageVersion}`);
}
