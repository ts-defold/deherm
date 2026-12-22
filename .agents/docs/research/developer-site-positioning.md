---
type: research
title: Developer site positioning for existing ts-defold users
description: Source-backed product claims and an adoption path for the déherm developer preview.
status: verified
tags: [docs, marketing, migration, ts-defold]
sources:
  - id: official-home
    resource: https://defold.com/
    title: Defold homepage
  - id: official-blog
    resource: https://defold.com/2026/12/10/Defold-1-14-2/
    title: Defold release 1.14.2
  - id: building-blocks
    resource: https://defold.com/manuals/building-blocks/
    title: Defold building blocks
  - id: old-toolkit
    resource: https://ts-defold.dev/
    title: Original ts-defold offering
  - id: old-extension-flow
    resource: https://ts-defold.dev/configuration/def-extensions/
    title: Original extension typing workflow
  - id: tstl-caveats
    resource: https://typescripttolua.github.io/docs/caveats/
    title: JavaScript and Lua semantic differences
  - id: product
    resource: ../decisions/generator-product-contract.md
    title: Generator product contract
  - id: runtime-mode
    resource: packages/cli/src/cli.mjs
    title: CLI application-mode default
  - id: editor
    resource: editors/vscode/README.md
    title: VS Code tool integration
  - id: benchmarks
    resource: docs/site/evidence/transport-overhead.json
    title: Recorded transport benchmark boundary
  - id: site
    resource: scripts/build-docs-site.mjs
    title: Public developer landing page
---

# Positioning

Audience: existing ts-defold developers deciding whether to adopt déherm and
looking for a concrete first step. Use Defold's established vocabulary:
collections, game objects, components, resources, message passing, native
extensions, hot reload, and build/bundle. Follow the official site's practical
benefit-to-example structure with original copy; keep déherm's basalt, ember,
prism accents, typography and motion. Do not imply official Foundation support.

The original toolkit already has types, completion, templates, linting, VS Code
support and source-mapped debugging. The new benefits are JavaScript execution
rather than TS-to-Lua translation, source-derived project bindings, and an
integrated development loop. TSTL's own caveats substantiate the truthiness and
null-value comparison; avoid obsolete claims that it lacks ordinary TS syntax.
Original extension docs describe shared declarations, script_api generation and
handwritten fallback. Do not pretend no generation existed before déherm.

# Claim boundaries

- Hermes is the native runtime; HTML5 uses browser JavaScript and Defold Wasm.
- CLI application mode defaults to dynamic. Static Hermes is an explicit mode
  for supported typed code; release alone does not promise AOT.
- npm packages can require unsupported hosts or polyfills. Module format
  recognition does not establish Expo/Turbo/Nitro runtime compatibility.
- A runtime migration needs component/import and dependency review. Do not
  suggest switching compilers without code changes.
- Registry lookup on 2026-12-22 returned E404 for @ts-defold/deherm. The site
  labels the current source preview and separates future npm commands. The
  availability flag must be updated as part of actual publication.
- The release size/transport records are dated September samples, not fresh
  December builds, minimum footprint claims, or gameplay/frame-rate results.
- Snake is the small learning example. War Battles is work in progress.

# Verification

The site test checks these adoption boundaries, navigation targets, retained
syntax highlighting, screenshots, release evidence and deployment integration.
Browser review exercises migration disclosure, preview setup and desktop/mobile
layout. This is a copy/layout change; no new native or gameplay claim follows.

Validated the rendered desktop page and a 390px mobile viewport. The migration
and future-install disclosures work; the preview CTA reaches setup and the
scroll navigation marks its active section. Corrected min-content code-column
sizing and decorative overflow; the narrow viewport now has matching 390px
page and viewport widths. Site/deployment integration tests, focused lint and
format checks, and the OKF structural check pass. Existing screenshots and
measurement inputs are retained unchanged.
