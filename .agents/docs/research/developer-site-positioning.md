---
type: research
title: JavaScript-first positioning for TypeScript-powered Defold
description: Source-backed JavaScript ecosystem, tooling and availability claims for the déherm developer preview.
status: verified
tags: [docs, marketing, javascript, npm, ts-defold]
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

Audience: developers who want TypeScript-powered Defold with the JavaScript
ecosystem first. This is the next iteration of TypeScript in Defold, not a
migration product. The public page must not offer a migration guide, sell a
comparison with the old toolkit, or promise migration support.

Lead with using runtime-compatible npm packages, shared JavaScript game logic,
source-generated engine bindings, and the terminal/VS Code development loop.
Use Defold's vocabulary: collections, game objects, components, resources,
message passing, native extensions, hot reload, and build/bundle. Follow the
official site's practical benefit-to-example structure with original copy;
keep déherm's basalt, ember, prism accents, typography and motion. Do not imply
official Foundation support.

# Claim boundaries

- Hermes is the native runtime; HTML5 uses browser JavaScript and Defold Wasm.
- CLI application mode defaults to dynamic. Static Hermes is an explicit mode
  for supported typed code; release alone does not promise AOT.
- npm packages can require unsupported hosts or polyfills. Module format
  recognition does not establish Expo/Turbo/Nitro runtime compatibility.
- Registry lookup on 2026-12-22 returned E404 for @ts-defold/deherm. The site
  labels the current source preview and separates future npm commands. The
  availability flag must be updated as part of actual publication.
- The release size/transport records are dated September samples, not fresh
  December builds, minimum footprint claims, or gameplay/frame-rate results.
- Snake is the small learning example. War Battles is work in progress.

# Verification

The site test checks JavaScript/npm positioning, absence of migration copy,
runtime and preview boundaries, navigation targets, syntax highlighting,
screenshots, release evidence and deployment integration. The prior public
migration guide was deleted at the user's direction. Browser review checked
desktop and 390px layouts, setup navigation and disclosures; corrected code
column sizing and decorative overflow. Existing screenshots and measurement
inputs remain unchanged. This is a copy/layout change, not new runtime evidence.
