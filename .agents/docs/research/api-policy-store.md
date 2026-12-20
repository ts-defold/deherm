---
type: Research
title: The API policy artifact and its content-addressed static site
description: The per-namespace policy subtrees derived for the pinned Defold revision, the emitted v1 site, the CI that publishes it, and the determinism boundaries that remain.
tags: [policy, cache, distribution, ci, reproducibility, toolchain]
status: verified
generated: { by: agent/legacy, at: 2026-09-18T00:00:00-04:00 }
sources:
  - id: layered-policy
    resource: ../decisions/layered-api-policy-cache.md
    title: Cache source-derived API policies in layers, keyed by content hash
    author: project:deherm
  - id: api-source-resolution
    resource: ../decisions/api-source-resolution.md
    title: Resolve API ground truth from the exact Defold engine SHA
    author: project:deherm
  - id: defold-sdk-py
    resource: https://github.com/defold/defold/blob/7f0f554f41f9dce1e0ddff99bf08200657d1ee05/build_tools/sdk.py
    title: Defold toolchain pins
    author: team:defold
---

# What exists now

The policy the layered-cache decision describes is a real artifact. It is
derived by `scripts/generate-api-policy.mjs` from state that was already
generated - the script API IR, the dmSDK IR, the route availability profiles,
the source-derived Lua registration surface and the resource declaration schema
- plus one thing nothing previously read into a shippable form: the engine's own
toolchain pins from `build_tools/sdk.py`.

For the pinned revision `7f0f554f41f9dce1e0ddff99bf08200657d1ee05` the policy is
**194 subtrees - 52 namespaces plus content-addressed shared, toolchain,
compiler-document, SDK-source, and revision-output objects - in 25,078,691
bytes**, under policy root
`9bdb93d38e59a76a5b0e529e0828841bf40ab8c60c43291a06f1492839732ec1`.

`@compiler` is now a 67,380-byte versioned manifest. Its 20 semantic documents,
28 SDK entries, and 118 revision outputs are separate content-addressed objects,
so they can be shared and the manifest can eventually drive lazy fetching. The
installed compiler locally renders sixteen SDK files and twelve revision
outputs from authenticated facts and records their local hashes; producer
hashes do not constrain package-owned rendering. In this historical cut,
12 SDK files and 106 revision outputs remained
visibly tagged authenticated compatibility sources. The 17,792,680-byte
lowering plan is already reconstructed from 2,689,701 bytes of authenticated
recipe facts. This split fixes the ownership and object-size boundary, but not
total transfer cost: the remaining compatibility sources and redundant
semantic IR must continue moving behind compact facts and package emitters.

The intended policy/package dependency points in one direction. Policy objects carry all
Defold-defined vocabulary and the exact recipe data selected from it. The npm
package carries reusable parsers, recipe interpreters, emitters, and runtime
shapes. Each index entry advertises the minimum package version and exact
realizer capabilities needed, allowing the CLI to reject an old installation
before downloading the large root/object closure. Ordinary new Defold revisions
therefore publish policy only; they do not require an npm release.

The npm payload now enforces that boundary against the actual `npm pack`
inventory. The measured package is 492,793 packed bytes / 2,034,929 unpacked
bytes across 185 files, with no policy store, generated Defold SDK/ABI surface,
or `.a`/`.lib` archive. Platform archives are selected by the authenticated
release mapping, downloaded on demand, and cached per user.

# The structure is the decision

The root hashes subtrees; it is not a blob with a hash on it. That is what makes
storage additive across engine revisions, and it had to be decided before the
first policy was written rather than recovered afterwards with a delta format.

| Subtree kind | Key | Contents |
| --- | --- | --- |
| namespace | `gui`, `go`, `dlib`, … | that namespace's declared script routes and types, its source-derived registration record for every engine target, its dmSDK declarations, and its route availability under each build profile |
| shared | `@shared` | what no single namespace owns: global types (`hash`, `url`, `vector3`), lifecycle callback shapes, dmSDK opaque and unresolved types, the resource declaration schema, and every parser refusal, which is attributed to a C file rather than to a namespace |
| profiles | `@profiles` | the cross-namespace profile and feature definitions, the handshake contract, and the recipe for rebuilding the revision-keyed catalog digest |
| toolchain | `@toolchain` | Defold's own pins, under Defold's own symbol names |
| compiler manifest | `@compiler` | Versioned document/SDK manifests, recipe capabilities, input relationships, digests, and authenticated object references |
| compiler document | `@compiler:document:<name>` | One revision-derived semantic or transition document referenced by the compiler manifest |
| compatibility source | `@compiler:sdk:<path>` | One temporary authenticated TypeScript source snapshot whose compiler emitter has not yet been extracted |

Namespace attribution is structural, never a name list: a script route takes the
first segment of its Lua module path, a declared type is attributed to a module
only when that module exists in the surface (so `hash` and `on_input.action` go
to `@shared` rather than inventing a namespace), and a dmSDK declaration takes
the directory under `dmsdk/` that its public header lives in. A declaration with
no `dmsdk/<namespace>/` header is a hard failure, not a guess.

`<globals>` is deliberately **not** a subtree key. It is the registration
parser's marker for a Lua name registered outside any module - not a namespace,
and not even a legal Lua identifier. `_G` is kept, because the global table is a
real scope the base library registers into.

# Two rules that keep the sharing property true

**No policy object may carry the Defold revision.** If it did, every revision
would produce a distinct root and "many shas point at one policy" would quietly
stop holding. `assertNoRevisionLeak` refuses a derivation whose root or any
object contains the revision string, and it found a real leak the first time it
ran: the route profiles' `runtimeHandshake` carries `defoldRevision` and
`catalogSha256`, both keyed to the revision.

Those two fields are therefore stripped and reconstituted at resolution time.
Nothing is lost, and this is checked rather than claimed:
`scripts/check-policy-site-resolution.mjs` rebuilds the handshake for
`default-legacy-bullet` from the policy plus the revision the consumer already
resolved, and compares every field against the generated profile.

**Only engine targets belong in a Defold revision's policy.** The registration
surface also carries `extension-defold-xmath` and `extension-defold-astar`;
folding them in would make the engine policy a function of which extensions this
checkout happened to have. Those are layer-1/layer-2 policies keyed by their own
content hash.

# Defold's pins, read and never restated

`@toolchain` carries 28 symbols under the engine's own names - `VERSION_XCODE`,
`VERSION_IPHONEOS_MIN`, `VERSION_MACOSX_MIN`, `ANDROID_NDK_VERSION`,
`ANDROID_NDK_API_VERSION`, `ANDROID_TARGET_API_LEVEL`,
`ANDROID_BUILD_TOOLS_VERSION`, `VERSION_LINUX_CLANG`, `VERSION_WINDOWS_SDK`,
`VERSION_WINDOWS_MSVC`, `VISUAL_STUDIO_VERSION`, `EMSCRIPTEN_VERSION_STR` and
the `PACKAGES_*` compositions the engine derives from them - alongside the
platform keys `share/extender/build_input.yml` declares. Keeping Defold's
spelling is the point: renaming a pin into our vocabulary is the first step
towards owning it.

A symbol that moves out of `sdk.py`, or whose right-hand side is a shape the
reader does not understand, is a hard failure rather than a silently missing
pin.

**The reconciliation, recorded as the task asked.** `upstream.lock` does not
carry a symbol named `EMSCRIPTEN_VERSION`; it carries **`EMSDK_VERSION=4.0.6`**,
which is the same restatement under a different name. The generator compares
both spellings against `EMSCRIPTEN_VERSION_STR` and refuses to derive a policy
when they disagree, because an HTML5 build against a different Emscripten than
the engine's own is an ABI mismatch nobody discovers until the link. At this
revision they agree - `4.0.6` - and the agreement is recorded in
`packages/bindings/generated/defold-api-policy.json` rather than assumed.

# The emitted site

```
<base>/v1/index/<defold-sha>.json    -> { policyRoot, generator }
<base>/v1/policy/<root-hash>.json    -> names its subtrees
<base>/v1/object/<subtree-hash>.json -> one namespace's surface
```

* **Nothing at a root-level segment.** `readSiteConfig` refuses a base whose URL
  has no path segment unless `pathPrefix` supplies one, so `/v1/index/…` can
  never land at the root of a shared organisation domain.
* **The base is data.** `packages/bindings/policy-site.json` is configuration,
  not generated state, and the base it declares is written into the index the
  site serves. The end-to-end check deliberately publishes under a *different*
  base than the configured one and resolves against it, which is the claim that
  relocation is an edit rather than a release.
* **The schema version is in the path**, so a `v2` layout can be published
  alongside `v1` during a migration.

The store is committed under `packages/bindings/generated/policy/`, so the site
builds from a clean checkout with no Defold source, no clang and no network.
The npm package ships only `packages/bindings/policy-site.json`, the
revision-neutral publication locator; it ships no policy, revision index, or
generated surface.

# What was proven rather than asserted

| Property | How |
| --- | --- |
| Deriving the same revision twice produces identical hashes | `tests/api-policy.test.mjs`; and a clean-store regeneration produced a byte-identical tree (`diff -r` clean, 57 files written on the first run, 0 on the second) |
| Two inputs differing in one namespace share every other subtree | a fixture whose `gui` routes change moves `gui` and the root, leaves every other subtree hash equal, and contributes exactly one new object |
| A generator revision change moves the root but no subtree | so a stale parser is detectable without invalidating shared objects |
| A consumer resolves sha -> index -> policy -> objects and verifies each object against its path | `scripts/check-policy-site-resolution.mjs` over HTTP against a served copy, using only the base and path templates carried in the index |
| Self-verification actually verifies | the same check serves a tampered object at a valid path and requires the resolution to fail |
| The site builds from a clean checkout | the emitter reads only committed bytes; `--check` first refuses a store with a dangling reference or an unreferenced object |

# CI

`.github/workflows/policy.yml` owns discovery, derivation, cross-host parity,
real-engine evidence, publication, and the post-publication consumer smoke in
one visible graph. The smoke waits for the public Pages manifest to contain the
exact derived roots, resolves and hashes the public objects, then scaffolds,
generates, and typechecks a clean project. It reads
`https://d.defold.com/<channel>/info.json` for the tracked channels each day. A
channel whose sha is already indexed derives and publishes **nothing**. A new
sha is pinned in a scratch workspace with the digests the immutable archive
actually served, derived, verified as far as the available harness permits, and
published directly to `deherm-policy-site`. Generator changes are reviewed in
pull requests; an authoritative Defold revision does not wait in a review queue.

# Open boundaries

* **The dmSDK declaration parse is target-neutral but still compiler-sensitive.**
  Its target triple, sysroot, predefines, checkout-path normalization, and
  cross-host byte parity are explicit and tested. Pinning the exact Clang binary
  would further narrow the trust boundary; until then Linux, macOS, and Windows
  must reproduce the canonical bytes before publication.
* **Layers 1 and 2 are not built.** This is layer 0 only: one engine revision's
  surface. Extension policies keyed by archive content hash, and the Murmur2-64A
  cache keys that decide whether to reparse, remain future work.
* **A policy is source-derived evidence about a declared surface.** It does not
  establish that a registered function behaves as its C body suggests. Runtime
  conformance remains the headless engine harness's job.
