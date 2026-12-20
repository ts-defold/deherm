---
type: research
title: Binding fallback coverage and lowering properties
description: Source-driven fallback inventory, real SDK compilation and shrinking properties for new APIs, registration discovery, specialization withdrawal and Static Hermes routing.
status: active
sources:
  - id: audit
    resource: scripts/check-binding-fallback-coverage.mjs
    title: Source-derived fallback audit and SDK compilation
  - id: properties
    resource: tests/compiler-lowering-properties.test.mjs
    title: Replayable lowering and emitted bridge properties
  - id: fast-check
    resource: https://fast-check.dev/
    title: fast-check property testing
  - id: bombadil
    resource: https://github.com/antithesishq/bombadil
    title: Bombadil browser and terminal exploration
generated:
  by: process:codex
  at: 2026-12-20T05:28:03Z
---

# Binding fallback coverage and lowering properties

## Correction: historical output hashes are not compiler contracts

The December 18 policy/golden refresh did not establish compatibility with
unchanged published policies. December 19 reproduced the production mismatch
using one authenticated stable policy and both emitters. The accepted
[materialization contract](../decisions/policy-surface-materialization.md)
now separates authenticated source facts from locally rendered code. Regression
coverage deliberately preserves old producer hashes while updating the compiler;
it must pass without policy republication. The earlier refresh evidence below
is historical and is not a remedy for future emitter changes.

## Contract

Defold source defines the surface. Optimization proof selects an implementation;
losing that proof must retain the universal implementation and must not alter
unrelated specializations. A historical route count is not an upstream invariant.
Corrupt joins, missing generated recipes and invalid ABI contracts remain errors.

Fallback is selected before invoking the engine. An error after invocation must
never cause a second invocation through a different implementation. The native
adapter stops on execution errors; its GUI semantic-handle exception accepts only
the pre-invocation call-shape rejection. The typed Static Hermes bridge declines
unclaimed IDs, oversized argument lists and unsupported value graphs to its
captured JSI host before invoking its native frame.

## Synthetic upstream evolution and independent mutation oracles

`tests/native-extension-generator.test.mjs` now generates new C++ source APIs
with randomized namespaces, names, zero to six parameters, one to eight routes,
and signed integer, unsigned integer, floating-point and boolean ABI values.
It feeds real headers through the production parser and emitter, compiles the
production glue, links it to independent callees, and executes it. The oracle
is authored from the source specification, not the emitter's generated
verification twins. It checks exact callee identity, argument values/order,
result type/value and rejection before invocation for invalid arity/type.
Reordering declarations, adding whitespace and duplicate declarations must
preserve identities. Mandatory examples cover each scalar kind and both arity
endpoints; random cases vary the source surface without an inventory allowlist.

Four deliberate production-glue mutants must compile and exit with a detected
mismatch: wrong callee, swapped arguments, wrong result tag and missing dispatch
route. Compilation failure or a crash does not count as killing a mutant.
These are targeted fault-injection checks, not a claimed whole-program mutation
score.

`tests/lua-registration-surface.test.mjs` generates new modules and callbacks,
required/defaulted parameter slots and result types. Each specification is
interpreted through table, direct and finite closure-loop registrations with
both metatable and global-value captures. The expected names, callbacks, arity,
types and optionality come from the independent specification. Five source
mutants must be detected: missing registration, wrong callback, changed argument
type, changed requiredness and changed result type. This is parser/body-fact
evidence, not a claim of executing these synthetic Lua callbacks in Defold.

The initial property run shrank a real discovery defect to one zero-argument
callback capturing a global value. The interpreter omitted `lua_getglobal`'s
one-value push, so the closure incorrectly consumed the module table. Its
known Lua ABI stack effect is now modeled without guessing the pushed value's
type. Both global and metatable capture forms remain in every generated case.

Local validation passed the complete 24-test native/discovery suites, a second
seed (`20261220`) with 200 cases per source property, all nine targeted mutants,
the existing five lowering properties and 174 compiler-contract tests. The
pinned Lua registration check remains byte-identical.

The existing lowering properties remain responsible for withdrawing fast paths,
retaining universal routes and preserving unrelated optimized implementations.
The new source properties complement those checks; they do not replace them.
Both files already belong to the repository aggregate test groups. The policy
engine lane additionally runs 100 cases per property, using its workflow run
number as a changing seed and printing the replay settings. Rerunning the same
workflow preserves the seed. Use
`FC_SEED`, `FC_RUNS` and `FC_PATH` with a single selected property to replay or
expand a run; fast-check reports and shrinks the counterexample.

## Audit matrix

`pnpm check:binding-fallbacks` derives its inventory from the current lowering
inputs and universal catalog, rather than a fixed count or list of route names.
It requires one universal lane for every runtime lowering unit and materializes
the universal bypass for every selected dmSDK adapter. Families absent from the
canonical plan's specialization labels are still discovered through the actual
catalog's `preferredLowering` entries.

| Surface | Families audited | Universal path | Additional evidence |
| --- | --- | --- | --- |
| Script values | scalar, Defold values, fixed tuples, URL, value tail, overloads, table records | generated Lua stack/value dispatcher | Native universal C ABI execution; browser/Wasm callback execution |
| Script lifetimes | dynamic values, callbacks, semantic handles | universal descriptors plus the applicable runtime registry | Native lifecycle and teardown tests; callback drift regression |
| dmSDK values | scalar, named scalar, enum, C string, arena C string, scratch scalar output | usage-materialized C ABI provider | Every selected adapter's base wrapper compiled against its real SDK |
| dmSDK spans | fixed digest, Base64, XTEA, ASTC, hash span, hash state | usage-materialized C ABI provider | Same all-adapter SDK compile |
| Planning diagnostics | borrowed-handle and arena-span candidates/blockers | universal recipe retained | Inventory/recipe checks; not a claim that every candidate has a concrete fast wrapper |
| Compile-time projections | properties, resource declarations, timer facade | separate compiler/module implementation | Explicitly listed in the report; no fictitious runtime fallback |

At the pinned `7f0f554f` revision, all 105 selected adapter fallbacks across twelve
families materialize and syntax-compile. The same compiler audits and compiles
all 113 selected adapter fallbacks from stable `6e41e89f`. These counts are
observations, never assertions about future Defold versions. Compilation uses
the actual revision's SDK declarations, including native enum qualification.
Alpha `4ac4e536` also passes with 113 adapter fallbacks. The audit rejects
deliberately removed universal lanes and mixed-revision catalogs.

## Properties and replay

`pnpm test:compiler-lowering-properties` uses fast-check because its input is
structured compiler data, not a UI. Bombadil explores browser/terminal behavior;
it remains suitable for the separate product UI. The dependency is development
only and is not a runtime or policy download requirement.

The properties exercise the production lowering constructor and production
Static Hermes emitter. Each active registered family has a mandatory example,
then randomized route withdrawals check surface preservation, universal retention,
host target availability and unchanged unrelated implementations. Small mutation
descriptions shrink rather than multi-megabyte IR documents.
Each family is exercised with both a single-lane withdrawal and all of a route's
registered specializations withdrawn together.

The emitted bridge is transpiled and executed against an instrumented C ABI and
JSI boundary. Random stable IDs and value lists check pre-call decline, argument
identity, argument-limit fallback, exactly one native invocation, no retry after
an engine exception and native-frame release in `finally`. Random primitive
arguments check the exact stable ID, argument count, value order and UTF-8 bytes
staged through the C ABI. This executes emitted
JavaScript routing; it does not claim a new Static Hermes machine-code benchmark.
The hash-domain property reproduced silent bigint truncation and shrank it to
`-1n`. The emitter now declines values outside `0..2^64-1` before opening a
native frame. Valid hashes, including both endpoints, retain their exact low/high
words on the direct path. The regenerated combined bridge also passes real
`shermes -typed -strict -O -emit-c` compilation (70 direct frame call sites).

Defaults are deterministic. Replay a failure using fast-check's reported seed
and shrink path, selecting its individual Node test:

```sh
FC_SEED=14610461 FC_PATH='0:0:0' node --test \
  --test-name-pattern='never retries' tests/compiler-lowering-properties.test.mjs
# More exploration without changing the regular CI budget:
FC_SEED=104729 FC_RUNS=200 pnpm test:compiler-lowering-properties
pnpm check:binding-fallbacks:compile
node scripts/check-binding-fallback-coverage.mjs --compile --workspace=/path/to/revision-workspace
```

The regular aggregate check runs the properties. The policy engine lane's
existing exact-call gate additionally compiles all selected universal bypasses
against that lane's derived SDK. It cannot silently skip a newly discovered
adapter family because a historical census did not list it.

## Boundaries and remaining limitations

Recipe completeness is not permission to invent caller storage or lifetimes.
The compilation fixture explicitly owns those contracts; applications still
supply required layouts, callback trampolines and ownership information. A bare
provider recipe is not proof that a platform provider was installed or called.
Generic references/templates remain usage-materialized rather than arbitrary
untyped calls.

The pure Static Hermes C ABI and browser callback targets have narrower
capabilities than the native dynamic host. Unsupported higher-order browser
closures remain a reported target capability gap. A standalone typed bundle
without the captured JSI host cannot use the JSI fallback and fails explicitly.
These gaps are not covered up by a successful inventory or syntax compilation.
The audit preserves backend decisions rather than promoting blocked targets to
executable ones without an implementation.

During this audit, callback policy admission still treated an upstream removal,
reclassification or callback-parameter change as a fatal stale review. Admission
now compares authoritative IR and canonical classification, withdraws only that
review during revision derivation and retains the universal surface. Malformed
IR/classification joins remain rejected. Dedicated regressions cover all four
change classes and unchanged pinned output bytes.

## Aggregate replay boundary

The first long SDK-inventory check reported a mismatch but retained no generated
bytes, so its cause cannot be established from that run. A complete independent
reparse subsequently matched both canonical inventory and Markdown bytes exactly;
the inventory SHA-256 remains
`f7d4ab9849a242746a0acf30b5e277366ad769e9d01097145a6a69cdb79a54bc`.
No inventory data was refreshed or comparison relaxed. Failed checks now retain
the actual UTF-8 bytes below `build/dmsdk-parse/check-mismatches/` and print their
digest and bounded first-difference context. A regression checks same-length
changes, unchanged inputs, and zero snapshot writes on success. This improves
future diagnosis; it does not claim to explain the original transient mismatch.

After owned policy/golden/cache refreshes, the remaining aggregate stages pass
in ordered continuations: both clean rooms, semantic tests, the integrated
properties, headless/component/Static Hermes checks, types, LSP, game/session
tests, release/docs evidence and OKF. The initial aggregate invocation is still
recorded as failed, rather than relabelled. A fresh browser capture also exposed
an exact Chrome/Deno version assertion unrelated to protocol behavior; that
test now validates version formats while retaining actual transport assertions.
