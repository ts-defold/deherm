---
type: Architecture Decision
title: Materialize revision surfaces from policy plus the installed compiler
description: Defines the immutable compiler/runtime boundary, revision policy facts, project outputs, and the clean-machine reconstruction proof.
tags: [decision, generator, policy, compiler, sdk, distribution]
status: accepted
generated:
  by: process:codex
  at: 2026-12-20T03:36:31Z
---

# Decision

`deherm policy` must do more than cache metadata. After authenticating a
revision's content-addressed objects it materializes the complete revision-keyed
surface consumed by `deherm generate`. A remote machine needs the npm package,
the published policy, and its own project/extensions. It does not need a Defold
source checkout, `ref-doc.zip`, or a previously generated SDK tree.

# Ownership boundary

| Installed npm package | Defold-revision policy | Project generation |
| --- | --- | --- |
| Parsers, policy schemas, generic identifier-safety rules, stable binding-identity algorithms, type/lowering recipe interpreters, code emitters, runtime templates, arena/scratch/callback/handle implementations, CLI/cache logic | Every fact defined by Defold: script and dmSDK declarations/docs, raw and public names, namespaces, semantic type vocabulary, registered routes, profile availability, source-backed semantic verdicts, deprecation/removal status, revision ABI/layout facts, and the recipe selections/parameters those facts require | Extension IR, selected target/profile, reachability plan, component proxies, extension bindings, emitted SDK/glue and final bundle |

The boundary is algorithm versus result. “Generate a borrowed-handle table” is
package code. The handle kinds and routes at one Defold revision are policy
data. Generic arena code is package code. The contracts using that arena are
policy data. Generated TypeScript, C++, and JavaScript are outputs. A package
emitter may know how to render a generic scalar, pointer, span, callback, or
borrowed-handle recipe. It must not contain a list of Defold module names, type
spellings, route names, context names, or rename decisions that can change when
Defold changes. Those are policy data even when they appear stable today.

## Optimization objective

Policy migration optimizes **complexity, maintainability, and revision
resilience**. Transfer size and object count are diagnostics, not the goal. A
migration is an improvement only when it reduces authoritative
representations or ownership seams, moves reusable algorithms behind
composable compiler contracts, and lets a previously unseen Defold revision be
classified from source-derived structure without a package release.

The project therefore rejects a smaller representation when it merely
compresses, tokenizes, or relabels generated output; adds a parallel emitter or
recipe dialect; embeds Defold names or route allowlists in the package; or
requires package changes for ordinary version-to-version data movement. A new
package capability is justified only by a genuinely new semantic construct the
installed compiler cannot express. Specialized fast paths and the universal
fallback remain projections of the same authoritative facts, not separately
maintained surfaces.

Simplicity must not flatten specialized routes into a slower generic path.
Every migration preserves the selected lowering family, emitted ABI, bounded
scratch/frame profile, warmed allocation behavior, tree-shaking boundary, and
runtime semantics for the same policy facts. Representative hot-path
benchmarks are compared before and after when emitter or dispatch code changes;
an unexplained regression is a failed migration even when the implementation
has fewer lines or the policy has fewer bytes. Optimization selection should
become more structural and composable, not less capable.

Each accepted migration must preserve old-policy input/ABI compatibility and
review intentional changes to local output fixtures while reporting separately: removed ownership seams,
new or removed compiler concepts, revision-specific exceptions, policy
transfer bytes, realized bytes, and npm payload bytes. The first three decide
whether the design improved; route-selection parity, allocation/frame evidence,
and relevant benchmarks prevent performance regressions; the byte measurements
catch distribution regressions and guide priority.

`scripts/policy-surface.mjs` is the single transport manifest for the complete
revision-derived checkout surface. Derivation fingerprinting imports the same
manifest used by CI to pack, install, and selectively extract the artifact
target registry. Archive members are rejected unless they are beneath a
declared path, and full installation removes the replaceable generated roots
before extraction. Adding a revision-defined output therefore requires one
manifest edit rather than synchronized shell lists in every consumer job.

# Realizer compatibility contract

Every published index entry and its authenticated policy root carry the same
realizer contract:

```json
{
  "minimumPackageVersion": "0.0.0",
  "requiredCapabilities": [
    "policy.compiler-surface.v1",
    "sdk.dmsdk.render.v1",
    "sdk.script.render.v1"
  ]
}
```

The small revision index is checked before the policy root or any subtree is
downloaded. If the installed `@ts-defold/deherm` is too old, or lacks a named
capability, the CLI stops with the installed version, required version, missing
capabilities, and an explicit package-upgrade command. After fetching the root,
the CLI requires its contract to exactly match the index; this prevents a
mutable index from weakening an authenticated policy requirement.

This is the release boundary:

* A normal Defold release changes policy data only. Nightly derivation publishes
  its new index/root/objects and every already-capable npm package can realize
  it without an npm release.
* An npm release is needed only when Defold exposes a construct the installed
  realizer cannot express, or when the generic compiler/runtime is improved.
  The new policy names that capability and raises its minimum package version.
* Capability identifiers are monotonic implementation contracts, not Defold
  version labels. They describe machinery such as a schema reader or lowering
  recipe family and never encode route, namespace, or type names.

A recipe identifier defines its input schema and semantic/ABI contract, not
one compiler implementation's output bytes. Compatible emitter fixes and
optimizations apply to existing published policies without republishing them or
preserving old buggy emitters. A new capability is needed for a genuinely new
input/ABI construct, not changed formatting, generated symbol allocation or a
correctness fix that preserves the recipe contract. Compatibility tests exercise
unchanged historical policy graphs through the installed compiler and verify
both the generated contracts and locally recorded output integrity.

Pinned host compilers and native Hermes libraries are a separate distributable
class. They never ship inside the npm package. Target-generated native config
such as `libhermesvm-config.h` belongs to the same archive as the library it
describes and is equally forbidden from the npm package. The CLI resolves the
matching host or Defold bundle-target archive from the release mapping
published beside the policy, downloads only that archive, and keeps it in the
platform-native per-user déherm cache. They are toolchain artifacts rather than
Defold API policy.

# Distribution boundary enforcement

`scripts/check-package-revision-boundary.mjs` inspects the file inventory npm
would actually pack, rather than inferring publication from workspace layout.
It also accepts an injected npm-inventory fixture so every classification can
be tested without changing the release manifest. A failure is one JSON report
whose `forbidden` object groups bundled policy/index objects, generated binding
IR and SDK/ABI output, legacy fixed module declarations, reviewed overrides and
probes, and revision-generated native, Static-Hermes, and web output.

Generated-looking files are not stable merely because their names have existed
for several releases. Exceptions are exact paths with package-side input
provenance. The dmSDK universal static-frame header, source, and Static-Hermes
transport are byte-reproduced from the compiler-owned bounded-frame emitter;
the empty project build-config skeleton and compiler/runtime component
capability header name their non-policy generators. An adjacent or newly named
`generated_*` file fails classification until equivalent provenance is added.
Generic compiler/CLI sources, runtime templates, and separately classified
toolchain assets remain package-owned, but those directory classifications are
evaluated only after all revision-output rules.

The repository's root `tsconfig.json` deliberately maps `@ts-defold/deherm`
and its generated module subpaths to the checkout's materialized SDK entry.
That alias exists only for source-checkout tests and examples. The published
package export remains the revision-neutral `package.ts`; consumer projects
receive revision modules through their generated `@deherm/project` surface.

The boundary check also parses the actual public runtime graph with the
package's JS/TS bundler. Every `exports` target and binary is an entrypoint; a
relative input that exists in the checkout but is absent from npm's inventory
is therefore a hard failure, as is any graph edge into `packages/generator/`
or `scripts/lib/`. The gate reads the exact `DEFOLD_REV` identity from
`upstream.lock` and rejects that exact byte sequence anywhere in the packed
files. The same gate rejects the 12-character display form and Base64 of the
20-byte revision identity, so shortening or binary serialization cannot turn a
revision-derived fact into package machinery. On 2026-09-24 the measured tarball contained 214 files; its 14 public
entrypoints reached 87 local runtime inputs, with zero omitted inputs, zero
repository policy-production inputs, and zero files containing the pinned
Defold revision.

The script and dmSDK SDK boundaries are physically split as well. The packed
`packages/compiler/src/sdk/*-sdk.mjs` modules export only deterministic
IR/model-to-source emitters. Archive parsing, checked-repository paths,
reviewed overrides, generated-file writes, and generator runners live in the
private `packages/generator/src/sdk/` modules used by repository command shims.
The inventory classifier gives those emitters an exact stable class, rejects
the private generator tree, and now fails when any packed path is unclassified;
package metadata and binaries are positive classes rather than implicit
exceptions. The focused export-shape test prevents a repository runner from
silently returning to the packed emitter modules.

# Current executable cut

The authenticated `@compiler` subtree is now a **65,901-byte manifest**, not a
21 MB container. It references 49 independently content-addressed semantic or
compact recipe-fact documents, a 28-entry SDK manifest, and a 113-entry
revision-output manifest. Every SDK and revision output is package-rendered;
the current manifests contain zero compatibility-source entries.
This keeps each object shareable without pretending the referenced facts have
disappeared. The current 105 content-addressed subtree files occupy 21,421,625
bytes; with the authenticated 13,637-byte root, the reachable graph is
21,435,262 bytes. The mutable 5,742-byte revision index is measured separately,
bringing the published store slice to 21,441,004 bytes.
The 17,778,740-byte canonical lowering plan is already rebuilt locally from a
2,682,082-byte authenticated recipe-facts object. The materialized document set
contains the 49 authenticated documents plus three derived products: the
lowering plan, its sentinel, and the dmSDK universal catalog.

Schema-2 materialized surfaces authenticate policy-derived IR descriptor entries
against the authenticated `@compiler` document manifest and its
content-addressed object subtree, after separately checking the mutable
descriptor hash. The two lowering-plan outputs are the explicit derived
exception: package code regenerates them from the manifest's authenticated
recipe-facts entry. A route profile whose `defaultProfileId` was changed and
whose descriptor hash was edited to match is rejected as “not authenticated by
policy”. The focused materialization/client suite passes 16/16, and
`pnpm check:knowledge` passes its 15 OKF tests.

`packages/compiler/src/policy-surface-materializer.mjs` owns the public
realization contract. It restores the selected revision, resolves and validates
the manifest's authenticated references, regenerates all 28 script and dmSDK
TypeScript files and all 113 repository outputs from semantic documents or
compact manifest facts, records their actual local SHA-256 values, and writes a
revision-keyed `surface.json` descriptor. The repository generator owns
extraction, semantic selection, and policy production; it no longer owns the
public materialization contract. Legacy compatibility-source records remain a
supported v1 input mode, but current policies do not emit them.

Current output realization uses 34 composable family recipe concepts for all
113 files. The eleven outputs that formerly used the generic
`output.stable-template.render.v1` dialect now use their borrowed-handle,
C-string/value, enum/value, named-scalar, scalar, or scratch-scalar-out family
emitter. The legacy capability remains only as a v1 decoder that delegates a
known path to its current owning family; it contains no parallel template body.
Repository generator scripts call the same package emitters, so the duplicated
module, Lua-bridge, universal-JSI, vmath, and URL renderers are gone rather than
retained as circular test oracles.

## Cache reopen authentication

A cached `surface.json` is a local realization receipt. The authenticated
policy defines the input facts, allowed output inventory and recipes. The
installed compiler defines rendered bytes. Reopening checks that inventory,
compiler implementation identity and actual output digests against the local
receipt; it never compares rendered bytes with a historical producer digest.
Compatibility-source copies remain authenticated against their policy digest.
Explicit verification detects accidental generated-file edits; generated files
are replaced rather than treated as user-authored inputs.

The materialized IR retains the authenticated lowering-recipe facts. On every
cache reopen, package compiler code regenerates the lowering plan and sentinel
from those facts and compares the exact bytes. Toolchain facts are likewise
revision-abstracted, resealed, and compared with the policy root's
`@toolchain` object identity. Negative tests cover self-consistent descriptor
forgeries for SDK sources, repository outputs, toolchain facts, and both
lowering products. The focused materializer suite passes 4/4 and the broader
policy, hydration, revision, package-smoke, and materialization suite passes
100/100.

Realized surfaces are immutable directories below
`surfaces/<revision>/r/<realization-prefix>`. The 32-hex path component is a
local 128-bit addressing prefix; the descriptor retains the full 256-bit
identity, and readers recompute and compare that full identity before accepting
the directory. The shorter internal name keeps the measured default Windows
surface path below the classic path limit without weakening authenticated
identity checks.

The realization identity binds the authenticated policy root, policy generator
identity, installed package version, required capability set, and artifact
options. Materialization writes a unique short staging sibling, then atomically
renames the complete directory; only afterward does an atomically replaced
`current.json` select it for that revision. Concurrent writers authenticate and
reuse an identical winner, but never overwrite it. Dead-process staging
directories older than six hours are reclaimed across identities before a
retry. The age guard prevents a PID-namespace disagreement on a shared cache
from deleting a live writer. A replacement policy or artifact mapping publishes
a new sibling while the prior realization remains intact.

Cache reopening still performs full content authentication: immutable placement
prevents mixed publication, but is not treated as proof that local bytes were
not corrupted. If an existing immutable directory fails that same verifier, it
is atomically quarantined under `.bad-*` and rebuilt through staging. This makes
`deherm policy` a recovery path again without ever repairing or deleting an
immutable directory in place. The real-content test concurrently publishes one
policy through both writers, verifies the winning directory, reclaims an
abandoned stage, corrupts a generated SDK file, and proves the retry quarantines
and reconstructs the authenticated surface.

Bounded maintenance is explicit and report-first. `deherm cache` performs a
dry run that reports the whole cache size, managed-surface size, selected full
identities, retained identities and reasons, quarantine reasons, planned paths,
and reclaimable bytes. `deherm cache --apply` recomputes that same plan and then
deletes only its listed paths. Per revision it retains the selected realization,
every realization named by a live project marker, the two most recently
selected rollback realizations, and the newest quarantine. Selection history
uses a lock-serialized integer generation; pre-history entries use directory
mtime with full identity as a deterministic tie-breaker. Rollback and quarantine
windows are explicit non-negative CLI options.

Project generation writes a matching marker in the project and a hashed
reference record in the user cache. A reference is live only while
`game.project` and the exact matching project marker still exist; a registry
record alone never pins data forever. Realization descriptors supply full
identities for inventory. A prefix-named directory with no matching descriptor
or a symlink is reported as blocked and is never deleted automatically.

`current.json` selection is serialized by a portable directory lock rather
than platform-specific advisory locking. An online writer re-fetches and
compares the mutable publication entry while holding the lock, so a process
that materialized an older policy/artifact identity cannot overwrite a newer
selection. An offline writer may initialize an absent pointer or reuse an
identical pointer, but cannot replace a different current selection. For equal
policy and artifact identities, an older package version likewise cannot
replace a newer compiler realization. None of these pointer rules authenticate
a surface; every reader still recomputes the complete identity and verifies all
content. Windows `EPERM`, `EACCES`, `EBUSY`, and `ENOTEMPTY` outcomes during
quarantine or reclamation become retryable, path-specific diagnostics and leave
the immutable directory untouched.

The cache-lifecycle contract is executed by the policy workflow's existing
Linux, macOS, and Windows host-parity matrix. Deterministic fault injection
covers Windows sharing-violation refusal, while executing the complete suite on
all three hosts proves that retention planning, directory locking, pointer
coordination, and cleanup are portable before publication can proceed.

## Compiler document inventory

The manifest references these revision-derived semantic, recipe, and evidence
documents. “Copied” means the consumer materializes the authenticated document
unchanged; it does not mean generated source is copied, and it is not a second
authority for any emitted file. Further normalization in this table is a policy
transfer optimization, not compatibility-source debt or a prerequisite for a
routine Defold revision.

| Document | Compact bytes | Current role | Required steady-state change |
| --- | ---: | --- | --- |
| `defold-binding-lowering-recipe-facts.json` | 2,682,082 | normalized source-derived lowering selections | package emitter rebuilds the plan byte-for-byte |
| `defold-dmsdk-universal-recipe-facts.json` | 1,059,425 | losslessly interned source-derived catalog facts | package emitter reconstructs `defold-dmsdk-universal-bindings.json` byte-for-byte |
| `defold-sdk-ir.json` | 2,706,350 | source-derived dmSDK semantics | retain as policy facts or normalize without loss |
| `defold-dmsdk-sdk-documentation.json` | 31,615 | source-derived dmSDK notes and deprecations | retain as policy facts; documentation must not enter runtime ABI identity |
| `defold-script-api-ir.json` | 1,350,464 | source-derived script semantics | retain as policy facts or normalize without loss |
| `defold-script-sdk-documentation.json` | 452 | source-derived script deprecations | retain as policy facts; documentation must not enter runtime ABI identity |
| `defold-script-route-availability-profiles.json` | 1,221,105 | copied derived profile product | rebuild from profile facts |
| `defold-script-handle-lowering.json` | 773,592 | emitter consumes only `handleKinds` | retain the 12,350-byte fact slice; rebuild the rest |
| `defold-script-api-accounting.json` | 742,371 | copied evidence report | keep in evidence/reporting, not realization input |
| `defold-script-universal-value-bindings.json` | 564,298 | copied recipe catalog | normalize and emit locally |
| `defold-dmsdk-scalar-thunks.json` | 80,331 | copied recipe catalog | normalize and emit locally |
| `defold-script-scalar-dispatch.json` | 50,068 | copied dispatch product | rebuild from route facts |
| `defold-value-layouts.json` | 8,074 | ABI/layout facts | retain as policy facts |
| `defold-component-proxy-contract.json` | 3,288 | lifecycle, proxy suffix, property, and resource facts | retain as policy facts; package owns only lowering recipes |

The lowering-plan cut replaces a 10,507,488-byte authenticated copy of the
derived aggregate with the 2,560,034-byte recipe-fact object above, a reduction
of 7,947,454 policy bytes (75.64%). The frozen old-pipeline plan itself is
16,750,538 pretty-printed bytes. `@deherm/compiler` owns the
`policy.compiler-document.binding-lowering-plan.v1` interpreter: it expands the
interned strings and object shapes, restores the historical property order, and
recreates those plan bytes exactly. The policy no longer contains either the
plan document or its checkout cache sentinel. Materialization creates both;
the sentinel key covers the package emitter bytes, source input hashes, and
source input paths, so an unchanged policy/compiler pair writes nothing while
an emitter or input-identity change gets a different key.

The dmSDK universal catalog uses the same lossless, schema-driven boundary.
Its 3,489,572-byte canonical policy object became a 1,059,425-byte facts object,
a 2,430,147-byte (69.64%) reduction. The package interpreter restores strings,
object shapes, property order, and every revision fact, then reproduces the
5,696,531-byte pretty-printed compiler document byte-for-byte. No Defold-defined
declaration, symbol, ABI, target, lowering, or public-SDK fact moved into npm.
The reconstructed catalog also renders the two largest dmSDK universal revision
outputs locally: the native runtime table and browser direct-memory library.

The existing twenty SDK renderers consume the two primary IR documents, two
small documentation augmentations, the handle-lowering report, and the
script/dmSDK universal recipe catalogs. The documentation augmentations are
keyed by the same declaration IDs as the runtime IR and carry SDK-only fields:
TSDoc, deprecation, and semantic TypeScript parameter projections. Keeping
them separate prevents an upstream prose change
from invalidating bridge descriptors or runtime evidence while still making a
policy-only client reproduce the exact SDK bytes and manifest digest. Six
support emitters now live in `packages/compiler/src/sdk/support-sdk.mjs`:
script handle-lowering types, script universal-value metadata, dmSDK universal
metadata, the dmSDK browser arena, script browser-target support, and dmSDK
scalar wrappers. That measured cut—not an assumption
about the old 21 MB blob—shows that the current locally rendered SDK can be
driven entirely by semantic documents already present in the policy. The other documents remain available because
`deherm generate` still consumes them; deleting them before their local recipe
emitters exist would create a smaller policy that cannot build a game.

Compact manifest recipes replace SDK source snapshots for the scalar,
borrowed-handle, C-string/value, enum/value, scratch-scalar-out, and named-scalar
dmSDK families as well as every script support file. In particular,
`dmsdk/named-scalar.ts` carries only the emitted declaration count,
`script/url-target-support.ts` carries the route count and three target states,
and `script/value-target-support.ts` carries only browser-blocked route IDs.
The callback, copied-value, dynamic-value, fixed-tuple, opaque-record, overload,
table-record, and value-tail script families now carry compact source-derived
recipe facts and use package-owned emitters. The Lua bridge likewise consumes a
policy fact projected from the selected revision's Lua compatibility schema;
the packed compiler owns only the renderer and does not embed Defold function
names or signatures.

Script binary-parameter typing is a semantic SDK fact, not a reward for a
selected value-tail optimization. The per-revision SDK documentation recipe
records the validated parameter index, name, byte carrier, and hover note. The
materializer applies that fact even when the optimized Lua route withdraws and
the universal route remains. It validates the recorded parameter against the
source-derived IR before rendering, and retains the value-tail document as a
compatibility fallback for older published policies. A historical 1.13.1
derivation exposed this seam: the old generator emitted `gui.set_texture_data`
with a byte buffer, but policy realization had rendered it as a string after
the optimization withdrew. The repaired historical policy materialized and
compiled with the same package.

Thirteen compact dmSDK family documents occupy 110,989 authenticated policy
bytes. Package-owned emitters reconstruct scalar, named-scalar, enum/value,
C-string/value, borrowed-handle, scratch-scalar-out, fixed-digest, Base64,
ASTC, XTEA, hash-span, hash-state, and arena-C-string outputs from those facts.
The renderer never reselects a route: selection remains source-derived policy
data, while the package owns the stable spelling of the selected ABI. Frozen
byte equality, native exact-call tests, sanitizer runs, bounds/reentrancy gates,
and warmed zero-allocation assertions therefore remain separate evidence for
the same unchanged runtime shapes.

`revision-output-emitter.mjs` is the exact package-owned output inventory. It
selects immutable recipes for all 113 outputs, including zero-input JSI/Static
Hermes templates and fact-driven universal, scalar, enum, value, handle,
bounded-span, hash-state, arena-C-string, scratch-output, generated-module,
Lua-bridge, typed-native, URL, vmath, and script families. Each recipe names
only its authenticated semantic fact documents. The materializer does not infer
stability from coincidentally unchanged bytes.

# The SDK manifest

`@compiler.sdk` is a versioned `deherm.policy.sdk-manifest`. Its `entries` map
is keyed by a confined POSIX-relative `.ts` output path. Each entry carries:

* `mode`: `render-and-verify` or the temporary
  `authenticated-compatibility-source` migration mode;
* `sha256`: required only for authenticated compatibility-source copies;
  legacy rendered-output hashes are ignored as historical producer observations;
* `recipe`: the exact package capability that realizes the entry;
* `inputs`: the compiler-document names consumed by a local renderer; and
* `recipeInput`: optional compact revision facts for a local renderer; and
* `sourceObject` only for a compatibility source, naming its independently
  authenticated policy object.

The companion compiler-document manifest maps each confined `.json` name to
one authenticated object and repeats the selected recipe. The materializer
rejects unsafe paths, absent objects, kind/name mismatches, unknown recipes,
stale parallel recipe entries, undeclared inputs, source objects on locally
rendered files, and corrupted authenticated input/source-copy digests. `assertNoRevisionLeak`
walks every sealed object, including both manifests and every referenced SDK
source. Policy production additionally requires snapshot digests to be
computed after replacing the Defold SHA with `${DEFOLD_REVISION}`, preventing a
revision-bearing source from leaking indirectly through its digest.

When an emitter intentionally changes output bytes, update generator-owned
checkout outputs and their reviewed fixtures through their owners. Do not
regenerate or republish historical policies to make that compiler work. New
policies omit rendered-output hashes entirely. Local realizations record the
actual generated hashes and are keyed by policy, package/compiler implementation
and options, so updating code rebuilds stale output once without downloading
Defold sources. Policy authentication still protects immutable facts and source
copies; it does not prescribe the installed compiler's emitted bytes.

# Proven properties

The policy workflow transports the whole revision-derived evidence surface to
parity, runtime, publication, and consumer jobs. That includes the generated
compiler recipe catalog under `packages/compiler/src/generated`, not only the
SDK IR and native glue. Downstream jobs delete the checkout copy before
extracting the surface. This is required because pairing a newly derived
`defold-sdk-ir.json` with the package checkout's older universal recipe catalog
is a mixed-revision state: generation succeeds, but exact-call verification
correctly reports a declaration with no recipe. The workflow regression test
requires both the archive member and the pre-extraction removal.

`tests/policy-surface-materializer.test.mjs` materializes into a fresh temporary
directory and compares all 28 SDK files against size/SHA-256 evidence captured
from a frozen checkout-backed source-pipeline golden. Normal generation never
rewrites that fixture. Some source-pipeline and materializer emitters are
shared, so this is a regression oracle for accidental byte drift, not an
implementation-independent equivalence proof. A deliberate semantic change first regenerates
`packages/sdk/src/generated` through the source pipeline and then runs
`scripts/capture-policy-surface-old-pipeline.mjs --update`; the capture command
has a check-only default and records the Defold revision plus an aggregate tree
digest. All 28 files (4,023,679 bytes) are locally rendered and the test asserts
that the current SDK manifest has zero compatibility-source records. A second
pass requires zero writes, proving keyed idempotence. The materializer invokes
no parser and reads no Defold checkout. The same test requires all 113 revision
outputs (1,964,163 bytes) to be package-rendered, to contain zero compatibility
sources, and to match the source pipeline byte for byte.

The `<5 MB` compiler-object budget is enforced; the current manifest is 65,901
bytes. This is a structural ownership and transfer boundary, not a claim that
all semantic policy data is small: the current authenticated root and its 105
reachable subtree files occupy 21,435,262 bytes. Issue
[#93](https://github.com/ts-defold/deherm/issues/93) is complete
only when the package checks, focused runtime evidence, documentation, signed
commit, and published branch all agree with this zero-snapshot inventory.

This proves policy-only realization for the pinned Defold revision and, through
the independent Defold 1.13.1 derivation described in
`revision-parametric-derivation.md`, for a second historical revision using the
same package/compiler implementation. The historical policy reconstructed all
28 SDK files and 118 revision outputs byte-for-byte and reconstructed its 20
non-sentinel semantic IR documents equivalently. Routine revision changes therefore stay on
the policy side of the boundary; an actually new recipe capability remains the
explicit condition that can require a package upgrade.

## Compiler updates and unchanged published policies

`policy.compiler-owned-outputs.v1` declares that rendered manifest entries carry
recipes and inputs, not producer-output digests. Older policies may still carry
those digests; readers ignore them for rendered code. Compatibility-source
copies remain authenticated byte copies. Input object and binary sidecar
integrity requirements are unchanged.

The local descriptor and realization identity include a compiler source digest.
It covers sorted package implementation modules, normalizes checkout newlines,
and excludes generated fixtures. It is computed once per process. Same-version
compiler changes therefore invalidate a materialization without rehashing all
outputs on every development ensure operation. Explicit verification checks the
local output inventory and digests. An unchanged policy does not need republishing
when a compatible compiler implementation changes.

`pnpm check:published-emitter-compatibility` downloads authenticated published
policy objects and materializes every indexed revision with the current package.
It neither regenerates policies nor downloads Defold sources/SDKs. This network
compatibility sweep complements the hermetic emitter-evolution regression and
source-evolution compile/exact-call corpus. Constant templates are independently
renderable without unrelated family recipe facts, including for historical policy
layouts. A genuinely new input-schema/ABI capability still requires an explicit
package upgrade; ordinary declaration or output-code changes do not.

## Build refresh after materialization

A compiler update can legitimately change the Static Hermes bridge while a
project still holds a compiled unit from its previous bridge. `deherm bundle`
refreshes selected generated native inputs before enforcing the Bob-input
freshness check. A changed unit source or target triggers the existing assembler;
an unchanged selected unit is reused. Native fast paths remain enabled.

The check uses the actual build projection. An absent or browser-excluded native
unit is not a required build artifact for that request. Explicit verification
without projection exclusions still reports stale copies. A selected unit that
fails to regenerate or verify still fails with the full artifact diagnostic;
the system does not relabel stale code as current. The regression changes source,
changes target, checks unchanged reuse, checks web exclusion and checks that
explicit verification continues to detect the stale native unit.

Hosted consumer smoke resolves the current authoritative stable channel once,
then generates and builds that exact revision on every matrix target. An old
alpha is not a permanent hosted-server fixture: staging can retire it. Historical
policy compatibility is checked by the independent unchanged-policy sweep,
without assuming a public service retains every historical toolchain. Explicit
caller SDK selections are never silently replaced.

## Standalone link closure follows generated ABI facts

CMake's standalone Hermes/Lua runtime has no complete Defold engine. Its enum
link stand-ins are generated in the build directory from the selected enum ABI
recipe facts, using the same signature renderer as the native wrapper header.
No handwritten symbol list is authoritative. A new source-derived enum entry,
overload, namespace or group therefore receives a corresponding link definition
automatically. The source file depends on its producer and recipe inputs.

These stand-ins abort if invoked: linking an unrelated standalone script test
is not evidence that the engine function executed. Generated exact-call twins
and real Defold builds provide their own execution evidence. The library shipped
inside Defold continues to compile the real generated per-module wrappers.

## Regression fixtures follow the same authority boundary

Historical review counts do not become required totals in tests. Evolution tests
assert the resulting source-derived route sets, preserved unaffected fast paths,
and changed availability. A report's count must still equal its own row count;
duplicate identities and mismatched ABI/provenance remain negative cases.

An instrumented probe program gets a new evidence marker automatically when its
semantics change. A prior capture stays comparable only when those semantics
match; generation is not refused to preserve the old capture identity. Focused
behavior fixtures supply their selected Lua function vocabulary as well as native
specializations, and count crossings observationally. They must work when a
specialization is declined. These fixtures test transport and mock-backend
behavior, independently of Defold's selected implementation semantics.
