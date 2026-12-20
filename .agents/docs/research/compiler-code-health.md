---
type: research
title: Compiler code health and bounded cleanup
description: Reproducible Fallow health and duplication audits, materializer phase cleanup, unchanged-policy equivalence and follow-up maintenance boundaries.
status: active
sources:
  - id: materializer
    resource: packages/compiler/src/policy-surface-materializer.mjs
    title: Compiler-owned policy materialization
  - id: tests
    resource: tests/policy-surface-materializer.test.mjs
    title: Materialization, verification, repair and compatibility contracts
  - id: configuration
    resource: .fallowrc.json
    title: Maintained-source audit discovery
  - id: followup
    resource: https://github.com/ts-defold/deherm/issues/153
    title: Remaining bounded complexity slices
generated:
  by: process:codex
  at: 2026-12-20T13:54:17Z
---

# Compiler code health and bounded cleanup

## Scope and tools

Run `pnpm audit:health` and `pnpm audit:duplication` from a contributor checkout.
They execute exact-pinned, signature-verified Fallow 3.13.0 through npm's local
execution cache. They add no production dependency. Reports are disposable JSON
under `.deherm/reports/`, outside the maintained source tree. Health exits nonzero
when findings exist; this is a manual advisory audit, not a new policy publication
or upstream-version acceptance gate. Inspect bounded projections of the reports,
not their full clone fragments or decision-point arrays.

The checked-in discovery configuration excludes generated bindings and browser
glue, downloaded upstreams, built output, art and staged example extensions.
The initial exploratory scan included copied/generated runtime files; discard
its repository totals. The corrected scan covers 588 source files and 12,800
functions; duplication covers 543 files and reports 113 clone groups (15.49% of
analyzed lines). These are observations of this checkout, not release thresholds.
Both maintained runtime sources and CLI templates stay visible. Example/tooling
code is labeled separately when choosing work; it is not automatically production
runtime overhead.

Fallow's coverage model here is `static_estimated`, not measured test coverage.
Do not interpret CRAP or its health score as a runtime-correctness certificate.
The tool supplies JavaScript/TypeScript cyclomatic/cognitive complexity, not
Halstead difficulty or C/C++ complexity. The engineering-style document referenced
by the external maintainability skill is still absent on this host; repository
instructions and the available review/test rubric apply.

## Accepted cleanup: materialization phases

The old entry point combined document validation, optional renderer selection,
file output, compatibility-source hashing, graph copies and receipt assembly.
It repeated the same conditional for each optional SDK renderer and maintained
recipe names separately from those callbacks.

The new representation places each independent renderer beside its recipe.
One selection loop invokes only render-mode entries. Named phases own document
preparation, SDK output, revision output, authenticated graph copies and artifact
projection. One output-record function owns revision canonicalization and
compatibility-source hashing; one writer records changed paths. The public
signature, source authority, local output receipts, filesystem protections and
legacy recipe support remain intact.

| Function or phase | Cyclomatic | Cognitive |
| --- | ---: | ---: |
| Previous `materializePolicySurface` | 99 | 89 |
| Current `materializePolicySurface` | 11 | 7 |
| `prepareSurfaceDocuments` | 21 | 19 |
| `renderSdkSources` | 6 | 3 |
| `materializeSdkOutputs` | 12 | 17 |
| `materializeRevisionOutputs` | 5 | 6 |
| `materializeAuthenticatedGraph` | 8 | 3 |
| `materializeArtifacts` | 4 | 3 |
| `realizedOutputRecord` | 3 | 2 |

The reduction is in repeated policy selection and mixed responsibilities, not
moving the same branches into unnamed callbacks. New callbacks perform one
independent renderer operation. All these phases satisfy the strict `<22`
cyclomatic/cognitive limits. Other existing functions do not; this is not a
claim of repository-wide compliance.

This is compiler-time cleanup. No engine dispatch or gameplay hot path changed,
and no emitted runtime bytes were changed to improve the score. A new compiler
code identity correctly selects a new local realization cache entry.

## Evidence

Before editing production code, captured per-file identities from the old
materializer for all 70 published policies. The cleaned materializer resolved the
same unchanged graphs, materialized and explicitly verified them. SDK, native
revision-output, IR, toolchain and policy-root identities matched the independent
before snapshot for every revision. Descriptor emitter identity is deliberately
excluded from this byte-equivalence assertion because compiler code changed.
No policy refresh or generated golden update was used to make the comparison
pass. The frozen old-pipeline fixture checks remain in the suite.

The aggregate freshness check subsequently detected that the local pinned policy
fixture still named the previous producer fingerprint: the producer source
registry includes the materializer implementation. An explicit old/new root
comparison proved all 105 fact subtrees unchanged and only `generator` different.
Regenerated this repository fixture through `generate:api-policy --prune`; this
is local producer-provenance bookkeeping, not a requirement to update any of
the 70 public graphs or to restore their old output digests.

The materializer suite passes 14 tests. Its new property alters one byte without
changing file length across SDK and native output paths. Explicit verification
must reject each edit; materialization must restore the exact original bytes,
write only that file, preserve the descriptor and verify successfully. A further
materialization must write nothing. Mandatory examples exercise both output
roots; replay with `FC_SEED`, `FC_RUNS` and `FC_PATH`. It passed before and after
the cleanup. This is an explicit verification test; it adds no per-output hashing
to the ordinary fast development path.

The 62 policy-client, policy-workflow and compiler-boundary tests also pass.
The retained npm archive from clean commit `009d05ea` also passed an isolated
installation against stable `6e41e89f` and published alpha `3869b5a3`: public
imports, scaffold, typecheck, generation verification, dev bundle, bundle
verification and release preparation for browser JavaScript and Linux Hermes
bytecode. This is pre-Bob preparation, not native linkage or a running game.
Current live alpha `37c615d0` returned index HTTP 404 during this proof; it was
not silently replaced by an older revision. The separate historical-alpha run
passed. Its publication/engine outcome belongs to the next policy workflow,
not to this installed-package result.

The complete `pnpm check` aggregate, formatting/lint and knowledge checks passed
after the local producer-provenance fixture refresh.
Existing CI for preceding commit `312674a7` is green, including
policy, release readiness, end-to-end, provenance and the publication-triggered
end-to-end follow-on; those results do not certify this subsequent cleanup.

## Rejected churn and next slices

Do not merge independent source-specification or ABI oracles just because a
clone detector finds similar mechanics. Do not remove compatibility input
checks, native bounds, error paths or fast-path evidence to lower a score.
Do not rewrite the entire Lua interpreter, CLI or lowering pipeline as part of
this materialization cleanup.

[Issue 153](https://github.com/ts-defold/deherm/issues/153) tracks the remaining
manifest-join, Lua interpretation, CLI lifecycle and browser-template ownership
slices. The exact runtime/template copies deserve a generation-time owner,
not extra per-call indirection. Each future slice needs a distinguishing
regression and the unchanged-policy/performance evidence appropriate to it.
