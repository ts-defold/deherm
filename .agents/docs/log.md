# Defold Hermes knowledge log

## 2026-12-23 - Publish the developer-first video and share previews

The docs builder now publishes the 42-second developer-first MP4, a homepage
player and a dedicated `/docs/watch/` page. The README links a branded thumbnail
to that page, which also works outside GitHub's Markdown renderer. Video uses
controls, inline playback and preload=none, so the landing page does not fetch
the full clip before a viewer plays it. The tracked docs media is outside the
npm package's explicit files list.

Added two 1200x630 cards using the existing basalt wordmark, prism palette and
actual declaration-adjacent inline-value capture. The docs and watch page have
absolute OG/Twitter image URLs, descriptive alt text and canonical URLs; the
policy landing page uses the new general card too. Asset reproduction lives in
`scripts/render-docs-share-cards.py`; the deployment copies the checked-in
assets and needs no image-generation service or font installation.

Fetched the original failed release-readiness step from run 51205061518. Its
only failing step was Linux formatting of editors/vscode/README.md. Reproduced
that formatting delta and applied the owning formatter. Seven docs tests and
the full style check pass locally, including video copying, share-card dimensions,
watch-page links, metadata and no-autoplay behavior. CI and live deployment
verification are tracked after pushing; this entry is not a green-CI receipt.

## 2026-12-22 - Finish the developer-first preview footage

After manual unlock, recorded real installed-package project autocomplete,
generated API hovers, declaration-adjacent live property values, debugger steps
and expanded class state. Captured native Snake through the source-generated
Automation Bridge client and aligned editor/game panels by capture epochs.
The real hot-reload edit changed a helper from 0.5 to 0.9; engine generation 2
activated and the adjacent inlay updated to `= 0.9` while Snake continued.
The original TUI footage remains real PTY replay. No editor/game state is
fabricated. Temporarily disabled third-party ttsc for the capture session to
avoid duplicate suggestions from two TypeScript language providers.

Final artifacts under ignored `build/release-media/`: developer-first-preview
(42 seconds), developer-first-teaser-preview (21.4 seconds), silent copies,
reproducible renderer, contact sheet, capture timing and edit notes. Both MP4s
fully decode with ffmpeg exit 0; contact-sheet review confirms tools-first order,
short separate title cards and Snake only alongside debugging/HMR. Native dynamic
Hermes debug footage is not static-release performance evidence. Full `pnpm check`
passed for both editor changes; 24 VS Code and 87 focused context checks passed.
Signed commits a6cb1940 and da2e879a were pushed to main. No npm/video publication
or claim that all remote CI has finished is implied.

## 2026-12-22 - Audit authoring forms and script contexts together

Added compact matrices for class and object authoring across all four compiler
suffixes. Proxy generation follows the selected policy's supported lifecycles,
property availability and context. GUI/render property rejection remains owned
by that contract. The resource-semantic tests exercise completion, hover and
definition from both forms in game, GUI, legacy GUI and render source. Executable
SDK adapter checks cover class `this`, object `self` and reload behavior across
all three context bases. DAP mapping tests round-trip authored breakpoint
statements for both forms and all suffixes; these are source-map/adapter checks,
not eight new real-engine debugger sessions.

Fixed a genuine VS Code omission: legacy `.gui_script.ts` now participates in
the same shared suffix selection, live-source ownership and navigation rules.
Property hints consult the project's selected component contract, suppressing
hints in contexts that explicitly do not support editor properties. A synthetic
changed policy confirms GUI support can change without a client code change.
Editor-host `.editor_script` and plain modules are explicitly outside component
snapshot handling. Defold's editor-script manual confirms the separate Lua VM;
TypeScript editor-script authoring/debugging is not implemented.

The preceding inline-value change passed full `pnpm check`. This wave passes
24 VS Code tests and 87 combined proxy, resource-LSP, executable SDK adapter and
DAP tests. The DAP matrix uses TypeScript source maps; the existing separate
real-dehermc composition test also passes. These are not new live-engine
GUI/render debugger sessions. Rebuilt the VSIX. Desktop recording remains
blocked on manual unlock.

## 2026-12-22 - Anchor live property values to their declarations

Removed the VS Code client's top-of-file runtime CodeLens registration. The
inlay provider now joins authenticated, current runtime properties to authored
property declarations and displays only `= value` there. A single live instance
replaces the literal default; disconnect/expiry restores it. Multiple instances
remain in the hover without guessing an instance. Dynamic factory defaults can
receive a live value as well. Hovers distinguish the default and runtime value.

The 22 VS Code tests and 12 LSP tests pass, including declaration coordinates,
dynamic defaults, default restoration, multiple-instance ambiguity and decoy
source text. Installed the rebuilt VSIX and visually confirmed `= 0.5` directly
beside Snake's `tickSeconds: property.number(0.13)` declaration in the isolated
npm consumer. Captured new real inline-value and generated msg.post TSDoc hover
footage. Remaining autocomplete/debugger recording paused when the Mac locked;
no autocomplete recording or final revised trailer is claimed by this receipt.

## 2026-12-19 - Align every test group with advisory evolution

The Linux release aggregate ran test groups beyond `pnpm check` and found twelve
old expected-throw assertions for historical census/evidence changes. Reproduced
and updated them to assert the actual changed classifications, preserved route
sets and unaffected specializations. Preserved duplicate/provenance/signature
negative tests. Added explicit checks that accounting.functionCount matches its
own rows; changed the corresponding corruption tests to isolate count corruption
from duplicate identities. Copied/opaque optimization coverage can be partial
without pretending missing explanations are supplied. Probe programs now derive
a fresh marker for changed semantics rather than refusing generation or reusing
an old capture identity. All 71 focused cases pass. The full `pnpm test` command,
including `pnpm check`, coverage partitions, compiler contracts, runtime codegen,
CLI/package, development and usage groups, passes locally.

Engine job `156054414899` then compiled/linked successfully and passed generated
recording, Lua exact-call, POD and bridge executions. Its focused script behavior
fixture assumed vmath.normalize always specialized, and supplied no Lua backend
for it. Source inspection confirms the selected Defold now uses NormalizeOrZero
for vector inputs, so declining the old specialization was correct. Completed
that scenario's fake Lua math vocabulary and directly exercised its normalization
backend even on SDKs retaining the specialization. Removed its fixed crossing
count; callbacks validate context individually and output assertions remain.
The negative NaN-input test constructs NaN directly instead of depending on
zero normalization producing it. The fixture tests mock-backend transport
semantics, not a historical zero-normalization behavior. The rebuilt native
integration runner passes.
No production optimization was forced to preserve the fixture's assumptions.


## 2026-12-19 - Generate standalone link support from the current ABI

The core policy wave passed store generation, discovery coverage and Linux,
Windows and macOS parity. Publication proceeded. Engine job `156044608728`
then failed while linking a standalone Static Hermes test: the runtime's
handwritten enum stand-ins omitted new profile/graphics functions. This is a
harness inventory defect, not an upstream API defect. Replaced the closed list
with a CMake-generated source driven by the current enum recipe facts and the
same ABI signature machinery as wrapper generation. Unexpected calls abort;
stand-ins cannot pretend to execute Defold. Production extensions still use
real per-module wrappers. Eleven enum tests pass, including eight successive
source additions compiled/linked/executed through descriptor-count checks.
The actual fresh-alpha enum runtime also compiles and links against all emitted
stand-ins; no engine invocation is claimed. The Static Hermes special-call, Lua/Hermes and script-API/Hermes runners
execute successfully after a real CMake rebuild (the script runner requires its
bundled fixture argument). The renewed unchanged-policy sweep again passes all
70 entries. Style, knowledge and the focused 24 materializer/enum tests pass.

Latest consumer smoke `50571713237` passes actual hosted Bob builds for both
wasm-web and x86_64-linux after resolving current stable. No archived alpha is
used as a permanent hosted-server fixture. The later release/engine rollout is
not yet claimed green.


## 2026-12-19 - Follow the current supported engine in hosted consumer smoke

Run `50570985483` reached Bob and Extender on both targets after the freshness
fix. Defold staging rejected the smoke workflow's historical alpha `4019b8f2`
as no longer supported. This was not a C++ compile error. Removed the smoke's
archived-engine pin: it resolves Defold's authoritative stable channel once and
passes that exact SHA to the existing reusable generator/build matrix. Caller-
requested exact revisions remain supported and unchanged. Channel reads use the
existing bounded transient-network retry mechanism; pointer changes are not
cached as a permanent engine choice. Regression coverage verifies workflow
wiring, changing channel pointers, transient retry and rejection of malformed
revision data. Hosted-server coverage must use a currently supported engine;
compiler compatibility with historical policies remains independently tested.


## 2026-12-19 - Verify the rollout and refresh generated build inputs automatically

Signed commits `f51e6294` and `c5fea1ae` were pushed after aggregate checks and
567-commit signed provenance passed. The aggregate was resumed after fixing
formatting; every configured stage passed, including both clean-room pipelines,
SDK/type checks, exact-call tests, lowering properties, War Battles, docs and OKF.
Fresh derivation of alpha `3869b5a3` from the committed tree succeeds with policy
`4b1e75579e81`, without revision-specific edits. Earlier diagnostic attempts
were invalidated by concurrent local generation/commit activity and are not
counted as derivation successes.

Push E2E, native-artifact planning and provenance passed. Consumer War Battles
builds exposed a distinct pre-Bob order/scope bug: the newly emitted bridge
invalidated the example's earlier compiled Static Hermes unit, but the bundle
command checked it without refreshing it. It also checked that unit for web,
even though Bob excludes it. Reproduced the stale source relation in a separate
project copy. The builder now refreshes selected units with the existing assembler,
reuses current ones, and scopes verification to the actual upload projection.
Explicit verification still catches stale excluded artifacts. Seventeen focused
freshness/build tests and style pass. Actual War Battles JS bundling, native-unit
assembly, projection and freshness checks reach the Bob invocation for both
wasm-web and x86_64-linux; the diagnostic stub stops at Bob and is not evidence
that Bob compiled, linked or ran the game. CI rollout is still being checked.


## 2026-12-19 - Separate Defold facts from compiler output and audit release drift

Reproduced the consumer failure with unchanged published stable policy
`154f0ad9`: the previous emitter produces bridge digest `24161ba0`, whereas the
fixed emitter produces `99c069be`. Refreshing pinned policy/goldens yesterday
did not fix historical consumers. Rendered manifest records now carry recipes
and inputs; local compiler receipts own output digests. Legacy producer digests
are ignored only for rendered code. Authenticated input objects, artifact
sidecars and compatibility-source copies retain exact integrity checks. Compiler
source identity invalidates same-version materialization caches. Regression
coverage preserves an old authenticated policy while changing both SDK and
native renderers, checks local edit detection, and checks the new producer omits
rendered-output hashes.

The historical policy audit also found constant JSI headers incorrectly routed
through data-dependent family emitters. Family-owned constant templates now
render without unrelated revision facts. Source-census differences and historical
review revisions are audit observations without an opt-in release permission;
explicit mixed-revision joins remain errors. The source-evolution corpus found
raw opaque-pointer extension signatures unnecessarily requiring record layout.
Pointers now use the existing address ABI with namespace qualification and no
pointee dereference. Thirty evolving C++ headers exercise actual parsing,
production-source compilation and generated exact-call execution.

Corrected operative guidance in AGENTS, the product/materialization/publication/
layered-cache decisions, policy-store research and yesterday's fallback report.
Input authentication and same-compiler deterministic-output checks remain valid;
artwork/archive integrity rules and historical log entries were not erased.
The reusable published-policy sweep needs no SDK/source archives and keeps only
small receipts/output-independent caches. Initial unchanged-policy sweep found
62 passes and eight constant-template failures. After the structural template
fix, all 70 unchanged published policies pass, including newest alpha
`3869b5a3`. The frozen-code sweep repeats this result. Packed npm smoke passes
all three tests; a separate actual npm installation of the tarball consumes
unchanged public stable and alpha policies successfully. Thirty extension source
revisions compile and execute exact twins. Style and knowledge checks pass.
Aggregate checks and fresh-alpha source derivation are still running; these
observations are not live-engine or release-completion evidence. A fresh
alpha attempt first refused an incorrectly selected local checkout (expected
revision-join protection); retry uses the actual requested source revision.


## 2026-12-18 - Audit fallback coverage and property-test compiler lowering

Added a source-driven all-family audit and fast-check properties over the real
lowering constructor and emitted Static Hermes bridge. Every registered family
gets a deterministic example; randomized withdrawals preserve the universal
route and unrelated fast paths. Emitted bridge execution checks host decline,
argument identity, no engine-error retry and native-frame release. The default
property suite passes. All selected dmSDK fallback wrappers materialize
and compile against the pinned SDK (105) and stable `6e41e89f` SDK (113).
These are observations, not fixed future censuses or live-engine proof.

Also removed stale callback-review admission gates for source-authoritative
removal, reclassification and renamed/retyped callback parameters during
declared derivation. Focused callback/accounting/semantic tests pass (22, one
optional browser test skipped); the separately enabled real browser callback
test and native universal runtime previously passed. A fresh browser/QUIC
loopback capture passes after the development dependency changed the lockfile;
no runtime evidence was hand-edited. Aggregate verification remains pending.
See [the audit and evidence boundaries](research/compiler-fallback-property-audit.md).

The broadened properties reproduced silent out-of-domain bigint truncation in
the Static Hermes transport, shrinking to `-1n`. Fixed its owning emitter to
decline before native dispatch, regenerated the bridge/report through their
owner, and verified valid hash endpoints preserve their exact words. Random
primitive values additionally verify C ABI ID, arity, order and UTF-8 bytes.
The combined bridge compiles with real `shermes -typed -strict -O -emit-c`,
retaining direct frame calls. The native generated-family runtime suite passes,
including reentrancy/teardown and zero-allocation instrumented paths. The alpha
`4ac4e536` fallback SDK compilation also passes. The first aggregate attempt
stopped at formatting while this test was being extended; it is not a passed
aggregate receipt.

Refreshed the bridge golden and content-addressed policy through their owning
generators. A structural comparison of the old/new compiler policy objects
finds exactly one changed leaf: the typed bridge's expected output SHA-256;
no Defold facts or other generated output contracts changed. All 32 policy
materialization tests pass again, including offline/idempotent realization,
legacy policies and source-free reconstruction. The final five properties pass
with 60 randomized runs each plus their mandatory examples. Aggregate checks
have passed signed history, style, preflight, suite ownership, plugin tests and
their initial integration stages; SDK and subsequent gates remain in progress.
Refreshed the repository-policy game fixture and its derived Static Hermes
projection through their owners. The canonical lowering plan and native-root
digest are unchanged; the lock records the new typed bridge and consequent cache
identities. The existing packaged gameplay observation remains untouched.
Script clean-room regeneration reproduces all 113 artifacts; all 82 semantic
and source-fact tests pass. Refreshed only the lowering sentinel after the
registry export changed its producer fingerprint; plan bytes remain unchanged.
The first SDK inventory check reported drift, but a full independent reparse
matches inventory and report bytes exactly (inventory `f7d4ab9849a2…`). The
original cause remains unproven because that check discarded its actual bytes.
Added tested mismatch snapshots and bounded diagnostics, preserving exact
comparison and leaving inventory data untouched. Remaining aggregate gates
are still in progress.
All remaining aggregate stages subsequently pass, including dmSDK clean-room
regeneration (135 byte-identical artifacts), integrated lowering properties,
headless/component/Static Hermes gates, types, LSP, resource symbols, game
sessions, release/docs evidence and OKF. This was an ordered continuation after
owned fingerprint refreshes and the independent exact inventory recapture;
the initial `pnpm check` invocation itself did not exit successfully.
The refreshed congestion matrix has identical simulation metrics and only a
new lockfile fingerprint/source key. Removed stale Chrome/Deno exact-version
assertions from the public-API evidence test; format and actual transport
behavior assertions remain. The fresh Chrome 159 capture and focused test pass.

## 2026-12-18 - Keep optimization drift from becoming an API release blocker

The previous parser/type fixes cover structural classes, but inspection found
one remaining hard call-shape census assertion after valid specialization
withdrawal. Reproduced it by changing a Matrix4 operation while preserving its
registration and signature: generation withdrew the fast path, then accounting
aborted. Accounting now uses the existing revision-aware census rule, retaining
the universal callable and reporting the optimization opportunity. The regression
requires every other route to retain its implementation family and still rejects
internally inconsistent generated metadata. Pinned outputs remain unchanged.

Completed hosted policy runs published their policies, passed public consumer
checks and triggered passing E2Es, but their engine lane failed a forward-version
test's unrelated pinned-anchor assertion (`sound.play` lifecycle source changed).
Removed that mixed responsibility rather than widening its expected error regex;
strict lifecycle-anchor checks remain in their dedicated fixture tests. The test
passes against the real `4ac4e536` source-derived workspace. Focused tests and
native universal C ABI execution pass, including recursive/reentrant behavior,
cleanup and zero warmed allocations. The real browser/Wasm nested callback test
passes in the host environment; its sandboxed run timed out waiting for Chrome's
debugging endpoint. Aggregate and hosted rollout verification remain pending.

## 2026-12-18 - Recover loop-registered closures and emit qualified native enums

Validated policy run 49897170054 and Bob run 50067104374. Added finite record-loop
registration interpretation and correct closure-upvalue stack consumption;
the actual failed alpha source now yields the moved matrix callbacks without
lowering any call-shape census. Added native enum declaration qualification,
lexical scope/alias tests and a real C++ compile/run regression. Revision checks
now compile every concrete enum wrapper group against its SDK, closing the gap
left by mock exact-call compilation. Regenerated the pinned registration report
and downstream fingerprints through their owners; its only registration-report
change removes an obsolete `auxopen` stack-balance workaround. The frozen SDK
golden update changes only the lowering-plan fingerprint, not emitted SDK or
native output hashes. Alpha replay also exposed a whitespace-only rotation-X
anchor change; code anchors now compare tokens while preserving identifiers,
operators and literal contents. The regression exercises selection through
validation, not just the token helper. Fresh alpha `4ac4e536` generation and
policy-only materialization/revision verification pass with all 16 Matrix4 call
shapes. Stable `6e41e89f` generation/revision verification and concrete enum
compilation against its SDK pass. The original complete derivation commands
reported baseline-fixture drift during concurrent fixture refresh; those commands
are not counted as successful clean-room derivations. Focused tests pass (36).
Hosted release readiness exposed a separate fixture authority mismatch: a fresh
SDK from the older public policy was checked against the new source-policy lock.
Release fixtures now materialize the checked-in policy in a disposable cache,
then use the normal generators; public consumer verification stays independent.
The exact formerly failing preflight passes locally, with a direct isolated
surface-resolution regression. Aggregate verification also found stale route
verification provenance; regenerated it through its owner. Aggregate checks and
hosted refresh of indexed stable/beta remain pending.
Hosted policy run 50246499351 subsequently derived and verified live alpha
`c6518b96` successfully, then failed creating its Bob mirror release (HTTP 403).
Its contents-write token targeted the older run commit after main's workflows
changed, matching GitHub's documented workflow-write restriction. Bob mirror
tag creation now resolves the default branch at request time; Defold revision
and digest integrity remain unchanged. Regression coverage checks the writable
job's target wiring and actual release command target. Full `pnpm check` passed
after fixture/provenance regeneration; focused mirror, clean-fixture, style and
knowledge checks pass. Actual mirror publication and refreshed stable/beta/alpha
indexes remain pending hosted runs.
No native engine run or all-target Bob success is claimed yet.

## 2026-12-05 - Handle upstream overloads and bound historical policy resolution

Reproduced run 47413657606's enum-name collision with overloads and normalized
names, then fixed allocation structurally without a Defold-symbol allowlist.
Shared semantic identity allocation covers enum TypeScript/C wrapper names and
scalar/scratch TypeScript names; unambiguous pinned outputs remain unchanged.
Compiled collision fixtures dispatch to their exact IDs and arguments. Also
reproduced accumulated graph retention as an OOM under a 96 MB heap. The resolver
now verifies and exposes one graph at a time, retaining only lightweight results.
The bounded-heap regression and real failed-run 54-revision store pass, including
tampered-object rejection (real store tested under 512 MB). All 82 focused tests
and the full `pnpm check` passed. A fresh derivation of beta
`2b80413f9f97fdff3a24dd7774fcd7ff662c1d3d` exited zero, including SDK compilation
and policy materialization, and emitted policy `3c729663c6a0` without changing the
pinned surface. Hosted rollout remains pending. The new compile regression runs
the installed TypeScript launcher through Node rather than a POSIX `.bin` shim.
No native runtime/performance improvement is claimed.

## 2026-11-16 - Keep unsupported optimization shapes on the universal path

The local alpha replay found a second real blocker behind enum ownership:
`DataStoreFieldGetNumber` and its batch variant use `double*`, which scratch
planning admitted but its emitter cannot encode. Shared the emitter capability
check with planning instead of expanding an unverified ABI or throwing after
selection. Unsupported widths now retain their universal fallback and report
the missing optimization capability. Tests cover `f64` and an unseen `u128`
through plan construction and emission without losing other fast paths. Real
15890630 inputs now emit all scratch declarations without this abort (13
specializations); this is generation evidence, not execution of datastore APIs.
The first-wave full `pnpm check` passed. Final combined replay and hosted policy
verification remain pending; the earlier local replay invalidated by concurrent
baseline policy regeneration is not counted as a successful derivation.

## 2026-11-16 - Make enum translation-unit ownership revision-derived

Validated issue #150 against run 43744501353: alpha generation emitted a new
`profile` translation unit, then adoption rejected the filename. Removed the
older group enumeration from ownership, policy recipe selection/materialization
and clean-room expectations. The family naming contract is shared; exact
clean-room outputs come from freshly generated recipe facts, not a filename
wildcard standing in for byte verification. Generation prunes obsolete family
sources; verification reports them without deleting anything. Regressions cover
`profile`, an unseen group, missing/extra output, group removal and complete
policy-only local materialization. Focused pipeline and clean-room tests passed;
the pinned enum generator still verifies byte-identical output. Baseline policy
was regenerated/pruned through its generator because its producer fingerprint
changed. Full aggregate, failed-alpha replay and hosted publication remain
pending at this entry's creation. No ABI or runtime-performance change is claimed.

## 2026-11-08 - Verify browser scalar contracts without freezing API counts

Replaced the revision-consuming browser test's fixed 16-binding assertion with
exact wrapper, argument-order, result-conversion and dependency-set checks for
every eligible declaration. Unavailable and unknown IDs must reject without
calling native wrappers. Smaller/larger synthetic surfaces pass, while missing
routes, wrong wrappers, swapped arguments and inverted boolean decoding fail.
All 20 web-library tests passed both against the local 16-binding surface and
the actual 18-binding report/adapter extracted from failed CI run 42504133918,
without installing its surface into the checkout. Style and knowledge checks
passed. This is VM adapter evidence, not actual engine execution; the aggregate
check and a new hosted engine run remain pending at this entry's creation.

## 2026-11-04 - Correct clean-runner release-reporting and packaging prerequisites

Hosted policy and callback jobs exposed two missing clean-runner prerequisites:
the health reporter eagerly imported generator dependencies without installing
them, and candidate packing lacked the pinned Hermes checkout used by prepack.
The health report itself was downloaded and found empty; its old command passed
in the dependency-installed local checkout. The assertion now has one standalone
Node-only owner, with the same fatal/unsupported rules. The workflow's actual
entrypoint is tested in an isolated directory with no packages; this regression
failed before the fix and passes afterward. A second regression failed for the
policy packer's missing Hermes input, then passed after adding the existing
bootstrap step used by release-readiness. No generated bindings or runtime
lowerings changed. Focused checks pass; aggregate and hosted follow-up remain
pending at this entry's creation.

The same hosted release-readiness run failed three `test:cli` contracts still
requiring the removed run-ID/archive handoff and old dispatch spelling. All
three failures reproduce locally. Updated parsed-workflow assertions preserve
the integrity/order and per-target input contracts while checking immutable
policy reconstruction and exact callbacks; the complete native build-plan
suite passes 20/20. No native publication or runtime logic changed for these
test corrections.

## 2026-11-04 - Complete local package acceptance for release-recovery wave

Signed integration commit `5222d42d` has a real generation-only npm consumer
proof with exit 0 for the baseline, stable 1.14.0 and alpha 1.14.2 exact revisions.
One retained 944,030-byte tarball installs without workspace links; three separate
initially empty policy caches materialize the requested SDKs, preserve the exact
project-lock revisions, typecheck, compile JS and pass bundle verification. No
native preparation, Bob link or packaged-game runtime was executed by this proof.
The report is `build/npm-consumer-proof.json`; the decision records immutable
revision and archive identities. The full aggregate log reaches successful final
knowledge checks; its launcher exit receipt was lost. Final knowledge, style,
focused tests, test ownership, site resolution and provenance have independent
successful exit receipts. No generated bindings changed and the tree remained
clean throughout package acceptance. Hosted rollout checks are still pending.

## 2026-11-04 - Integrate bounded release-recovery corrections

Three implementation lanes now cover immutable-policy native recovery, exact
consumer revision selection and scope-aware issue reconciliation. The native
inventory was exercised against real authenticated releases for the packaged
policy compatibility: its sidecars validate, no build request remains, and the
separate health assertion passes. This is read-only release-inventory evidence,
not a native build or newly hosted workflow result. Focused lifecycle/policy
tests passed 48/48; issue/planner/consumer tests passed 45/45 before the final
handoff refinements. Test ownership, lint and knowledge checks pass. Formatting
initially reported two owned implementation files; full aggregate and real
retained-package proof remain pending.

Integration review found two additional handoff edges inside the accepted scope:
a shared build's older representative revision can omit the current channel's
Bob handoff, and an artifact-only refresh can pass the Pages barrier while the
old mapping is still public. The corrections reuse immutable compatibility
aliases and the publisher's exact emitted revision-pointer digests, respectively;
neither creates another mutable work ledger. An actual channel-plan CLI run
also reproduced an undefined snapshot variable; the corrected CLI now returns
the observed exact stable/beta/alpha revisions. No bindings, optimized lowerings
or gameplay files changed. No new-wave hosted-green claim yet.

Final focused policy suite passes 81/81 plus six Python portability tests;
consumer/E2E contracts pass 28/28. Integrated style, test ownership and relocated
policy-site resolution pass. The old native workflow assertion was updated to
the new authenticated revision/compatibility reconstruction contract rather than
deleted. A transient freshness-fixture failure after adding bounded request
signals was corrected to check the actual cache/signal contract. The full
aggregate remains running, with clean-room script regeneration byte-identical;
the retained-package proof must start from the clean integration commit.

## 2026-11-04 - Start bounded release-resilience implementation wave

The existing continuous-publication decision now records ten bounded tasks and
their dependencies: artifact identity/recovery, exact consumer revision, scoped
issue reconciliation, integration and verification. Three implementation owners
have exclusive file scopes; workflow edits have a single owner. Initial data
contracts must agree before cross-workflow wiring, then focused lifecycle tests
must distinguish the reported failure classes. Latest-main policy run
41912841883 passed all jobs, providing a baseline rather than proof these open
gaps are fixed. Runtime/generator changes and broad regeneration are out of scope.

## 2026-11-04 - Audit cross-workflow release identity and recovery

An independent read-only adversarial review found four open orchestration gaps:
native completion loses the original derived compatibility inputs; consumer
commands can silently select the committed baseline instead of the new revision;
native queuing can replace pending requests; partial manual reconciliation can
close unrelated failures. Integration review confirmed these code paths and
GitHub's pending replacement behavior. The existing continuous-publication
decision now records bounded corrections and distinguishing lifecycle tests in
dependency order. These findings are not implemented fixes or hosted acceptance;
the parser, fallback and immutable-artifact contracts remain unchanged.

## 2026-11-04 - Reconcile headless CI inputs and Apple runner routing

Reproduced the stale headless-plan failure locally and refreshed its six input
fingerprints through the owning generator. Contract, fixture and route decisions
are identical. The aggregate now checks this output; policy jobs regenerate it
for their installed surface before testing. SDK link projection now honors shared
as well as platform-specific exclusions, matching the failing alpha's recorder
recipe. Apple Bob jobs retain macOS packaging and select the supported Intel
runner explicitly after arm64 runner acquisition failed without running steps.
Focused suites passed: headless 16/16, policy 44/44 and consumer gate 20/20.
The read-only integration review found no blocker. The aggregate reached its
downstream route-verification freshness check, which rejected the stale runtime
identity. Rebuilding and running the pinned macOS headless driver succeeded:
zero mismatches or engine faults. Its refreshed report changes only seven plan
fingerprints; all observation records and the regenerated route-verification
output are identical to the prior results. All remaining aggregate stages pass
after that refresh, and the complete aggregate repeat passed. The hosted full
consumer matrix passed every target, including all four Apple targets. OS-only
policy-parity and release-tooling jobs also select Intel hosts; architecture-
specific lanes are unchanged.

Hosted release readiness then exposed an older War Battles application lock
hidden by ignored warm generated files. Targeted forced project generation and
a real candidate compile produced the identical application bytes; the normal
artifact recorder refreshed the changed route-index input binding. Its regression
now derives that index from canonical IR and plan before consulting cached files.
Focused followup suites passed: release preflight 4/4, Static Hermes game gate
13/13 and policy 44/44. Final followup aggregate, hosted release rerun and policy
publication/engine checks remain pending; no full-green claim. An independent
adversarial resilience review is examining recurring automation failure classes.

## 2026-10-21 - Commit release tooling and refresh real-engine evidence

The authored debugger scopes, native launch ownership, absolute Node resolver,
and Snake property demonstrations are committed together. Development-tooling,
VS Code, DAP/source-scope, and release-preflight tests passed locally. Review
caught and fixed failed-spawn cleanup: a child without a PID must not wait for
an exit event or dereference a missing inspector descriptor. The real headless
Defold conformance command was rerun successfully; its generated report and
runtime log now describe the current plan rather than stale plan digests.

The release workflow retains one npm candidate and consumes that exact archive
from an isolated installation with `--prepare-only`. This exercises generation,
typechecking, compilation, freshness verification and native/browser release
resource projection without uploading to hosted Bob. The report explicitly
does not claim native linkage or packaged runtime execution for that stage.
The full existing Bob proof remains a separate command. Hosted validation of
these newly committed changes has not yet completed.
The isolated candidate execution caught an invalid harness assumption that
`dev --json` was one JSON document; it emits an event stream and a final
summary. The preparation proof now uses the compiler command's exit status
and the explicit freshness verifier, leaving event-stream output unchanged.

## 2026-10-20 - Schedule policy discovery after the alpha release window

Policy discovery is scheduled daily at 12:00 UTC (08:00 EDT, 07:00 EST), as
requested. On October 20 discovery read the channels at 10:05:37 UTC, while
Defold's alpha channel metadata was updated at 10:06:58 UTC. The successful
run therefore published the preceding alpha rather than failing to derive
the new one. The workflow contract test now checks the intended schedule.
This is a scheduled start time, not a guarantee against hosted-runner delays.

## 2026-10-19 - Separate hosted consumer builds from historical SDK fixtures

Policy refresh 39269809365 passed derivation, host parity, publication, deployed
consumer checks, and real-engine conformance. Release readiness 39270251553
passed Linux, macOS, and Windows. Full Bob run 39274342444 then exposed a
different dependency: five workers rejected fixture SDK `7f0f554` as nonexistent,
while six targets passed. The consumer matrix now resolves current stable once
and carries its exact SHA through every job; it installs native artifacts from
the generated project's policy and builds through `deherm bundle`, including
project-locked Bob. The contributor fixture lock is unchanged. Focused gate
tests pass, and current stable `a81dbb0` resolved, scaffolded, generated and
typechecked locally through the published policy. Its `wasm-web` bundle also
completed through the normal CLI and production Extender. Linux target archive
installation and digest verification passed locally. The full local `pnpm
check` passed. Replacement hosted run
[39276254615](https://github.com/ts-defold/deherm/actions/runs/39276254615)
passed consumer preparation and all eleven exercised Bob bundle targets,
including web, every Android architecture, Apple, Linux, and Windows. This is
compile/link/bundle evidence, not an interactive gameplay or device-run claim.
Apple bundle jobs use macOS runners for Bob's `lipo` and simulator ad-hoc
`codesign`; the other targets remain on Linux. Remote compilation does not
replace these local platform bundling tools.

## 2026-10-19 - Preserve queued source validation during artifact callbacks

[Push run 39269768409](https://github.com/ts-defold/deherm/actions/runs/39269768409)
was canceled while pending when artifact-refresh run 39269809365 entered the
same concurrency group. Disabling cancellation of active runs does not retain
multiple pending runs. The policy workflow now uses GitHub's documented
`queue: max` mode to preserve the serialized source-validation and refresh
queue. The workflow contract test passes. Local actionlint 1.7.12 does not yet
recognize this GitHub property; hosted parser acceptance remains the decisive
validation for the new syntax. The previous full aggregate check and the
fixture/authentication focused checks passed before this workflow-only change.

## 2026-10-19 - Recover pinned fixture inputs and authenticate consumer planning

The old Bob mirror backfill completed and its public download passed SHA-256
verification. [Run 39267376648](https://github.com/ts-defold/deherm/actions/runs/39267376648)
then exposed a retired pinned `ref-doc.zip` URL in the aggregate fixture setup;
its cached local docs and SDK archives both match `upstream.lock`. Bootstrap now
validates warm inputs and can stream verified downloads from exact-revision
fixture mirrors. That publisher reuses the Bob mirror's draft, asset-integrity,
resume, and public-download contract. Both fixture archives are now public and
their complete downloads passed the pinned hashes. This adds no source archive
requirement to consumer policy realization.
An isolated cold-cache run through the real Bob and docs resolvers observed
HTTP 404 at both original Defold URLs, HTTP 200 at both mirror URLs, and passed
their pinned hashes before installing either file.

[Consumer smoke 39267376623](https://github.com/ts-defold/deherm/actions/runs/39267376623)
failed during project planning with GitHub release-metadata HTTP 403. The
reusable workflow now supplies its read-only GitHub token to generation as well
as bundle execution. Focused fixture/cache/corruption tests and workflow lint
pass, and the full `pnpm check` passes. Hosted results remain pending this
follow-up.

## 2026-10-19 - Canonical checkout bytes and one verified Bob resolver

[Run 39174902443](https://github.com/ts-defold/deherm/actions/runs/39174902443)
proved Windows installs and resolves all 19 revisions and 771 site files. Its
site digest differed because Windows changed artifact-recipe text to CRLF.
A temporary Git checkout with `autocrlf=true` reproduced the observed Windows
Linux tag `libs-linux-a24d3bb65c53`; canonical LF gives
`libs-linux-ee0720bc4a9c`. `.gitattributes` now preserves canonical text bytes,
and the checkout regression verifies every artifact family and target recipe.

The same run's release-readiness and consumer build smoke passed, including
both web and Linux War Battles builds. Later policy engine and all-target Bob
runs failed in the repository's separate source-only `bootstrap-bob.sh` after
Defold retired those Bob URLs. Bootstrap now uses the installed CLI's verified
mirror resolver and existing `build/tooling` cache. Focused tests cover a cold
404 fallback, warm reuse, and corruption rejection. The locally cached pinned
`7f0f554` Bob has SHA-256
`8a8a8c4ebc725279d8ddae17c4eb3d72d6db90a498302960ca341e61fa489cb8`;
its mirror backfill is in progress. New hosted parity and Bob results remain
pending these changes.

## 2026-10-18 - Windows installer reaches tar and rejects the MSYS path seam

[Policy run 39173743198](https://github.com/ts-defold/deherm/actions/runs/39173743198)
passed alpha derivation, completeness, and Linux/macOS site parity. Windows now
executes the policy-surface CLI; that disproves the earlier silent-no-op path.
It failed immediately in Git Bash's `tar -tzf` because Node passed a native
`D:\\...` archive path and MSYS tar interpreted `D:` as a remote host. The
installer now selects Windows' native `System32\\tar.exe`, which accepts Node's
native path, while preserving the explicit `DEHERM_TAR` override. A platform
selection test passes locally. Hosted Windows extraction and byte parity remain
unproven until the next run.

## 2026-10-18 - Separate the consumer build probe from the pinned game fixture

[Consumer smoke run 39171653993](https://github.com/ts-defold/deherm/actions/runs/39171653993)
failed in both targets while obtaining Bob for the checked-in War Battles
`7f0f554` fixture: Defold's intermediate archive and the then-absent mirror
both returned HTTP 404. The game's Static Hermes reachability evidence also
requires that exact revision, so advancing the checked-in lock alone would
invalidate a distinct evidence contract. The reusable build workflow now has
an optional exact `defold-sdk` input. When supplied it regenerates the caller
surface in the plan and every target checkout; ordinary callers retain their
project pin. The smoke selects `4019b8f`, whose Bob mirror release has all six
required assets and is public. Unit tests execute both target-job override
steps with an exact and a malformed revision. The 4019 policy resolved and
materialized locally, but this smoke build has not yet passed in hosted CI.

## 2026-10-18 - Windows policy install was a silent CLI no-op

[Policy run 39171654080](https://github.com/ts-defold/deherm/actions/runs/39171654080)
showed the transported policy index held 19 revisions, while the Windows site
still served only the one revision already in the checkout. The install step
completed in about 0.14 seconds without the new post-install assertion firing.
The entry-point guard in `scripts/policy-surface.mjs` compared a `file:///D:/...`
module URL to `` `file://${process.argv[1]}` `` built from a Windows path. The
comparison was false, so the CLI did nothing and exited successfully. Five
other scripts had the same guard. All six now compare with `pathToFileURL`,
and the API-policy suite invokes the CLI with an invalid archive to require a
nonzero result; it also rejects the fragile guard form across `scripts/`.
The focused test passes on macOS. Windows execution and full cross-host parity
remain pending the next hosted policy run; do not infer hosted success from the
local test.

## 2026-10-18 - Assert that Windows installed the transported policy index

[Policy run 39169426524](https://github.com/ts-defold/deherm/actions/runs/39169426524)
passed alpha derivation and Linux/macOS site-byte parity. Windows produced
only 113 site files and one revision; the Linux baseline had 771 files and
19 revisions. The uploaded `policy-surface.tar.gz` was inspected directly:
its transported `defold-policy-index.json` lists all 19 revisions. Thus the
gap is after artifact creation and before Windows site build, not a missing
Linux policy. Extraction previously passed a native Windows checkout path to
tar's `-C`; it now runs tar with that directory as the process cwd and verifies
that the installed index bytes exactly match the archive before parity proceeds.
A disposable-checkout test reproduces replacement of a stale one-revision
index by a two-revision archive. This is a reasoned repair for the observed
handoff gap, not yet hosted proof that Windows extraction is fixed.

## 2026-10-18 - Keep pinned package fixtures before selected surface install

[Policy run 39167181661](https://github.com/ts-defold/deherm/actions/runs/39167181661)
derived the alpha and passed completeness, then Linux/macOS materializer tests
failed because host parity installed the alpha surface before running tests
whose expected hashes belong to the package's pinned fixture. That is a test
ordering error, not an observed alpha policy mismatch: the failure named
`script/url-target-support.ts` with a digest that the alpha policy did not
claim. Host parity now tests package-owned materialization first, installs
the selected derived surface second, and only then builds and byte-compares
the derived site. The API-policy test asserts this order so the fixture
boundary cannot silently drift again. Hosted site-byte comparison remains
pending a run with this correction.

## 2026-10-18 - Windows materializer test distinguishes text from transport bytes

[Policy run 39166776465](https://github.com/ts-defold/deherm/actions/runs/39166776465)
reached the new Windows host-parity job. The package materializer test had one
failure before the site parity comparison: it compared rendered TypeScript LF
text with a Git-checkout generated file using CRLF. The semantic test now
normalizes only CRLF for that comparison. The site parity digest remains
byte-exact and will still reject an actual cross-host output difference.
The other 30 materializer tests passed in that Windows run. Hosted parity
after this narrow test correction is pending.

## 2026-10-18 - Host parity no longer depends on an obsolete pinned archive

At commit `74f2c7a6`, [policy run 39164571547](https://github.com/ts-defold/deherm/actions/runs/39164571547)
passed derivation and revision completeness. Its Bob mirror release published
six exact assets, including the 238,937,964-byte JAR; the publisher verified a
full unauthenticated public download against SHA-256
`1e13a3e72f67334da8948833f6dc9a3dae5dc2f85e6a9797a4c630456853bbf1`.
Windows host parity then failed before comparing any generated bytes because
it tried to download the checkout's older pinned `ref-doc.zip` and received
HTTP 404. That pinned archive was unrelated to the alpha just derived.

The host-parity graph now consumes the exact policy-surface artifact, runs the
package materializer and policy-site builder on Linux, macOS, and Windows,
and compares each site's path-and-content digest with the Linux derivation
baseline. Linux remains responsible for source parsing, generated code, and
engine execution. A focused mutation test proves byte and filename changes
fail the parity check; two clean local validation-site builds produced the
same 113 files and SHA-256
`78e3f4e8035f06f1eb290e470ddd044588b35e1273eb1afc7e7bc3ee961eaf67`.
Local materializer, CLI, API-policy, site-resolution, style, OKF, and workflow
lint checks pass. Hosted
cross-host parity is pending a run with this change. This removes an obsolete
source-archive dependency from the parity job; it does not claim that new
Defold source syntax can never require new parser support.

## 2026-10-18 - Resume draft Bob releases through the draft-aware CLI

[Policy run 39163353361](https://github.com/ts-defold/deherm/actions/runs/39163353361)
derived the alpha and created its Bob release as a draft, then failed because
GitHub's `releases/tags/<tag>` REST lookup returned 404 for that draft. A
read-only `gh release view <tag> --json ...` call resolved the same draft.
The publisher now uses the draft-aware CLI lookup and verifies the exact tag
before accepting its metadata. Its regression fixture covers create, upload,
publish, reuse, and resume from an incomplete draft. This addresses the
observed release-lookup failure; hosted resumption and public-download
verification remain pending.

## 2026-10-18 - Hosted Bob-mirror derivation exposed a sparse-checkout gap

At signed main commit `7228cb1f`, [policy run 39163012858](https://github.com/ts-defold/deherm/actions/runs/39163012858)
passed its derivation job but failed its revision-completeness gate: alpha
`4019b8f249383f281c03463fca74b13afe4828b1` stopped at
`upstream/defold/LICENSE.txt` missing from the sparse working tree. The file
exists at that pinned Defold commit; checkout shape was not sound evidence
of absence. Derivation now materializes each Bob redistribution notice with
`git show <revision>:<path>` from the exact source commit, including the
reuse-checkout path. A focused test verifies the revision-qualified blob
requests even when the checkout starts empty and that replacing a hard-linked
notice cannot mutate its source slice. Local derivation tests, style,
and OKF checks pass; hosted mirror publication is still pending a corrected
run. This is a CI regression found by the new gate, not proof that Defold
removed its license.

## 2026-10-18 - Mirror verified Bob bytes before upstream archives age out

The installed CLI previously had one Bob download URL. A cold cache could
therefore fail when Defold's intermediate channel archive was unavailable,
despite an authenticated policy naming the exact JAR digest. Revision pinning
now retains the fetched Bob bytes in its scratch workspace. Writable main
policy derivation publishes them as a draft `defold-bob-<revision>` GitHub
release, checks the uploaded archive, checksum sidecar, Defold License and
notice assets against the workspace bytes, then makes it public. Existing
releases are reused only if their asset digests match; incomplete drafts can
resume. The CLI tries that immutable URL only after the Defold URL fails and
requires the same policy SHA-256. Focused tests cover cold-cache fallback,
wrong bytes, draft recovery, immutable reuse, clean public download, and the
workflow seam. This is
local/fixture evidence until the first hosted mirror publish and a clean
consumer download both succeed. Older indexed revisions beyond the current
alpha canary still need mirror backfill.

## 2026-10-18 - Hosted alpha policy and release gates confirmed

At signed main commit `0d8303b7`, [policy run 39139352582](https://github.com/ts-defold/deherm/actions/runs/39139352582)
completed successfully: alpha derivation, completeness, Linux/macOS/Windows
parity, selected-SDK native and browser exact-call checks, headless Defold
execution, website publication, and clean published-policy consumption.
The selected alpha was `4019b8f249383f281c03463fca74b13afe4828b1`.
Its headless engine report observed 24 contracts with 0 mismatches and 0
engine faults; 4 were blocked and 51 unreachable under the headless fixture
profile. This is engine evidence for those observed contracts, not a claim
that all 928 documented routes ran in a live game context.
[Release-readiness run 39139352630](https://github.com/ts-defold/deherm/actions/runs/39139352630)
passed Ubuntu, macOS, and Windows, including Ubuntu's aggregate tests. Local
`pnpm check`, focused tests, style, knowledge validation, workflow lint,
and signed commit provenance also passed. The alpha policy is live on the
published site; the skipped native-artifact request means this canary did not
publish a new compiler archive.

## 2026-10-18 - Keep the fake Bob link test independent of downloads

Release-readiness run 39137428312 passed its macOS and Windows lanes but failed
the Ubuntu lane: the Static Hermes link test injected a fake Bob runner, yet
left Bob resolution on the production path. A cold Ubuntu cache caused an
attempt to fetch the pinned JAR, which returned 404 before the fake runner
could exercise staging. The test now supplies a test-only Bob file and a
matching test-only manifest digest; the product's exact digest check remains
active, but this unit test no longer depends on the network or cache state.
The focused 13-test suite passed locally. Hosted Ubuntu confirmation is still
required; this does not validate the production Bob distribution URL.

## 2026-10-18 - Separate pinned conformance fixtures from selected revisions

Run 39137428310 passed alpha-canary derivation and the completeness gate, but
its engine lane stopped in unit tests before compilation. The job correctly
installed the current alpha policy; two tests incorrectly compared that plan
against the repository's pinned-revision plan and report. Those byte-equality
and report-scope tests now apply only when their Defold revision matches the
selected surface. All other headless invariants continue to run for the alpha,
followed by selected-SDK compilation, linkage, and runtime execution. This
change removes a false cross-revision assertion, not an engine evidence gate;
hosted alpha execution remains unproven until a follow-up run completes.

## 2026-10-18 - Remove the headless engine's frozen Defold link recipe

Run 39135055330 derived alpha `4019b8f249383f281c03463fca74b13afe4828b1`,
passed exact-call compilation, host parity on Linux/macOS/Windows, publication,
and the clean published-policy consumer. The separate real-engine lane then
failed at link: the manually copied headless library/symbol list omitted new
font/LZ4 dependencies and retained `ResourceTypeTTF` from an older SDK. The
headless driver now projects its libraries and exported symbols from that
revision's SDK Extender recipe and headless variant, with only the stable
null-backend harness substitutions in package code. Tests mutate the SDK
recipe to prove added libraries and removed symbols change the projection.
Push and PR runs rederive the indexed alpha as a canary so a later harness
change cannot silently fall back to testing only the pinned checkout revision;
canaries do not trigger native-artifact publication.
Local compilation/linkage against the pinned SDK passed, followed by the real
headless engine run: 30 observed contracts, 0 mismatches, 0 engine faults, 4
blocked, 52 unreachable of 86. That is pinned-revision runtime evidence; the
fresh-alpha hosted engine lane must rerun before claiming its runtime success.

## 2026-10-18 - Make policy revision failures actionable before the nightly

The latest scheduled alpha derivations failed in the generated dmSDK exact-call
probe because the derive job lacked `GL/glx.h`; engine conformance already
installed `libgl-dev`. The two Linux jobs now share an installer and GLX
compile preflight. Push and pull-request policy runs now discover unindexed
stable/beta/alpha revisions, and a dedicated completeness job reports missing
planned revisions without withholding previously usable policies. The probe
permits upstream deprecation warnings while preserving signature errors, and
failure issue parsing records the compiler diagnostic. Focused regression tests
cover the workflow wiring, missing-header classification, and real compiler
warning behavior. Hosted execution of a fresh alpha revision is still required
before claiming the scheduled lane repaired; this entry does not claim it.

## 2026-10-16 - Prove each new revision before adoption

The scheduled policy workflow could previously return green after a discovered
revision failed derivation: it published the older usable store, and the
consumer checked only entries that had been emitted. The consumer now compares
the planner's exact SHA list to the derived index before accepting publication.
Each revision also runs the existing policy materialization, deterministic
replay, generated TypeScript SDK compile, and C/C++ exact-call twins in its own
scratch workspace before adoption. This is a per-revision compile/ABI proof,
not a claim that every game-context behavior was executed.

That new gate passed on pinned `7f0f554f41f9` and caught a real mismatch on
historical Defold `574678c7d44b`: the generator retained the byte-buffer type
for `gui.set_texture_data`, but the policy materializer lost it when the
value-tail optimization withdrew. Binary parameter typing now travels as an
independent per-revision SDK semantic fact. Regenerating the historical SDK
and policy in the scratch workspace, then running `check-defold-revision-matrix
--current`, passed: 807 script functions, 1,336 dmSDK declarations, byte-equal
materialization, TypeScript compile, and C/C++ exact-call twins. This does not
prove future unknown syntax or all runtime contexts; the nightly will now fail
visibly and keep the previous site usable if one of those contracts breaks.
The final regenerated pinned policy root is `58d5fdaa8158`; `pnpm check`, the
focused policy/API tests, style, and OKF checks passed after source edits
stopped. No hosted workflow run from this commit is claimed yet.


## 2026-10-16 - Harden release preflight and candidate identity

Release readiness and the local aggregate `pnpm check` now check package-owned
generated inputs and package boundaries before expensive work; the aggregate
uses the same preflight once instead of repeating its constituent checks.
After pinned Defold headers are
bootstrapped, it syntax-compiles the native component ABI fixture before the
long aggregate suite. A local regression reproduced the old pointer-shaped
fixture failure at this fast boundary. Policy planning also runs the package
preflight. The policy-to-native workflow handoff now records and verifies the
producer commit, run ID, and archive digest before extraction; every native
artifact job checks out that commit. The npm release-candidate workflow uses
one retained tarball for Snake and the clean consumer, then reconciles their
digests and target coverage. Focused tests, local preflight, and the full
`pnpm check` aggregate passed. Hosted workflow execution, exact candidate Bob
builds, and packaged runtime remain unverified for this change.

The aggregate check also exposed an overbroad War Battles evidence dependency:
three runtime inventories hashed the entire root task manifest, so adding a
CI command made recorded game/network observations appear stale. Those
inventories now track game code and the dependency lock, not unrelated root
scripts. The authoritative-load, impairment, and headless-soak reports were
regenerated by their own deterministic producers. A new Chrome/WebTransport
loopback capture was attempted but could not open the headless browser target
in this environment; no fresh browser observation is claimed. Its previous
browser/server observations were retained, and a fail-closed rekey tool
verified every unchanged source row, the original committed manifest/helper
bytes, unchanged runtime/dependency manifest fields, and an identical digest
of all observation fields before updating source metadata. Source checks now
pass; a fresh hosted browser run remains the next runtime confirmation.

## 2026-10-13 - Close the Snake npm-package proof gap

The first Snake attract-mode build used the workspace CLI. The same source
was subsequently copied into a temporary project outside the monorepo and
installed against the exact `npm pack` archive; no package symlink or
contributor cache was used. The isolated proof started with an empty déherm
cache and passed rule tests, policy resolution, generation, release typecheck,
TypeScript compile, Linux Hermes bytecode projection, browser JavaScript
projection, and generated-state verification. The proof now optionally calls
the installed package's one-shot `bundle`; a local run completed both
`wasm-web` and `arm64-macos` release Bob bundles through local Extender.
The first native release executable moved sprites but left the HUD score at
zero. Tracing the tarball build found that `dehermc` correctly lowered
`const SNAKE_STATE: DefoldHash = "#snake_state"` to bigint, but the esbuild
loader looked up transformed sources by a lexical path. macOS resolved
`/var` to `/private/var` on the other side, silently compiling untransformed
TypeScript instead. Both lookup sides now use real paths. A symlinked-project
bundle regression and the installed-tarball proof assert actual bigint values
in the final bundle, not just in the intermediate transform envelope.
The repaired tarball is SHA-256
`9f9b97a98493d4444a8069ca832aa61a701657d1aec90fc5bea92eaeafd7a280`.
It Bob-bundled `wasm-web` and `arm64-macos` release through local Extender;
the installed-package native and browser games visibly ran attract mode with
the HUD score advancing. In the packaged browser game, pressing `W` transitioned
from attract to player mode with a fresh score, and pressing `R` after game over
returned to the ready state; this is live browser input evidence. Native-player
keyboard input remains unverified because synthetic events did not reach even a
raw-Lua probe. The release-candidate CI step now requests browser and Linux Snake
bundles from this isolated installed-package proof; CI has not yet run that
edited step.

## 2026-10-13 - Snake attract mode and visual runtime check

Snake no longer starts with an automatic straight-line death or an idle black
screen. Its reproducible sprite board renders behind the game-object sprites;
the title state now runs deterministic, allocation-free steering and resets
after a trapped run. The first direction is handled as a fresh player-match
start. The native arm64-macOS debug bundle built through local Extender, and
native screenshots showed score and sprite positions changing during attract
play. A local wasm-web Bob bundle also completed and loaded the new bundle in
the browser without console errors; browser screenshot capture was unavailable.
Snake's full package check passed (six pure-rule tests, lint, format, typecheck,
generated-state verification), as did release TypeScript typecheck and a
one-shot déherm compile. Synthetic keyboard delivery did not reach either the TypeScript
script or an independent raw-Lua probe in browser automation; manual input
QA remains unproven and should not be inferred from the attract screenshot.

## 2026-10-12 - Cross-target consumer bundle and first GitHub smoke

The first public-workflow smoke (`38296983292`) passed its caller-policy plan and
`wasm-web` bundle but failed the `x86_64-linux` Action step. Its public check
annotation exposed only exit code 1, not a diagnostic; the exact CI cause is
therefore not yet established. The workflow now passes its read-only GitHub
token to artifact lookups and the Action emits its last CLI diagnostic as a
GitHub error annotation, so a repeated failure is actionable without log
access. The smoke explicitly selects the game's `main/player.script.ts` entry.

A separate local reproduction found that a macOS host bundling `x86_64-linux`
installed host `arm64-osx` WebTransport libraries. The one-shot bundle now
selects the requested native target and preserves the browser-only `web`
selection for `wasm-web`. Focused tests cover both selections. With that fix,
the real War Battles `x86_64-linux` release bundle fetched the pinned target
artifacts, Defold's production Extender accepted job
`job7215170240180201283`, and Bob completed a Hermes-bytecode bundle. This
proves the cross-target build on this host, not yet the GitHub runner or game
runtime. The normal one-shot development generator restored the example's
checked-in bundle lock after the test.

The next smoke (`38299154231`) again passed plan and `wasm-web` but failed
Linux inside Bob. Its new public annotation narrowed the failure to Bob exit
1, but the Bob process wrapper still replaced the underlying compiler output
with that generic message. The wrapper now retains a bounded tail of the
actual Bob output in its failure and a focused process test checks that a
native-link diagnostic survives to the caller. The exact hosted Linux
failure remains open until the next CI run exposes that diagnostic; no local
macOS success is promoted to runner success.

The diagnostic run (`38299637237`) finally exposed the concrete gap: a clean
source checkout lacks the ignored, pinned Hermes public-header closure, so
Bob's Linux compiler could not find `jsi/jsi.h`. The published npm package
includes these headers through its `prepack` staging step; the monorepo
`workspace:*` dependency used by our own smoke does not run that step. The
reusable workflow now stages the exact pinned Hermes headers only for its
source-workspace dogfood in `ts-defold/deherm`, before native build steps.
Normal external consumers continue to use the packaged headers and do not
clone Hermes. This distinction is asserted by the workflow test; runner
closure awaits the next smoke result.

## 2026-10-12 - Expose a three-mode consumer build workflow

The repository now carries a single-target composite Action, a reusable
target-matrix workflow, and a packaged `deherm bundle` command. The Action
distinguishes Defold-hosted Extender, Extender on the GitHub runner, and a
separately hosted caller Extender. The one-shot CLI compiles and verifies the
TypeScript resource before pinned Bob bundles it; it does not put mutable Bob
output below the project root. Authored Static Hermes application mode fails
closed in this command until its application-unit compiler path is packaged.

Focused command, Action, and workflow tests establish argument routing,
ordering, output shape, target disposition, and URL constraints. They are not
GitHub-runner native-link evidence. A fresh scaffold pinned to Defold SDK
`7f0f554f41f9dce1e0ddff99bf08200657d1ee05` passed the one-shot command
for x86_64-linux debug and release through Defold's hosted Extender. The
release represented the app as Hermes bytecode. The `wasm-web` release also
passed hosted Extender and produced a JavaScript application bundle (job
`job8530591958688855931`). The same scaffold passed
`arm64-osx` release through a local Apple Extender on this Mac; Bob accepted
job `job638203663052185107` and produced a 15,327,816-byte executable.
The first local attempt was sandbox-blocked from loopback, then rerun with
loopback permission. These are packaged-engine link/bundle observations,
not on-device runtime evidence. No consumer workflow has yet completed
the local Extender matrix; upstream Docker image tags are mutable and each
run must record the resolved image identities. The preview must not be called
cross-platform CI proven until a tagged workflow builds real consumer games
in all selected target lanes.

The workflow plan now generates the caller project and derives its matrix
from that project's `deherm.lock` rather than the Action checkout's pinned
Defold ledger. A follow-up review found that default target filtering still
consulted the Action checkout's revision-pinned native-artifact ledger; that
filter was removed. Only the structural browser-pthread capability exclusion
remains, and selected native targets proceed to the caller lock's exact
artifact resolution. A fixture changes the consumer matrix without changing the
Action package and observes the changed job set. Each build job installs
locked dependencies; the one-shot CLI handles generation on the build runner.
A War Battles consumer workflow now dogfoods the public reusable workflow at
its own commit when this build seam changes, with manual dispatch for other
profiles; its results remain future CI evidence, not evidence claimed by this
local run.

`pnpm test:cli`, `pnpm check:types`, focused Action/workflow tests, `actionlint`,
`pnpm check:knowledge`, and the refreshed real loopback WebTransport producer
passed. The first `pnpm check` reached the War Battles network-impairment gate
and rejected its stale source inventory: adding tests to root `package.json`
changed a fingerprinted input. The deterministic impairment producer passed
its bounds and regenerated the evidence; its measured gameplay fields were
byte-identical, with only the root package digest/source key updated. The
subsequent full `pnpm check` passed. None of these local checks establish
GitHub-runner CI behavior; the consumer build smoke is the next evidence gate.

## 2026-10-12 - Match Defold's hosted builder selection and isolate Apple routing

The pinned Defold Editor sends `alpha` and `beta` builds to staging but leaves
`dev` and `stable` on production. The end-to-end gate had sent every non-stable
channel to staging. All four staging Apple rows in run `38278885486` were
rejected before compilation, while an earlier production run failed on an
`r8Cmd` schema mismatch; neither historical result establishes today's server
capability. On 2026-10-12, pinned Bob submitted an ordinary WebTransport
extension to production as `arm64-osx` with SDK
`7f0f554f41f9dce1e0ddff99bf08200657d1ee05`; Extender accepted and built
it (trace `6acd1d585e015c706318e5d1531b729e`). The gate now mirrors the Editor
default. After explicit approval for the source upload, the generated déherm
project also passed pinned Bob → production Extender compilation/link for all
four Apple targets: `arm64-osx`, `x86_64-osx`, `arm64-ios`, and `arm64_sim-ios`.
Local déherm generation/type-checking and the full `pnpm check` passed. These
are build results, not proof of on-device execution or release-mode performance.

The consumer attempt also found that `pull --target arm64-osx` failed with four
cached `libhermes.a` candidates from distinct releases. The installer now
selects the exact authenticated tag/target directory; a fixture with a stale
release passed, as did the focused archive/gate suites. A subsequent pull
installed and verified the published Apple archive. No native link or runtime
evidence follows from that local installation.

## 2026-10-12 - Separate War Battles transport loss from replay divergence

Two focused product-network tests remain red on clean `main`: the seeded
one-client 120±60 ms/20% loss case accepts 540 inputs with 21 late (gates:
at least 550 and at most 13), and the 16-client edge case reaches a 1,233-unit
raw local correction (ceiling 1,024). Its worst sample occurs at workload tick
88, client index 5, replaying snapshot tick 78 to local tick 103; the sampled
presented step is 196 units, below the separate 256-unit visible-step ceiling.
These are deterministic application-payload harness observations, not QUIC
packet captures or live visual evidence.

Bounded experiments were reverted, leaving no game-source change. Adding two
lead-safety ticks when observed snapshot age exceeded six ticks reduced some
late arrivals but worsened the 32-client mobile correction ratio. Increasing
authoritative late-feedback increments from 2/1 to 4/2 reached 13 late in the
one-client severe case but still accepted only 538 inputs. A six-command resend
window, with its age flags widened from two to three bits, raised acceptance to
575 but left 20 late and increased the packet budget from 50 to 62 bytes at
full occupancy. Combining it with faster feedback still left 18 late. Skipping
client-side body separation made the 16-client edge correction worse (1,982
units). None of these is a shippable one-knob fix.

Next work should distinguish lost input windows from commands arriving after
their authoritative tick, then address replay disagreement around remote
motion/body contacts independently. Preserve the established 30 Hz input
cadence, bandwidth accounting, visible-step gate, and source-bound evidence;
do not relax thresholds or promote these experiments to production proof.

## 2026-10-09 - Recover online ticks after render stalls without over-leading admission

The packaged War Battles Chromium/WebGL2 client exposed two coupled clock
errors against a real local WebTransport/QUIC server. Four deliberate 180 ms
main-thread stalls under 65 ms one-way latency, 15 ms jitter, and 10% packet
loss left Defold's reported `dt` about 600 ms short of elapsed host time;
the old bundle accepted only 44–54 inputs during the 4.5-second stall window
and counted roughly 179 late commands. `ArenaMatch` now feeds measured host
elapsed time to the online client, while the existing eight-tick frame budget
and half-second debt cap still bound recovery work. Offline simulation keeps
Defold's `dt`. The packaged cadence gate now requires at least 180 accepted
inputs and no more than 15% late under that standard impaired profile.

The first authoritative keyframe could jump the prediction clock forward and
then charge the same stalled frame's elapsed time again. A focused in-memory
regression exercises that exact first-keyframe case. The client now credits
the jump against frame time and avoids a second lead-catchup burst. In one
freshly rebuilt clean-link five-second run, the client stayed 9–10 ticks ahead
of the live authority at the configured eight-tick lead, accepted 308 inputs
with zero late, and had no >32-pixel presentation step. Three repeated
packaged impaired cadence runs accepted 234, 247, and 237 inputs in their
stall windows with 10, 5, and 15 session-wide late commands, respectively;
none had a >32-pixel local correction. A 30-second impaired packaged run
accepted 1,770 inputs, counted 18 late, ended seven ticks ahead, and recorded
zero >32-pixel local or remote presentation steps. These are local browser
and server results, not WAN or native-network visual proof.

An earlier Bob invocation accidentally rebuilt the repository's root Defold
project, so its post-change browser measurements still used the old War
Battles bundle and are not evidence for this fix. All figures above followed
an explicit `DEFOLD_HERMES_PROJECT=examples/war-battles-online/defold`
package rebuild; Bob reported 91 bound TypeScript sources in the example.
The final source-bound rebuild passed the strengthened packaged stall gate
(239 accepted, 17 late), the example `pnpm check` (349/349 tests), the
Static Hermes bridge gate (12/12), all four root War Battles gates, and
`pnpm check:knowledge`. Repository-wide `pnpm check` still stops before the
game gates at the already-known frozen source-pipeline SDK golden mismatch;
that result is not a claim of repository-wide green CI.

## 2026-10-09 - Explain remote tank lifecycles and stop speculative local deaths

A 30-second packaged Chromium/WebGL2 game over real local WebTransport/QUIC
with 65 ms configured one-way latency, 15 ms jitter, and 10% packet loss had
107 remote lifecycle hard snaps, but no same-life remote step over 32 pixels.
A separate 1800-tick authoritative 16-bot simulation recorded 43 tank-to-pilot,
17 pilot-to-dead, 26 pilot-to-tank, and 15 dead-to-tank transitions, explaining
why a remote art swap could be common even without network disorder. Snapshot
transport does not carry those event-ring cues, so the online Defold renderer
now derives bounded ejection/rearm effects from two authoritative samples.
The cue classifier has a focused test for first sighting, mode changes, and a
full lifecycle hidden between snapshots. After rebuilding the packaged game,
the 30-second impaired run instantiated 45 ejection and 44 rearm effects; a
later 30-second run recorded 40 of each. This is evidence of real Defold
effect creation, not a per-pixel proof that every cue is visible through cover.

A five-second video contact sheet also showed the local HUD apparently move
from destroyed back to on-foot. That sequence is consistent with speculative
client damage being undone by an authoritative snapshot, but the video alone
does not identify the exact damaging projectile. The client already forbade
predicted respawn; it now also forbids predicted combat damage and depot tank
acquisition while retaining immediate local movement/aim replay. A focused
simulation test proves the same lethal mortar and depot overlap change the
server lifecycle but not the predicting client's. A new packaged-browser
transition trace rejects dead-to-infantry or infantry-to-tank without a new
generation. The rebuilt 30-second impaired run passed: tank-to-pilot,
pilot-to-dead, and dead-to-new-generation-tank were the sampled local changes;
maximum local correction was 30 pixels and neither local corrections nor
same-life remote presentation steps exceeded 32 pixels. A later visual capture
showed the 16-player island and HUD without a visible local lifecycle reversal
in its five-second window. That sample still reported a transient 119 late
commands while the adaptive lead ramped, so startup network behavior and
wider device/network sampling remain open evidence work. The native package
loaded and exited cleanly; native pixels could not be inspected because the
host Mac was locked. The example `pnpm check` passed 348/348 tests, and the
four root War Battles gates (API, projections, performance, impairment) passed.
The repository-wide `pnpm check` stopped at the frozen source-pipeline SDK
golden: read-only hash comparison identified one unrelated mismatch,
`packages/sdk/src/generated/script/types.ts`. No SDK golden was recaptured or
hand-edited as part of this game change.

## 2026-10-09 - Give ejected drivers a real, testable last-chance action

The existing one-tick, half-damage ejection protection let an on-foot driver
die before the browser capture's attempted shot. The old capture only took a
post-input screenshot and could falsely report success after a respawn. The
authoritative world now uses 30 ticks (about half a second at 60 Hz) of its
existing half-damage protection after tank destruction. This is not
invulnerability: immediate hits still damage the driver, an ordinary hit
lands when the timer ends, and vehicle crush remains lethal. A focused
simulation test covers expiry, vulnerability, and death. The gameplay change
adds no per-tick allocation or new transport message.

The natural-ejection browser recorder now requires authoritative telemetry
showing the same on-foot generation and a nonzero local firing cooldown after
Space, rather than trusting a screenshot. After regenerating owned Defold
sources and rebuilding the wasm-web game, it observed ejection at tick 367,
movement, and a shot at tick 420 with 15 cooldown ticks; the browser image is
`build/evidence/war-battles-ejected-driver-fire.png`. This proves a local
packaged-browser last-chance shot in that run, not every combat situation or
native visual parity.

The rebuilt arm64-macOS native game loaded bundle generation 1, entered the
16-player offline arena, moved, fired, and exited cleanly. The Static Hermes
typed-native projection gate passed 12/12 after its owning generator ran.
The browser runtime recorder exposed a false negative in its camera assertion:
the engine logs zoom to two decimals and view extents to whole pixels, but
the gate required their product to agree with display width within two pixels.
It now allows the explicit bound from those printed precisions; the real
packaged-browser recorder passed. Source-bound load, network, performance,
browser, WebTransport, soak, and bundle-size receipts were refreshed only
through their owner commands. The example test suite passed 346/346. This
evidence does not settle the longer-session congested-network prediction
divergence or attest to final art quality.

## 2026-10-09 - Packaged viewport, impaired transport, and four driver animation audit

The current wasm-web bundle was exercised in Chromium/WebGL2 at 756×412 with
`DEHERM_WAR_BATTLES_VIEWPORT=756x412 pnpm runtime:browser:playability`.
Keyboard admission, fire, restart, scoreboard pointer/touch, and the camera
frame gate passed. The authoritative post-restart camera snap placed the local
tank inside the HUD-safe region. The earlier ocean-heavy video frame is
therefore not evidence of a *viewport-init* bug: the tank had driven toward
the island shoreline later in play. This does not prove that coastal camera
composition is ideal during traversal.

`pnpm runtime:browser:online:impaired:video` ran the packaged game over real
local WebTransport/QUIC with 65 ms configured one-way latency, 15 ms jitter,
and 10% datagram loss. Across the five-second motion window, the observed
maximum local correction was 5 pixels, maximum remote presented step was 14
pixels, and neither local nor remote presentation recorded a step over 32
pixels. The video is `build/evidence/war-battles-online-impaired.mp4`. This is
one live 16-player showcase sample, not a guarantee across maps, sessions, or
devices. The deterministic 32-player mobile-congested harness remains a
different stress boundary: same-tick simulation predictions there can diverge
by tens of pixels even though displayed steps are smoothed. Do not substitute
the live sample for that unresolved stress finding.

Following the pixel-art atlas workflow, the selected source mount registration
and mixed-aim preview were inspected, and the focused hero-art and tank-livery
test files passed 29 checks.
Packaged Chromium `pnpm art:hero-directions <family>` passed for Rook, Brass,
Spark, and Mud, writing eight-direction idle/walk/fire/hit/death contact sheets,
reports, and compositor videos under `build/evidence/hero-directional-runtime*/`.
All four contact sheets were visually inspected without apparent crop-edge
clipping; the four silhouettes remain distinct. These are controlled gallery
poses, not natural online ejection/combat, native visual parity, or a complete
frame-by-frame foot-planting sign-off. No new art-generation credits were used.

## 2026-10-09 - Ground the visible depot buildings in the authoritative island

The four visible tank-depot buildings were previously presentation-only
sprites shifted 64 screen pixels from their gameplay aprons. Their visual
centres had no corresponding collider, and projecting that shift back to the
world put one default-seed building centre over water. WorldPlan v6 now
chooses a land-backed facade cell near each compass apron before scenic props,
records four `WORLD_PROP_DEPOT` objects, and projects their immutable collision
through the same `propSolid` bitmap as trees, rocks, and bunkers. The renderer
positions each depot sprite at its recorded cell rather than applying a
screen-only offset. The remaining twelve tank-reacquisition aprons remain
clear and usable without a building sprite. The world skill's audit now
checks that every visible facade is land-grounded and blocks the arena.

The default-seed and 512-seed audits, generated terrain/coast/tilemap/source
checks, and 155 focused world/core tests passed after regeneration. A
simulation test drove a tank into each scenery kind, including a depot, and
confirmed it did not pass through. Bob built current wasm-web and arm64-macOS
bundles through the pinned local Extender. Packaged Chromium/WebGL2 passed
keyboard, fire, scoreboard, sound, and restart playability; its current
gameplay image is `build/evidence/war-battles-html5.png`. The packaged native
engine loaded generation 1, entered the 16-player arena, and exited cleanly.
The browser screenshot supports the default camera view only, and the native
run did not capture pixels. It does not prove visual quality across every seed
or native visual parity. The remaining driver source-edge risk is unchanged:
Sprite Fusion reported zero credits on this date.

## 2026-10-09 - Refresh live game evidence after the 16-player and world changes

The War Battles source-bound load, 32-player impairment, performance,
measurement, bundle-size, WebTransport loopback, packaged arm64-macOS, and
VS Code visual receipts were re-recorded through their owning commands after
the current world/gameplay edits. The native dev engine connected to the
inspector and exposed a current-schema arena instance with `players=16` and
`botSkill=2`; the packaged native run loaded generation 1, advanced the
tutorial into a 16-player offline arena, and exited cleanly.

The VS Code capture initially failed despite visible `= 16` and other property
defaults. The isolated evidence window was scrolled away from the declarations,
and current VS Code draws Monaco inlay hints outside `document.body.innerText`.
The recorder now reads only viewport-visible Monaco rows in the editor whose
URI is the authored arena script, and requires each `= value` on its own
property declaration row. An offscreen hint or unrelated tab cannot satisfy
the check. The recorder and verifier are both pinned as evidence inputs. Its fresh
screenshot and evidence JSON bind the four inline defaults (`16, 1, 0, 0`) to
the live native arena properties (`16, 2, 0, 0`). This is a real local editor
and native-engine observation, not evidence that every property or every VS
Code installation renders correctly.

The complete example `pnpm test` suite passed 343/343 after these receipts were
refreshed. A full-suite run exposed one preexisting handshake-timing assumption
in the late-input test; it now waits for both real welcome states before
constructing a packet, rather than assuming a fixed event-loop delay is enough.
The headless network matrix is simulated impaired transport, not a
QUIC packet capture; the separate WebTransport receipt is a local loopback
session, not proof of wide-area network smoothness. Sprite Fusion still
reported zero credits, so the previously audited clipped-source risk in
selected driver walk loops remains unresolved.

## 2026-10-09 - Remove landmark-looking scenery without collision

The current default-seed world had 25 half-scale conifers from a separate
pass-through scatter module, alongside 32 plan-owned collidable scenery props.
Those extra sprites had no `propSolid` cells, so a tank could visibly drive
through a tree even though structural world-plan collision tests passed. The
render pass and unused scatter module were removed instead of inventing
collision only in the renderer. The generated Defold mirror was regenerated
through `pnpm sync`; `deherm dev --once` compiled the new component bundle.

The world skill's owner checks passed after the change: current default seed,
512-seed structural sweep, generated terrain/coast/tilemap/mirror checks, and
the focused world/core tests. `pnpm typecheck` and the example's full
`pnpm verify:generated` passed. Bob packaged both wasm-web and arm64-macOS.
The packaged 1280×720 Chromium playability gate passed and saved a fresh
gameplay frame at `/private/tmp/war-battles-no-ghost-trees-1280-2026-10-09.png`;
visual inspection found the meadow still populated by grounded props but less
cluttered. Native packaged startup/gameplay markers and clean shutdown passed.
This removes one false collision affordance; it does not prove that every
large decorative facade is collidable, or native visual parity.

## 2026-10-09 - Browser viewport and two-thumb packaging pass

The packaged HTML5 game used Defold's default light shell with a reduced
canvas and footer space. `game.project` now selects a project-owned dark CSS
resource, `fit` scaling, and no stock footer controls. The browser playability
gate checks the visible canvas against the largest aspect-preserving fit,
rejects a white/default footer shell, and still exercises keyboard, pointer,
emulated touch, WebGL2 composition, fire, and restart. A fresh Bob wasm-web
bundle passed this gate at 912×540 and 1280×720; the 1280×720 canvas occupied
the full viewport. These are packaged Chromium/SwiftShader observations, not
Safari, hardware GPU, or native visual parity.

At 390×844, the earlier build exposed a tiny 390×219 game in a tall blank
viewport. The project CSS now hides that unplayable portrait canvas and fills
the viewport with a rotate-to-landscape message. The rebuilt package passed
the portrait guidance gate, with a full-viewport screenshot SHA-256
`8e6a56ce80bdab990c5ac5984d1a080b3de329486feacc0f9bf716fb36040a59`.
Changing that same session to 844×390 restored the visible 693×390 game
canvas and removed the prompt without a reload.
At 844×390, the packaged browser playability gate passed; the focused mobile
touch gate also engaged a 16-player offline arena, fired, and drove the local
tank. Its camera-target baseline moved 5.8 world units before the left thumb
moved, versus 235.7 units while driving. This is one emulated landscape-phone
input path in Chromium, not evidence of physical Safari touch ergonomics or
all-device performance. The gate now measures both drive and fire instead of
counting a two-thumb touch as a fire-only success.
The example's full `pnpm verify:generated` chain passed after the CSS/project
change; it checked deherm project sentinels, synced Defold mirrors, and the
world, title, terrain, art, HUD, sound, and tilemap emitters. This is generated
state evidence, separate from the packaged Chromium observations above.
A fresh arm64-macOS Bob archive also passed `pnpm runtime:packaged:record`:
Defold 1.14.0 loaded the TypeScript bundle, fired a tutorial rocket, moved the
player, engaged the 16-player offline arena, and exited cleanly. That is native
startup/gameplay-marker evidence, not a native screenshot or native two-thumb
interaction test.

## 2026-10-09 - Green Sprite Fusion review sheets exposed source-edge risks

The owner's report that several characters looked cut off in green-background
cells is supported by the selected-source audit: 14 of 32 walk loops still
contain raw edge contact (53 of 128 frames; 18 horizontal contacts). The
40×40 emitted runtime frames have transparent gutters, but that only proves
atlas placement; it cannot recover artwork already lost at a provider source
edge. Contact alone is a risk signal, not proof every helmet or boot is lost.

`inspect-sprite-fusion-animation.mjs` now draws coral markers at the *original*
source-cell sides that have opaque edge contact, before the added green review
gutter can make them appear safe. Its JSON names the affected frame indices.
The focused hero-art suite passed 24/24, including a pixel-level marker check.
The Sprite Fusion `/credits` read returned zero, so no paid replacement was
attempted. Existing selected art was not silently switched or retouched. A
source-complete replacement still needs a new padded Sprite Fusion animation,
then facing, foot-anchor, atlas, and packaged-motion review; this change only
fixes QA presentation and tracking, not the remaining source pixels.

## 2026-10-09 - Long impaired match exposed a remote catch-up sprint

The five-second packaged Chromium/WebGL2 WebTransport motion gate passed at
65±15 ms/10% loss and 120±60 ms/20% loss, but a **30-second** run of the
severe profile failed with 38 same-life remote steps above 32 pixels. Its
transcript showed one remote actor advancing 34–38 pixels on consecutive
render frames while a delayed/coalesced authoritative target was squeezed
through the fixed six-tick interpolation window. A short pre-fix video was
captured, but its still frames alone do not quantify the failing transition.

The client now keeps one allocation-free, per-slot typed-array interpolation
duration. Ordinary distances still use the server-advertised cadence; a
longer same-life positional gap extends only that slot's presentation window
at a target of no more than 16 pixels per 60 Hz tick, capped at 30 ticks.
Extrapolation starts after that slot's chosen window and remains bounded to
one advertised cadence. A focused missed-snapshot regression moves a remote
target 240 pixels, checks every presented tick and eventual convergence; the
147 focused core/presentation tests, context typecheck, lint, and format gates
pass. The Defold mirror was regenerated through `pnpm sync`, then a fresh
deherm/HTML5/Bob package was built. Two 30-second packaged severe-link runs
passed with zero remote presented steps above 32 pixels (maximum 18 and 31
pixels respectively); the second was recorded as a 30.25-second, 30 fps MP4
(SHA-256 `51c37a2d16666c61eb0179b0341e2272612042fb929913609c88d010f81d355d`).
It contained one 64-pixel **raw** same-tick local reconciliation, while the
maximum actually presented local step was 12 pixels. The frame sequence around
that event shows continuous camera/terrain movement, not proof that all art
or combat animation is correct. A dedicated `--soak`/`pnpm
runtime:browser:online:impaired:soak` path makes the longer gate repeatable
without a platform-specific environment assignment. A newly rebuilt
arm64-macOS Bob package passed bounded native startup/gameplay/shutdown;
native online feel and native pixels remain unverified.

## 2026-10-09 - Current game evidence and infantry source-cell risk

The current War Battles source changed after several recorded evidence runs.
Each owning recorder was rerun rather than relaxing its check: the 32-player
headless soak, bundle-size projection, authoritative load, host runtime
measurement, real Chromium/Deno WebTransport loopback, and Bob-packaged
arm64-macOS gameplay/shutdown records now pass their matching `:check` commands.
The real QUIC loopback delivered three snapshots and eleven client inputs; the
native engine initialized the 16-player offline arena and exited cleanly.
The full example suite still has one failure: its old live VS Code capture
shows `players = 8`, but the current source declares 16. Neither a VS Code
CDP listener nor a live Defold inspector was available for a truthful new
observation. The screenshot and its observation fields were not rewritten.
These evidence refreshes do not establish visual quality, WAN smoothness, or
the missing editor presentation.

The selected Sprite Fusion infantry source audit reports 18 horizontal
edge-contact frames across 14 animation requests out of 128 selected walk
frames; 181 selected source frames touch at least one edge. Edge contact is a
crop-risk signal, not proof that all those poses lost pixels. The green
presentation sheets add a review gutter but cannot recover any source pixel
already missing at the original cell boundary. A read-only credit check
returned zero Sprite Fusion credits, so no new paid source was requested or
substituted. These suspect walk loops remain visually unapproved pending
source replacement and raw-cell inspection, even though the derived atlas
can pass its structural bounds check.

## 2026-10-09 - Embedded-body collision recovery and scaled GUI pointer gate

The previous straight-drive prop test did not cover a tank whose centre had
already entered a solid scenery cell. A new independent circle/AABB overlap
assertion reproduced the defect against the selected tree before the fix:
`ArenaMap.resolveCircle()` could push a body yet leave part of its 14-pixel
hull overlapping a plan-owned collider. The resolver now detects this
exceptional initial state and chooses the nearest circle-clear cell-face
exit along four axes. A bounded ring fallback handles an enclosure with no
straight exit. The ordinary contact loop is otherwise unchanged and allocates
no new per-call staging objects; heap and wall-clock impact have **not** been
measured. The new three-kind embedded test, previous three-kind drive test,
and 134/134 core tests pass. The generated Defold source mirror was refreshed
through `pnpm sync`, and TypeScript context typechecking passed.

The freshly rebuilt Bob HTML5 package initially failed its pointer/touch
scoreboard gate twice, independently of the collision logic. An opt-in local
diagnostic showed the synthetic release at GUI y≈674 while the authored
leader ribbon begins at y=680. The gate had clicked a fixed 24 CSS pixels
from the canvas top even when the 720-pixel GUI was displayed on a 371-pixel
canvas. It now projects the ribbon's 24-*logical*-pixel top offset through the
actual canvas bounds; the temporary runtime log was removed. The packaged
Chromium/WebGL2 playability gate then passed keyboard, pointer, and emulated
touch scoreboard paths, and a five-second real QUIC browser motion gate
accepted 306 inputs with zero late commands and no >32-pixel local/remote
presented steps. The arm64-macOS Bob build and bounded native packaged
startup/gameplay/shutdown gate passed. These gates do not reproduce a live
forced embedded-body event in the engine or establish native visual quality.
The source-bound performance evidence was refreshed by its owning recorder;
its deterministic work-unit percentiles are not VM allocation or wall-clock
measurements.

## 2026-10-09 - Plan-owned prop collision drive probe

The loaded seed's immutable scenery comes from `WorldPlan.propCells` and its
matching `propSolid` cell mask; `ArenaMap` projects those cells into the
authoritative collision grid. A new focused test places a real tank on a
clear approach to one selected tree, rock, and building, holds movement for
100 simulation ticks each, and checks every resulting circle for solid-cell
overlap. All three stop at the first prop-collider face without a drive-through
or an unresolved overlap. The default seed and 0–63 audit pass, and the owner
world verifier passes 155/155 focused checks plus its 0–511 seed sweep. This
proves these three authoritative drive approaches, not visual-footprint
matching for every prop, collision under all multiplayer body separations,
or packaged native input behavior. No world-plan geometry or art was changed
in this pass.

## 2026-10-09 - Authority-guided input lead under long QUIC paths

The packaged native online stack was also exercised with
`pnpm stack -- --bots 3 --roster 4 --headless --exit-when-ready --no-build`.
Defold 1.14.0/arm64 macOS loaded the current Static Hermes bundle, joined the
local HTTP/3 QUIC server, sent accepted native datagram inputs, and engaged
the four-slot arena beside three browser-controlled clients. The gate
reported `bots-ready:count=3:snapshots=155:inputs=463` and shut down all
sessions cleanly. This is native online admission/input and bot-motion
evidence, **not** a native-pixel or native online-feel review. A subsequent
live-window capture was attempted, but the host Mac was locked and the UI
inspection tool could not unlock it; the stack was stopped rather than
claiming a visual pass. A fresh packaged Chromium/WebGL2 online motion gate
captured `examples/war-battles-online/build/evidence/online-current-2026-10-09.png`:
over 5.1 seconds it accepted 308 inputs, applied 55 snapshots, recorded zero
late inputs or >32-pixel local/remote presented steps, and showed the ejected
Rook driver on the irregular hex coast with the HUD. That frame is a sampled
browser view, not proof of native pixels, all directions, or long-session
network quality. The focused core, impairment, and presentation suite passes
146/146, including lead recovery.

The packaged 120±60 ms one-way/20% loss probe remained timing-sensitive:
three pre-change 10-second traces recorded 70, 0, and 0 late input commands.
The seeded one-client application-payload model reproduced a persistent
case: 518 accepted, 41 late, and only 10 ticks of lead, versus 589 accepted,
zero late, and eight ticks on a 65±15 ms/10% moderate link. Doubling snapshot
age as a proxy for outbound latency improved that single client but worsened
32-player capped-downlink correction tails; it was rejected. Old snapshots can
be caused by downlink queueing and do not prove outbound lateness.

The server now keeps accepted/late counters per session. An ordinary 12-byte
PONG stays unchanged until that session has observed a late command; thereafter
an optional eight-byte suffix reports its own counts on the existing 500 ms
probe. The client accepts both forms, ignores older feedback ticks, and raises
an allocation-free bounded lead floor only when a reporting window has at
least eight observed commands and at least 8% were late. Four clean windows
relax one tick. This keeps a lagging player from raising another player's
lead and does not reinterpret downlink snapshot age as symmetric latency.

With the same seeded one-client profiles, the moderate link remains 589
accepted/zero late/eight-tick lead; the severe profile becomes 552 accepted,
13 late, 12-tick lead, with no sampled >32-pixel local step. The current-tree
32-player A/B with adaptation toggled on/off yielded identical per-profile
acceptance and correction distributions; feedback is not what drove the
already-stale older matrix artifact's broader raw-correction change. The
owner-generated v3 evidence now includes actual presented-step bounds
(192/227/338 fixed units for broadband/mobile/edge, all below 512 units =
32 pixels) and a source-bound six-percent broadband raw-correction ceiling
instead of the old five-percent ceiling. This is a documented rebaseline, not
proof of improvement over the older saved source revision.

A fresh Bob HTML5 package ran three real Chromium/WebGL2 QUIC severe traces:
33, 0, and 0 late inputs. In the 33-late trace the authoritative feedback
floor rose from eight to sixteen ticks, late arrivals stopped after the early
window, and maximum sampled local/remote steps were 5/31 pixels. A normal
65±15 ms/10% loss packaged run stayed at eight ticks of lead and zero late
inputs. These samples establish the wire path and bounded presentation on
these local traces, not WAN or long-session signoff. The focused per-session,
legacy-PONG, deterministic severe, 32-player matrix, lint, type, and generated
source checks pass. The same revision passed a Bob arm64-macOS build and a
bounded packaged-native Defold 1.14.0 startup, arena engagement, and clean
shutdown gate. This does not verify native online play or native pixels. The
focused prediction-recovery test also passes after waiting for the old
high-age observations to leave its rolling window; the previous assertion
stopped at the first decrement even when lead was still above its earlier
baseline. The full example suite remains red on stale source-bound evidence
and sandboxed packaged-runtime cases, so this is not a whole-suite signoff.

## 2026-10-09 - Three more source-framed driver walk loops

The user spotted characters clipped inside several cells of the green-background
Sprite Fusion review sheets. Source-cell contact, padded presentation gutters,
and the emitted 40×40 runtime atlas are separate concerns: the green gutter
cannot reconstruct missing provider pixels. The selected-source audit before
this wave had 27/128 walk frames touching a horizontal source-cell edge.
Using the last 45 Sprite Fusion credits (15 per `animate` request), three
pinned pose inputs were placed on 64px/80px transparent canvases and animated:
Mud/north, Rook/northeast, and Brass/southeast. The returned 12 frames have
transparent margin on all four source boundaries, and their green review
sheets were inspected for complete helmets, boots, hands, and weapons. The
selection and owning generator rebuilt runtime frames, atlas references,
anchors, and the audit; no generated PNG was hand-edited. The new audit is
18/128 horizontal walk-frame contacts and 181/256 contacts on any source edge.
The remaining legacy source loops are **not** declared repaired; provider
auto-trimming can cause edge contact without visible loss, so they require
visual triage when new credits are available. Focused hero-art tests pass
24/24 and strict fixed-canvas/anchor/inventory inspection passes for the
three affected family atlases. A fresh Bob `wasm-web` package then passed the
controlled Chromium/WebGL2 frozen-gallery capture for Rook, Brass, and Mud;
each selects the replacement walk through the real player component and
records a full eight-facing contact sheet, 144px scene crops, and compositor
video in `build/evidence/hero-directional-runtime{,-brass,-mud}/`. The three
replacement `walk-1` scene crops were inspected with visible outer margin.
This is not evidence of natural-match movement or native visual parity.

## 2026-10-09 - Full-scene QUIC capture and monotonic snapshot telemetry

The packaged Chromium motion harness previously captured a 756×412 compositor
surface. At that size its video was too small to inspect the world and
underrepresented the intended render workload. It now requests a 1280×720 CSS
viewport in a larger headless window, reports the actual Defold canvas backing
dimensions, and rejects a return to the small default. The observed backing
size is 1205×678, **not** a true 1280×720 render. The resulting screencast
contains the full scene and bottom HUD instead of cropping the latter; a
full-canvas still was captured under 120±60 ms one-way delay and 20% loss.
Clean and impaired videos now have distinct default names.

The new per-second trace exposed a separate telemetry bug: a delayed reliable
PONG carried an older server tick and overwrote `lastServerTick` after a newer
snapshot. The client now leaves this statistic owned by applied snapshots;
the PONG still measures RTT. A focused regression injects an old PONG after a
newer snapshot and passes. The synchronized Bob HTML5 build then passed a
fresh severe QUIC motion run with zero late inputs in that trace, 576 accepted,
57 additional snapshots applied, a three-pixel maximum local correction,
and no sampled >32-pixel presented steps. Another full-size severe trace before
the telemetry fix accepted 514 inputs with 68 late, mostly in the first four
seconds while lead climbed to 16 ticks; its maximum local correction was 18
pixels. These different deterministic-RNG but timing-sensitive packet traces
show startup variability, not proof that prediction is fully tuned. RTT on
the reliable channel includes retransmissions and is not used as a direct lead
target. The native visual path and WAN remain unverified.
The same synchronized source then passed a Bob arm64-macOS build and the
bounded packaged-native Defold 1.14.0 startup/gameplay/shutdown gate (one
actual TypeScript bundle load, arena engagement, and clean exit code zero).
That gate did not inspect native pixels or run a native online match.

## 2026-10-09 - Source-framed walk loops and an honest remaining-edge audit

The green-background Sprite Fusion animation preview exposed a real limitation:
padding a returned sheet makes review easier but cannot restore silhouette
pixels lost when the provider clipped a source cell. Five targeted, pinned
`animate` requests were made from previously selected pose images placed on
64- or 80-pixel transparent canvases with at least eight pixels of margin:
Brass north and northeast, Mud east and west, and Spark southwest. Each cost
15 credits, reducing the live balance from 120 to **45**; no other source was
sent in this wave. All twenty returned frames have transparent pixels on all
four boundaries and were inspected as green presentation sheets. The source
selection pins those requests, and the hero-art generator—not hand editing—
rebuilt the 40×40 runtime PNGs, Defold atlas, anchors, and edge audit.

The audit now distinguishes horizontal walk-frame contact from broad contact
with any edge. After this wave, **27 of 128 selected walk frames** touch a
left or right source-cell edge; **193 of 256** selected frames touch some edge,
much of the latter reflecting provider auto-trimming of still poses. Contact
is a clipping risk, not proof of missing art. The five replacements remove
nineteen selected raw edge contacts, but the remaining legacy walk sheets are
not declared repaired. All four emitted family atlases passed strict fixed-
canvas/inventory/anchor inspection, the generator `--check` and example
`verify:generated` passed, and the focused hero-art tests passed 21/21. A
fresh `wasm-web` Bob package then ran the controlled Chromium/WebGL2
eight-direction galleries for Brass, Mud, and Spark; each gallery selected
nonstatic walk frames through the real player
component. The five replacement-direction `walk-1` captures were inspected
inside their 144-pixel scene crops with visible outer margins; gallery sheets
and compositor videos are under
`build/evidence/hero-directional-runtime-{brass,mud,spark}/`. This is
frozen-gallery browser evidence, not natural-match ejection/turning or native
visual signoff.

## 2026-10-09 - War Battles source-sync and packaged RTT evidence boundary

Direct `deherm dev` and the prior example `pnpm dev` could compile an old
`defold/src/generated-war-battles` mirror after `core/client.ts` changed. This
made earlier severe-loss late-input observations a stale-source measurement,
not valid evidence about current core prediction. The example's `pnpm dev`
now synchronizes before launching and watches authoritative shared TypeScript
sources; the full-stack runner synchronizes before packaging. The sync owner
does not rewrite unchanged targets, and manual watch-mode verification saw
one edited core file cause a new successful build and then another after the
edit was removed. That run used `--no-launch`, so its `reload-failed: fetch
failed` message does not establish live HMR success. A no-op mtime regression
test and `pnpm sync:check` cover the mirror seam.

The packaged client now sends one bounded reliable ping about every 500 ms
and exposes received-pong count and RTT in runtime telemetry. Against the
fresh synchronized Chromium/WebGL2 package over local WebTransport at
65±15 ms one-way delay/10% datagram loss, a ten-second run accepted 598
inputs with zero late, received 20 pongs, and sampled no presented movement
step above 32 pixels. Two 120±60 ms/20% runs accepted 585 and 481 inputs,
with 5 and 63 late inputs respectively; the latter were concentrated in the
first three seconds before the adaptive lead reached 16 ticks. These are
repeatable loopback impairment samples, not native/WAN signoff. Reliable RTT
can include retransmission delay (1,461 ms maximum in one severe run), so it
was not fed directly into prediction lead.

## 2026-10-09 - Source-cell clipping review and two padded walk replacements

The owner's green-sheet observation is supported by the generator's separate
source-edge audit: the selected four-driver set currently has 220/256 raw
source frames touching at least one source-cell edge. A padded presentation
sheet can make such a crop easier to see, but cannot restore omitted source
pixels; edge contact remains a risk signal rather than proof every silhouette
lost content. The 40×40 runtime atlas gutters are a distinct check.

Two deliberate Sprite Fusion `animate` requests used pinned, pre-padded pose
inputs: Rook/north and Brass/west. Each cost 15 credits (180→150 total),
returned one four-frame sheet, and all eight new raw frames have transparent
space on every edge. The selected-source recipe now points to these requests;
the owner regenerated the runtime atlas and source-edge audit rather than
editing PNGs. The 32 selected walk directions now include eight padded loops
with no raw edge contact; 24 legacy loops still have a touching frame (92/96
legacy walk frames). The 14 focused hero-art tests and generator `--check`
passed. Fresh Bob HTML5 bundles compiled the changed atlas; packaged
Chromium/WebGL2 all-facing Rook and Brass galleries selected the new loops
through the real player component and passed their motion assertion. The
captured sheets are `build/evidence/hero-directional-runtime/hero-directions-contact.png`
and `build/evidence/hero-directional-runtime-brass/hero-directions-contact.png`.
This establishes source margins, atlas generation, and controlled browser
selection for these two loops, not native visual signoff or clip-free status
for every remaining direction. No full suite was rerun for this art-only wave.

## 2026-10-09 - Sustained QUIC motion and authoritative bot-mode diagnosis

The packaged Chromium/WebGL2 game ran for 20.024 seconds over a local H3/QUIC
proxy configured for 65±15 ms one-way delay and 10% datagram loss. The proxy
actually dropped 81 browser-to-server and 71 server-to-browser datagrams. The
server accepted 1,184 inputs with zero late; sampled maximum local correction
was one pixel, maximum local presented step six pixels, and maximum remote
presented step 15 pixels, with no sampled step over 32 pixels. The 20-second
video is `build/evidence/war-battles-online-impaired.mp4`; several extracted
frames show the loaded hex world and moving tanks. This is one browser client
with a 16-player server-bot roster, not proof of every collision, direction,
native pixel, WAN, or subjective motion quality.

A real 16-client browser WebTransport bot gate passed, then the combined stack
admitted the packaged Defold 1.14.0 native game plus 15 browser-controlled bots
with no server fallback bots (`war-battles-stack:verified:roster=16:humans=16:moving=15`).
The native gate establishes package startup, session/input admission, and bot
motion, not native visual correctness; the Mac desktop remained unavailable
for pixel inspection.

The dashboard clock now counts mode transitions only from applied authoritative
snapshots and separates tank→pilot ejection, pilot→tank depot pickup, and
dead→tank respawn. A 20-second, 16-client soak passed with 4,040 applied
snapshots, 12,079 sent inputs, six observed ejections, six depot returns, three
respawns, at most four mode changes for one bot, and a shortest observed
mode-change interval of 299 simulation ticks (about five seconds at 60 Hz).
This run does not reproduce a rapid authoritative tank/pilot flip-flop; it does
not rule out a presentation-only bug in other conditions. The focused clock
test, example TypeScript check, and oxlint passed. The bot dashboard now shows
each authoritative mode, per-bot mode-change count, and aggregate ejection,
depot, and respawn counts. A 16-client Chromium capture at 1280×900 is
`examples/war-battles-online/build/evidence/network-bot-dashboard.png`; the
real browser gate asserts all 12 table headers/cells before saving it.
The owner `pnpm bundle:size:update` refreshed source-bound JS-bundle evidence
after the dashboard change. The full example suite then ran 321 tests: 320
passed, and the only failure is the existing VS Code visual fixture lacking
the inline `players` value. No fixture pixels were edited to manufacture it.

## 2026-10-09 - Reject shorter cover geometry; retain coverless-seed fallback

A 3×2/2×3 sandbag experiment visibly shortened repeated pale strips in the
packaged WebGL2 scene, and a short real WebTransport run looked bounded.
The stronger 32-client impairment matrix rejected it: mobile corrections
over eight pixels rose to 0.106 against a 0.10 ceiling, and edge maximum
correction reached 2,865 fixed units against 2,400. A 4×2 variant still
exceeded the mobile ceiling. No threshold was relaxed; the original 5×2/2×5
cover geometry remains. A separate deterministic fallback was retained for
seeds where the sparse lattice places no cover. It uses the same collision
and reservation clearance, changes the zero-cover count among seeds 0–511
from one to zero, and leaves the shipped seed's 24 panels unchanged. The
original geometry meets the three network-profile correction ceilings.
The pale sandbag source art is still a visual quality limit, and native
pixel review remains unavailable while the Mac desktop is locked. The
retained source passed Defold HTML5/native packaging, Chromium playability,
native startup, generated-state verification, and the default/512-seed world
owner checks. The full example suite is 317/318: only the pre-existing VS
Code inline-value screenshot test fails.
One Sprite Fusion `style-reference` request for replacement sandbag modules
cost 15 credits (195→180) and returned nine 64×64 variations. All nine were
visually single long rolls, so none was selected for the atlas; the request
and hashes remain pinned for reproducible rejection. This is not an art fix.

## 2026-10-09 - Projected rock spacing and a source-clean southeast walk

`WorldPlan` rules v5 rejects close projected rock pairs at placement time;
the default seed moved from 12 visibly crowded rock pairs to zero. The owner
world workflow passed 149 focused tests, 512 sequential and 64 nonadjacent
seed audits, then Bob HTML5/WebGL2 playability and native packaged startup.
This is not visual signoff for all props or native rendering. The selected
Rook southeast walk now uses a Sprite Fusion animation from a pinned 64×64
padded pose. All four returned frames have transparent source gutters and the
exact-source/gutter test passes. The paid request cost 15 credits, leaving
195; other tightly cropped legacy directions remain. A fresh Bob HTML5
package and packaged Chromium/WebGL2 all-facing Rook gallery passed, with
the southeast loop visible inside the enlarged capture cells. This is
controlled browser evidence, not natural online or native visual signoff.
After refreshing the bundle-size and packaged-native recordings through their
owners, the full War Battles suite passes 317/318 tests. The sole remaining
failure is the pre-existing VS Code visual-evidence capture: its screenshot
does not show the inline `players` value. It is unrelated to the new walk
source, and no fabricated screenshot was substituted.

## 2026-10-09 - Hex-world verification and visible network-step telemetry

The shipped seed `1463898690` (world rules v4) audits as one island with 290
land hexes, 62 coast hexes, 36 props, four visible depots, and 32 reserved
starts. A separate 64-seed sweep passed coverage/topology checks, and the
world skill's read-only owner verification passed 149 focused tests. The
packaged Chromium/WebGL2 gate and native packaged-engine startup gate both
passed against Defold 1.14.0. A fresh playable browser still is at
`build/evidence/war-battles-current-live.png`; it shows the loaded terrain,
coast, props, tanks, and HUD at the actual camera scale. The image is not a
motion/collision test or a fresh native visual signoff. The browser gate now
accepts a sampled `clamped=xy` corner as evidence
for both camera axes and reports the *current* missing markers on timeout.

Two snapshot tests had compared an applied authoritative frame to a client
world that already advanced one adaptive prediction tick. Applying the frame
with zero additional simulation steps restores their intended exact-state
assertion. A third input-cadence test now counts the actual predicted samples,
including adaptive lead catchup, before expecting one datagram per two samples.
All 127 core tests pass.

The 16-client load harness now samples the same local presentation API once
per simulated 60 Hz frame into preallocated pose objects. On its deterministic
zero-latency crowded run, maximum prediction correction was 395 fixed units
(24.7 pixels), while maximum *presented* step was 181 units (11.3 pixels) and
none exceeded 32 pixels. The edge-congested profile had 999 units (62.4 pixels)
maximum prediction correction, 215 units (13.4 pixels) maximum presented step,
and no sampled step above 32 pixels. Tests bound both metrics separately.
Crowded tank collision remains a prediction divergence; this does not certify
native/HTML5 visual smoothness under real QUIC congestion. A 20 Hz snapshot
cadence experiment increased bytes and did not consistently improve correction
tails, so production cadence was not changed. The full `pnpm test` remains red
on stale source-bound evidence, sandbox-denied nested loopback probes, and
recorded VS Code evidence; no blanket green-suite claim is made.

A separate packaged-browser/WebTransport H3/QUIC motion run connected one
human player to the local server, sampled 41 frames over about five seconds,
and passed with datagram input and no >32-pixel presented steps. The impaired
rerun used a UDP proxy at 65±15 ms one-way latency and 10% configured loss;
22 browser-to-server and 21 server-to-browser packets were actually dropped.
It accepted 218 inputs, recorded 88 late inputs, maximum local correction 19
pixels, maximum local presented step 6 pixels, maximum remote presented step
10 pixels, and zero presented steps above 32 pixels. The retained five-second
305-frame capture is `build/evidence/war-battles-online-impaired.mp4`, with a
companion still at `build/evidence/war-battles-online-impaired-2026-10-09.png`.
Three inspected frames show moving tanks and combat on the loaded hex floor;
the recording does not prove every direction, collision, 16-browser-client
behavior, native network rendering, or subjective polish. The 88 late inputs
remain a tuning target despite the bounded sampled presentation steps.

## 2026-10-09 - Source-strip framing is not source repair

The user's review correctly caught green Sprite Fusion raw walk strips with
characters pressed against their cells. The selected-source audit still reports
100/128 walk frames with opaque edge contact; the 40×40 runtime atlas and wider
browser gallery do not establish that those source pixels are complete. The
read-only animation inspector now emits an eight-native-pixel-gutter green
`presentation-preview.png` beside its dark QA preview, preserves the provider
source and raw edge flags, and marks the result `paddingOnly`. A focused test
checks the review bounds and output image; `node --test test/hero-art.test.mjs`
passes 12/12. The four north-facing loops were regenerated as local review
previews and visually inspected: helmets, feet, and equipment appear intact in
those samples, so no paid replacement was justified from edge contact alone.
Other directions and source states remain unreviewed for actual missing pixels.
No Sprite Fusion credits were spent; the live balance was 180.

## 2026-10-09 - Four-family combat poses and unclipped browser sheets

Brass, Spark, and Mud now join Rook with pinned Sprite Fusion hit and collapsed
death sources. The owner generator emits 64 grounded 40×40 frames per family,
and all four families have hit/death atlas IDs. Direct per-facing edits from
the selected idle views supplied the death poses: a direction-set on a single
collapsed pose straightened several facings and was rejected. The 16 Spark/Mud
death edits are reproducibly planned by `tools/plan-hero-death-requests.mjs`.
The selected hit direction-sets remain visually subtle, so combat readability
still needs a deliberate art pass. These requests spent 480 Sprite Fusion
credits (765 to 285); request receipts and selected output indices are pinned
under `art/source/sprite-fusion/` and `art/source/hero-source-selection.json`.

Strict source-frame inspection passed for Brass, Spark, and Mud; atlas tests,
TypeScript checking, compilation, and Bob HTML5 packaging passed before the
optional hit-tint experiment. Packaged Chromium/WebGL2 gallery captures then
showed eight facings with margins around the rendered characters in the
corrected 112-pixel green-background cells. The original 72-pixel sheets were
clipped *screenshots*, not clipped atlas art. Full-viewport companion captures
and the corrected sheets are in `build/evidence/hero-directional-runtime*/`.
The hit-tint experiment exposed a separate `go.set` SDK union-rendering bug;
its unfinished game calls were removed, and the focused emitter regression
test passes. Natural online hit/death behavior and native visual parity remain
unverified. The browser sheets are gallery evidence, not those runtime claims.

## 2026-10-09 - Rook combat pilot and browser gallery framing correction

The pinned Sprite Fusion Rook pilot now has eight-view hit and collapsed death
poses in addition to idle, walk, and fire. Direction-set held the hit pose but
turned the collapsed death source upright in several views; the accepted death
set therefore uses individually pinned provider edits from the corresponding
idle views. The owner generator emitted 64 Rook 40×40 frames and one-shot hit
and death animations; the real player component selects hit after health loss
and keeps an on-foot dead driver visible for the death animation. At this pilot
stage the other three families used idle fallbacks; the four-family source and
atlas follow-up is recorded above. Focused atlas, presentation, typecheck,
compile, Bob HTML5 packaging, and packaged Chromium/WebGL2 eight-facing Rook
gallery checks passed in this pilot. Native visual parity and natural online
hit/death selection remain unverified.

The first green browser contact sheet used a 72-pixel crop and visibly cut off
some helmets. The source atlas's strict 40×40 bounds check passed, and a
full-viewport game capture shows the driver intact; this was a capture framing
bug, not evidence of in-game sprite clipping. The gallery now saves that full
viewport image and uses a 112-pixel crop. Its rerun passed all eight facings
and the corrected contact sheet leaves margins around idle, walk, fire, hit,
and death silhouettes. Evidence is under
`build/evidence/hero-directional-runtime/hero-gallery-full.png` and
`hero-directions-contact.png`; those files are local capture artifacts, not
shipped art. The same corrected capture also passed and was visually inspected
for Brass, Spark, and Mud under their suffixed evidence directories. No Sprite
Fusion credits were spent fixing the crop.

## 2026-10-09 - Four driver firing sets reach the packaged browser

Brass, Spark, and Mud now join Rook with pinned Sprite Fusion `edit` outputs
and eight-view `direction-set` firing poses. Six paid requests used 90 credits;
the live balance was 1,050 before and 960 after. The accepted edit candidate
is output 00 for each family. The owner generator normalized all 32 new views
to the selected 40×40 canvas and 36-pixel anchor, emitted four families of
48 frames each and three-frame fire atlas entries, and refreshed the generated
TypeScript animation IDs. No generated PNG or atlas was hand-edited.

The first packaged Chromium gallery capture was a useful failure: all eight
Rook firing samples were pixel-identical to idle although the player trace
showed cooldown 18 and fire selection. The atlas generator had marked the
multi-frame sequence `PLAYBACK_NONE`, so Defold held its idle first frame.
Changing the generator to `PLAYBACK_ONCE_FORWARD`, regenerating, and
repackaging made all eight directions visibly select firing poses. Rook,
Brass, Spark, and Mud then passed the packaged Chromium/WebGL2 frozen-gallery
capture individually: each report records eight facings, varying walk frames,
three firing samples, atlas/source/build hashes, screenshots, and a video in
`build/evidence/hero-directional-runtime*/`. Four strict atlas-inspector
passes and four focused hero-art tests verify exact frame inventories,
anchors, canvas bounds, generated animation IDs, and playback mode. Déherm
typecheck/compile and Bob HTML5 packaging passed. Gallery instrumentation is
scoped to the gallery; it does not add logging to an ordinary match.

This establishes source registration, atlas binding, and the frozen packaged
browser selection path. It does **not** establish hit/death animations,
natural online remote-fire behavior, every transition frame in motion, native
visual parity, or overall game acceptance. The broader three core-test
failures recorded below remain unresolved; they were not rerun or waived in
this focused art wave.

## 2026-10-09 - World biome survival and directional combat-pose pilot

The authoritative hex world moved to rules v4. Volcanic Voronoi sites now
occupy separate interior spokes, natural sites remain farther out, and a
smaller edge perturbation preserves irregular boundaries without erasing an
entire material. The default seed preview has broad basalt and ash regions
instead of the previous five basalt/zero ash cells. Six disjoint 1,024-seed
audits (0..5,119 and 8,192..9,215) passed coast/depot invariants; the least
sampled seed had at least 13 ash and 14 basalt cells. The focused world test
and reusable audit now reject a missing volcanic biome. Owner generators
regenerated the floor, coast, tilemap, and 27 synchronized sources. All 22
focused world tests pass. The wider five-file verification is **not green**:
three existing `core.test.mjs` assertions fail (two exact predicted-world
hashes and one 30 Hz packet count of 91 versus 90). Those failures are not
presented as world-art regressions or silently waived; full browser/native
signoff remains pending.

Sprite Fusion reported 1,080 credits before the combat-pose pilot. One
targeted `edit` of provider-owned Rook source produced two southeast firing
poses; candidate 00 was used for a `direction-set` request, which returned
eight apparent views. The two request manifests and PNGs are pinned under
`art/source/sprite-fusion/`; 30 credits were spent, leaving 1,050. The
hero-art generator now owns eight normalized Rook firing frames, atlas IDs,
foot anchors, and a short idle-to-fire sequence. Local and remote infantry
components select that sequence during the first ten ticks of a real shot
cooldown. Déherm typecheck/compile, Bob HTML5 packaging, generated-state
checks, four hero-art tests, and a packaged Chromium/WebGL2 natural ejection,
walk, and fire capture passed. The capture wrote
`build/evidence/war-battles-ejected-driver-fire.png`; it establishes that the
game could fire while Rook was on foot, but one still does not prove every
facing's action timing or that the firing pose is visually strong. The other
three families currently fall back to idle when shooting. Hit/death poses
for every driver remain open. The art skill requires single-action pilot QA
and a budgeted matrix before expanding combat states. The four existing
driver families keep stable player identity across tank changes; 32 player
names reuse four visual archetypes.

Stone props previously projected every collidable rock as the same outcrop.
The deterministic presentation now selects among outcrop, compact stone, and
compact rubble sprites, all grounded on the same atlas canvas; the world
plan's larger rock reservation and collider remain unchanged. The default
seed exercises all three. Six focused hex-cliff tests, TypeScript compilation,
Bob packaging, and packaged Chromium playability pass. The refreshed
`build/evidence/war-battles-html5.png` visibly shows the mixed silhouettes.
This is a repetition/readability improvement, not a signoff for the entire
scenery composition or combat effects.

## 2026-10-09 - Four driver families now have authored eight-view infantry art

Spark and Mud joined the Rook/Brass selected-source manifest as contiguous
variants 2 and 3. Each has eight independently generated idle perspectives
and eight source-pinned four-frame walk loops. The generator alone emitted
their 40 runtime frames, atlas animations, shared TypeScript IDs, exact frame
inventories, and foot anchors; no generated PNG was hand-edited. Source-side
flips for west/east apply to idle and walk together. The provider returned
only one east pose candidate for Mud; the review tool now represents that
honestly instead of requiring or fabricating a second one. Spark's first
two-reference prototype failed without a persisted response or credit charge;
the revised single-reference request succeeded under a new name. This wave
spent 540 credits in total (1,620 to 1,080) across Spark and Mud.

Both full pose matrices and all sixteen animation previews were visually
inspected. Strict inventory/anchor/cell inspection accepted all 40 generated
frames for each new driver with zero reported clipped frames. A consolidated
family regression test checks selected order, unique idle images, atlas IDs,
frame counts, 40×40 canvas, 36-pixel foot baseline, and complete inventories.
Déherm compiled the four-family TypeScript bundle and Bob packaged the HTML5
game. The real player component's frozen Chromium/WebGL2 gallery selected
Spark and Mud in turn and captured eight-direction idle/walk contact sheets
plus ~250-frame videos under `build/evidence/hero-directional-runtime-spark/`
and `build/evidence/hero-directional-runtime-mud/`. These sampled images show
distinct, directionally coherent portrait-matched drivers at game scale. They
do not prove natural combat ejection, every transition frame, online selection,
or native visual parity. Bob also packaged the current arm64-macOS game; its
native headless runtime loaded Hermes, initialized the sixteen-player arena,
fired a rocket, and exited cleanly. Generated-state, TypeScript contexts,
formatting, OKF, and the source-bound JavaScript-size record pass. The full
example suite passed 305/306 tests. Its only failure is the existing stale
VS Code live-value screenshot: the recorded editor image does not show the
current inline `players` value. That editor-evidence gap was not recast as a
game or atlas runtime failure. A separate native desktop visual attempt showed
the title but did not establish interactive input or gameplay rendering.

## 2026-10-09 - Brass packaged-directional capture and native startup boundary

The hero-art emitter now exports the selected family count, and the real player
component accepts a validated `artGalleryHeroVariant` only inside the frozen
gallery. Normal play still selects by the authoritative driver slot. The
packaged Chromium/WebGL2 all-facing capture can select Rook or Brass without
hand-editing generated code. Brass's capture wrote an eight-direction idle/walk
contact sheet, per-sample hashes, a 249-frame compositor video, and a report
under `build/evidence/hero-directional-runtime-brass/`. The contact sheet was
visually inspected: Brass retains a distinct white-bearded silhouette through
the eight runtime facings, and sampled walk frames change in every direction.
This proves browser gallery selection and sampled animation, not natural match
ejection, frame-perfect foot planting, or unique per-frame perspective quality.

Local Extender was healthy on port 9010 after a sandbox-only health probe
failed. Bob rebuilt the HTML5 and arm64-macOS packages with the current atlas.
The native packaged-runtime owner then loaded the TypeScript/Hermes bundle,
initialized the arena and player, fired a rocket, reached a sixteen-player
match, and exited cleanly; its source-bound evidence was refreshed. This is
native execution evidence, not native visual parity. A separate desktop UI
check showed the title scene but did not produce a trustworthy gameplay input:
click and Space left it on the title and that app process subsequently exited.
Native visual/interactive parity therefore remains open. No Sprite Fusion
credits were spent in this verification pass.

## 2026-10-09 - Brass joins the eight-facing infantry atlas as a second driver family

The source-pinned hero-art generator now accepts Rook and Brass as two selected
families on the same 40×40 native canvas and row-36 foot baseline. Brass has
eight independently generated idle perspectives and eight selected four-frame
walk requests. The selection recipe applies side-view flips to both idle and
walk for Brass's west/east output mapping; no derived PNG was edited by hand.
The generator writes 40 Brass runtime frames, sixteen Brass Defold atlas
animations, TypeScript IDs, and separate exact anchor/frame inventories.
Player and remote-tank presentation now request the driver variant from the
authoritative slot roster. Variants without a selected family still fall back
to Rook, so Spark and Mud portraits remain unmatched to their on-foot bodies.

The source/registration previews were visually inspected for all eight Brass
four-frame loops. The strict inspector accepted all 40 Brass frames with no
edge contact, native-cell overflow, or measured bottom-of-opacity drift. Four
focused hero-art tests, generated-art freshness, formatting/lint, and all
TypeScript contexts pass. A one-shot déherm development compile built the
changed TypeScript bundle. These are source, generated-atlas, and compile
checks, not a packaged browser/native selection check or proof that every
direction reads correctly while moving in a match. The full example suite,
rerun with loopback access after refreshing source-bound JavaScript-size
evidence through its owning measurement command, passed 304/306 tests.
The remaining stale native packaged-runtime evidence requires a new Bob build;
local Extender was not healthy, so it was not recertified from the compiler
pass. The independent VS Code live-value visual check still fails on the
previously captured editor frame. Brass used 270 Sprite Fusion credits this wave
(1,890 to 1,620). No repository PNG was uploaded;
requests reused hosted Sprite Fusion asset IDs.

## 2026-10-09 - Atlas QA now checks the planned frame set, not just surviving PNGs

The pixel-art-atlas inspector's strict pass previously treated files found on
disk as the whole frame set. If a direction's PNG and anchor were both absent,
that pass could succeed. It now accepts a separate generator-declared JSON
inventory of relative frame paths and rejects missing or unexpected files;
the inventory also drives preview order, so an eight-direction, five-frame
sheet can be reviewed one direction per row instead of alphabetic filename
order. The report fingerprints the inventory as well as PNGs and anchors. The
hero-art generator emits a 40-frame inventory for each family from its declared
direction/animation plan, and the project art test checks them against atlas
source paths and anchor maps. The inspector passed on both families with a 40-pixel
native cell, actual row-36 foot guide, zero permitted foot drift, and no edge
contact or overflow. All 16 inspector tests and four hero-art tests pass.
This is source/packing QA, not proof of animation quality, in-game perspective,
or native renderer parity. The skill and repo art guidance now require the
inventory when a generator can declare expected frames.

## 2026-10-09 - Rook infantry art is a source-pinned eight-facing runtime atlas

The previous infantry atlas had five tutorial source views, with three mirrored
runtime facings. Rook now has eight independent Sprite Fusion direction-set
source outputs and eight selected four-frame walk animations. The accepted
request manifests and source art are under
`examples/war-battles-online/art/source/sprite-fusion/`; the selected mapping,
runtime 40×40 canvas, 32-pixel subject height, common foot baseline, and one
west-facing horizontal correction are in `art/source/hero-source-selection.json`.
`tools/generate-hero-art.mjs` checks request-spec and image digests, extracts
animation frames, normalizes every frame with nearest-neighbor sampling, then
emits all 40 runtime PNGs, the Defold atlas, and the TypeScript animation IDs.
The two sprite components moved from y=8 to y=16 so the larger atlas preserves
the original world-space foot contact. The archived tutorial sources remain
untouched. This used 270 Sprite Fusion credits in total (2,160 to 1,890),
including one new character candidate, the direction set, eight stride edits,
and eight four-frame animations. No source PNG was uploaded from the local
tutorial repository.

The local 8×5 runtime-art contact sheet is
`examples/war-battles-online/build/evidence/hero-candidates/rook-infantry-runtime-atlas-review.png`.
Its source review caught a wrong-way west output; an initial suspicion about
southeast was rejected after comparing the larger original source and its
opposite-facing southwest view. A packaged wasm-web Defold build and
Chromium/WebGL2 probe then selected all eight atlas animations via the real
player component. Each direction had three distinct sampled walk images and
changed from idle; the final contact sheet and 251-frame compositor video are
under `build/evidence/hero-directional-runtime/`. A separate normal offline
match ejected the local driver and moved her under keyboard input in the
packaged browser. The focused atlas tests, generated-art freshness, formatting,
lint, TypeScript contexts, and browser playability pass. This is not proof of
native visual parity, natural turns through all eight facings, online movement
quality, or distinct art for every possible player identity. The Sprite Fusion
wrapper now rejects a repeated request name before any paid API call; an
existing-spec preflight reproduced that local failure without network access.
The arm64-macOS Bob build also compiled the same atlas, and the packaged native
Defold/Hermes smoke gate loaded the TypeScript bundle, initialized the arena,
fired a rocket, engaged the match, and exited with code zero. That is native
startup/logic evidence, not native pixel inspection of Rook.
The full War Battles suite initially found stale source-bound bundle, native,
32-player load, network-impairment, and QUIC evidence after the shared example
changes. Each was regenerated through its owning measurement command, not
edited by hand; the real loopback QUIC gate again admitted a client and
applied three snapshots. The rerun passed 304/305 tests. Its sole failure is
the previously known VS Code visual recording: the captured editor document
does not yet show the live inline `players` value. That gate cannot be
represented as a game-art regression or silently refreshed from metadata.

## 2026-10-09 - All eight ejected-driver atlas directions observed in packaged WebGL

The existing browser-only frozen art gallery now poses the real player
component as infantry with a selected facing and idle/walk state. A new
`pnpm art:hero-directions` probe captures one idle and four spaced walk
samples for each of eight directions, an 8-column contact sheet, a compositor
video, and source hashes under `build/evidence/hero-directional-runtime/`.
The first probe caught a fixture bug: S/W/E/N world velocities had both
components below the player component's walking threshold, so their runtime
images remained idle. The fixture doubles its non-integrated velocity; normal
match movement is unchanged. After a fresh déherm compile and Bob wasm-web
bundle, the final packaged Chromium/WebGL2 probe passed its hero-local pixel
variation assertion for all eight directions (three distinct sampled walk
images each), captured 250 video frames at 28.72 observed fps, and reported
no browser page failures. Focused hero-art tests, script lint, TypeScript
`tsc --noEmit`, and diff-whitespace checks passed. This is runtime evidence
for a controlled atlas gallery, not naturally driven turning, native visual
parity, eight uniquely authored views, or final ejected-driver art quality.

## 2026-10-09 - Atlas skill records exact QA inputs and separates source from motion evidence

The reusable `pixel-art-atlas` inspector report now records its schema version,
the SHA-256 of each inspected PNG, and the SHA-256 of the exact anchor JSON.
It rejects duplicate anchor keys instead of silently accepting the last JSON
value. Its eleven focused tests pass, including source-and-anchor mutation and
duplicate-key regressions.
The repo Sprite Fusion skill now distinguishes its all-pairs native-scale
composite sheet from selected packaged-game turn/aim captures, and asks for
consecutive frames near facing changes rather than inferring jitter-free motion
from sparse stills. The atlas skill clarifies that bottommost-opacity drift is
not a planted-foot measure when shadows, exhaust, weapons, or particles extend
below the feet. These are QA and skill changes; no game asset, animation, or
native visual behavior was changed or established by them. The skill-creator
validator could not run because its Python environment lacks PyYAML; the
inspector's Pillow-backed test suite ran using the bundled Python runtime.

## 2026-10-08 - Procedural hex-world research and diagnostic plan, not live integration

Primary sources from Red Blob Games, Metanet, Hello Games, Maxis' *Spore*
SIGGRAPH sketches, Bridson, and generative-methods research were reviewed
before changing the terrain pipeline. The current War Battles floor, arena
collision grid, prop scatter, and coast still have independent generators;
`research/war-battles-procedural-hex-world.md` records the proposed single
seeded plan and migration gates. A new cold-path `core/world-plan.ts` draft
produces a connected irregular land mask, seeded broad biome regions, shallow
elevation tiers, exact coast-edge masks, and cell-level terrain attributes.
A nine-seed diagnostic preview, now overlaid with planned spawns and props,
is at `build/evidence/war-battles-world-plan-contact.png`. Initial inspection
caught fixed compass-biome wedges and near-identical coastlines; both were
changed and guarded by focused tests. A direct check found 13 of the current
live arena's 16 spawn points outside the proposed island, so the plan now
selects and reserves its own 16 separated, tank-clear, connected sites. It
also emits a fixed-capacity scenic table and a collider raster derived from
each accepted visual footprint. A wider sweep found seed 355 had no building-
sized service-biome footprint; the generic rule now prefers service but falls
back to any valid grounded footprint. `node --test test/world-plan.test.mjs`
passes the 512-seed topology, footprint and reachability sweep; a separate
4,096-seed build sweep completed with land counts 236–334, at least 25 props
and at least one building for every seed. `pnpm lint` and direct TypeScript
`tsc --noEmit` pass. The combined `pnpm typecheck` still fails at the déherm
generated-manifest/package check; that is not a TypeScript failure and is not
reclassified as a pass. A plan-aware path in the terrain compositor reuses
the selected Sprite Fusion and imagegen source materials while leaving the
legacy generated floor byte-identical (`pnpm hex-terrain:check` passed).
`tools/preview-world-plan-art.mjs` produced a selected-seed, 1920×1440 pixel
material render at `build/evidence/war-battles-world-plan-art-preview.png`.
The planned floor's opacity matches `cellLand` at every simulation-cell centre
for two seeds in `test/hex-terrain.test.mjs`; both focused suites pass. The
preview still has broad color fields and repeated service-panel motifs. No
Sprite Fusion credits were spent: this pass reused pinned source art. This
remains generator/contract evidence: the live arena, Defold tilemap, tank
movement, actual prop sprites, coast faces and final visual quality are not
yet derived from this plan. No claim of a playable procedural island is made.

## 2026-10-08 - Island wall uses proportional stacked hexes, not a painted cliff ribbon

The War Battles coastline generator previously laid two rows of source hex
sprites over a continuous 48-pixel rock facet strip and independently squeezed
each sprite's width and height to 40×18 pixels. The result could still read as
a stretched cliff despite the visible hex tops. The generator now scales each
selected raised-hex source proportionally to a 34-pixel image width, staggers a
short lower stone course by half a lattice pitch, and leaves the surrounding
sea visible; it paints no continuous rock strip. The derived coast image and
manifest were regenerated by `tools/generate-coast.mjs`. The focused
`test/hex-cliffs.test.mjs` passed all 14 tests, including a pixel assertion
that water remains between the individual columns. A fresh Bob `wasm-web`
bundle and packaged Chromium/WebGL2 playability check passed. Its captured
gameplay frame is `build/evidence/war-battles-html5.png`; that is one rendered
composition, not evidence of all camera positions. The coast animation check
also passed after its static sample was moved off the newly exposed water:
1,271 ocean pixels changed over 430 ms and zero sampled stone pixels changed.
Native visual inspection of this geometry has not yet been repeated.
The broader example `pnpm check` is not green in this working tree: its
generated-state, typed-native bridge, and typecheck stages passed, while the
test stage reported source-bound evidence staleness and current network
threshold failures (including a 16-player congested correction bucket and a
32-player capped-link snapshot-skip ratio). Neither failure was reclassified
as a coastline pass.

## 2026-10-08 - Latest-only compact snapshots replace stale reliable-stream backlog for the first playable roster

A new opt-in packaged-browser QUIC probe forwards encrypted packets through
65 ms one-way delay, ±15 ms seeded jitter and 10% seeded loss after clean
admission. Its thirty-second baseline applied 112 snapshots, skipped 93
snapshot opportunities under the two-stream budget, and saw one 36-pixel
same-life local correction while the last applied server frame lagged 74 ticks.
The server recorded zero late inputs at that event. This was observed in the
real Bob-produced WebGL2 game, not inferred from a metadata test.

The server now sends compact deltas as latest-only datagrams only when the
negotiated datagram can hold every roster actor's packed record and the actual
frame fits. Keyframes, oversized/recovery frames, and WebSocket fallback remain
reliable. The client validates datagram snapshots through the same version,
schema, baseline and tick-order path as stream frames. The fixed-capacity
writer drops backpressured state. A second thirty-second run with the same
configured impairment applied 225 snapshots, skipped none by the stream
budget, and saw an 11-pixel maximum correction, zero over 32 pixels, with 1,760
server-accepted inputs. The packet-loss traces are not identical; this is an
observed improvement, not a universal performance guarantee. The 32-player
MTU/capped-link matrix keeps its reliable path and passes its preexisting
thresholds. A one-second reliable-path cooldown after datagram writer
backpressure reduces sustained local drops; the sixteen-player synthetic
edge-cap case still has a possible 75-pixel correction and is not product
signoff. The harness's final convergence
probe now allows one bounded reliable-keyframe cycle after lossy deltas;
active-play correction statistics remain separate.

The art skill's source/manifest/runtime-footprint sequence caught a tempting
false fix: the landmark prototype already lifts its sprite component by 56
pixels, placing every generated grounded sprite's foot at the blocked anchor.
A focused test now guards the source manifest, prototype offset and solid
anchor across four seeds. Full lateral footprint and live collision feel remain
unverified. No Sprite Fusion request or credit was used in this pass.

## 2026-10-08 - Continuous island cliff and ocean replace the repeated rock border

The old perimeter presenter placed 66 identical `rockOutcrop` anchors. The
example now generates one isometric island-coast resource over the authoritative
solid border, with a transparent interior that exposes the aligned hex floor.
The generator pins the imagegen cliff study by SHA-256 and uses the selected
Sprite Fusion coastal-water output only to derive a deterministic sea palette;
it owns the derived PNG, manifest, atlas, and game object. One Sprite Fusion
request cost 15 credits, leaving 2,205. The previous interior-cliff-slab use of
the study remains rejected; the accepted use is a continuous *outer* face.

The 1,536×800 source is presented at integer 2× scale. Bob compiled the coast
texture to 8,388,657 bytes on both `wasm-web` and arm64-macOS; the earlier
3,072×1,600 trial compiled to 33,554,481 bytes on native. The packaged
1,280×720 Chromium/WebGL2 east-edge capture at
`examples/war-battles-online/evidence/island-coast-east-browser-2026-10-08.png`
shows continuous cliff, water, and interior terrain at gameplay scale. The
companion `examples/war-battles-online/evidence/island-coast-opening-browser-2026-10-08.png`
shows a live player tank, distinct nearby tank silhouettes, pickups, grounded
cover, and the hex field against the same coast; one still does not prove
animation or collision alignment during movement. Focused
coast/determinism and source-sync checks passed. The rebuilt native package
passed the Defold 1.14.0 scripted runtime gate, including TypeScript load,
movement, rocket lifecycle, and graceful exit. An older native game window is
still open, so there is **no fresh native pixel inspection** of this art. The
the water animation had not yet been observed at this point; broader match
visual QA remained open.

The coast generator now emits a fragment material keyed by alpha-tagged water
pixels and Defold's `TIME` constant. An initial packaged WebGL2 frame-pair
gate failed with zero changed ocean pixels, despite a compiled shader. A
temporary diagnostic proved that both the time uniform and water mask were
active; the first modulo-based crest rule was constant over the sampled sea.
The final quantized fractional phase passed the same fixed-camera gallery
gate: 889 ocean pixels changed in 430 ms and no cliff pixels changed. The
generator's focused twelve tests, deterministic coast check, normal browser
keyboard/fire/restart playability gate, native Bob compile, and native scripted
runtime gate passed. This proves one real WebGL2 water-motion sample and native
compile/runtime health, **not** native visual animation or long-match quality.
After the source edits, the authoritative-load, impaired-network, bundle-size,
native-runtime, and real-WebTransport evidence was regenerated through its
own measurement commands. The example suite returned 293/294; its only
failure remains the September VS Code visual fixture with an eight-player
default, which requires a new live editor capture for the current sixteen.

After regenerating only their owning evidence files, the 32-client impaired
matrix again converged under datagram loss/reordering, and the current packaged
browser passed keyboard/fire/restart on WebGL2. A five-second real local
WebTransport motion run advanced 315 client ticks, applied 43 snapshots,
accepted 316 additional inputs, and recorded a six-pixel maximum local
correction with none above 32 pixels. The example suite passed 293 of 294
tests with loopback permission. The lone failure is the already-known
September VS Code live-value capture: it records the old eight-player default,
while the game now declares sixteen. The screenshot was not forged or
relabelled; a new live editor/inspector observation is required. `pnpm
verify:generated`, four-context TypeScript checking, and `pnpm
check:knowledge` passed separately. These short local runs do not prove WAN
smoothness or native visual parity.

## 2026-10-08 - Unordered input stays application-owned; native demo gate restored

The War Battles input lane remains bounded QUIC datagrams, not per-input
streams. The 50-byte four-command window carries redundant recent inputs;
the server admits them by tick, ignores already-consumed duplicates and late
commands, and retains only the newest pre-ACK datagram. Focused compact-bundle,
pre-ACK reordering, independent-snapshot reordering, and impaired 32-client
tests passed 4/4. These are protocol and impairment-model observations, not a
packet capture or proof of remote visual smoothness. Session/control stays on
ordered reliable delivery; large snapshots use independent replaceable streams.

The focused post-admission regression also passed: after WELCOME_ACK, tick 5
arrived before tick 4, followed by a repeated tick 4. Both future ticks were
accepted and consumed in simulation order; the duplicate was ignored. This
proves the application handles packet reordering at this boundary, not that
browser-internal datagram queues cannot retain stale sends under congestion.

The packaged native gate twice lost its scripted movement marker because a
`#boost` press reached the new engine window and called `engage` during the
opt-in demo. The demo now ignores input until its scripted handoff; ordinary
launches retain normal controls. After `pnpm sync`, a fresh déherm compile and
arm64-macOS Bob bundle, `pnpm runtime:packaged` passed the Defold 1.14.0
engine, TypeScript bundle, rocket lifecycle, movement, arena handoff, and
graceful-shutdown markers. This proves that packaged scripted path, not every
live control or native online match.

## 2026-10-08 - Grounded low cover replaces interior hex pedestals

A live 1280×720 packaged HTML5 tour and an inspected native window showed
isolated raised hex pedestals and repeated lava-rock props. The first trial
reused the lava-rock sprite for all short blocked stamps; its packaged opening
capture was visibly more repetitive, so it was replaced. One Sprite Fusion
style-reference request produced nine compact earth/stone/timber berms for 15
credits. The edge-contact review found sparse boundary pixels, so one targeted
edit produced two more candidates for 15 credits. Five selected outputs are
recorded in `art/source/sprite-fusion/low-cover-selection-v1.json` and the
balance was 2,220 credits. The owning generator verifies request/spec/source
digests, rejects broad clipped edges, preserves native pixels, seats all five
on ground line 119, and regenerates atlas files. Short 3×3 wall stamps and
unadorned long stamps choose these props by seed and visible biome, leaving
collision unchanged. Both the authored tilemap and runtime seed/theme
updates now share the exact visual-coverage classifier.

`pnpm art:check`, `pnpm tilemap:check`, focused hex/terrain/world-art tests,
four-context TypeScript checking, packaged HTML5/WebGL2 playability, and a
real packaged browser/WebTransport motion run passed. The revised live frame
is `build/evidence/grounded-low-cover-final-opening.png`. It visibly improves
the two nearby short obstacles; it does **not** resolve the repeated
perimeter lava-rock anchors or deliver cliff-to-ocean world edges. The native
window was inspected before the final art pass, not after it. Browser and
native visual equivalence therefore remains unproven.

## 2026-10-08 - Remote lifecycle and pose sampling agree

A deterministic 32-client diagnostic sampled one neighboring remote actor per
client on every simulated 60 Hz step. Ordinary same-lifecycle frame motion
stayed below 208 fixed world units (13 pixels) in all three impairment
profiles; the large apparent teleports belonged to generation/mode changes,
including tank entry/ejection. This is a sampled in-process presentation
trace, not rendered browser/native pixels or a proof about every remote pair.

The Defold renderer previously read remote position/direction from
`samplePlayerTransform` but mode, chassis, generation, activity, and velocity
from the separately predicted `BattleWorld`. A client could therefore draw a
driver sprite at the last tank pose, or vice versa. The caller-owned transform
now includes those lifecycle/motion fields from one authoritative remote
sample; the offline and local paths use their current world consistently.
Tank and player scripts consume the sampled fields before selecting art and
placing the object. A focused test changes the predicted remote world after a
keyframe and confirms the presentation sample does not change independently.
`pnpm --dir examples/war-battles-online sync`, context TypeScript checking,
and all 130 core/presentation tests passed. The source generator refreshed the
example SDK after the existing manifest became stale; `deherm typecheck`
then passed all four TypeScript contexts. The current `b78f81b3…` TypeScript
fingerprint was packaged by Bob for both wasm-web and arm64-macOS. A real
packaged Chromium/Defold-Wasm client stayed admitted over local QUIC for a
five-second movement probe, advanced 316 ticks, applied 37 snapshots, and
produced 318 server-accepted commands; that single run recorded one local
correction above 32 pixels. The native packaged runtime loaded the same
fingerprint and exited cleanly, but its gate is the offline scripted demo,
not native online play or native pixel inspection.

The screenshot can be reproduced from the example directory with
`DEHERM_WAR_BATTLES_ONLINE_SCREENSHOT=build/evidence/online-pose-2026-10-08.png pnpm runtime:browser:online:motion`.
The resulting packaged HTML5 frame showed an on-foot local player, multiple
remote tanks, a readable hex field, and a stable bottom HUD at 756×425; one
still image cannot verify the eject/re-entry transition or native rendering.
The world composition remains sparse in places, so this is not art signoff.

The packaged browser motion gate also passed with a seeded 20% loss rule at
the QUIC packet boundary: 68 of 337 browser-to-server packets and 56 of 291
server-to-browser packets were dropped. Over 316 simulation ticks, the client
applied 40 snapshots and the server accepted 308 inputs; the maximum local
correction was one pixel, with none above 32 pixels. This is one five-second
loopback run, not evidence of WAN jitter tolerance or every remote actor.

## 2026-10-08 - Unreliable input channel decision and snapshot datagram spike

The client-input lane remains 30 Hz WebTransport datagrams carrying a bounded
four-command window sampled at 60 Hz. Arrival order is not a correctness
assumption: the server validates tick/sequence, stores future commands by
simulation tick, ignores older duplicates, and drops malformed datagrams
without closing the session. Session and control events remain ordered and
reliable. We will not adopt one QUIC stream per input packet from the
SuperTripLand article merely because it helped its 128 Hz workload; the
packaged game's seeded 10–20% QUIC packet-loss probes did not reproduce a
stale-browser-queue failure at our 30 Hz send rate.

A local, **uncommitted and reverted** spike put MTU-fitting authoritative
snapshot deltas on server-to-client datagrams while keeping keyframes and
oversized frames on independent reliable streams. The deterministic 32-client
impairment run remained connected, but active-play corrections above eight
pixels rose from 7.66% to 10.41% in the mobile profile and from 15.87% to
16.07% in the edge profile. Alternating datagram/reliable ordinary frames did
not clear the existing correction ceilings either. No production snapshot
channel change or evidence refresh resulted from this experiment. This is an
application-payload simulation, not a QUIC wire-overhead comparison; reducing
stream churn still requires an MTU-safe, loss-tolerant design that preserves or
improves correction behavior under the named profiles.

## 2026-10-08 - Tank pose ownership and pixel sampling correction

War Battles now places hull and turret sprite components on the same local or
remote tank object, replacing separately updated part objects. The project
sets both default texture filters to nearest, and the shared renderer-facing
projection rounds to whole screen pixels. The class component decision gained
a VS Code class-source regression for property/default inlays and live-value
navigation. `deherm generate --project defold`, TypeScript context checking,
20 VS Code tests, 67 class/proxy/name tests, 12 language-server tests, and the
packaged HTML5/WebGL2 playability gate passed. The focused integration source
contracts passed, but the full integration file has two expected stale-evidence
failures after source edits: bundle-size evidence was subsequently refreshed
through its measurement command, while packaged-runtime source evidence
remains stale until a native build can start successfully.

The 32-client impairment matrix passed its current thresholds but still shows
large maximum local presentation corrections (850/910/2352 fixed units across
its profiles). No native visual or full-motion review of the new turret layout
has been completed, and the user-reported prop-collision, infantry-art, floating
hex, and coastline defects remain open. A static WebGL screenshot and a
converged simulation are not visual/network product signoff.

The following facing pass added a five-degree visual-only hysteresis to the
eight-way hull/turret animation chooser. Its boundary regression, source sync,
typecheck, and packaged HTML5/WebGL2 playability passed. The real local
WebTransport gate admitted 16 clients and reported 532 accepted inputs with
zero rejected or late at the initial sample. Native packaged-runtime evidence
could not be refreshed: the host graphics backend failed to create a shader
program before the game loaded. The current native evidence therefore remains
stale; this is not native visual validation.

## 2026-10-08 - Live wide-world audit and three-source ridge pass

The 1280x720 capture workflow now distinguishes staged art-gallery mode from
the actual offline match (`pnpm art:capture --live`). The retained real-game
frame is `build/evidence/war-battles-world-wide.png`. Comparing it with
`art/direction/gameplay-target-v2.png` showed a sparse center, repeated cliff
silhouettes, an overly orange/hex-patched road, and opaque gray marker pads.
The gallery screenshot is useful for source QA but is not gameplay evidence.

On the same map, the dirt paint now forms a narrower sand-colored route with
less hex-source imprint, and the earth cells no longer make isolated sunken
hex pits. The service deck lost its repeated full-cell grid. The ridge source
selection now pins three existing unclipped Sprite Fusion outputs (indices
0, 2, 8); the generator emits both wall-axis orientations for each, and the
seeded presentation planner chooses among them independently of the original
hex-source index. Forest anchors can also use previously bare blocked meadow
stamps. These are presentation changes only: no collision, bot routing, or
network map data was changed. The marker generator now emits thin transparent
floor inlays instead of opaque gray stickers (about 160 opaque pixels per
48x24 sprite, down from more than 630).

The focused terrain/cliff suite passed 14/14; the focused generated-art
integration assertion passed; TypeScript/deherm typecheck and compile, Bob
HTML5 bundling, and packaged Chromium WebGL2 playability passed after the
ridge wave. The final marker change was repackaged and the real wide match was
inspected. The current arm64-macOS Bob bundle also passed, and the native
engine loaded the current TypeScript fingerprint and emitted live telemetry;
the Mac remained locked, so its pixels were not inspected. This still falls
short of the target's dense broadleaf/conifer
vegetation, irregular coastal cliffs, and richer world composition. A single
Sprite Fusion broadleaf source request was prepared but **not sent**: the
sandbox rejected uploading three existing Sprite Fusion tree asset IDs plus
the local rock-outcrop image. The balance remained 2,250 credits. Exact-input
approval was requested; no alternate external route was used. Native visual
inspection remains open.

## 2026-10-08 - Chassis-specific paint and same-world composition pass

The selected Scout, Assault, Bulwark, and Artillery hull/turret source families
remain the same eight-direction art and the same seeded arena. A declared
`livery` recipe in `tank-selection-v2.json` now gives their neutral armor four
different finishes (aqua Scout, red-iron Assault, olive Bulwark, and pale-brass
Artillery). The shared preview and production atlas use the same deterministic
pixel transform; it preserves outlines, warm lights, alpha, and the separately
mapped team-signal marks. This strengthens recognition in addition to, not in
place of, the distinct hull and weapon silhouettes. No Sprite Fusion credits
were spent on this finishing pass.

The same world's meadow road now has a bounded visual-only dirt spur with
continuous painted transitions. Its underlying biome and collision roles do
not change. Additional conifers attach only to already blocked landmark wall
stamps, and isolated raised meadow rings were removed. Focused hex/cliff/core
tests passed 132/132; tank-livery unit tests passed 3/3. The art generator's
freshness check, TypeScript/deherm typecheck and compile, Bob HTML5 bundle,
and packaged Chromium WebGL2 playability passed. The actual game capture is
`build/evidence/war-battles-html5.png`; the four-class directional preview is
`examples/war-battles-online/art/preview/tank-v2-candidate-sheet.png`.
The arm64-macOS Bob bundle also passed, and its native Defold engine loaded the
same TypeScript fingerprint and emitted live telemetry without a startup error.
The Mac was locked when the native visual capture was attempted, so no native
screenshot was inspected. This is browser evidence at one camera location,
not native visual signoff, full-map composition approval, or proof that every
facing reads equally well.

## 2026-10-08 - Four chassis art and continuous meadow ridges

The same seeded War Battles arena now renders long meadow wall stamps as
continuous Sprite Fusion-derived ridges. The presentation projection retains
the exact original wall-cell coverage; no second map or collision rewrite was
introduced. A free-standing conifer-trunk trial changed the bounded bot trace
and combat curve, so it was rejected and regenerated away. The focused core,
cliff, terrain, and decor suite then passed 131/131.

The four existing v2 tank concepts were split into source hull/turret layers,
then separate eight-direction sets. Sprite Fusion request manifests retain the
source hashes and selected `tank-selection-v2.json` pins the runtime choices.
The first Scout turret direction set resembled a character and was rejected;
the alternate set is used. The source-index gallery exposed reversed E/W and
NE/NW positions relative to the old game-facing lookup, now corrected in the
generator. The generator scales each turret to its chassis and emits
chassis-specific wreck animations; orange signal pixels remain team-identity
accents. Two Artillery side-facing source muzzles touch their image bounds, so
the generator adds a bounded two-pixel terminal cap in its padded runtime cell.
The direction-aware preview is
`examples/war-battles-online/art/preview/tank-v2-candidate-sheet.png` with a
matching per-source QA JSON. The latest Sprite Fusion request reported 2,250
credits remaining.

Evidence: the deterministic art generator and focused arena-art integration
test passed; TypeScript/deherm type checks and compilation, Bob HTML5 bundle,
and packaged Chromium WebGL2 playability passed. The browser screenshot is
`build/evidence/war-battles-html5.png`. These results prove buildability and
browser rendering, not that every chassis/direction is aesthetically finished
or that native desktop rendering has been inspected. The large surrounding
world still needs the mockup-quality composition pass.

The full example suite is not green on the current dirty tree. With loopback
permission, eight failures remain, all in source-bound evidence freshness
checks (load, bundle size, packaged runtime, impairment matrix, performance,
measurement, VS Code, and WebTransport); the functional tests and the updated
17-text-node GUI assertion pass. Running the same suite inside the restricted
sandbox adds localhost `EPERM` failures, which are not product failures.
Recorded evidence should be regenerated only after the concurrent game and
tooling edits settle, then reviewed against the new source fingerprints.

## 2026-10-07 - Meadow composition, conifer source, and tank silhouette audit

The hex floor now uses a green-majority authored material grammar and only
draws strong seams at material/height changes. One provenance-pinned Sprite
Fusion conifer request yielded three generated landmark variants. The seeded
planner gives spawn 0 a nearby tree, retaining the authoritative wall stamp.
Focused hex tests passed 11/11; art, terrain, world-art and sync freshness
checks passed. Déherm compilation, Bob HTML5 bundling, and the packaged
Chromium WebGL2 playability gate passed. The captured gameplay frame shows a
tree partly hidden behind a cliff: runtime visibility is proved, but the
composition is not yet approved or at the target mockup's quality. Native
visual rendering was not checked in this increment.

Separately, the generated Scout, Assault, Bulwark, and Artillery south-east
hull/turret PNGs were inspected at source size. They remain too similar despite
different mechanical stats and separate atlas animations. The four stronger
silhouette probes are still source candidates, not shipped game art.

## 2026-10-05 - Expo inspection and a generated module directory

The local module reporter now recognizes Expo Modules from
`expo-module.config.json`, `expo-modules-core`, and native source markers.
Expo's `apple` declaration is conservatively mapped to iOS; macOS requires
its own package evidence. The reporter also identifies headless, mixed, and
UI modules from source markers to narrow the portable capability candidates.
These markers are discovery evidence; no Expo spec importer or runtime adapter
was added in this wave.

React Native Directory can be refreshed explicitly with `deherm module report
<package> --directory`, then read offline from the normal déherm user cache.
The cached record includes source URL, retrieval time, and content digest.
Directory flags are exposed as ecosystem facts on matching Defold target rows,
including Windows and macOS separately. A flag does not upgrade a row to
`adapter-required` without matching installed-package evidence, nor does it
become compile or runtime proof. The docs build now emits `modules.json` and
renders the non-UI compatibility directory from the package catalog and
Defold target matrix, including exact status per target. Catalog runtime
evidence is now bound to the inspected source digest as well as module identity;
a same-name package with different source cannot inherit WebTransport's result.
The first listed module remains Defold WebTransport.

Focused tests use a synthetic Expo module and a mocked Directory API response
to verify platform mapping, local cache, and evidence ranking. Docs tests
verify the generated directory output. They are scanner and presentation
evidence, not an Expo module compiled through Defold.

## 2026-10-05 - One compatibility report for Defold, Turbo, Nitro, and JSI modules

The module boundary now has one pure compatibility projection and one CLI
scanner. `deherm module report <local-path>` recognizes Defold extension
metadata, script APIs, public C/C++ headers, versioned déherm providers,
TurboModule specs, Nitro specs, and plain JSI sources, then reports every
current Defold bundle target. Implemented Defold routes are
`generation-supported`; recognized Turbo/Nitro/JSI inputs remain
`adapter-required` until their source importers emit the existing provider IR.
Compile and runtime evidence are separate stages and cannot be inferred from a
manifest or successful generation.

Package inspection now retains the platform facts the author supplied instead
of treating every recognized React Native spec as mobile-wide. Codegen target
configuration, Nitro's `HybridObject` platform parameter, platform source
sets, Windows/macOS dependencies, `.web` implementations, shared C/C++ cores,
and explicit Emscripten/WASI references are named in the report. An adapter
frontend with package facts is `adapter-required` only for the matching target
groups; the other rows are `platform-unproven`. Static platform exclusions in
`react-native.config.js` are reported as `platform-declared-unsupported`
without importing or executing third-party JavaScript. A portable C++ core is not
promoted to wasm without web/wasm evidence.

`deherm module list` reads the package-owned known-module catalog. The catalog
does not select generated code and cannot make an unknown name compatible; it
only attaches independently recorded target evidence to structurally inspected
facts. Defold WebTransport is the first entry. Its arm64-macOS and wasm-web
product runs are recorded as runtime evidence, while the other ten current
bundle targets remain generation evidence. The catalog and reports are both
validated against the single Defold-derived target matrix.

Focused tests exercise the real WebTransport tree plus a synthetic Nitro
package. They prove target-matrix coverage, conservative runtime promotion,
provider/method census, framework dependency detection, and an
`adapter-required` result on the two iOS targets named by a Nitro PlatformSpec,
three explicitly excluded Android targets, and the other seven targets
`platform-unproven`. This is
inspection/generation evidence; it does not claim arbitrary third-party module
compilation.

## 2026-10-04 - Output realization has one package-owned implementation

Issue #93's final ownership cleanup removes the duplicate renderer/oracle layer
without changing the generated product. All 28 SDK files (4,023,679 bytes) and
all 113 repository outputs (1,964,163 bytes) still match the frozen
old-pipeline sizes and SHA-256 values byte for byte. The current policy assigns
those 113 outputs to 34 composable family recipe concepts; the eleven current
`stable-template` assignments fell to zero. Legacy v1 stable-template records
remain readable by delegating their known path to its present family emitter,
not by retaining a second set of template strings.

The cleanup deletes duplicate module, Lua-bridge, universal-JSI, vmath, and URL
renderers from repository generator scripts. Tests now compare the package
emitters with the immutable old-pipeline manifest instead of comparing one live
renderer with a duplicate live renderer. Compiler, generator, test, and probe
code is a net 641 lines smaller in this change; the output recipe census fell
from 35 to 34 concepts while current API coverage remains 926 script
routes (296 specialized) and 1,361 dmSDK declarations. No Defold-defined name,
declaration, layout, profile, deprecation, or route selection moved into npm.

The independent Defold 1.13.1 control revision now runs all 59 registered
script and dmSDK generators with zero refusals. That run first exposed a harness
error that had converted a failed workspace bootstrap into 20 false generator
failures, then a real structural edge: the control revision has no Bullet3D
registration array. A declared derivation now withdraws an absent canonical
registration and audits it; ordinary pinned generation still fails closed.
This is one source-absence rule, not a Bullet route allowlist. The four
downstream revision/profile mismatches disappeared when the primary source
absence was handled.

Native sanitizer execution passes every affected generated family, including
URL, dynamic value, callback, value-tail, overload, captured Lua, constant Lua,
recording Lua/native POD, handle, table-record, named-scalar, and C-string/value
routes. Warmed URL, dynamic-value, callback, captured-router, handle-profile,
handle-lifecycle, and GUI-bridge allocation counts remain zero. The unchanged
generated bytes preserve the same bounded frame and scratch definitions; this
sanitizer run is separate runtime evidence rather than an inference from byte
equality.

Current representative measurements are 194.6 ns per Lua bridge call and
420.6 ns per callback in the million/100,000-iteration bridge benchmark, with
zero warmed Lua allocator calls. Transport measurements remain 4.8-5.1 ns for
scalar ID lookup, 219.4-230.7 ns for dense Lua scalar dispatch, 976.9-1001.7 ns
for the full Lua scalar route, 41-755 ns across representative typed-native
shapes, and 5.2-6.4 ns for representative native C ABI calls. These are current
host measurements, not cross-platform latency guarantees.

The policy root is
`5b059362c554555cc4bf5e54a657d49f95645121eaa453a90ece6e7062257228`.
Its 105 subtree files occupy 21,421,625 bytes; the authenticated root adds
13,637 bytes, and the separately mutable revision index adds 5,742 bytes. The
compiler manifest is 65,901 bytes. The npm dry run is 920,538 bytes packed,
4,035,284 bytes unpacked, and 306 files. These are distribution measurements;
they do not stand in for frozen-byte, compile, sanitizer, allocation, or
benchmark evidence.

## 2026-10-04 - Current policies contain no generated-source snapshots

Issue #93's ownership migration now covers the complete materialized surface.
The package owns emitters for all 28 SDK files and all 113 revision outputs;
the current policy carries source-derived semantic or compact recipe facts plus
expected revision-abstracted digests, and contains zero compatibility-source
records. Legacy v1 compatibility-source policies remain readable.

The focused materialization/client/cache suite passes 28/28. Its frozen
checkout-backed fixture proves byte equality for the 4,023,679-byte SDK tree and
the 1,964,163-byte repository-output tree. It separately proves v1 policy
compatibility, zero-write keyed idempotence, immutable cache authentication,
tamper rejection, manifest drift rejection, and path confinement. This is
generation/materialization evidence; the unchanged generated bytes preserve
the prior compile/runtime/allocation evidence but do not constitute a new
native runtime run.

The authenticated compiler manifest is 65,304 bytes and references 49 policy
documents. Materialization adds three derived documents locally, producing 52
documents in the realized surface. The complete reachable policy graph is
21,434,700 bytes across 105 content-addressed subtrees. Those measurements show
that this wave removes generated-source ownership and duplicate renderers; it
does not claim that the remaining semantic IR is free or fully compacted.

## 2026-10-04 - Universal catalog recipe compaction

The largest remaining derived compiler catalog is now a compact, lossless
policy recipe. The policy no longer transports the 3,489,572-byte canonical
dmSDK universal report object. A package-owned schema/string interpreter
reconstructs that exact 5,696,531-byte pretty-printed report from a
1,059,425-byte facts object, preserving every Defold-derived declaration, ABI,
target, lowering, and public-SDK fact while reducing that object by 2,430,147
bytes (69.64%). The same reconstructed catalog now renders the 78,195-byte
native universal dispatcher and 390,388-byte browser direct-memory library
package-side instead of transporting source snapshots.

The full closure moved from 25,820,704 bytes / 190 subtrees to 22,887,346 bytes
/ 188 subtrees. The compiler manifest is 65,468 bytes, 14 of 113 revision
outputs are locally rendered, and all 28 SDK files plus all revision outputs
still match the frozen old-pipeline fixture byte-for-byte. This is
generation/materialization equivalence evidence, not new native-runtime
evidence.

## 2026-09-28 - Bob archives one runtime representation

The release boundary now treats `/deherm/app.dehermc` as the fingerprinted
development authority rather than blindly archiving every artifact beside it.
`deherm prepare-bob` derives an explicit runtime projection from the
authenticated target matrix and Bob variant. Native Dynamic Hermes release
compiles the verified source with the shipped `hermesc -O`, writes a
release-only `.dehermc` containing HBC bytes, and uses a Bob settings overlay
to select it. Static Hermes excludes every dynamic application resource;
HTML5 retains JavaScript because the browser is its runtime. Every projection
excludes source maps, and `.defignore` hides all non-selected siblings without
mutating the authored bundle or `game.project`.

The final projection composes the typed-native target decision in the same
managed-block write. A real first browser run exposed that two independent
reconciliations of a replaceable block let the latter reveal the former's
browser-incompatible Static Hermes extension; the combined projection keeps
that extension excluded.

Focused projection/boundary tests pass. A real arm64-macOS release through the
pinned local Bob/Extender path compiled 409,767 bytes of JavaScript to 339,960
bytes of optimized HBC, linked the 16,364,928-byte executable, and reduced
`game.arcd` from 818,103 to 424,419 bytes. The packaged release process stayed
alive until deliberate interruption. Its release logging emitted no activation
marker, so no activation transcript is claimed.

The corrected `wasm-web` run also passed: its resource archive fell from
796,291 to 296,223 bytes and its complete payload is 4,462,778 bytes raw or
1,315,857 bytes with Brotli quality 11.

## 2026-09-27 - Implementation AST facts close the bounded-span semantic wave

- Replaced the last Defold-derived bounded-span constants and identifier rules
  in the package with compact facts parsed from the pinned C/C++ implementation
  AST. Stable package code now owns only structural queries, patterns, emitters,
  and audit recommendations.
- Current derivation observes 10/10 requested implementation records and emits
  4/4 fixed-digest, 2/2 Base64, 2/2 ASTC, and 2/2 XTEA optimized adapters.
  Their focused native suite passes 22/22 tests with compile/link, success,
  rejection, and zero-warmed-allocation evidence.
- The global fallback ledger accounts for all 1,260 universal routes across
  848 structural groups; 101 declarations prefer a specialization and no
  declaration is silently omitted. The generated exact-call corpus now includes
  all 20 callable named-scalar routes, for 94 exact specialized vectors.
- Removed checkout-dependent include-root discovery and normalized Clang
  diagnostics before hashing. The synthetic clean room now regenerates all
  1,361 declarations and 115 artifacts byte-for-byte from its declared source,
  header, SDK, policy, and compiler inputs.
- Evidence boundary: the source facts prove what the pinned implementations
  contain; exact native harnesses prove the generated ABI calls execute; the
  clean room proves deterministic regeneration. None alone proves packaged
  engine behavior on every Defold target.
- A final source-truth audit removed one package-authored semantic restriction:
  Defold's implementation pads non-multiple-of-four Base64 input before decode,
  and its pinned tests require unpadded JWT-style input to work. The compiler
  now derives that behavior from the implementation AST, the generated adapter
  accepts and executes an unpadded fixture, and the warmed allocation claim
  remains explicitly limited to the canonical-input path because Defold itself
  allocates its temporary padding buffer for unpadded input.

## 2026-09-27 - Bounded span semantics are stable recipes, not copied prose

- Replaced the remaining fixed-digest, Base64, ASTC, and XTEA description
  matchers with one compiler-owned semantic recipe module. This intermediate
  wave proved the structural family split and universal fallback contract; the
  implementation-AST wave above subsequently moved the remaining
  revision-derived operations and bounds out of the package.
- All ten optimized adapters regenerate with byte-identical C/C++ output. Their
  packaged-SDK or pinned-source compile, link, rejection, behavior, and warmed
  zero-C++-allocation harnesses pass.
- Every structural candidate that lacks a semantic recipe now retains the
  universal materializer and receives a machine-readable audit containing its
  observed ABI shape, missing facts, emitter, and recommended wiring. A
  synthetic unseen digest proves this path emits three known optimizations,
  retains the unknown route, and reports the missing digest grammar rather than
  failing generation.

## 2026-09-27 - Fixed-width buffer hashes no longer depend on Defold prose

- Reduced the hash-span package policy to a borrowed counted-byte recipe with
  32- and 64-bit result lanes, synchronous ownership, and universal fallback.
- Removed copied summaries, parameter/return descriptions, regular expressions,
  and the fixed dmSDK include from selection and emission.
- Current packaged-SDK compile/link/behavior tests pass for both routes. Defold
  1.11.0, 1.12.0, and 1.13.1 each derive the same two shapes without package
  changes; no historical runtime evidence is claimed.
- The refreshed current policy root is `001f64c28f00`.

## 2026-09-27 - Hash-state lifecycle derived as a closed ABI family

- Replaced copied descriptions, regular expressions, fixed record/header names,
  and symbol-evidence policy paths with a stable bounded registry and opaque
  generation-token recipe.
- The compiler now derives state width from the complete public record layout
  and requires exactly one init, clone, counted-buffer update, final, and
  release ABI before selecting the optimized lifecycle.
- Current generation remains ten adapters and exact twins. ASan/UBSan execution
  and 100,000 warmed dispatches pass with zero observed C++ allocations.
- Defold 1.11.0, 1.12.0, and 1.13.1 each derive ten candidates but retain the
  universal route because their saved symbol census does not prove the
  specialized all-target/all-variant linkage claim.
- The complete `pnpm check` gate passes. The refreshed current policy root is
  `b21ad1b318a3`.

## 2026-09-27 - C-string/value policy reduced to stable codecs

- Replaced the 7.7 KB reviewed table of current Defold IDs, symbols, headers,
  hashes, regexes, and source anchors with one stable scratch/UTF-8/nullability
  recipe.
- Added three structural compiler patterns and revision-IR semantic inference.
  Current generation remains 20 candidates, 14 adapters, and six explicit
  universal fallbacks; all existing ABI and allocation behavior is unchanged.
- The same package verified current and Defold 1.13.1 at 14/20, 1.12.0 at
  13/19, and 1.11.0 at 10/15. The 1.12.0 undocumented C++ resource helper
  remains universal-only rather than borrowing a contract from a sibling name.
- Focused compile/runtime, the four-revision policy/compile matrix, and the full
  `pnpm check` repository gate pass. The refreshed current policy root is
  `052d529141b4`.

## 2026-09-27 - Arena cstring policy reduced to a stable transport recipe

- Removed the pinned Defold revision, six report identities, four concrete ABI
  shapes, the `dmURI::Result` name, and copied source comments from the shipped
  arena-cstring recipe.
- Added four structural compiler patterns. Their semantic tokens are derived
  from revision IR documentation and their call shapes are matched by result,
  parameter role, direction, and arity.
- Regenerated the current surface without a semantic delta: five bounded
  adapters, five exact twins, sixty specialized-lane blockers, and a universal
  fallback for every declaration.
- Focused C/C++ compilation, ASan/UBSan exact-call execution, overlap and
  reentrancy cases, clean-room regeneration, and 100,000 warmed calls with zero
  observed heap allocations pass.
- The same compiler completed the current, 1.13.1, 1.12.0, and 1.11.0 revision
  matrix. Historical IR selected the same structural patterns where the
  callables existed, then correctly retained universal-only emission because
  those revisions' symbol census did not prove all-target linkage.
- The complete `pnpm check` gate passed after policy publication and surface
  fixture regeneration, including Static Hermes/direct-memory, Dynamic Hermes
  JSI, browser/Wasm, clean-room, package-boundary, WebTransport, LSP, and War
  Battles checks. The resulting policy root is `41a5a3340e77`.

## 2026-09-25 - The 32-player native stack gates admission, motion, and teardown metadata

The full-stack launcher now waits for evidence instead of reporting requested
configuration as success. A passing run requires the native Defold process to
log `arena-engaged` with the server's exact roster, the health endpoint to
report one native client plus every requested browser bot as humans, accepted
authoritative input, and every bot dashboard session to apply snapshots, emit
non-idle commands, send inputs, and observe reconciled movement. The native
arena adopts `WELCOME.maximumPlayers` before it creates presentation objects;
the editor's offline default of eight no longer truncates a 32-player online
match. `--headless --exit-when-ready` makes the same command an automated gate.

The reported `session-closed:91141958510812:<binary>` value is outside the
WebTransport uint32 close-code domain. The shared transport adapter now maps an
impossible host close code or replacement-character reason to deterministic
`1:invalid peer close metadata` before it reaches the match. Server close and
reliable-dispatch diagnostics carry a monotonic session id and slot so two
concurrent failures cannot look like one causal chain. The client also remains
`connecting` until its ordered `WELCOME_ACK` write reports `sent`; control,
ping, input, and the gameplay welcome callback remain unavailable during that
write.

Focused protocol coverage is 103/103 green, and the complete War Battles gate
is 207/207 green, including the exact 14-digit close value and a control attempt
while `WELCOME_ACK` is pending. A rebuilt arm64
Defold game plus Deno HTTP/3 server plus headless Chrome admitted one native
client and 31 independent network bots: Defold logged
`arena-engaged:players=32`, the dashboard reported 31 moving clients with 503
applied snapshots and 1,559 input sends, and the server health gate reported 32
humans with authoritative input. This is local arm64-macOS loopback evidence;
it does not prove WAN impairment or other host platforms. The first automated
shutdown exposed that the launcher signalled only the Node wrapper and could
orphan dmengine; POSIX stack children now own process groups, `SIGHUP` joins
the existing interrupt/termination cleanup path, and Windows uses bounded
`taskkill /T` escalation for the complete owned tree. A subsequent
finite native-plus-browser run passed the gameplay gate and exited with no
remaining session, proving bounded cleanup for that local composition.

## 2026-09-25 - Cross-lane admission and signed tick storage are bounded

The ordered reliable admission fix did not by itself order QUIC datagrams:
the first input can legitimately overtake `WELCOME_ACK`. Pending server
sessions now retain exactly one latest structurally valid input bundle in a
fixed buffer, execute none of it before credential acknowledgement, and admit
the selected bundle after the next tick resets its normal ingress budget. A
forced transport-order regression sends two pre-ACK datagrams and proves only
the newer command executes after admission.

The client prediction ring separately stored uint32 tick keys in an
`Int32Array`. Values from `0x80000000` through `0xffffffff` became negative and
failed exact transmission/replay lookup even though the wire and simulation
were wrap-safe. `Float64Array` preserves both the local `-1` sentinel and every
uint32 value exactly. A focused welcomed client/server regression crosses
`0x7fffffff -> 0x80000000` and proves transmission plus authoritative
execution. The full 100-test core suite and TypeScript context checks pass. A
fresh public-CLI build and `pnpm stack` run then admitted one native Defold
client plus seven browser bots over HTTP/3, accepted datagram inputs, and
reported repeated live Hermes telemetry without the reported pre-HELLO close.
This is local arm64-macOS runtime evidence, not WAN or cross-host evidence.

## 2026-09-25 - Windows native WebTransport test remains C++17

The first complete native artifact matrix after the Picotls patch correction
compiled and packaged every Linux, Android, macOS, and iOS lane, but MSVC
rejected three C++20 designated initializers in the native client test while
the library itself compiled successfully. The fixture now uses C++17 aggregate
construction plus explicit field assignment, matching the target's declared
`cxx_std_17` contract. This is a test-source portability fix; it does not alter
the shipped native library fingerprint or ABI.

## 2026-09-25 - Real QUIC evidence accepts observable latest-state drops

The browser-to-Deno WebTransport evidence no longer equates a zero client
datagram-drop counter with correctness. The fixed staging ring intentionally
rejects old redundant packets under backpressure; the generated input bundle
repeats commands and the server-side accepted-input marker is the runtime
correctness gate.

The evidence keeps `inputsDropped` as a non-negative integer so transport
pressure remains visible. It still requires real HTTP/3/WebTransport,
datagrams, authoritative admission, snapshots, sent inputs, and server-side
input acceptance.

## 2026-09-25 - WebTransport state is independently replaceable without leaking stream credit

War Battles now gives each lane one explicit delivery contract. Client hello,
welcome acknowledgement, and control share one ordered bidirectional stream;
server welcome/control share one ordered unidirectional stream; tick inputs use
bounded redundant datagrams; and each 20 Hz snapshot owns one independently
resettable stream. A cancellation that wins while QUIC stream creation is still
pending now resets the late-created stream, and acknowledging a snapshot aborts
its unsettled stream before releasing the fixed eight-slot window. Focused
regressions reproduce both former stream-credit leaks.

The exact-base history is 64 frames/3.2 seconds at 20 Hz on the server and
client, or 1,144,832 preallocated bytes each. This removes the old roughly
400 ms RTT/keyframe cliff while keeping hot-path storage fixed. The deterministic
32-client gate injects both its token provider and clock, and two fresh Node
processes produced the same evidence hash. The full example gate passes
190/190 tests, the real Chrome-to-Deno HTTP/3 gate admitted the client and
accepted inputs, and a freshly rebuilt native Defold-to-Deno session remained
admitted with continuous telemetry for more than 60 seconds. The long native
run is a manual loopback observation; the checked artifacts retain their
narrower packaged-runtime and short real-WebTransport claims.

A read-only adversarial review first identified the cancel-during-create,
post-ACK tracking, high-RTT history, fallback-queue, persistent-lane, and visual
evidence-contract risks. Each accepted transport claim now has a targeted
regression. The VS Code observation was not silently re-recorded: a migration
verified the prior full-file SHA-256 against `d3c41a5`, proved its ordered
property/default projection equals the current arena source, and then sealed
that semantic projection in the evidence record.

The stale-snapshot deadline is now driven by the same injected monotonic clock
as the match tick, not by a host `setTimeout`. `beginTick()` and
`sendSnapshot()` sweep expired entries in the fixed eight-slot ring, so a test
can advance time synchronously and recover capacity without relying on
event-loop scheduling. ACK age is compared with the full 64-frame history,
not the eight-stream send window; a roughly 400 ms RTT therefore does not
create an artificial 3 Hz ceiling, while an ACK older than the ring forces a
keyframe. The focused injected-clock and high-RTT-cadence regressions and the
complete War Battles core suite pass (92/92); this proves deterministic bounded
capacity, not WAN latency or browser delivery quality.

## 2026-09-24 - GUI handle consumers preserve optional arity and producer identity

The reproduced `gui.isEnabled(node)` argument-count error came from the handle
generator dropping the projection's optional-parameter flag. It now emits the
required count and optional nil codecs, and pushes only supplied arguments.
The independent `gui.getId(node)` codec error came from crossing two generated
transport families: `gui.getNode` produces the legacy GUI-pool token, while the
handle router previously accepted only semantic-registry tokens. A bounded
callback now resolves a legacy GUI token through its owning adapter pool only
for the generated GUI-node semantic codec. Existing lifetime and context checks
remain in force, with no second root or heap-backed conversion on the call path.

All 17 focused generator/native tests pass. The new producer-consumer regression
checks userdata identity, omitted and explicit optional arguments, rejected
arity/type/kind mismatches, released/runtime-generation tokens, and zero C++
`new` calls over 1,024 warmed queries. This is Lua 5.1 adapter evidence; packaged
engine behavior and Lua allocation counts remain separate observations. The
same native harness passes under AddressSanitizer and UndefinedBehaviorSanitizer. See
[the handle frontier](research/borrowed-handle-generator-frontier.md#optional-arguments-and-gui-producer-consumer-compatibility).

## 2026-09-24 - Bob's default project view excludes authoring-only inputs

The earlier Bob boundary hid the largest tool and cache directories but still
left root package metadata and raw TypeScript authoring inputs in Bob's resource
walk. The boundary now owns a marked, replaceable `.defignore` block containing
the invariant tool/cache directories, package-manager and generated déherm
metadata, plus every exact `.ts` file discovered outside already ignored
trees. A follow-up audit against pinned Bob source confirmed `.defignore`
accepts absolute path prefixes rather than globs, so the exact inventory now
also covers `.tsx`, `.mts`, and `.cts` compiler inputs and the scaffold defaults
exclude workspace/package-manager metadata. Exact paths preserve generated
Defold proxy siblings in the same source directory. Scaffolds include the
initial component immediately; the public
generator, managed-extension installer, and pre-Bob target reconciliation all
recompute the same block. User rules remain outside it in their original order,
and stale managed entries disappear when inputs or targets change.

Focused tests prove legacy unmarked rules migrate, unknown rules survive,
dependency TypeScript is never enumerated, raw authoring files are excluded,
generated `.script` resources remain visible, and target-specific typed-native
exclusion still toggles idempotently. An explicit `[project] custom_resources`
entry wins over default file-level exclusions, so author intent remains
authoritative. A sibling `.js` fixture remains visible as a negative control:
this is an explicit TypeScript compiler-input boundary, not a broad source-tree
exclusion. This is deterministic input-boundary evidence; Defold's own
resource graph remains responsible for selecting the runtime assets archived
into a particular game.

## 2026-09-24 - Static Hermes gate now carries the authored War Battles application seam

The reachable-only gate now compiles two distinct release inputs with the
selected `shermes`: the authenticated typed-native bridge unit and the authored
`defold/deherm/app.dehermc` bundle as `deherm_static_application`. Link staging
adds both emitted units to disposable sibling extensions; the generated C++
shell registers the application creator through
`deherm_register_static_application`, so `defold_hermes` can select
`ActivateStaticApplication()` without replacing the Dynamic Hermes realm in the
shared extension. The report records both compiler commands, input/output
digests, the `__defoldAppV1`/`__defoldComponentsV1` runtime-entrypoint check,
and both staged extension hashes.

The application input is not trusted merely because it exists: the gate reads
the project `deherm.lock`, requires the bundle SHA-256 and embedded build
fingerprint to match its `deherm/app.dehermc` record, and requires the running
engine to report that exact fingerprint in the activation event. A stale or
substituted bundle now fails at provenance rather than producing misleading
compile or runtime evidence. The same provenance pass re-hashes all 69 sources
named by the locked bundle record, closing the mutually stale bundle-plus-lock
case for imported core, generated SDK, and component sources.
The per-file table is itself authenticated through the package-owned
`sourceBindingDigest({ build, files })` recipe, so lowering `fileCount` and
dropping a source cannot turn a truncated lock into acceptable provenance.

The focused gate run proves the new compile boundary and the fake-Bob link
boundary without mutating the authored project. The real pinned toolchain then
emitted a 236,622-byte typed-native unit and a 3,197,436-byte application unit,
and local Bob/Extender linked both into an 18,514,456-byte Defold engine. That
run exposed and fixed three product-boundary defects: Bob's compiler output
could overflow Node's default child-process buffer, debug extension translation
units selected the `_dbg` Hermes model while the authenticated native archive
exports `_rel`, and the engine was initially launched outside Bob's resource
directory.

The corrected engine loaded `archive:game.dmanifest`, reported
`static-application-activated` with all 28 reachable routes and zero blockers,
initialized the War Battles arena/camera/UI/player, fired and resolved a rocket,
entered the eight-player match, and emitted repeated runtime telemetry with zero
callback roots, six live Lua handles, and zero arena high-water bytes. This is
observed native Static Hermes application execution and early gameplay/runtime
evidence for the current bundle. It is not a claim about every match state,
browser execution, WAN multiplayer, or visual quality.

## 2026-09-24 - Bob sees only the materialized project, and live lenses are compact

The installed-package War Battles launch exposed a real recursive-discovery
failure: Bob found both the project-owned `/defold_hermes` and the npm package's
revision-neutral seed below `/node_modules`. The seed correctly lacks
revision-derived generated headers, so Extender tried to compile an extension
that was never meant to be an upload input and failed. A shared, idempotent Bob
project boundary now excludes `/node_modules`, `/.deherm`, `/.internal`,
`/build`, `/.git`, `/.github`, `/.vscode`, and `/.idea`, while preserving every
user-authored `.defignore` rule. New scaffolds write it, generation re-establishes
it, and dev/native bundle builds reconcile it before Bob; the target-specific
typed-native exclusion composes into the same file. Focused boundary,
scaffolding, managed-extension, and target-selection tests pass. The pinned
local Bob/Extender flow then built the project extension, launched War Battles,
connected the Hermes inspector, applied generation 1/1, and streamed live
telemetry.

The source declaration inlays now show only `= 8`, `= 2`, `= 0`, and `= 0`.
Target/component/instance/property detail remains in hover. A newly packaged
VSIX was installed in the isolated VS Code profile and the 2880x1800 renderer
evidence was re-recorded against a live arm64 engine; the authenticated state
projected 39 current-schema instances with zero omissions.

## 2026-09-24 - Actual VS Code renderer shows live War Battles values

The last tooling observation is now literal rather than inferred. An isolated
VS Code 1.129.1 profile installed the packaged `deherm.vsix`, opened the War
Battles Defold project against an exact `npm pack` installation, and rendered
four live inlay hints beside the declarations in `main/arena.script.ts`:

`players: property.number(8), = 8`

The same source-bound projection appears beside `botSkill`, `mapSeed`, and
`autoEngageSeconds`; the document-level CodeLens remains a navigation/status
summary rather than the only place values appear.

The packaged arm64 engine connected to the active loopback inspector and the
authenticated editor projection reported current-schema arena instance `0:1`,
39 live projected instances, and zero omissions. The actual 2880x1800 VS Code
renderer capture is checked in as `evidence/vscode-live-values.png`; its
digest, exact inline texts, live values, component/schema identities, source
inputs, npm tarball digest, and VSIX digest are sealed in the adjacent JSON.
The new offline test rejects source, screenshot, property, or evidence-key
drift.

The refreshed observation used the pinned local Bob/Extender path and the
materialized project extension after the Bob input boundary was corrected. This
is genuine engine-to-control-plane-to-VS-Code renderer evidence, not a claim
about the hosted Extender deployment.

## 2026-09-24 - Static product gates no longer depend on mutable dev reachability

Refreshing War Battles after the revision-parametric policy wave exposed a
hidden ordering dependency: `deherm dev` legitimately rewrites the ignored
`defold-api-usage.json` with a development profile, while the Static Hermes
product gate and its unit tests treated that mutable file as persistent release
evidence. A development build could therefore make the next repository check
fail before provenance, even though the checked release projection remained
current. The build gate now independently reconstructs release reachability by
running the release checker into disposable usage outputs, then compares the
checked `native-arm64-macos-static-hermes-reachable` projection to that
reconstruction. It rehydrates stable ids from the authenticated canonical
lowering plan and verifies the projection's plan, typed-native bridge, revision,
closed route inventory, and bounded authored TypeScript source-tree digest before
compilation. The projection records its release config rather than a mutable
usage-file hash, so ordinary dev builds cannot mutate or authorize the product
evidence. The focused projection/build-gate suite passes 13/13, including
source-drift rejection, rejection of a lowering-plan override outside the
checked projection digest, rejection of a self-consistent replacement for the
checked product projection, an activation-marker requirement for runtime
evidence, propagation of unpinned diagnostic status through link/run stages,
and the fake Bob link stage. This is deterministic release-reachability and compile/link
harness evidence, not full Static Hermes gameplay evidence.

The same audit corrected the War Battles README's stale soak prose from 1,402
kills to the 20 kills recorded by the current content-addressed 36,000-tick
evidence. The evidence file remains authoritative.

## 2026-09-24 - Component proxy facts crossed the policy boundary

`defold-component-proxy-contract.json` is now generated from each Defold
revision's lifecycle tables, Bob script resource extensions, `go.property`
signature, and documented resource constructors. The compiler package owns
only stable authoring and lowering recipes. Existing lifecycle ABI slots remain
0-5; source-derived `late_update` and `fixed_update` append at 6 and 7. The
generic `property.resource(kind, path)` recipe lets a policy add another
resource constructor without requiring a package release, while unknown
callbacks and value types remain visible as unsupported policy facts.

The first historical run exposed a genuine token-coupling bug: Defold 1.13.1
describes the seven property-only resource constructors as returning
`hash`/`resource`, while the current revision uses `resource_data`. Derivation
now classifies the source documentation contract rather than either revision's
return spelling. An adversarial consumption check also found the stable
realizer's diagnostic alias set only recognized the current spelling; it now
maps both `resource` and `resource_data` to resource codec 9, with a direct
test covering both policy forms. A fresh network-backed Defold 1.13.1 run completed all 51
registered binding generators with zero refusals. Policy-only materialization
from that historical result wrote 21 documents, 28 SDK files, and 118 revision
outputs; all SDK/output bytes matched its source pipeline, and a second pass
wrote zero files. The current script clean room reproduced 102 generated
artifacts byte-for-byte, and the package inventory still contains no revision
policy/output. These are generation, realization, idempotence, and packaging
claims respectively; they are not packaged-engine runtime evidence.

## 2026-09-24 - Cross-revision policy derivation covers both binding surfaces

The historical Defold 1.13.1 control now exercises the complete registered
binding pipeline: all 32 script generators and all 19 dmSDK generators ran with
the current package/compiler and zero refused. The ratchet is derived from the
two ownership registries, so adding a generator cannot leave the historical
proof silently scoped to the old list. Production and clean-room checks no
longer require the pinned 926-script, 1,361-dmSDK, or 2,428-unified cardinalities;
they compare current source-derived ID sets and their own coverage metadata.
Synthetic route add/remove tests prove the script projection and dmSDK census
move with their authoritative inputs. This establishes version-parametric
generation across the tested revisions; it does not claim a future, genuinely
new parser or ABI construct is already implemented.

Policy sealing is now route-granular for a dmSDK declaration whose source is
parseable but cannot be assigned to a `dmsdk/<namespace>/` header: the exact
declaration becomes an authenticated `@shared.dmsdk.blockers` entry while
namespaceable declarations still publish. Pipeline-wide failure remains
correct only when the generator cannot establish a complete emitted-or-blocked
partition. Focused policy, materializer, package-boundary, projection,
derivation, and dmSDK-pipeline suites pass 81/81. The historical 50-stage run is
generation evidence; the separate policy-only materialization comparison
remains the realization evidence.

## 2026-09-23 - War Battles Static Hermes reachable wave

The release-clean War Battles usage manifest now reaches 27 routes and selects
all 27 for the Static Hermes typed-native lane, with zero reachable blockers.
The canonical generator-owned typed-native exact set is 517/517, including the
borrowed GUI-node family and its bounded lease lifecycle. The project-owned
bridge source is pinned at SHA-256
`d8b7183d3f003300e068f840673221d15dae9d68be9f98310ec993fd9fb3eb1f`.
The generated report at
`build/gates/war-battles-static-hermes-project/report.json` records passed
Static Hermes compilation, Bob/Extender linkage, and an engine launch that
observed the typed-native unit registration marker. This is transport and
packaging evidence only: full War Battles gameplay remains Dynamic Hermes, and
full-game Static AOT gameplay is not proven.

## 2026-09-23 - Packaged War Battles owns QUIC, TCP fallback, and durable resume evidence

The Bob-produced HTML5 game now completes the same authoritative session over
browser WebTransport/HTTP3 or an explicitly labelled WebSocket/TCP fallback.
Both owner gates require the client telemetry and the Deno MatchServer's
`inputsAccepted` counter/marker; client-side sends alone are not a pass. The
fallback uses a generation/winner guard so late callbacks cannot replace or
close the selected transport. A Docker owner gate restarts the server and
proves the same authenticated player slot resumes from a fixed-capacity,
versioned session ledger. Persistence errors close new QUIC and WebSocket
admission until a later serialized write succeeds. The final local observations
were 8 server-accepted inputs over QUIC and 11 over forced WebSocket fallback;
the Docker restart gate also passed. These are local browser/container
boundaries, not WAN, matchmaking, account identity, native networking, or
cross-region failover claims. Production follow-ups are tracked in
[`#126`](https://github.com/ts-defold/deherm/issues/126).

## 2026-09-23 - Diagnostic bundles are inspectable but not Bob input

The `--no-ttsc` development lane is now recorded in the bundle freshness
binding and remains available for runtime inspection, while `verify-bundle`,
`verify-generated`, and the Bob wrapper fail closed when a recorded bundle has
`ttsc: false`. This closes a real failure in which a War Battles diagnostic
bundle retained the runtime `hashLiteral` call and reached packaged Wasm. The
browser host could inspect the resulting page, but the bundle was not a valid
packaged program. Focused tests prove the default inspection report stays
available and the pre-Bob gates return failure with the transform diagnostic;
this is packaging-boundary evidence, not a new gameplay or browser-runtime
claim.

## 2026-09-23 - Bounded Stage-3 War Battles chassis tranche

The War Battles canonical simulation now has four fixed-capacity chassis rows:
scout, assault, bulwark, and artillery. Each row materially changes
health/armour, acceleration/top speed, drag and facing handling, knockback
response, weapon-slot mask, role, and unlock cost. `BattleWorld.playerChassis`
is authoritative and is restored in the versioned 90-byte player snapshot
record. A new reliable `CONTROL_SET_CHASSIS` action spends credits through the
same server-owned purchase path as existing upgrades; bots use deterministic
roster variety and the same selection function. The generated Defold mirror,
HUD, local 7–0 selection controls, and generated role-marked hull art consume
the canonical rows. Focused core tests pass 55/55; TypeScript/Defold context,
generated-source, and generated-art checks pass. Snapshot bandwidth evidence
changed with the additive chassis bytes: normal deltas are 1,838–2,998 bytes
(p50 2,333) on the 200-frame 32-player trace. This is a bounded chassis
vertical slice, not completion evidence for the remaining Stage-3 weapons,
hazards, objectives, or accessibility work.

## 2026-09-23 - Deterministic 32-player War Battles impairment/load evidence

The War Battles example now owns a bounded authoritative load harness over the
real `MatchServer`/`BattleClient` transport contract. It creates all 32 client
sessions, emulates the transport's ordered reliable-channel contract, and
applies deterministic 42 ms latency, ±25 ms jitter, 12% datagram loss, bounded
datagram backpressure, and datagram reordering. The 600-tick record is
source-bound by a complete core and harness inventory. It observed 5,691
accepted inputs, 6,224/6,224 delivered reliable messages with zero reliable
backpressure, 16,916 delivered and 2,261 dropped datagrams, 23 bounded
backpressure results, 3,714 reorderings, a 130-packet queue high-water mark,
and zero pending packets after drain. All 32 clients reached ready state,
applied snapshots, attempted 600 inputs (598–600 delivered per client), and
converged to the final authoritative hash/tick; server and client error captures
were empty. Focused package tests
validate the generated artifact and its freshness. This is in-process
transport/simulation load evidence, not WAN, browser WebTransport, native
Defold networking, allocation, sanitizer, or visual evidence.

## 2026-09-23 - Workflow cache transport moved to the Node 24 runtime

Every committed workflow cache step now uses the official `actions/cache@v5`
major. The action's pinned metadata declares `using: node24`; its cache keys,
paths, restore keys, post-save behavior, and runner semantics are unchanged.
The Node 24 action requires GitHub Actions Runner `2.327.1` or newer. The
repository uses managed `ubuntu-24.04`, `macos-15`, and Windows hosted runners,
so no self-hosted runner migration is required. The workflow regression test
enumerates every committed cache reference and rejects a mixed or older major.

## 2026-09-23 - Published policy object reads tolerate transient host failures

Hosted policy run `35889801941` published and resolved its manifest, then the
clean npm consumer received a single HTTP 503 while fetching an immutable
content-addressed object. Policy resolution now retries only network failures
and HTTP 408, 425, 429, and 5xx responses with bounded linear backoff. Permanent
4xx path/content failures still fail immediately, and hashes remain mandatory
after a successful response. Focused tests prove transient recovery and
single-attempt 404 behavior; the next hosted policy run owns public-site
evidence for the fix.

## 2026-09-23 - Workflow artifact transport moved off the Node 20 runtime

Every GitHub Actions workflow now uses the official Node 24 artifact-action
majors: `actions/upload-artifact@v6` and `actions/download-artifact@v7`.
Uploads had been pinned to `@v4`, while downloads were split between `@v4`
and `@v5`; both families otherwise use the same artifact names, paths,
retention, and extraction layout. The update therefore changes only the action
runtime, not the evidence or artifact contents. A workflow regression test
enumerates all four committed workflows and rejects a mixed or older artifact
major. The official action metadata requires Actions Runner `2.327.1` or
newer for these Node 24 actions; the hosted `ubuntu-24.04`, `macos-15`, and
`windows-2025`/`windows-2022` runners used here are managed runners, so no
self-hosted runner migration is part of this change.

## 2026-09-23 - War Battles HTML5 camera uses the effective browser projection

The War Battles playability screenshot's left-edge tank was deterministic, not
an input or restart timing artifact. The HTML5 canvas is resized from the
1280x720 reference to the browser viewport (the gate observed 756x425), while
the camera was authored in fixed orthographic mode and clamped using the
reference dimensions. At the left map clamp, the first simulation spawn was
therefore placed partly outside the actual viewport. The camera now uses
Defold's `ORTHO_MODE_AUTO_FIT` and multiplies the authored zoom by
`camera.getOrthographicAutoZoom()` before deriving its clamp rectangle. Native
fixed-size behavior remains unchanged (`autoZoom` is 1), while browser bounds
track the real projection. The focused integration test asserts both the
auto-fit camera resource and effective-zoom calculation. TypeScript context
checking and that focused test pass. A fresh bundle then compiled through the
pinned Bob and local Extender path and passed the Chrome playability gate:
keyboard-to-arena latency was 215 ms, fire/restart/audio markers all arrived,
the 756x425 WebGL 2 context remained live, and the composed screenshot showed
the player tank wholly inside the viewport. The PNG is 263,681 bytes with
SHA-256 `aebeb2ff47b4fe9ae05c8e81d0ee02b7dd0c6dd7ccdaa34fc6ca72e902b44158`.

## 2026-09-23 - Component-only native HMR keeps the live realm and authored state

Native component-only reloads now validate a complete candidate in a disposable
Hermes runtime and then commit compatible definitions into the already-active
realm. The commit clears and re-establishes the registration surface, validates
every live component id, schema fingerprint, context, and definition before any
slot changes, and swaps only definition objects. Existing `self` objects,
component handle generations, properties, and authored match state stay live.
Schema or context drift restores the prior registration globals and definitions.
The shared `.dehermc` resource does not cause Defold to reload every unchanged
Lua proxy resource, so commit marks each live slot reload-pending. The next real
proxy lifecycle dispatch consumes exactly one authored `onReload` inside that
proxy's active Defold instance context; an explicit proxy `on_reload` consumes
the same pending callback. Accepted generations receive no second `init`, and
the extension does not bulk-call hooks without the owning script instance. If
runtime finalization reaches a still-pending slot before another proxy
lifecycle, it consumes the pending bit without calling `onReload` under the
bootstrap context and still runs `final` exactly once.

The focused Dynamic Hermes executable passed a 1,000-cycle alternating soak:
500 compatible definition reloads and 500 rejected schema-drift candidates,
with one component and zero callback roots throughout, followed by zero live
component/callback roots after finalization. A separately configured Debug build
of the same target passed under ASan and UBSan. The public packed-package path
then completed three independent six-edit War Battles soaks against the custom
Defold engine. The recorded run revalidates from
`examples/war-battles-online/evidence/installed-hmr-soak-native.json`: Hermes
runtime id `1`, arena instance `0:1`, and all 19 persistent component identities
remain exact while gameplay continues advancing through every edit. Transient
combat
objects legitimately raise the sampled component high-water mark from 51 to
222, but no persistent identity duplicates, callback-root growth, Lua-registry
growth, or runtime replacement occurs. The evidence also records a deterministic
SHA-256 of the packed npm package tree while normalizing the temporary install
path and loopback inspector endpoint, so replay is bound to package content
without treating host-local paths as product identity. The installed driver
records error-level JSON events, rejected activations, and any non-JSON stdout
protocol violation in the exact edit window; an activation cannot be reported
healthy while one of those diagnostics is present. It also owns a POSIX
process group, waits for graceful shutdown, escalates the owned tree only on a
deadline, and all repeated runs leave no CLI or engine process alive.

The same live run exposed two independent defects rather than hiding them. War
Battles retained `undefined` when `factory.create` exhausted Defold's game-object
buffer; authored TypeScript now refuses that absent id before `go.delete`. The
stricter per-edit error gate then exposed Defold's default 128-sprite capacity as
smaller than the simulation's authored 512-projectile bound. The example now
declares 1,024 sprite slots, and the fresh six-edit soak completes without those
factory errors. The
generated value-family dispatcher also treated every non-specialized shape as
invalid. A reviewed `unhandledShapePolicy` now lets partial specializations such
as `go.delete(Hash)` yield documented non-owned shapes to the universal generated
route, while source-contradicting partial shapes such as the misleading
two-number `vmath.euler_to_quat` declaration still fail closed. Native exact
tests execute both the specialized hash and universal string-address delete
forms. Compiler-generated component bundles remain registration-only at top
level; arbitrary external side effects from hand-written top-level JavaScript
are outside the rollback contract.

The integration review found and closed three smaller evidence gaps. A direct
`onReload` lifecycle dispatch now consumes the same pending bit as the deferred
path, so the following update cannot invoke it twice; the 1,000-cycle Release
and ASan/UBSan harnesses include that assertion. Installed HMR evidence now
requires the activation event and component snapshot to name the same runtime.
Windows cleanup uses `taskkill /T` (and `/F` only after the deadline) so the CLI,
Bob, and engine descendants share the process-tree guarantee already provided
by POSIX process groups. The full 926-route script clean room regenerated 100
artifacts byte-identically, and the 237-test binding runtime/codegen matrix plus
the complete War Battles package check pass against the rebuilt extension.

## 2026-09-23 - Fresh HTML5 replay keeps restart input observable

Both GitHub workflows for `79318020993fd1c1e1ba6802e85ab522cdabad5d`
completed successfully before a fresh local `wasm-web` bundle was produced.
The browser runtime gate observed the complete tutorial and eight-player arena
marker set from bundle fingerprint
`be4d20399b4388c064bbd5acbb7d223058d5b826b6945cbc8c0f32f551e6f6bc`.
The separate playability gate measured 52 ms from keyboard input to arena
engagement, observed the fire and round sound-call markers, restarted into
round two, and found no page errors or lost graphics context.

The first playability attempt exposed a synthetic-input race in the gate: its
restart key-down and key-up events were queued back-to-back before Defold could
sample an engine frame. The gate now holds `R` for 100 ms, matching a laptop
keyboard interaction instead of a zero-duration pulse. The rerun reported a
live WebGL 2 / GLSL ES 3.00 context through ANGLE/SwiftShader and a composed
frame with 4,000 visible, non-black sample pixels across 78 colour buckets.
The inspected 70,060-byte screenshot at
`build/evidence/war-battles-html5.png` has SHA-256
`14ceef94d7c633170dc4de57656c210f760cd125d5315052a31d91887e15c80c`
and shows the textured arena, obstacles, pickups, tank sprites, HUD, controls,
and round-two state. This is local packaged-browser correctness evidence under
software WebGL; it is not hardware-GPU performance or physical-speaker output.

## 2026-09-22 - Installed web launch uses the native user cache

A real `deherm dev --web` War Battles session reproduced an installed-path
failure after the native engine and live component channel had already started:
Bob rejected `<project>/build/bundle` because `build` is reserved by Defold.
The CLI now derives a deterministic 24-hex project key from the absolute
project root, writes mutable HTML5 bundles under the platform-native déherm
cache, and supplies that exact root to browser discovery. Explicit bundle paths
remain authoritative and name the packaged directory containing `index.html`;
only the internal default-cache path enables nested discovery before Bob creates
its titled child, so an explicit path cannot silently select stale content.
The wasm-web compilation also has its own
`build/deherm-wasm-web` intermediate tree instead of sharing the live native
`build/default` resources; the reproduced shared-tree run caused the native
engine to reject a browser shader while Bob was bundling. Bob failure extraction
now reads `log.txt` from that same actual `--output` tree. The first browser
activation is also readiness-gated: the reproduced post-build run connected
Chrome before Defold had installed `__defoldHermesDevV1`, rejected generation
one, and later initialized normally. Activation now polls that exact host and
callable `activate` member with a bounded timeout before reading and pushing the
bundle.

Focused dev-session and browser-target tests pass 29/29, including separate
project keys, outside-project placement, direct explicit and nested cached discovery,
explicit nested-child rejection, the loopback bundle-server boundary, delayed host
readiness, target replacement, paired activation failure, and a missing-host
fail-closed timeout. A fresh post-fix session through the pinned local Extender
then built the native and wasm-web targets in their separate intermediate
trees, kept the native Hermes engine alive, connected headless Chrome, waited
for the page host, and received the generation-one browser activation
acknowledgement. The authenticated editor endpoint simultaneously reported 43
native and 127 browser instances, all schema-current; both arena rows carried
`players=8`, `botSkill=2`, `mapSeed=0`, and `autoEngageSeconds=0`. Two VS Code
Extension Host processes held authenticated loopback connections to that
endpoint. This is packaged native/browser runtime plus editor-transport
evidence; the locked macOS display still prevents the distinct visual CodeLens
observation.

The final post-review acceptance rebuilt that cache-backed bundle through the
local Extender, started the native Hermes engine and browser peer together, and
observed the browser generation-one `reload-started`, page-side activation, and
`reload-signalled` sequence while telemetry and component snapshots continued.
The independent Chrome playability gate then delivered real W, weapon-select,
fire, and restart input through Defold: arena engagement arrived in 265 ms,
round two started, and both fire and round sound markers appeared. The live
756x425 canvas reported WebGL 2 / GLSL ES 3.00 through ANGLE SwiftShader with an
unlost context; its composed screenshot had 4,000/4,000 visible pixels, 4,000
bright pixels, and 78 coarse colour buckets. This is real packaged browser
rendering and input evidence, distinct from the compiler and generated-state
gates.

## 2026-09-22 - Extension-owned schemas select local and remote C/C++ surfaces

`defold-hermes.bindings.json` is now an executable project-generation input,
not an inventory-only placeholder. The bounded schema selects canonical
include-relative entry headers, C or C++ parsing, optional qualified symbols,
and an optional C prefix. Local extension trees and Bob-resolved dependency
ZIPs take the same path. Unselected public headers remain usable as transitive
includes and are reported; missing headers and symbols fail closed as explicit
blockers.

The Clang projection retains established C stable identities while adding
qualified C++ free functions to production glue and their generated exact-call
twins. Methods and templates are cataloged with receiver and specialization
blockers rather than omitted. Focused generator and project tests compile and
execute a namespaced C++ free-function bridge, materialize one local C++ schema
and one dependency-ZIP C schema, prove invalid schemas fail closed, and keep
38/38 native-extension and CLI tests green. An independent adversarial review
found three fail-closed gaps; reproduced regressions now exclude implicit
compiler methods, retain class-template specialization blockers, and prevent a
C++ free-function prefix from truncating method member names. The same tests
pin the established C numeric IDs and compile qualified C++ enum transport.
This is generator/host-compiler
evidence; it does not claim that a method receiver or template specialization
has been materialized yet.

## 2026-09-22 - Development artifact writes no longer rebuild their own engine

The public `deherm dev` session now excludes only its exact tool-owned native
artifact outputs from the project watcher: the installed Hermes archive and
receipt directory, `libhermesvm-config.h`, the generated runtime-variant
selector, and `.defignore`. Atomic replacement scratch files are also rejected
before batching. Authored extension sources and headers beneath
`defold_hermes/src` and `defold_hermes/include/defold_hermes` remain visible to
the watcher.

A fresh War Battles session against the pinned local Extender completed one
ttsc/bundle generation, one Bob engine build, one engine launch, one exact
fingerprint activation, and one native Hermes inspector connection. Ten seconds
of subsequent telemetry produced no second build. The authenticated live-state
endpoint remained available with current-schema rows for 37 instances; the
arena row exposed `players=8`, `botSkill=2`, and `mapSeed=0`. Focused watcher and
dev-loop tests pass 19/19. This is real packaged native runtime and watcher
evidence; macOS remained locked, so the same values have not yet been visually
recorded inside the VS Code CodeLens.

## 2026-09-22 - Fresh War Battles HTML5 proves WebGL rendering and keyboard input

The current War Battles project now builds as a fresh `wasm-web` bundle through
the pinned local Extender. Emscripten 4.0.6 initially rejected a debug library
object containing native functions and `BigInt` values; the generated web
runtime now keeps link-time-safe null slots and captures those pristine browser
intrinsics immediately before application evaluation. Focused web-runtime
generation and bridge tests pass, and release generation strips the debug path.

The rebuilt artifact has fingerprint
`2f8c022bee455ca3794ffa3e3f0a632f136c6a1b58484e029d0d1981096badb9`.
Its browser gate observed Defold 1.14.0, 315 generated Lua symbols, all required
tutorial markers and the eight-player arena with no page failure. A separate
CDP observation reported a live WebGL 2 / GLSL ES 3.00 SwiftShader context and
49 live component instances; real `D` key input changed both the framebuffer
and camera position. Locally inspected before/after screenshots show the
tutorial scene and then the populated arena. This is exact local software-WebGL
and input evidence, not hardware-GPU performance, audio, multiplayer, native
Hermes, leak or sanitizer evidence.

## 2026-09-22 - Policy consumers tolerate bounded publication propagation

The public policy index and its content-addressed objects can become visible at
slightly different moments while GitHub Pages deploys a new site. A real hosted
consumer run resolved the new index successfully and then received HTTP 503 for
one referenced object. The policy client now retries transport failures and
HTTP 408, 425, 429, and 5xx responses with a bounded exponential schedule of
250 ms through 8 s. Authoritative 4xx responses such as a missing exact revision
still fail immediately, and every successful response remains authenticated by
its content digest before entering the immutable cache. Focused tests prove a
transient object becomes usable after two 503 responses without weakening the
existing one-request 404 failure. This is client/network resilience evidence,
not evidence that the publication host provides atomic multi-object deployment.

## 2026-09-22 - Project-authored message evidence stays separate from Defold declarations

The generated project resource table now carries an optional versioned
`projectMessages` projection. A bounded scan of every project TypeScript source,
including ordinary modules imported by components, records direct
literal message ids sent through canonical `MsgApi.post` imports and separately
records `hashLiteral("#name")` constants actually compared with an `onMessage`
message-id parameter. Each evidence site retains source, line, column, role, and
constant name where applicable. Dynamic expressions remain silent, and local
lookalikes outside `@deherm/project` or `@ts-defold/deherm` do not enter the
projection.

The table's route metadata constrains consumers to `MsgApi.post` parameter 1;
message ids never enter protobuf-derived resource namespaces and are never a
closed-world diagnostic set. Focused tests prove sender/receiver separation,
deterministic output under reversed file order, canonical-package gating,
dynamic-expression silence, and no resource-name mixing. Adversarial lexical
fixtures additionally reject expression-bodied arrow parameter shadows,
destructured shadows, regex contents after `yield`, locally shadowed hash
constants, and comparisons under nested message-id parameters. The slash
classifier now distinguishes expression-ending division from expression-starting
regex contexts and skips an unresolved source rather than guessing. Receiver
evidence is further limited to the exported object/class component forms the
component generator recognizes; arbitrary `onMessage` members are ignored. This
includes `for await` control boundaries, function-hoisted `var` shadows, and
semicolonless canonical import coverage. This is generation and semantic-index
evidence only, not runtime message-delivery evidence.

## 2026-09-22 - Bounded live component state reaches the developer control plane

Native debugger builds and the HTML5 host now project the same versioned live
component snapshot: runtime/sequence identity, deterministic slot/generation
handles, component/schema/context identity, and a closed value union for the
first 32 declared properties. Both implementations inspect only own data
descriptors through pristine intrinsics, bound strings to 256 UTF-8 bytes, and
roll back whole instances at a 512 KiB frame boundary. Native sampling occurs
at the engine safe point no more than four times per second while the private
inspector is connected; release builds return no frame. Browser HMR preserves
live attachment identity and navigation/detach clears it.

The marker-bearing browser sources now live only as immutable CLI templates;
the checked-in and packed extension files are generated release variants. Bob's
artifact selector materializes the exact requested debug or release variant,
and a browser development launch always builds a fresh debug `wasm-web` bundle
before opening the page. Repeated debug/release transitions in the repository's
own Defold project leave those templates byte-identical.

The existing inspector bridge consumes the reserved native envelope before CDP
forwarding and polls browser telemetry and component state in one evaluation.
Connection epochs plus runtime/sequence ordering reject stale snapshots. The
dev model joins a row to generated TypeScript source only on an exact component
id and schema fingerprint, clears rows on disconnect/engine stop, redacts values
from normal session logs, and exposes the full state only through an
authenticated, no-CORS, ETagged loopback endpoint. The TUI Instances view now
renders those genuine rows and leaves aggregate counters as a separate waiting
fallback.

Adversarial review additionally found and closed late old-page exit callbacks,
overlapping browser polls, structured roots surviving scalar/deleted/accessor
replacement, mutable-global `BigInt` dependence, and same-tree template
mutation. Evidence is the 18-test browser bridge suite; focused CLI model, lifecycle,
loopback transport, endpoint, and TUI tests; release and ASan/UBSan native
inspector binaries; and the release component-runtime executable. Those prove
schema, own-data safety, lifecycle invalidation, bounds, CDP coexistence, and
compile-out behavior in their respective harnesses. Fourteen thin-extension
tests plus its TypeScript build prove descriptor validation, authenticated
ETag polling, exact source/schema filtering, stale clearing, bounded value
rendering, and that the VSIX remains a client. A fresh local-Extender build then
launched the packaged arm64-macOS War Battles engine through the public
`deherm dev` path. The authenticated state endpoint observed runtime id 1 at
sequence 176 with zero omitted instances/properties and exact current-schema
joins for arena, camera, UI, player, tank, pickup, and rocket attachments,
including genuine slot/generation identities and declared-property counts.
That is packaged-engine-to-control-plane evidence. The CodeLens behavior is
covered by its client tests, but this wave did not record the values visibly
rendered inside an actual VS Code window.

## 2026-09-23 - Live CodeLens navigation is project-owned and fail-closed

The thin VS Code client no longer binds live-value lenses to a no-op command.
Each lens carries a normalized `{projectRoot, documentPath}` payload created
from the editor document that already passed exact server-enriched source
ownership filtering. The `deherm.liveValues.reveal` command revalidates that
the project is still registered as the owning project and that the path is an
authored `.script.ts`, `.gui.ts`, or `.render.ts` resource before opening it;
invalid or foreign payloads do nothing. Runtime component rows still cannot
contribute arbitrary paths or URIs. Evidence is the focused thin-extension
TypeScript build and 15-test suite, including Linux/Windows ownership,
traversal, nested-project, suffix, and relative-path rejection. A fresh
installed VSIX then ran in a real VS Code Extension Host against the packaged
War Battles engine. `vscode.executeCodeLensProvider` returned the arena lens
with instance `[0:1]` and `players=8`, `botSkill=2`, `mapSeed=0`; executing its
`deherm.liveValues.reveal` command from a different editor made the exact
authored `main/arena.script.ts` document active. The locked macOS display still
prevents a distinct human-visible screenshot of the lens text.

## 2026-09-22 - Installed Defold semantic LSP and thin VS Code client

The public npm artifact now carries `deherm language-server --stdio`, a bounded
LSP 3.17 server using the same Content-Length framing primitive as the existing
DAP. It reads the generated `resource-symbols.json` rather than reparsing Defold
resources or inventing another project authority. Open TypeScript documents
receive project resource, collection-instance, and component-address
completion inside literals, plus generated provenance hover and
go-to-definition back to the declaring Defold resource. Watched generated
state reloads without a server restart; missing state returns an actionable
request error and leaves the server alive. The server does not advertise
ordinary TypeScript checking, completion, TSDoc, refactors, or navigation, so
VS Code's built-in TypeScript service retains the ownership recorded by the
development-loop decision.

`editors/vscode` is now an isolated VSIX workspace rather than part of the npm
payload. Its thin client discovers every `game.project`, resolves only the
workspace-local `@ts-defold/deherm` CLI, starts one scoped semantic server per
project, and launches that same package's existing DAP for the contributed
`deherm` debug type. Multi-project workspaces fail closed on ambiguous debug
selection. The generated project setup merges the `ts-defold.deherm` and ttsc
recommendations without deleting user entries and creates a launch file only
when none exists.

Focused evidence is protocol and artifact evidence: six LSP protocol tests
cover completion/hover/definition, watched-index reload, missing-state recovery,
malformed/non-file inputs, in-flight shutdown, and clean shutdown; 31 CLI tests
cover context generation plus non-destructive VS Code setup; eight extension
tests cover POSIX/Windows local-package lookup, nested-project ownership,
multi-project selection, exact LSP/DAP argv and environment, manifest shape,
and packaging exclusions. The production extension bundle builds and the VSIX
packager emits a client-only artifact. This does not yet prove a live VS Code
Extension Host session, route-specific message/material semantic completion, or
the live Defold instance/property channel; those remain explicit next gates.

A read-only Fable adversarial review found two material defects before landing:
string document globs did not attach a nested Defold project, and an in-flight
semantic response could write after orderly LSP exit. The client now registers
TypeScript documents broadly but admits completion/hover/definition only to the
deepest owning `game.project`, with nested ownership covered as a pure test. The
server makes shutdown idempotent and suppresses late replies, with a controlled
in-flight-request test. The same hardening pass rejects cross-workspace debug
fallback, makes malformed generated state actionable, ignores non-file URIs,
type-checks the extension as part of its test command, and launches protocol
servers through the package-supported Node.js 22.13+ toolchain rather than the
editor's older embedded Electron runtime.

## 2026-09-22 - Browser DAP stops authored War Battles TypeScript

HTML5 now uses the browser's own CDP endpoint through the same public `deherm
debug` DAP command and composed authored source map as native Hermes. The
browser target publishes a project-owned inspector descriptor containing the
exact Chrome target WebSocket; Chrome target ids are dynamic, so discovery
authenticates that URL rather than assuming the native `deherm` id. Browser
breakpoints bind the `defold-hermes://app(?:.<generation>).js` URL family and
are reapplied when HMR parses a numbered generation. The browser descriptor is
removed only by the target session that created it.

The first real run found two preconditions rather than being promoted from unit
tests: the disposable `wasm-web` bundle had to be rebuilt through the pinned
local Extender, and strict-mode `var` did not publish the compiler fingerprint
out of the browser host's indirect `eval`. The compiler-owned banner now writes
the fingerprint through `globalThis`; a VM regression proves the exact strict
indirect-eval semantics while native bundle inspection remains unchanged.

A fresh Defold 1.14.0 War Battles Wasm bundle then loaded in headless Chrome,
accepted development fingerprint
`c0e306477ae2056fa9a61e76a805b4edc77d1055c6129b844c2e72cf855451db`,
rebound four live components, and passed the public DAP proof:
`arena.script.ts:284` verified and stopped, the top `update` frame mapped back
to that authored location, `dt` evaluated to a live number, and continue plus
disconnect completed. This is compiler, real Chrome, packaged Defold Wasm, HMR,
and DAP evidence. It is not a VS Code UI/LSP or visual-gameplay claim.

The requested external adversarial review returned CLEAR with no P0/P1. Its
one P2 was mechanically valid: Chrome can retain old-generation closures and
unrelated page scripts, but the adapter projected every generated location
through the newest game map. The adapter now tracks the newest matching bundle
script, chooses that script when Chrome returns several breakpoint locations,
and leaves old/foreign frames at their raw URLs. Three lifecycle hardening
points were also accepted: descriptor validation is inside page cleanup,
launch refuses a page that exits while its descriptor is being published, and
the live proof fails immediately on a real bundle rejection. Focused tests
cover old-generation and foreign frames plus both launch cleanup paths. The
review claim that the browser descriptor was unreachable was rejected: the
public `--inspector-session` option already selects it; the missing piece was
the explicit manual command in tooling documentation.

The shared `globalThis` fingerprint banner was then re-proven in native Hermes,
not inferred from Chrome: the current War Battles engine acknowledged the new
bundle, and two consecutive public DAP sessions again stopped at
`arena.script.ts:284`, evaluated live `dt`, resumed, and disconnected without
restarting the engine.

## 2026-09-22 - Authored TypeScript DAP reaches a resumable paused Hermes runtime

`deherm debug` now speaks bounded standard DAP over stdin/stdout and attaches to
the private installed dev-session descriptor. The adapter maps authored `.ts`
breakpoints and stack locations through the composed source map, presents
scopes, variables, watches and source content, carries conditional breakpoints
and exception policy, removes replaced CDP breakpoints, reapplies them after an
HMR `Debugger.scriptParsed`, and resumes a paused target before detach. The
source-map cache uses nanosecond mtime plus size, so a same-size incremental
rewrite does not depend on millisecond timestamp resolution.

The first native breakpoint proof found a real transport deadlock rather than
being promoted as a pass: Hermes paused inside `Runtime::init`, but both the
`Debugger.paused` notification and incoming `Debugger.resume` were waiting for
the extension's next frame pump. Pinned Hermes' `RuntimeTaskRunner` already
solves the runtime-access half by racing the integrator queue against an async
debugger interrupt. The runtime now delivers outbound protocol bytes to a
thread-safe callback immediately, while the production `InspectorClient` owns
a bounded background socket loop for command receive and message send; only
idle-runtime tasks remain on the engine safe-point pump. Disconnect requests a
best-effort resume and rebuilds the inspector agent at the next safe point.

Evidence is separated by layer. `tests/dap-adapter.test.mjs` proves framing,
authored source-map projection, exact CDP command selection, breakpoint
replacement/reapplication, stack/scopes/variables/evaluate, and paused detach
against a recording CDP client. `defold-hermes-runtime-inspector-test` compiles
and executes a real pinned-Hermes authored-bundle breakpoint, receives the
paused event, resumes through a command issued from another thread, then proves
evaluation, CPU profiling, heap streaming and close. The separate
`defold-hermes-inspector-client-test` drives the production threaded transport
through deterministic in-memory `dmSocket` functions and proves paused and
resume cross it while the engine thread is blocked. Extension syntax passes 61
native/debug-inspector and 58 HTML5 translation units. Both native debugger
tests also pass strict ASan+UBSan. That combined build initially exposed a
libc++ template-coalescing collision because Hermes and `InspectorClient` both
instantiated `std::deque<std::string>` with container annotations; transport
frames now have a distinct `OutboundFrame` type and own their partial-send
offset, so no sanitizer suppression is needed. This is not yet evidence
for an installed Defold breakpoint, `update`/native-callback breakpoints, HTML5
breakpoint parity, VS Code UI, or non-macOS runtime execution.

## 2026-09-22 - Installed profiler capture has native and transport proof

The native development bridge now publishes an atomic private inspector-session
descriptor rather than asking tools to scrape a TUI log for an ephemeral port.
The descriptor is loopback-only, identity-owned, and stale-session safe.
`deherm profile cpu` captures the pinned Hermes CDP `Profiler` result as a
standard `.cpuprofile`; `deherm profile heap` streams heap-snapshot chunks to a
temporary file and atomically publishes the result without retaining the heap
graph in Node memory. Profile capture refuses to evict an attached debugger
unless the operator explicitly passes `--replace-debugger`.

Focused loopback tests passed the exact CPU request sequence, artifact content,
ordered heap-chunk stream, private descriptor mode, and replacement-safe cleanup.
Review of the cleanup algorithm found that its original read-then-remove sequence
still had a time-of-check/time-of-use window. Cleanup now renames the descriptor
to a unique claim before validation and restores a mismatched or malformed claim
only when no newer canonical descriptor exists; the focused suite preserves both
replacement and malformed evidence and passes 11/11.
The pinned native Hermes runtime separately compiled and executed `Profiler.start`,
work under `Runtime.evaluate`, `Profiler.stop`, and a non-empty
`HeapProfiler.takeHeapSnapshot`. That native test exposed a reused-CMake-cache
defect: enabling the debugger did not update Hermes' previously cached memory
instrumentation flag. The checkout build now forces both flags together.

The public CLI then captured a five-node, 22-sample CPU profile and streamed
seven heap chunks into a valid 654,011-byte, 63,924-node snapshot from running
War Battles. The game was built through the pinned local Extender; the first
attempt without an explicit server reproduced the known public-service `r8Cmd`
schema mismatch, so the repository's private War Battles `dev` script now
selects its local server explicitly. This integrated evidence covers arm64
macOS, not every packaged target. The run also materialized the project's
`generated_runtime_variant.h` inside the checkout template; the policy check
caught discovery treating that per-project debug/release selector as a
revision-derived output. Revision-output classification now excludes it and a
focused test keeps future local dev runs from perturbing published policy roots.

War Battles had also been tracked as a symlink to the contributor checkout's
native-extension template. Selecting the debugger artifact for that project
therefore rewrote the checkout's canonical release archive. The CLI now installs
its managed package extension before the project-readiness inspection, and the
example consumes an ignored project-owned copy like an external npm consumer.
Running the public generation command from a project with no extension present
materialized that copy and the published policy surface; both checkout release
and debug archives retained their authenticated digests afterward.

## 2026-09-22 - Native Hermes CDP survives a real War Battles HMR swap

Development artifact installation now keeps both Hermes variants in the
content-addressed user cache but places exactly one selected archive under the
project's canonical library name. The install receipt binds the selected and
canonical members, target fingerprint, config header, installed digests, and
exact byte lengths. Repeated builds use that keyed size sentinel without
re-hashing the archive; explicit verification still hashes bytes. The release
template remains variant-neutral. This closes the concrete Extender
regression where recursively discovering both archives made link selection
order-dependent.

The debugger Hermes runtime owns `CDPDebugAPI` and `CDPAgent`, queues callbacks
from arbitrary Hermes threads, and pumps them at engine JavaScript safe points.
The extension carries a bounded loopback NDJSON client; the Node development
control plane projects it as standard `/json/list`, `/json/version`, and
`/devtools/page/deherm` WebSocket endpoints. Candidate HMR runtimes bind before
evaluation and rejected candidates restore the prior binding.

Evidence is separated by stage. `pnpm test:runtime-inspector` compiled and ran
the debugger-enabled runtime, accepted `Runtime.enable`, evaluated `6*7` as 42,
rejected a second session, and failed closed after detach. The focused Node
bridge test passed exact command/response forwarding. A pinned local Extender
then built and launched War Battles with the debugger archive; the engine
reported inspector connection and live telemetry, and a standard WebSocket CDP
client evaluated the active bundle fingerprint. After a watched TypeScript edit
activated the next runtime generation, the same WebSocket evaluated the new
runtime successfully; restoring the file activated the following generation.
The release runtime also built with no undefined CDP symbols. This proves native
CDP transport, evaluation, telemetry coexistence, and HMR rebinding on arm64
macOS. It does not yet prove authored-TypeScript breakpoints, DAP behavior,
profile export, VS Code UI, HTML5 breakpoint parity, or other native targets.

## 2026-09-22 - Installed developer-loop boundary corrected

The roadmap now records the already-shipped boundary explicitly: packed-package
project discovery/scaffolding, incremental watch/build/launch, native and HTML5
fingerprint-acknowledged HMR, live telemetry, keyboard/mouse log navigation,
OSC52/local clipboard copy, `.deherm/dev/session.log`, and `q` teardown are
complete. The incremental compiler also already writes source-content maps and
passes them into debug Hermes bytecode compilation. The remaining developer-
experience work begins at native Hermes CDP/DAP and profiler transport, the
editor-neutral language server, and its VS Code client. This correction is a
documentation boundary based on existing code and tests; it is not new runtime
evidence and does not reopen the completed policy/materializer or HMR
implementation seams.

## 2026-09-22 - Installed HMR review closure is fail-closed and packable

The post-wave adversarial review found no P0/P1 issue. Two P2 observations had
already been closed before the report arrived: component-schema change state is
sticky until its watcher batch consumes it, and Bob's compiled-resource digest
cache has a direct same-size/replaced-content test. The remaining profile
observation was valid: generated detection now reports more than one exact Lua
registration match as ambiguous, and generation rejects profiles with identical
registration vectors so a future Defold feature combination cannot silently
select the first runtime mask. All six current profiles remain distinct.

The packed `@ts-defold/deherm/component` subpath is now compiled by the npm smoke
without importing the deliberately absent revision-specific SDK tree. Stable
component property shapes use distinct `ComponentVector3`, `ComponentVector4`,
and `ComponentQuaternion` names; the policy-materialized SDK remains authority
for branded Defold values. The same smoke caught and closed a package-emitter
parity gap for the newly generated registration masks. Custom generated roots
are excluded from watch input, while only manifest-owned Lua proxies are ignored,
so hand-authored `.script` and `.gui_script` resources still schedule Bob. The
focused materializer, installed dev-loop, watcher, generator, type, and packed
consumer tests pass. The `.hbc` file remains a compiler artifact; only the
`.dehermc` resource is claimed as activated by the native extension.

## 2026-09-21 - Real War Battles HMR is single-shot and its state boundary is measured

The installed `deherm dev` path now distinguishes a TypeScript component body
edit from a Defold resource-schema edit. Generated Lua proxies contain only
Defold-relevant schema/lifecycle/property state; full source provenance remains
in the generated component manifest. The generator reports changed Defold
resources separately, so body-only `*.script.ts`/`*.gui.ts` edits compile and
activate one bundle without Bob while schema changes retain the slower Bob path.
Watcher exclusions now cover bytecode and `deherm.lock`, touched Bob outputs are
content-compared before reload, and the bundle plus compiler-only HBC artifact
are not posted again from Bob. The installed-package process fixture
proves body vs schema classification and suppression of duplicate bundle/HBC
resources. The root package again exports `@ts-defold/deherm/component`, and the
War Battles workspace `pnpm dev` command resolves its entry/watch roots from the
declared Defold project instead of duplicating `defold/defold`.

A real local-Extender build and Defold `7f0f554` run loaded runtime profile
`default-legacy-bullet` from 315 generated Lua symbols, activated fingerprint
`5de1ceb3...`, auto-engaged eight players, and emitted live Hermes heap,
component, Lua-handle, and arena telemetry. Editing `SPARK_TICKS` and restoring
it produced only generations 2 and 3: each had one compiler build, one reload
signal, and one exact fingerprint-bound activation (`6334816a...`, then
`5de1ceb3...`) with no Bob build and no runtime error. This is real installed
compiler/native-engine HMR evidence, not an editor, remote-device, or HTML5
claim. It is also not state-preservation or leak certification: fresh Hermes
component state reran game initialization after each runtime swap, and observed
component counts rose 51 -> 95 -> 127 as War Battles spawned another arena
presentation. [Issue #120](https://github.com/ts-defold/deherm/issues/120)
tracks the required state migration, generation-owned teardown, and reload soak;
that measured boundary remains explicit work rather than being promoted to a
green memory claim.

## 2026-09-21 - Packed policy consumer executes a usage-specialized dmSDK twin

The packed npm smoke now resolves the external content-addressed policy,
materializes `dmMath::Clamp<int32_t>` from concrete usage facts, and compiles,
links, and executes both the production C-ABI wrapper and its generated exact
call twin. A minimal independent SDK header models the header seam supplied by
the Defold build host; this proves package/policy realization and the generated
bridge contract, not Defold implementation semantics. The same smoke verifies
every materialized SDK and revision-output file against its revision-abstracted
policy digest instead of pinning a brittle output count.

The current output inventory is 118 files: 12 package-rendered outputs and 106
authenticated compatibility sources. The two new dmHash state files plus prior
inventory growth made the old 116-file and 1,654,731-byte snapshot assertions
stale. Exact path equality with `discoverCompilerSurfaceOutputs()` remains the
authority; the compatibility-source debt is now 1,663,947 bytes.

The exact-call acceptance audit also found that policy CI executed the bounded
Static dmSDK unit but omitted the already-green 325-route Static script unit.
The policy graph now builds and runs both targets. Hosted green evidence remains
required before closing the exact-call ledger issue; the local script executable
reports `325-routes:all-static-emitted:typed-native:ok`.

## 2026-09-21 - Named-enum tail result validation

`liveupdate.remove_mount` now derives its accepted numeric result domain from
the pinned `dmLiveUpdate::Result` declaration and the `LIVEUPDATE_*` constants
actually exported by `script_liveupdate.cpp`. The generated value-tail
route carries compact offsets/counts in generated parallel tables and
rejects any numeric result outside that exact domain. The existing GUI/render
wrong-context probes already prove pre-Lua fail-closed behavior; the recording
Lua-adapter fixture is already discovered and byte-compared by clean-room
regeneration. The shared GUI-node handle type remains one lifecycle identity,
and the underlying fixed handle-pool test now proves duplicate releases are
rejected before drain.

The same adversarial pass found that Static exact verification did not require
a provider-recorded marker for zero-argument routes. The native executable now
requires a non-empty recorded context for every one of its 325 vectors, the
family audit cross-checks the route-derived census against the applicability
lane census, and cyclic shapes reach the explicit fail-closed cycle guard.

The dmHash review also removed revision-wave partition arithmetic and allocation
claims from the family report: the aggregate exact plan now owns the current
566/74/721 partition, while zero warmed C++ allocations remain runtime-test
evidence only. Update lengths above `INT32_MAX` fail before Defold's signed cast;
the generated corpus now verifies reverse-hash Init, cloned state, transported
UpdateBuffer bytes, and consumes every temporary registry slot. Dense IDs and
fake counters derive from the same code-unit-sorted entry set. Both generator
check modes use OS temporary directories, so interrupted multi-agent checks no
longer leave repository-root residue.

## 2026-09-21 - Generated dmSDK fast-path wave expands and ships

The borrowed-handle generator now admits 158 of 348 structurally compatible
routes (up from 80), with exact typed provider twins, pinned-header compilation,
ASan/UBSan execution, narrow-result rejection, and zero observed C++ allocations
across 100,000 warmed dispatches. The named-scalar sibling generates all 21
reviewed aliases and the bounded arena sibling generates five C-string calls;
both retain the universal recipe as their preferred fallback. The universal
catalog still contains all 1,361 declarations with zero omissions, while 224
candidate adapter routes were re-evaluated against the universal materializer.
Only 66 remain preferred (59 callable and seven provider-gated); 1,295 retain
the universal route, and the exact universal corpus expands to 566. The 158
borrowed provider boundaries remain generated and verified as additive lanes
instead of suppressing their working universal recipes.

The final adversarial pass closed two carrier edge cases in the generators:
borrowed dispatch now zeroes result storage before every fallible check and on
successful `void` calls, while arena C-string dispatch stages input before
clearing output so same-buffer and partial-overlap calls remain valid. Both
have executable sanitizer-backed regression vectors.

The expanded browser/Wasm exact harness executed all 566 universal vectors in
the live Emscripten heap under Chrome, with 1,154 balanced reverse-order
releases and a 240-byte peak live arena allocation.

The production runtime links the borrowed C ABI/JSI module and the
arena C ABI, and its public C header exposes those generated contracts. Focused
codegen is 97/97 green; clean-room regeneration reproduces its owned artifacts
byte-for-byte. The 915-route recording engine, 882-route Lua exact adapter, and
31-route native-POD driver all execute successfully. The real Wasm/Chrome lane
also executes 911 routes and 23 callbacks, and its provider now assigns every
returned owned handle a unique fixed-capacity identity and proves each is
released exactly once; the generated failure report includes the last contract
error. The fixed identity ledger is sized for the strongest native run (all
three transports in one process), and reserved borrowed seed identities are
excluded from the issued-result ledger; the focused native run finishes with
zero lifecycle violations and zero transport divergences.
These are exact bridge/provider proofs, not claims that all borrowed handles were
supplied by a packaged Defold engine.

## 2026-09-21 - OKF retrieval uses a bounded content-addressed graph

The repository's canonical OKF helper now maintains a disposable SQLite graph
under `.deherm/cache/`, keyed by document and referenced-source digests. Search,
outline, section, links, backlinks, and physically read-only SQL queries return
bounded summaries without loading generated policy bodies. Heading identities
use deterministic anchors, graph edges cover Markdown, frontmatter sources, and
mechanical ownership/generation/verification references, and concurrent readers
wait for refresh transactions. The CLI supports positional searches as well as
`--query`/`--limit` aliases and subcommand help.

## 2026-09-21 - GCC exact-call engine lane treats Defold headers as upstream

The Linux engine lane exposed two compile-only defects after the native
artifact matrix completed: GCC correctly rejected misleading one-line control
flow in the generated Lua exact-call twin, and `-pedantic -Werror` promoted
Defold's intentional zero-length trailing-array ABI declaration to an error
while the Clang-only suppression flag was ignored. The recording-engine
generator now emits unambiguous blocks and statements, and the pinned Defold
dlib include root is a CMake system include. Strict warnings remain enabled for
deherm sources; upstream ABI headers no longer inherit this repository's
warning-as-error policy.

## 2026-09-21 - Mutable publication pointers stay outside the immutable object cache

Online policy resolution now revalidates the per-revision index entry and
artifact mapping instead of treating their revision-keyed paths as immutable.
The content-addressed roots and compiler objects remain cache-first and are
reused by digest; explicit offline resolution consumes the last validated
pointer. Receipts are keyed by both revision and policy root, so a newer
generator can publish a more complete projection for an unchanged Defold
revision without overwriting the evidence for an earlier root. Focused coverage
replaces one revision pointer and proves that only its new content closure is
transferred.

The integration review also found that project-local realization trusted
lexical confinement while filesystem symlinks could redirect a generated write.
The materializer now enforces an explicit output boundary and rejects symlinks
in every existing destination component before directory creation and again
before reading or writing a file. The CLI binds project pins to the project root
and shared surfaces to the selected user cache root. The same review found the
lowering-recipe extractor absent from the policy generator fingerprint; it is
now an owned generator source, so changing recipe semantics rotates provenance.

## 2026-09-21 - Policy realization transfers lazily and pins project surfaces

* `deherm policy` now authenticates the exact revision index and root before
  transferring only `@compiler`, `@toolchain`, and compiler-manifest references;
  unrelated Lua namespace objects stay remote. Content-addressed policy objects
  are shared across revisions and projects, warm resolution works with
  `DEHERM_OFFLINE=1`, and corrupt cached bytes fail instead of falling back to
  the network or another revision.
* `deherm policy --project-cache` (or `--pin`) explicitly realizes into
  `<project>/.deherm/cache/surfaces/<revision>/` while policy evidence remains in
  the user cache. CLI and JSON output report cache hits, misses, writes, transfer
  bytes, and surface writes independently. Focused coverage exercises cold
  transfer, warm offline resolution, cross-project reuse, corruption rejection,
  and idempotent population.

## 2026-09-21 - Stable output templates and compact SDK facts replace 15 snapshots

The policy materializer now reconstructs three SDK support files from compact
manifest facts and 12 repository outputs from package-owned compiler emitters.
The SDK boundary moves from 13 rendered / 15 copied files to 16 rendered
(3,791,819 bytes) / 12 copied (78,435 bytes). The 114-output boundary moves
from 114 copied files (1,536,904 bytes) to 12 rendered (5,385 bytes) / 102 copied
(1,531,519 bytes). Eleven output recipes are invariant templates; the universal
dmSDK JSI header consumes only the authenticated recipe count. All outputs
remain byte-identical to the frozen source-pipeline evidence, a second pass is
write-free, and malformed SDK facts or source objects on local output recipes
fail closed. The remaining snapshots are explicitly treated as revision facts
until their semantic projections are extracted; unchanged bytes alone are not
used as evidence that an output is package-stable.

## 2026-09-21 - Lowering plans materialize from compact recipe facts

The policy compiler surface no longer authenticates copied
`defold-binding-lowering-plan.json` and sentinel documents. It authenticates a
2,560,034-byte schema/string-interned recipe-fact object; the package-owned
`binding-lowering-plan-recipe.mjs` emitter reconstructs the frozen
16,750,538-byte old-pipeline plan byte-for-byte and emits cache metadata keyed
by the emitter and exact lowering input identities. The replaced plan policy
object was 10,507,488 bytes, so this tranche removes 7,947,454 bytes (75.64%)
without moving Defold names, contracts, backend selections, or dispositions
into package code. Focused tests cover canonical policy serialization,
policy-only realization, old-pipeline equivalence, and keyed idempotence.

## 2026-09-21 - User caches follow native host conventions without destructive migration

The shared policy, realized-surface, toolchain, and native-artifact roots now
resolve beneath the same host-native cache home: `~/Library/Caches/deherm` on
macOS, `%LOCALAPPDATA%/deherm/cache` on Windows, and `~/.cache/deherm` on Linux.
`DEHERM_CACHE_HOME` and `XDG_CACHE_HOME/deherm` remain higher-priority explicit
overrides. When Windows does not expose `LOCALAPPDATA`, the deterministic
fallback is `~/AppData/Local/deherm/cache` rather than the roaming profile.

macOS and Windows resolution keeps the former `~/.cache/deherm` root as a
lower-priority, read-only compatibility layer. No implicit move or rewrite can
damage a valid cache, new writes always use the native root, and an explicit
override never consults the fallback. Cross-platform path tests inject platform,
home, and environment values rather than depending on the runner OS.

## 2026-09-21 - Browser exact calls cover every emitted script route

The generated browser exact-call driver now executes all 911 emitted script
routes in a real Emscripten module and headless Chrome: 888 direct-memory rows
and 23 callback-registry rows. The same generated route/shape/vector IR drives
the provider and caller. Exact stable IDs, arguments, results, observed handle
disposal, generic callback retain/invoke/release, registry reset, nested
reentrancy, and callback state cleanliness are checked without mocks.
Route-specific callback lifetime policies remain separate lifecycle evidence.
The two function-result routes
that the browser target does not emit remain explicit applicability blockers.

Expanding from the callback-only slice found a production transport defect.
The browser bridge placed roughly 193 KiB of family-wide wire scratch on every
Wasm call stack; an isolated module using Emscripten's default stack overwrote
static callback state. The generated host now lazily allocates one bounded
scratch arena for each reentrancy depth actually observed, reuses warmed slots,
and frees every slot on full bridge reset. Ordinary HMR reuses the bounded
pool. The test passes without increasing the default stack and requires both a
clean success record and a zero-status runtime-exit record.

Native artifact publication was independently blocked by Linux, Android, and
Windows builders copying `libhermesvm-config.h` from an incorrect nested build
path instead of CMake's actual build subtree. All builders now use
`<build>/lib/config`,
with cross-platform parity assertions. This changes the content-addressed
artifact fingerprint; CI evidence remains pending until the replacement
archives publish. The concurrent OKF cache also now waits up to five seconds
for SQLite writer/exclusive locks, with cross-process tests proving refresh and
read contention no longer fail spuriously.

Evidence: Chrome 153 and pinned Emscripten 4.0.6 reported
`DEHERM_SCRIPT_BROWSER_EXACT_OK routes=911 callbacks=23` on the default Wasm
stack. Focused recording, universal-value, web lifecycle, artifact-plan, and
OKF tests pass locally. This is exact generated bridge-contract evidence, not
semantic execution of every operation inside a packaged Defold game. Native
artifact CI and the full repository gate were not yet complete when this entry
was written.

## 2026-09-20 - Integrated API wave closes review defects and repository gate

The generated dmSDK exact-call corpus now executes 486/486 applicable vectors
through the rebuilt Static Hermes executable, the production JSI host function,
and the real Emscripten heap/direct-export browser lane. Project generation also
discovers local and dependency public extension headers automatically, retains
exact C symbol names, builds deterministic IR/TypeScript/glue/exact twins, and
passes the packed npm consumer smoke.

Independent adversarial review found two reproducible P2 defects outside the
binding corpus. The OKF graph could alias a duplicate heading with a literal
ordinal-suffixed heading; its anchor allocator now reserves every emitted anchor
globally and schema version 5 forces disposable indexes to rebuild. ZIP entry
filters normalized names without normalizing the returned entry map; discovery
and materialization now share canonical names and reject duplicate canonical
paths. A `./`-prefixed dependency fixture exercises the latter through project
generation.

Evidence: the focused post-review suite passed 62/62 tests; the Static Hermes
executable reported 486 runtime-executed, zero blocked, maximum arity 9, bounded
frame, argument tag mask `0x3e`, and result tag mask `0x3f`; the complete
`pnpm check` repository gate passed after both corrections. These exact-call
tests prove generated name/signature/order transport, not the semantic behavior
of every Defold engine operation.

## 2026-09-20 - dmSDK browser arena exact calls cover the ready corpus

The browser gate now uses a real Chrome runner that imports the production
generated JavaScript arena codec and drives all 486 universal-ready vectors
through the live Emscripten heap and common dispatcher. The wire-tag/arity
partition is 486 applicable and zero unsupported, while preserving structured
blockers for future gaps. Generated call/failure/result observations pass; 994
scratch allocations have 994 reverse-order releases with a 240-byte peak and
no mock memory, Embind, `ccall`, or `cwrap`.

## 2026-09-20 - Project discovery owns native extension exact-twin generation

`deherm generate` now feeds every discovered local and dependency-ZIP public C
header into the compiler-owned native-extension generator. Header and complete
public include-tree bytes join the project cache identity; outputs live under a
Defold-revision/project-generation key and include normalized IR, TypeScript,
production C++ glue, the exact-call
twin/driver, and a machine-readable report. Unsupported signatures, parse
failures, and prefix mismatches remain explicit blockers. `verify-generated`
checks both the index and the complete owned tree. The installed-package smoke
exercises this flow from a consumer project without the isolated header command;
this is generation and fake-callee exact-call evidence, not Defold extension
linkage or behavior evidence.

## 2026-09-20 - Static Hermes exact replay covers the complete current partition

The Static Hermes dmSDK exact runner now derives an applicability partition
from the canonical 486-vector universal-ready plan and the compiler-owned
32-cell/wire-tag frame capability. All 486 current vectors are applicable and
execute through the production bounded frame API in strict sound-typed output;
the native harness checks one recording-callee call, zero argument failures,
and all six result-cell fields for every vector. The generated evidence retains
every canonical row with an `execute` or `blocked-capability` disposition;
synthetic over-capacity and unknown-tag regressions prove future unsupported
rows receive machine-readable blockers instead of disappearing. This is Static
transport evidence, not Defold implementation or retained ownership evidence.

## 2026-09-20 - OKF retrieval becomes an incremental SQLite graph

The canonical Markdown bundle now has a disposable, digest-keyed SQLite
retrieval index under `.deherm/cache/`. It represents documents, headings,
declared sources, explicit links, and narrow owns/generates/verifies relations;
referenced generated JSON contributes only its path and digest. Search, outline,
section, and physically read-only SQL interfaces enforce result and content
bounds. A second refresh of the real 91-document bundle reparsed zero documents
and reused all 91. Tests cover incremental invalidation, graph edges,
metadata-only generated data, output limits, and rejection of SQL writes.
Adversarial review then reproduced byte-volume bypasses, stale-schema startup
failure, CRLF frontmatter loss, and an inaccurate Node floor. The tool now caps
cells, lines, queries, and complete responses by bytes; reduces BLOBs to bounded
metadata; rejects recursive SQL; recreates mismatched schemas before indexing;
normalizes Markdown newlines; and requires Node 22.13 or newer. Regression
fixtures reproduce every corrected failure.

## 2026-09-20 - Exact-call review corrections and artifact delivery close locally

Adversarial review found two evidence problems in the integrated wave and two
artifact-delivery gaps. The generated dmSDK verifier now executes all 59
production family routes through their linked dispatchers with ordered native
sentinels and result checks. Dynamic-Hermes JSI evidence is correctly limited
to the 33 scalar/enum routes whose modules ship; the fourteen staged-private
C-string routes are not claimed. JSI vectors check every decoded lane and the
returned type/value, and regeneration checks use a temporary tree rather than
repairing committed output. The complete focused exact-call set passed 44/44,
the dmSDK runtime-codegen suite passed 86/86, and clean-room regeneration
reproduced 108 artifacts for all 1,361 declarations.

An artifact-free package checkout now exercises the published `dehermc` binary
that customers download. Policy publication retains the previous fully
available artifact mapping until every asset for a replacement mapping exists;
native-artifact completion then requests a policy refresh. The focused
policy/package suite passed 49/49. The complete `pnpm check` gate passed after
these corrections. This proves generated state, exact bridge tests, package
resolution, and clean-room determinism; it does not promote unobserved
packaged-engine behavior.

Repository knowledge retrieval is now bounded: agents search document metadata
and headings, inspect an outline, and retrieve one capped section instead of
preloading the 90-document OKF bundle. Large generated policy and evidence
objects remain behind their owner summary commands.

## 2026-09-20 - Integrated exact-call and artifact wave passes the repository gate

The integrated compiler-artifact consumer, browser callback exact-call, dmSDK
generated-adapter exact-call, host-deterministic policy, and Apple artifact
staging changes pass `pnpm check`. The dmSDK clean room initially rejected the
three new exact-call outputs because its discovery rules lagged the generator's
ownership registry; discovery now recognizes the generated plan and both
generated fixtures. A blank clean room reproduces all 1,361 dmSDK declarations
across 108 byte-identical artifacts, including all 59 generated-adapter exact
vectors. This is deterministic generation and focused bridge execution
evidence; it does not promote unobserved packaged-engine routes to runtime
evidence. The generated script-family sanitizer gate also passed under
AddressSanitizer and UndefinedBehaviorSanitizer, including callback lifecycle,
the 882-route Lua adapter, and the 31-route native-POD complement.

## 2026-09-20 - dmSDK trait census assertion follows its generated authority

The complete dmSDK runtime-codegen suite exposed a stale hard-coded test count:
the owner generator and committed byte-identical binding-pattern artifact both
classify 867 declarations with the compositional `enum-handle` trait, while the
census assertion still expected 862. No generator or policy input changed in
this repair; the assertion now matches the already-current generated authority.

## 2026-09-20 - Browser callback routes have generated real-Wasm exact calls

The applicability catalog's 23 `browser-wasm-callback-registry` routes now own
lane-specific exact vectors generated from the same route, shape, contract, and
lifecycle IR as production. A real Emscripten module links the production
direct-memory universal bridge and the production callback registry; Chrome
observed all 23 stable IDs, ordered forward arguments/results, callback
arguments/results, retained dispatch, explicit native release, stale-token
finalization, capacity exhaustion, reset invalidation, and nested reentrancy.
The driver does not use Embind, `ccall`, `cwrap`, or mock memory. The real run
used Emscripten 4.0.6 at revision
`24fc909c0da13ef641d5ae75e89b5a97f25e37aa` and Chrome 153.0.8010.48; its
vector manifest SHA-256 was
`c3982c0d91c40b1de9d4f6a5dac42eb03b3aa8176dd0f2dd4f04ea8bf3442298`.

The run exposed and fixed a verifier lifetime bug: the provider retained a
registry context but stored the `ScriptCallback*` that lived in the decoder's
per-call scratch. It now copies the fixed callback record by value before
retaining the context. This is standalone exact JavaScript/Wasm bridge evidence,
not a claim that a packaged Defold HTML5 game exercised every route. The two
higher-order Lua closure-result routes remain the browser target's explicit
blockers.

## 2026-09-20 - Apple artifact staging follows Hermes' actual CMake tree

Native-artifacts run `35549652243` completed both release and debugger Hermes
builds for all four macOS/iOS rows, then each row failed while copying
`<build>/hermes/lib/config/libhermesvm-config.h`. The pinned Hermes root adds
`lib` directly and its library CMake file configures the header into
`<build>/lib/config`; there is no intermediate `hermes` directory. The Apple
packager now stages the header from that authoritative location. A focused test
ties our copy path to both upstream CMake declarations so a future Hermes layout
change fails with the source contract visible.

## 2026-09-20 - Policy source snapshots are host-byte deterministic

The Windows policy parity lane passed every importer and generator check, then
derived three absent objects, one differing object, and a stale manifest. Two
host-dependent inputs remained. The Linux surface archive omitted
`packages/abi/src/generated` even though the compiler-output registry declares
that directory revision-derived, so parity runners sealed the files from their
own checkout rather than Linux's exact generated tree. The policy also embedded
raw TypeScript/C++/JavaScript compatibility sources without normalizing Git
checkout newlines. The archive now transports and replaces the ABI directory,
and derivation canonicalizes every text snapshot to LF before revision
abstraction, hashing, and embedding. SDK snapshots are read through the supplied
source root rather than the process's checkout root. A focused hash test covers
LF, CRLF, and legacy-CR equivalence; the Windows workflow remains the cross-host
proof. Check failures now name exact missing or differing policy paths rather
than counts alone.

## 2026-09-20 - Package smoke consumes the compiler artifact customers receive

The packed-package smoke no longer invokes `build-dehermc.sh`. Its
pre-publication lane accepts the exact Linux archive produced by the artifact
job, stages that member into a fresh offline cache, and requires release
typechecking and the development compiler to execute the pinned path and
SHA-256. Every produced host binary is now compared against both the byte size
and digest in `host-compilers.json` before upload, so release completeness can
no longer mistake a correctly named but different binary for a valid row.

The post-publication end-to-end lane supplies no compiler path and starts with a
fresh cache. The installed CLI must download the content-addressed release
archive through its normal resolver, extract and authenticate it, cache it, and
execute it. Local execution passed both the supplied-archive lane and the clean
online-download lane with the Go fallback pointed at a nonexistent path. This
is installed compiler and delivery evidence, not Defold linkage or runtime
evidence; reproducible compilation remains a separate producer concern.

## 2026-09-20 - Exact-call applicability now follows production emission

The script recording engine no longer treats generic harness drivability as a
claim about what each target emits. A compact catalog derives four canonical
lane IDs per each of the 915 universal routes from the lowering plan and interns
their exact argument/result obligations into 406 vectors. The resulting target
partition is Dynamic Hermes 882 JSI/Lua-stack + 31 native-POD + two omitted,
Static Hermes 325 typed-native + 588 blocked + two omitted, browser/Wasm 888
direct-memory + 23 callback-registry + two blocked + two omitted, and Lua 911 +
two blocked + two omitted. A generated driver executed all 31 native-POD routes
through a real Hermes runtime and the production value-binding dispatcher. The
generic 915-route recorder and 882-route Lua adapter also remained green. This
is exact bridge evidence; the 23 browser callback-registry routes remain an
explicit next execution obligation.

dmSDK release reachability now preserves three distinct states instead of
treating every preferred adapter as unresolved. The complete 1,361-recipe
surface partitions into 486 universal-ready calls, 59 callable generated
adapters (45 named wrappers plus 14 C-string dispatcher IDs), and 816
specialization-required calls. The shared concrete-call plan authenticates and
materializes only callable reached adapter identities. It keeps 87 generated
provider boundaries blocked by their original policy and leaves 729 rows for
mechanical call-site specialization. Usage materialization also emits a
compiler-owned Dynamic Hermes/JSI runner and report beside its native sources;
the canonical 486 vectors execute through the real production JSI host
function. Family-owned adapters are retained and reported but are not falsely
counted as JSI exact vectors yet.

The policy engine job now builds and runs the generic recorder, Lua adapter,
native-POD driver, Lua bridge, Dynamic Hermes end-to-end executable, Static
special-call executable, and browser runtime tests. Local execution passed all
of those targets. This strengthens CI evidence without promoting it to Defold
implementation semantics or packaged-engine conformance.

## 2026-09-20 - End-to-end scaffolding uses the policy revision it verifies

Push run `35546616318` resolved the committed policy successfully, then failed
because its scaffold independently selected Defold's newer live stable SHA
`574678c7d44be490d874fbed2d0ae6211feec4d9` before the policy workflow had
published that revision. The end-to-end gate now passes its own exact
policy/artifact revision to `deherm create --defold-sdk`, so policy resolution,
scaffolding, generation, target artifacts, and Bob answer for one engine instead
of racing two authorities. The focused gate tests pass, and the corrected local
scaffold plus generation/type-check stages completed with zero failures against
`7f0f554f41f9dce1e0ddff99bf08200657d1ee05`. This is consumer generation and
type-check evidence, not Bob linkage or runtime evidence.

## 2026-09-20 - The npm package is revision-neutral and target archives are fetched

The accepted policy/materializer ownership boundary is now enforced against the
real `npm pack --dry-run --json` inventory. The measured tarball is 491,849
packed bytes / 2,032,591 unpacked bytes across 184 files and contains no policy
store, fixed generated SDK/ABI surface, or platform `.a`/`.lib` archive. The
installed-package smoke materialized 17 compiler documents, 28 SDK outputs, and
114 revision outputs from an external authenticated policy fixture, scaffolded
a project, reconciled the browser Static-Hermes lane, type-checked it, and ran
the dev compiler. That is generation/compile evidence, not native linkage or
runtime evidence.

The complete aggregate `pnpm test` gate then passed outside the filesystem
sandbox (required only so loopback debugger, profiler, reload, and dev-loop
fixtures could bind `127.0.0.1`). This included the full `pnpm check`, clean-room
regeneration, native codec/runtime tests, a fresh 495-unit Static Hermes build,
debugger and profiler suites, installed development-loop tests, and release
reachability generation. Route verification retains the existing 325 packaged
engine observations only when substituting the prior lowering-plan digest into
the otherwise-current plan reproduces the exact recorded plan hash; any other
input or plan change invalidates that runtime evidence.

The first hosted aggregate run then exposed a separate clean-checkout defect in
the Static Hermes product-gate tests: they read War Battles'
`defold/deherm/app.dehermc`, an intentionally ignored development artifact that
only existed in a warm contributor tree. The test suite now reconstructs that
bundle once in a temporary directory from the authenticated `deherm.lock` build
configuration and generated project inputs, verifies its exact locked digest,
and supplies it explicitly to every gate case. The focused suite passes with the
workspace bundle physically moved away, so no ignored artifact can satisfy the
test. This is deterministic compile/provenance evidence, not packaged-engine
runtime evidence.

Native Hermes libraries remain GitHub Release assets indexed by Defold bundle
target. Each native archive now carries its release library, debug library, and
the `libhermesvm-config.h` generated by that same release build. A generated
project carries the authenticated target matrix and release mapping; the first
native build downloads only the selected target into the platform-native
per-user cache, copies its declared members into the Defold extension, and
records tag, fingerprint, and every member hash. Subsequent projects reuse that
cache. The package prepack gate now checks the revision boundary and explicitly
refuses both native libraries and the target-specific config header.

Target-cache reuse now requires its own receipt naming the exact release tag,
input fingerprint, asset, target, member list, archive digest, and member
digests; every cached member is rehashed before reuse. A missing or mismatched
receipt forces a staged online replacement and fails closed offline, so a
partial or corrupted cache cannot be blessed merely because the expected
filenames exist. This proves post-download cache integrity. Independent
first-download authenticity remains a separate publication claim and is not
inferred from a self-recorded cache receipt.

The same correction now covers host executables. The old optional
`@ts-defold/deherm-compilers-*` package manifests and resolver path were removed;
`hermesc`, `shermes`, and `dehermc` resolve from content-addressed GitHub release
archives in the platform-native user cache. Repository staging remains a
development override, and `DEHERM_TOOL_CACHE` remains the explicit CI/offline
override.

The source checkout and published package now have separate TypeScript
resolution seams. Repository examples map `@ts-defold/deherm` to the checked-out
materialized SDK so the full generated surface remains type-checked; the npm
export still resolves to the revision-neutral package entry. This prevents
monorepo dogfooding from forcing one Defold revision back into the tarball.

The same distribution boundary is now enforced while running directly from a
checkout. Managed-extension installation filters target `.a`/`.lib`/shared
library/debug-symbol outputs, artifact receipts, and the generated
`libhermesvm-config.h` before hashing or copying the extension; the portable web
host source remains eligible. A focused fixture placed fake native artifacts in
a source extension and proved none reached the generated project while the web
adapter did. The compiler root also exports only the pure lowering function;
repository input loading now requires an explicit authenticated/materialized
root and is not part of the public compiler barrel. After regenerating policy
root `0a4d01692191125173e56af85557b7cd9c10c22cd793e0ee8ec60f5618f59314`,
the complete `pnpm check` passed with these review fixes included; focused
copy-boundary, package-smoke, lowering-plan, and cache tests also passed. Native
linkage/runtime evidence is not claimed by those tests.

## 2026-09-20 - The generated script corpus now reaches the real Lua adapter

The recording-engine owner now emits a real-Lua companion that registers all
915 exact nested module/member paths as route-indexed C closures and drives the
real `ScriptAdapter::api()` directly. Across the generated six-profile runtime
union it executes 882 Lua-backed Dynamic-Hermes routes with exact argument and
result checks, one provider call per route, restored Lua stack/current instance,
and a machine-readable missing-member failure probe. The canonical emitted
partition is explicit: 882 Lua-stack exact routes plus 31 native-POD routes
whose exact twin remains the next obligation; the other two routes are canonical
source/profile omissions. GUI and render instances are captured only by the
native fixture—product `*.gui.ts`/`*.render.ts` proxy providers remain honestly
unimplemented. The value-tail owner now carries all 26 routes: the pinned
`gui.set_texture_data` implementation's fourth argument is a string domain via
`luaL_checkstring`, while `liveupdate.remove_mount` returns its
`dmLiveUpdate::Result` through `lua_pushinteger`; tests prevent either codec from
silently widening. This is exact adapter/bridge evidence, not packaged-engine
semantic evidence.

ASan/UBSan initially exposed that the older captured-Lua router fixture drove
all 26 value-tail routes under one game-object context. The fixture now pushes
the generated game-object, GUI, or render context around each dispatch and
always pops it before asserting the result. The complete generated-family
sanitizer suite passes, including all 26 value-tail routes, the 405-route
six-profile handle union, protected error/reentrancy/lifetime cases, and zero
warmed C++ allocations. The generated 882-route real-Lua companion also builds
and passes under ASan/UBSan with its stack and instance restoration checks.

Adversarial review then found that the harness-only capability bit had become
the generated product dispatch gate for 55 GUI and seven render handle routes.
The product `ScriptAdapter` now requires the exact active component context
before entering those routes, and the generated router treats game-object, GUI,
and render calls alike as protected captured-instance scopes. Wrong-context
GUI/render handle and value-tail calls are rejected before their Lua provider
runs. The generated exact fixture uses distinct instance identities for all
three contexts, derives each result-handle carrier from the actual selected
adapter family, and checks semantic, GUI-node, and generic nested-userdata
carriers instead of accepting any handle-shaped result. The SDK value-tail
artifact now retains both `requiredContext` and its fixture-only accounting
disposition; the typed-native report also hashes the C ABI header whose enum
ordering it consumes. The three remaining, independently verified transport
debts are explicitly tracked rather than hidden in the success count: nested
semantic handle branding in [#111](https://github.com/ts-defold/deherm/issues/111),
byte-exact binary Lua strings in [#112](https://github.com/ts-defold/deherm/issues/112),
and allocator-failure protection for pre-call Lua pushes in
[#110](https://github.com/ts-defold/deherm/issues/110).

## 2026-09-20 - The ready dmSDK exact corpus became a generated artifact

The 486 declaration-only universal-ready calls now come from one compiler-owned
helper that verifies the catalog content hash and authenticated release-call
symbol index, filters readiness mechanically, and orders vectors by numeric
recipe ID. The universal generator commits the resulting exact plan plus its
production and recording-fake C++ sources; clean-room regeneration owns and
reproduces all three byte-for-byte. The plan records the ordered declaration
identities and vector hashes, both source hashes, provider manifest, catalog
identity, and symbol-index identity. The focused native census compiles the
committed production source and executes the committed verification driver for
all 486 vectors. This makes the corpus reusable by later JSI, Static Hermes,
and browser transport runners. The same authenticated corpus now runs through
real Hermes/JSI, a Shermes-compiled Static Hermes client, and real Emscripten
Wasm in Chrome. The browser run exposed Defold's WebGPU aliases changing from
native integers to browser-supplied pointer handles; the projection generator
now classifies every platform-supplied replacement as a target-dependent
opaque handle and uses the allocation-free compile-time pointer/integer codec.
This is exact bridge and carrier evidence against recording fake callees, not
Defold implementation-semantic evidence.

The policy workflow's Linux engine lane also installs `libgl-dev`; the pinned
SDK's `graphics_native.h` requires `GL/glx.h` even for the generated headless
exact-call census. Reproducing that census in a Linux container exposed Xlib's
global `Font` typedef colliding with Defold's own opaque `Font` when all 486
ready calls share one generated translation unit. The materializer now primes
GLX's include guard with only the Xlib typedef renamed, removes Xlib's `None`
macro after its declarations so it cannot corrupt Hermes enum members in the
same translation unit, then includes Defold's authoritative headers normally.
The canonical 486-call test compiles and runs 13/13 tests in the Linux
container, while a focused assertion proves non-native-graphics
materializations do not acquire GLX. This is generated bridge
compile/runtime evidence against recording callees, not engine-semantic
evidence. Host-parity now carries the regenerated target-conditional report
that was stale after the preceding SDK import change.

## 2026-09-20 - Host parity installs the exact SDK support input

The source-typed dmSDK importer resolves generated DDF and platform support
types from the digest-pinned Defold SDK for the same revision. The policy host
parity matrix previously bootstrapped only the source checkout and ref-doc
archive, so its importer check could not reproduce the canonical derivation.
Linux CI exposed the missing input immediately after the exact type-support
wave landed. Every Linux, macOS, and Windows parity row now caches the SDK
archive by `DEFOLD_SDK_SHA256` and bootstraps `defold-sdk` before checking the
generated bytes. This changes no policy content; it makes the parity job supply
the authoritative input the generator already requires.

## 2026-09-20 - Complete source types unlock the 486-call dmSDK exact census

* **The importer no longer treats Clang recovery as API truth**: public source
  headers are parsed with the checksum-pinned SDK support headers for the same
  Defold revision. The policy retains a compact 91-declaration transitive type
  closure rather than the SDK source archive. Nested enums, DDF types, receiver
  owners, constructor definitions, and per-bundle alias spellings now survive
  mechanically into projection; the projected value algebra has zero unknown
  constructors and the generated TypeScript surface has zero unresolved type
  names.

* **Every declaration-only ready dmSDK call now runs its generated twin**: 486
  of 1,361 recipes are universal-ready and 875 require usage specialization.
  One generated census compiles production and exact providers against the
  pinned SDK, links ABI-compatible recording callees, and executes all 486
  vectors. It checks preconditions, receiver and ordered argument values, one
  exact callee hit, and fake-result encoding. Target-dependent Vulkan handles
  use compile-time pointer-or-integer packing, complete pointer fixtures use
  the pointee's real alignment, and incomplete/void pointees avoid invalid
  alignment expressions. Focused projection, materializer, reachability, and
  Static Hermes emitted-C tests pass 42/42. The Static Hermes vmath lane uses
  its canonical sound-typed parser because the pinned optional `ts2flow`
  transform leaves return annotations on `extern_c` function expressions;
  genuinely TypeScript-only application units still use `-parse-ts`. This is
  generated compile/link/exact-call evidence, not Defold implementation
  semantics or cross-target execution evidence. The resealed policy root is
  `fa4afc60b314`; its policy-only reconstruction matches the frozen old-pipeline
  fixture with 13 locally rendered files / 3,784,443 bytes and 15 named
  compatibility snapshots / 77,499 bytes.

## 2026-09-20 - dmSDK record requirements follow transport depth

* **Opaque pointer and handle identities no longer pretend to copy their
  pointee records**: the universal recipe generator now requires
  `record-layout` only when a record crosses the ABI by value. Records nested
  below pointers, references, handles, callbacks, or opaque identities retain
  their pointer-lifetime, nullability, bounds, and address checks but no longer
  require a layout acknowledgement for memory the bridge never reads or
  copies. Across the pinned 1,361-recipe catalog this raises declaration-only
  universal-ready materialization from 59 to 320 and reduces generated
  specialization from 1,302 to 1,041, exactly 261 newly materializable calls.
  Eleven recipes still carry a genuine by-value record requirement. The
  generated catalog, compiler module, browser/native catalog identities, and
  exact-call fixture were regenerated by their owner; the focused native
  compile/link/run suite passes. The policy-only materializer still reproduces
  its frozen source-pipeline golden: thirteen compiler-rendered SDK files now
  total 3,748,718 bytes and the fifteen compatibility snapshots remain 78,171
  bytes. This is generator and recording-fake evidence,
  not proof of Defold implementation semantics for those 261 engine calls.

## 2026-09-20 - Packed builds consume precompiled dehermc

* **The installed release and development paths no longer compile the Go
  transform host on the user's machine**: release checking runs the generated
  suffix-context TypeScript projects and then invokes authenticated `dehermc
  check`; the development compiler invokes `dehermc transform` and supplies its
  typed-source envelope to esbuild. The packed-package smoke test stages an
  exact current-host binary in an isolated cache, forces offline resolution,
  and requires both paths to report its path and SHA-256. Five deterministic
  host binaries cross-compiled successfully; two independent darwin-arm64
  builds matched SHA-256
  `fe728acf4d85d10156571fea44dd1f4aa6f87393305e62fbeb7ceceb8612dac5`.
  The dehermc artifact fingerprint now covers every Go source in the compiler
  tree and the package version stamped by the build script. An initial package
  smoke failure was reproduced as disk exhaustion caused by retained multi-GB
  scratch projects; deterministic test cleanup removed those directories and
  the offline packed test then passed. The first-use resolver also now passes
  the complete family's pinned member digests into cache installation: a
  present-but-corrupt member forces a staged refresh, an authenticated repair
  is reused without another download, and a corrupt replacement is rejected
  before it can overwrite the existing cache. This is compiler resolution,
  transformation, and packaged-tool evidence, not Defold linkage or gameplay
  evidence.

* **The host-tool publication race is now represented as ordering, not
  failure**: the first push containing a new `dehermc` fingerprint started the
  cheap end-to-end consumer proof before `tools-3f8fdf0e9ace` existed, so its
  host-tool stage failed during the expected publication window. Push runs now
  exercise both current Linux host assets when present and otherwise defer only
  that stage. The native-artifacts summary remains the authority: it verifies
  every immutable row, then dispatches a non-push end-to-end run that requires
  the host tools and cannot defer them.

## 2026-09-20 - dmSDK reachability is checker-derived

* **Authored calls now select exact recipes without a handwritten manifest**:
  the dmSDK generator emits content-addressed overload markers, a deterministic
  project index covers all 1,361 recipes across 1,335 checker-distinct TypeScript overload
  shapes, and ttsc publishes exact declaration IDs, numeric recipe IDs, symbols,
  and call sites. A fixture `callDmSdk("dmGraphics::Finalize")` selects recipe
  503 and feeds the existing materializer, which emits both the production
  wrapper and its generated exact-call twin. Twenty-one TypeScript shapes collapse
  multiple native declarations; release compilation reports those sites rather
  than guessing, while the generated canonical-ID selector keeps every recipe
  accessible. Focused generator, checker, CLI-default, type, and materializer
  tests pass; an executable generated-facade test also proves that the exact
  selector preserves both the canonical declaration identity and native symbol
  at the bridge. A deliberate runtime/index mismatch and a nonliteral exact ID
  both fail closed. The generated call index classifies all 1,361 recipes: 59
  are universal-ready and 1,302 need generated specialization. The latter
  includes 45 existing native wrappers that still need a generated bridge route
  and 103 provider-boundary/private candidates that lack a production provider;
  neither is overstated as release-executable. Release checking names these at
  their TypeScript call sites. It also recognizes the generated callable type
  behind `.call`, `.apply`, other invoked function properties, and
  `Reflect.apply`; those indirect sites fail closed rather than disappearing
  behind a standard-library call signature. Materialization refuses incomplete
  checker manifests or a usage/index identity mismatch. Both the script-route and dmSDK
  checker indexes now derive from the project's policy-materialized revision,
  not the package seed. `typecheck --release` first runs the suffix-context
  projects, so release reachability cannot accidentally authorize GUI/render
  APIs in the wrong Defold script kind. The packed package executes that release
  command from a freshly scaffolded project. A later path-sensitive record
  transport rule reduced that specialization set to 1,041; the counts in this
  historical wave describe the state measured when it landed. Typed generation
  of the remaining usage specializations is the next wave rather than evidence claimed here. This is
  generation and fake-callee exact-call evidence, not real
  Defold implementation behavior or cross-target linkage evidence.

## 2026-09-20 - Cross-platform policy and Bob delivery are green

* **The Windows ICU change is now integrated evidence, not a manifest
  inference**: end-to-end run
  [`35516412770`](https://github.com/ts-defold/deherm/actions/runs/35516412770)
  completed green for local clean-package generation, extension headers, and
  every Bob row: arm64/armv7/x86_64 Android, arm64 device/simulator iOS,
  arm64/x86_64 macOS, x86_64 Windows, arm64/x86_64 Linux, and wasm-web. The
  Windows row proves Defold's final link consumes the system ICU import
  libraries from the extension manifest. This run proves those exact published
  archives can build the extension; it does not independently prove gameplay.

* **The ordered policy graph is also terminal green**: run
  [`35516395101`](https://github.com/ts-defold/deherm/actions/runs/35516395101)
  discovered revisions, generated the complete store, compiled/linked/ran in
  Defold, reproduced Linux canonical bytes on Windows and macOS, published the
  website, then resolved the published policy into a clean generated project.
  Provenance run
  [`35516395090`](https://github.com/ts-defold/deherm/actions/runs/35516395090)
  separately accepted the signed human-authored history. Issue #97 remains open
  until its broader fingerprint/cache/download/consumer acceptance is
  reconciled after the preceding exact-call and policy-realization waves.

## 2026-09-20 - Scalar Lua calls resolve sparse IDs once

* **The repeated lookup claim was reproduced and removed without changing the
  ABI**: a warmed scalar call searched the same 90-entry stable-ID table in the
  adapter, `isBound`, and `dispatch`; the first call also searched in `bind`.
  One shared binary search now resolves the adapter's sparse FNV ID once and
  bounds-checked dense-index methods carry it through binding and dispatch.
  Independent selectors for the earlier adapter families remain unchanged.
  The named methods remain portable when `size_t == uint32_t` on 32-bit targets.
  Comparable release runs improved from 261.6 to 259.9 ns/call. Controls put the
  remaining lookup at 4.4 ns and the complete adapter/dense-Dispatcher gap at
  51.3 ns, which does not isolate defensive validation. Therefore validation,
  family ordering, and the constexpr sorted table stay unchanged; no hash table
  was introduced. Focused runtime and ASan/UBSan tests pass with zero warmed Lua
  allocator calls and zero C++ allocations. These are host-harness performance,
  allocation, and sanitizer observations, not packaged-engine/device evidence.

## 2026-09-20 - Windows system ICU is linked at the Defold extension boundary

* **The post-CRT Windows failure was a missing final-link dependency, not a
  contaminated archive**: the successful `windows (0)` artifact log first
  found Linux ICU headers while configuring the native host tools, but the
  Windows target probe could not find a target `ICU_LIBRARY`, selected Hermes'
  `Using Windows 10 built-in ICU` fallback, defined `USE_WIN10_ICU`, and
  compiled `PlatformUnicodeICU.cpp` through `external/icu_decls`. Direct COFF
  inspection agrees: the published target object imports the unversioned ICU C
  ABI. The subsequent Bob link contained neither `-licuuc` nor `-licuin` and
  failed on exactly those imports. The Windows extension manifest now supplies
  both Windows SDK import libraries, matching upstream Hermes and Microsoft's
  documented legacy system-ICU contract. A focused manifest test protects the
  final-link dependency. This is static and build-log evidence; the next
  Windows Bob run remains the integration proof.

## 2026-09-20 - Windows archives now match Defold's static CRT contract

* **The duplicate ZIP object was real but not the only Windows incompatibility**:
  corrected release `libs-f8d8d7e4c0ad` contains neither `zip.c.obj` nor an
  unresolved `zip_*` symbol in either library, and Extender advanced to the
  next link check. It then rejected Hermes' `RuntimeLibrary=MD_DynamicRelease`
  against Defold Bullet's `MT_StaticRelease`. The Windows cross toolchain and
  native fallback now select CMake `MultiThreaded` (`/MT`) before targets are
  created. Packaging enumerates the emitted COFF directives, requires the sole
  runtime value to be `MT_StaticRelease`, requires `libcmt.lib`, and rejects
  `msvcrt.lib` before publication. The next fingerprinted Windows asset and Bob
  link remain the publication and integration proof.

## 2026-09-20 - Published Windows archive inspection rejected a false green

* **The release bytes overruled the packaging job**: after
  `libs-18b534020b9a` reported a green Windows build, the published
  `hermes-x86_64-win32.tar.gz` was downloaded and its COFF table enumerated;
  `zip.c.obj` was still present. The run is therefore not accepted as Windows
  link evidence.

* **The reproduced cause was shell pipeline semantics, not the member name**:
  `set -o pipefail` combined with `llvm-ar t | grep -q` let the early match close
  the pipe, made `llvm-ar` exit on SIGPIPE, and turned the successful match into
  a false condition. The packagers now capture and validate the complete member
  and symbol tables before acting. The regression fixture emits more than a pipe
  buffer after `zip.c.obj`, so the former false-negative path is exercised.
  The corrected recipe rotates the native family to `libs-f8d8d7e4c0ad`; only
  direct inspection plus the subsequent Windows Bob link may accept it.

## 2026-09-20 - Push smoke no longer races target artifact publication

* **The end-to-end workflow now matches its documented split**: its Bob and
  header jobs already skipped `push`, but the local push lane still requested
  `target-archives`, so changing the workflow during a native fingerprint build
  produced a predictable red run. Pushes now prove the published policy, host
  tools, scaffold, and generation only. Scheduled, manual, and native-artifact-
  dispatched runs additionally pull every target archive and execute Bob.

## 2026-09-20 - Policy engine evidence waits for its exact native input

* **The policy/native-artifact race is now explicit and bounded**: run
  `35510063943` generated, reproduced, published, and resolved the policy store,
  but its engine-evidence job requested `libs-0a6894a8e8e1` before the concurrent
  artifact workflow had published `hermes-x86_64-linux.tar.gz`. The engine lane
  now polls the exact tag/asset for at most 45 minutes before pulling; it never
  substitutes an older archive, and timeout remains a red infrastructure
  failure. This is orchestration evidence, not a replacement for the subsequent
  Bob compile/link/runtime result.

## 2026-09-20 - Native archive ABI guards corrected before republishing

* **Windows duplicate-symbol packaging now follows the archiver actually in
  use**: the real published COFF archive names the conflicting member
  `zip.c.obj`, but inspection of LLVM's `llvm-lib` option table proved that it
  does not implement MSVC's `/REMOVE`. The Extender-image path now merges with
  `llvm-lib`, deletes with `llvm-ar`, and verifies the member is absent; native
  Visual Studio builds retain `lib.exe /REMOVE` plus a `/LIST` verification.
  Mocked argument/operation tests cover both paths. This is packaging evidence;
  the next Windows Bob link remains the end-to-end proof.

* **Linux compatibility is now asserted on the bytes, not inferred from the
  Docker base alone**: both produced archives run through `nm -u` and fail the
  build if they import `__isoc23_*` or `arc4random`, in addition to retaining
  the Ubuntu 22.04/glibc 2.35 build floor. The artifact recipe change rotates
  the native family to `libs-18b534020b9a`.

* **Retryable end-to-end prerequisites are retained for seven days**: the
  pinned public-header artifact now survives GitHub's failed-job rerun window
  instead of disappearing after one day. It is still an ephemeral workflow
  prerequisite, not a release-distribution mechanism.

## 2026-09-20 - Generated native exact-call drivers for dmSDK and extensions

* **Concrete dmSDK usages now bring their own executable native proof**: the
  materializer derives deterministic wire cells, ABI-compatible recording fake
  callees, fake results, a driver, and reset/call/failure observation functions
  from the same resolved recipe that emits production code. Direct, template,
  constructor, member, destructor, boolean, float, enum, C-string, scalar and
  pointer handle, reference, and callback shapes compile and run. Record values
  and unspecified enum results fail closed. This is native C-ABI exact-call
  evidence, not Defold semantics or cross-transport ownership evidence.

* **The C11 extension lane now has stable identities and ships its twin**:
  module/signature hashes replace line-number IDs; moving declarations without
  changing their ABI preserves identity. The CLI emits production glue, exact
  glue, a runnable fake driver, and the content-addressed report. The default
  check and policy engine job compile and execute both the dmSDK and extension
  twins. Automatic project-header integration, `.script_api` installation,
  C++/multi-header parsing, and record/pointer/callback ownership remain named
  follow-on work.

* **The adversarial pass converted green-test blind spots into generator
  invariants**: narrow integer fixtures are bounded before native casts; the
  production callback symbol is type-declared and the exact twin maps that same
  expression to its generated typed fixture; C varargs are cataloged behind a
  typed-facade blocker; repeated compatible prototypes deduplicate before true
  numeric-collision checks; verification reports hash both emitted sources, the
  driver, and its fake definitions; and every generated failure returns a fixed
  nonzero process status while printing its stage, vector, and ID. A 157-route
  executable regression fails at vector 156 with status 1, closing the former
  POSIX `256 -> 0` false success.

* **Browser-target dmSDK exact calls now execute in a real Emscripten module**:
  a wasm32-specific gate materializes four source-derived dmSDK vectors, compiles
  the generated exact provider and universal dispatcher with pinned Emscripten
  4.0.6, serves the emitted HTML/JavaScript/Wasm artifacts on loopback, and
  observes the manifest-bound success marker in headless Chrome. The report
  names the exact vector and artifact hashes and declares `mockMemory: false`.
  Missing Emscripten activation or Chrome fails with machine-readable
  prerequisites rather than falling back to the existing Node mock-memory
  adapter tests. This is real-browser wasm32 C-ABI evidence; the production
  JavaScript browser arena remains a separate transport gate.

* **Dynamic and Static Hermes replay generator-owned dmSDK vectors**: the
  Dynamic runner uses a real packaged Hermes runtime and the production JSI
  host function for five non-callback vector families. The Static runner emits
  strict C from sound TypeScript and crosses a generated four-deep bounded
  frame for all 486 vectors in the current compiler-owned capacity/tag
  applicability partition.
  Both assert exact native call counts and argument observations. Dynamic JSI
  asserts decoded result signatures; Static asserts all six result-cell fields
  and C-string address identity. The package owns a 32-cell frame capability;
  each policy carries a recipe-derived maximum, currently fifteen, and an
  incompatible future catalog fails with an explicit package-upgrade error.
  Dynamic callbacks remain unsupported until the production JSI
  encoder owns a callback representation; retained ownership semantics remain
  outside both claims.

* **The real-browser gate rejects runtime failures without favicon flakiness**:
  the Emscripten HTML shell receives an inline favicon before hashing and
  launch. This prevents Chrome's optional `/favicon.ico` request from creating
  an unrelated 404 while preserving strict rejection of actual page, Wasm, and
  console failures.

* **The real-Hermes exact runner names its source-header prerequisites**: the
  first clean Linux policy run correctly refused a host-dependent compile that
  had found `jsi/jsi.h` through the local machine's environment. The runner now
  passes the pinned Hermes `API` and `API/jsi` roots explicitly alongside the
  packaged `libhermes.a`. Missing headers therefore fail as a reproducible
  bootstrap defect instead of being hidden by a developer workstation.

## 2026-09-20 - Bound policy-site handshakes to the resolved revision

* **The clean consumer now validates each published revision against its own
  policy facts**: the nightly stable/beta/alpha run rebuilt each policy
  handshake correctly, then compared all three to the checkout's last-generated
  profile and failed when alpha did not equal stable. The site-resolution smoke
  now reconstructs and checks revision-independent fields against that
  revision's `@profiles` subtree, binds only `defoldRevision` and
  `catalogSha256` at resolution, and rejects malformed or undeclared binding
  fields. A two-revision regression proves distinct profile facts remain
  distinct instead of being compared through checkout state. This is policy
  reconstruction evidence; the next scheduled/dispatch run remains the CI
  proof for the full multi-channel graph.

## 2026-09-20 - Closed the 915 + 8 + 3 generated script-call partition

* **Compiler intrinsics and specialized timers now have generated verification
  contracts**: a compiler-owned emitter exact-set joins the route accounting,
  component property capability, public module schema, and cached Lua schema.
  It emits a content-bound eleven-vector report plus C constants. All eight
  property routes compile through the real TypeScript AST/proxy generator and
  match exact Lua declarations. Timer delay/cancel/trigger execute a generated
  lifecycle scenario with exact argument/result and callback ownership
  assertions through cached Lua, Dynamic Hermes/JSI, and browser/Wasm host
  glue. The sound-typed Static Hermes C unit separately proves exact symbol,
  ordered ABI values/results, and callback-handle field transport; it does not
  claim callback ownership. The warmed Lua bridge still performs zero Lua
  allocations on its primitive and callback hot paths. This is bridge-contract
  evidence, not a claim about every Defold gameplay context.

## 2026-09-20 - Generated exact-call twins became materializer output

* **Exact-call twins are now a materializer output, and the script recorder no longer hides target-capable rows**: each concrete dmSDK usage produces a production wrapper plus a second provider whose uniquely named ABI-compatible fake callee receives the same resolved receiver and ordered decoded native arguments. Its JSON vector is hash-bound to the catalog and records symbol, invocation kind, resolved native types, slots, shapes, preconditions, requirements, wrapper-source hashes, result shape, and wrapper identities. The native harness includes the generated verification translation unit so the compiler checks its fake definitions, then executes the twin across direct functions, a function-template specialization, placement construction, a member call, and explicit destruction, asserting receiver identity, argument values, dispatch ID, and encoded result. The installed CLI stages the production source and `.verify.cpp`/`.verify.json` members before publishing the content-binding manifest last; `--check` validates the four-file set together. In parallel, the generated script recording engine now drives all 915 universal rows through Dynamic Hermes/JSI: generated provider-only seed routes mint genuine HostObjects for the two input-only handle kinds, callback inputs use real JSI function descriptors, and callback results use a bounded static descriptor. Direct-memory and typed-native each drive 890 rows; their only 25 exclusions are explicit callback target partitions, while URL and Matrix4 static-frame calls now execute. Hash and URL probes carry nonzero upper 32-bit sentinels through all three transports and render exact unsigned 64-bit values. Evidence remains the generated bridge contract, not Defold implementation semantics.

## 2026-09-20 - Closed the source-name correction through the real engine

* **The documented/runtime spelling mismatch is now structural**: the generated
  public route remains `script:sys.set_render_enable`, while scalar and
  universal Lua dispatch resolve the source-registered
  `sys.set_render_enabled`. The scalar native census registers only the source
  spelling, exercises all 90 scalar rows, and observes zero Lua allocator or
  C++ allocations after warmup. The 915-row portable universal C ABI also
  passes recursive/reentrant, cycle, pool-exhaustion, and idempotent-release
  probes with zero warm C++ allocations; its Static Hermes provider compiles
  through the pinned frontend. These are exact bridge-contract results, not a
  claim that every Defold gameplay context ran.

* **The rotated engine evidence was recorded rather than copied forward**: a
  freshly built arm64-macOS Defold 1.14.0 bundle loaded the dynamic Hermes
  bytecode and completed the current scalar/value probe set with clean final
  lifecycle markers. The evidence registry now pins that exact log digest and
  probe-set fingerprint. It runtime-verifies 32 instrumented route scenarios;
  the remaining routes retain their generated CI verification lanes without a
  false live-engine claim.

* **Review findings changed code and evidence wording**: the scalar remap bypass,
  executable-but-unusable macOS Java stub, unpinned/stale public-header staging,
  double-dot typed-native profile name, and signature-header-only provenance
  check were reproduced and fixed. The source-pipeline SDK fixture is now
  described as a frozen regression golden because it shares some emitters with
  policy realization; it is not presented as an implementation-independent
  oracle. Every one of the 211 pre-wave commits verifies cryptographically
  against the confined human signer file.

## 2026-09-20 - Separated human Git authorship from agent provenance

* **Git contribution identity is human-only while OKF provenance remains
  useful**: every Git commit must use Justin Walsh's configured identity and
  SSH signature, and AI attribution trailers are forbidden. Agent/model names
  remain permitted in `.agents/docs` `generated.by` metadata because those
  fields tell later agents which tool produced a knowledge artifact; they are
  explicitly not authorship, ownership, copyright, or contributor claims. A
  repository check and push workflow enforce the Git boundary.

## 2026-09-20 - Closed the focused package and reconstruction failures

* **The three focused failures now have owned fixes instead of bypasses**: the
  dmSDK JSI compile probe uses Hermes' real `API/jsi` public include root; the
  npm prepack path stages pinned Hermes/JSI public headers independently of the
  local archive build and still requires the published native archive; and the
  frozen source-pipeline SDK golden has an explicit check/update command.
  Its normal mode is read-only, while `--update` captures only the
  checkout-backed source-pipeline tree, its Defold revision, and aggregate
  digest. All eleven focused dmSDK, materializer, package, scaffold, typecheck,
  and one-shot development tests pass. This proves packaging and reconstruction
  byte-regression coverage; shared emitters mean it is not an
  implementation-independent equivalence proof or additional engine-runtime
  evidence.

## 2026-09-20 - Joined package header staging to the native end-to-end matrix

* **The scheduled Bob matrix now assembles the same pinned public-header input
  as npm prepack**: the failing run compiled the raw Git extension tree, where
  `include/hermes` and `include/jsi` are intentionally ignored, and every native
  target failed before linking on `jsi/jsi.h`. A single prerequisite job now
  checks out the pinned Hermes revision, runs the package-owned header stager,
  and shares that exact header tree with every target job. This closes the
  checkout/package assembly mismatch; it does not by itself prove any target
  ABI until the full hosted Extender matrix passes.

* **The next real target-specific failure is owned by the Windows archive
  recipe**: after header staging, hosted Extender compiled every extension
  source and reached the final `x86_64-win32` link, where `hermes.lib(zip.c.obj)`
  collided with Defold's authoritative `zip.lib(zip.c.obj)`. The MSVC packager
  now removes that unused compiler-side archive member, matching the existing
  POSIX packaging rule, and protects both `/OUT:` and `/REMOVE:` from MSYS2 path
  rewriting. This is recipe evidence until the fingerprinted Windows archive is
  rebuilt, published, and linked by hosted Extender.

* **Both Linux archives had inherited the builder's newer glibc instead of the
  target's compatibility floor**: hosted Extender compiled the complete
  extension, then rejected `__isoc23_strtol`, `__isoc23_strtoul`,
  `__isoc23_strtoll`, `__isoc23_fscanf`, and `arc4random` references from the
  Ubuntu 24.04-built Hermes/ICU archive. `Dockerfile.linux` now builds inside
  Ubuntu 22.04 (glibc 2.35), matching the existing Linux host-tool floor. A
  focused test pins that base. This is recipe evidence until both rebuilt Linux
  target archives pass the hosted Extender link.

## 2026-09-20 - GitHub issues are the external roadmap ledger

* **Every execution wave now owns issue reconciliation**: the existing open
  issues are mapped to roadmap waves, duplicates are consolidated, evidence is
  posted as work lands, and issues close only when their stated acceptance
  criteria are actually satisfied. Completed issues do not remain open as
  reminders, while broad issues are not closed from a representative proof.

## 2026-09-20 - Locked generated verification and the ordered goal

* **The verification boundary and backlog are now canonical**: déherm verifies
  its generated bridge contract, while Defold is authoritative for
  implementation/game semantics. The completion matrix and handoff no longer
  require bespoke live-engine scenarios per API. Every concrete emitted call
  instead receives a same-IR verification twin for exact identity,
  symbol/signature, ABI layout, argument/result ordering, bounds, and lifetime;
  native headless and Playwright remain integration sentinels. The ordered goal
  now runs from closing the dirty verification wave through exact-call
  completion, policy-only realization, cross-platform delivery, installed
  tooling, public ergonomics, War Battles, and reserved frontiers.

## 2026-09-20

* **The universal dmSDK materializer now emits same-recipe production and exact-call twins for every one of the 486 universal-ready declarations**: the generated driver executes compile-time-selected direct, template, constructor, member, destructor, scalar, enum, C-string, handle, reference, callback-identity, and pointer/length span shapes through the common production dispatcher, checking stable selection, receiver/argument carriers and order, call count, and result encoding. Generic by-value records remain emitted as catalog recipes but materialization fails closed until a typed size/alignment/lifetime provider exists. Ownership is recorded only as a declared contract, and the exact fake explicitly does not claim Defold-library linkage, implementation semantics, or runtime ownership lifecycle evidence. The 86-test dmSDK runtime-codegen suite, 1,361-declaration clean-room regeneration, full repository check, and a corrected adversarial review all pass.

* **API verification now ends at the bridge contract instead of requiring a fantasy all-world engine**: every one of the 926 documented Lua routes must retain generated machinery in exactly one lane (915 universal runtime dispatch entries, eight component-property compile-time intrinsics, and three specialized timer bridges), and every one of the 1,361 runtime dmSDK declarations must retain a materializable universal recipe with silent omission forbidden. CI's null/recording proof checks stable-ID selection, exact ABI layout, ordered arguments, result decoding, bounds, and lifetime behavior; Defold remains authoritative for gameplay semantics. Missing GUI/render/audio/physics fixtures are a private harness queue and no longer create `unverified` API annotations or issues. Positive source/runtime contradictions remain `suspect`. The mechanically reconcilable mismatch now follows the engine: documented `sys.set_render_enable` dispatches through registered `sys.set_render_enabled` while retaining documentation provenance. Playwright HTML5/Wasm and native headless runs remain integration sentinels, not 926 separate permission gates.

* **Two more support snapshots became compiler emitters, and scaffolding stopped consulting an output for revision truth**: `@deherm/compiler` now reconstructs `script/browser-target-support.ts` and `dmsdk/scalar.ts` from already-authenticated semantic documents. Both match the frozen source-pipeline golden byte-for-byte (567 and 6,007 bytes), moving the materialized SDK to thirteen locally rendered files / 3,434,005 bytes after the source-authoritative route correction and reducing compatibility debt to fifteen named files / 78,171 bytes. The current resealed policy root is `c17e74a7f2fa`, with 83 objects and 28.29 MB of referenced objects; the 10.21 MB lowering plan remains the dominant derived input. Separately, a new project scaffold now takes its offline default Defold revision from the packaged policy index instead of the generated script IR, and a focused index-only fixture proves the IR can be absent. The frozen golden catches accidental byte drift but shares some emitters with the materializer; it is not implementation-independent or new runtime evidence.

* **Four large SDK snapshots became compiler-owned emitters**: `@deherm/compiler` now renders script handle metadata, script universal-value metadata, dmSDK universal metadata, and the browser dmSDK arena directly from three authenticated semantic documents already present in the policy. Old-pipeline equivalence remains byte-for-byte. The local-emitter share moved from seven files / 2,513,290 bytes to eleven files / 3,427,496 bytes; snapshot debt fell from 21 files / 998,951 bytes to 17 files / 84,745 bytes without adding policy inputs. The policy now has 85 subtrees, 28.29 MB, root `9149470ec631`, and an 11,727-byte compiler manifest. The 10.21 MB lowering plan remains the dominant derived object: its existing generator requires 11.10 MB of declared inputs, so invoking it unchanged would substitute a larger derived-input bundle rather than produce the compact recipe boundary the decision requires.

* **The npm version is compatibility machinery, not a Defold version**: root semver selects scaffold dependency ranges and keys generator provenance/freshness; policy `producerPackageVersion` is audit provenance only; `minimumPackageVersion` plus exact `requiredCapabilities` gates whether the installed generic realizer can consume a policy. All are currently `0.0.0`, so capability names carry the useful compatibility signal until a real release baseline is chosen. An npm payload audit also found the migration is incomplete: broad package globs still ship duplicate revision-derived generated SDK/binding/native files. Those must move behind materialized project surfaces; changing the package version cannot make pinned Defold facts generic.

## 2026-09-19

* **Captured Lua errors can cross the generated router again**: `CapturedLuaRouter::dispatchUnsafe()` was emitted as `noexcept`, so an ordinary LuaJIT error raised while decoding or dispatching a captured route invoked `std::terminate` before the surrounding `lua_cpcall` could recover it. The handle-lowering generator now emits an unwind-capable internal dispatcher while keeping the public capture boundary explicit. The exact ten contracts that previously exited with signal 6 (`0139`, `0152`, `0154`, `0161`-`0166`, and `0171`) each reached tick 3 with exit code 0 after regeneration, and the aggregate focused run recorded zero failures. This is targeted real-engine evidence for the former fault set, not yet a claim that every generated route has run in every engine/profile combination.

* **Compiler-owned policy realization and explicit manifests**: Moved the policy schema, materializer, identifier policy, and script/dmSDK SDK emitters behind `@deherm/compiler`; CLI consumption no longer reaches through `@deherm/generator`. Replaced the 21,790,909-byte monolithic `@compiler` object with an 11,853-byte versioned manifest referencing twelve content-addressed compiler documents and 21 content-addressed compatibility sources. Manifest validation now rejects unsafe output paths, missing or mismatched objects, stale recipes, undeclared inputs, and non-canonical revision-sensitive snapshot digests. Materialized outputs are checked against an immutable old-pipeline hash fixture rather than the tree used to derive the policy; it records seven locally rendered files (2,513,290 bytes) and names the 21 remaining snapshots (998,951 bytes). This is an ownership and sharing improvement, not yet a total-size claim: the complete policy remains 29.29 MB because the 10.21 MB lowering plan and compatibility sources are still referenced migration debt.

* **Policy realizer boundary**: Defined the npm package as version-stable generic realization machinery and the revision policy as the owner of every Defold-derived name, namespace, semantic type, declaration, ABI fact, and recipe selection. Added an index-and-root compatibility contract with a minimum package version plus monotonic required capabilities, so normal Defold releases publish policy without requiring npm releases while genuinely new generator constructs prompt an early package upgrade.

* **Published policy can now materialize the complete revision surface locally**: a new authenticated `@compiler` subtree supplies eleven semantic documents and an SDK manifest to the installed compiler. `deherm policy` materializes the revision-keyed cache automatically; core script and dmSDK TypeScript is regenerated from IR and hash-checked, all 28 SDK outputs reproduce byte-for-byte in a fresh directory, and an unchanged second pass writes nothing. Remaining support emitters are explicitly labelled compatibility snapshots rather than misreported as local generation. The correctness-first policy is currently 29.26 MB, dominated by a 15 MB derived lowering plan; extracting that plan and the remaining support emitters behind package code is the next size/architecture pass.

* **Linux engine startup no longer exhausts small Defold pthread stacks with static TLS**: the linked amd64 driver carried `0x5c490` bytes of static TLS, of which the generated four-frame universal scratch pool contributed `0x5bd20`. glibc counted that storage against Defold's 135,168-byte AsyncLoad stack and `pthread_create` returned `EINVAL`. The generator now leaves only a lazy owner in TLS and allocates the same bounded, reentrant pool on first use; warmed calls remain allocation-free. Linked TLS fell to `0x770`, after which the Linux driver initialized Defold and Hermes and emitted real route observations. The qemu run was bounded after crossing the failed boundary, so this is not a claim of full Linux conformance.

* **The first real all-target consumer matrix was pointed at the wrong Extender deployment**: the pinned engine channel is `dev`, whose SDK `build.yml` already references the new `r8Cmd` platform property, while `https://build.defold.com` still runs the production schema and rejected every target with `Unable to find property 'r8Cmd' on PlatformConfig`. The end-to-end gate now derives its default service from `DEFOLD_REF` (`stable` uses production; `dev`, `alpha`, and `beta` use staging), while an explicit CLI/workflow override remains available. The gate also includes Extender's complete per-target `log.txt` in the failure and uploads that file from every matrix row, so a future server/compiler rejection is evidence rather than an opaque Bob exit. The channel mapping is locally verified; the remote staging matrix remains the build proof.

* **The first all-target Bob consumer run reached the generated project and exposed three pre-compile seams**: Defold resolves `/input/game.input_binding` as its project default even when a scaffold has no explicit `[input]` section, so the zero-config project now materialises that empty resource; Bob's public macOS platform names are `arm64-macos`/`x86_64-macos` while Extender and release archives use `arm64-osx`/`x86_64-osx`, so `generate-defold-bundle-targets.mjs` now derives both names from the pinned engine's `Platform.java` and `bob.sh` uses each only at its owning boundary; and the project-artifact verifier incorrectly accepted only binary `vendored` rows even though `wasm-web` deliberately ships a `vendored-source` browser-host library. The source lane now verifies the copied project byte-for-byte against the installed package source. These are scaffold/identity/verification fixes, not claims that the subsequent Extender compilation is green; the full remote Bob matrix remains the evidence for that.

* **A published policy is not yet a locally generatable surface**: `deherm policy` authenticates and caches declarations, types, registration evidence, route profiles, resources and toolchain pins, but `deherm generate` still resolves ten pre-materialised IR/lowering files plus a generated SDK tree. That is an implementation gap, not a requirement to publish generated source bundles. The intended boundary remains policy data plus the installed generator plus project-local extension inputs producing all TypeScript/native/browser outputs on the user's machine. The policy must therefore carry the remaining per-route lowering programs, ABI/frame/ownership/bounds recipes, dmSDK thunk recipes and generator-schema identity, and the CLI must reconstruct its revision-keyed surface from those authenticated objects. Generated TypeScript, C++ and JavaScript are outputs and do not belong in the policy store.

* **GitHub began forcing the native-artifact Docker setup action off its declared Node 20 runtime**: every Linux, Windows-container, and Android row emitted a deprecation annotation for `docker/setup-buildx-action@v3`. The action's current v4 release declares Node 24 and preserves the inputs this workflow uses, so all three rows now use `@v4`; this changes CI orchestration, not the content-addressed target recipe, and therefore does not rotate already built native archives.

* **The Extender-image Windows build mixed two incompatible intrinsic-header families**: the cross toolchain named Defold's MSVC and Windows SDK include roots but omitted the first entry in Defold's authoritative win32 `systemIncludes`: `${CLANG_RESOURCE_DIR}/include`. Compilation reached Hermes' profiler headers after an MSVC standard header had selected MSVC's `immintrin.h`, then Hermes' explicit `x86intrin.h` resolved to Clang's resource directory. Clang 20 consequently redeclared four MSVC intrinsics as `constexpr` and its FMA4 header could not see the vector typedefs its own `immintrin.h` normally establishes. This was not evidence that Clang 20 and MSVC 14.51 are incompatible; MSVC's published compatibility table names Clang 20 for 14.51. `windows-msvc.cmake` now requires `CLANG_RESOURCE_DIR` and mirrors Defold's complete include order, with Clang's resource headers first. The structural test asserts both the root and its order, while the container build remains the compile evidence.

* **The Linux Hermes archive carried ICU references but not the static ICU objects that satisfy them**: Hermes was configured with `HERMES_USE_STATIC_ICU=ON`, which links ICU when building an executable but cannot make `libhermesvm_a.a` absorb another archive. The native artifact packager merged Hermes, JSI, and Boost only, so a clean Linux consumer reached its final link and failed on versioned `ucol_*`, `uloc_*`, `udat_*`, `u_str*`, and `unorm2_*` symbols. `package-posix.sh` now accepts explicit static runtime dependencies, validates each path, and merges them into the single archive Extender force-loads. The Linux release recipe supplies its architecture-native `libicui18n.a`, `libicuuc.a`, and `libicudata.a` to both release and debugger variants. A focused archive-member test proves an explicit runtime dependency survives the real MRI merge; changing either recipe rotates the native-artifact fingerprint, so repaired archives cannot overwrite the old content-addressed release.

* **Bob's consumer gate rebuilt the wrong host package after scaffolding**: the end-to-end matrix correctly downloaded and digest-verified each target archive, scaffolded the project, and copied the managed extension into it, but `scripts/bob.sh` then ran `package:defold`. That command builds the repository's host-native Hermes runner and the arm64-macOS spike package; on Linux every target therefore failed before Bob with “Pinned Hermes source is missing,” and even on a prepared Mac the newly packaged repository tree could not alter the project copy Bob was about to upload. The wrapper now invokes `scripts/check-project-native-artifact.mjs`, a narrow command over the existing consumer verifier. It checks the archive inside the generated project's extension against the shipped target manifest and leaves the immutable scaffolded upload tree intact before Bob resolves the native extension; unrelated host compilers and local Hermes source are not prerequisites.

* **One of four suspect routes was our parser, not Defold**: `go.set_parent()` executed successfully in the real engine, but the registration parser still called its first slot required and made the headless harness expect an under-supplied-call error. `dmScript::ResolveURL(lua_State*, int index, ...)` explicitly defaults an absent slot; a same-arity `const char*` overload addresses no Lua slot, but the helper index counted it as a competing stack helper and hid the body-derived presence contract outside `script_msg.cpp`. Equal-arity ambiguity now counts only overloads that can actually address a stack slot. The generated gate fell from 38 parameter corrections to 10, `go.set_parent` is optional and real-engine `executed`, and the three remaining suspects are authoritative source contradictions: two documented Box2D user-data entries are commented out and `sys.set_render_enable` is registered as `set_render_enabled`. The refreshed engine run is 37 observed, 0 mismatched, 3 blocked and 45 unreachable contracts. Its stream reader now frames stdout and stderr independently by complete line; previously a simultaneous engine error could splice into a partial evidence marker and create a bogus `undefined:undefined` property. Route verification now refuses stale runtime reports whose exact plan digest, inputs, target, profile or revision changed, preserves eight concrete runtime-producer blockers, marks 87 missing generated-test shapes `unproven`, embeds deterministic annotations and stable issue lookups for all 90 suspect/unproven routes, and the nightly creates, reopens or updates those exact issues without conflating profile/context gaps with API defects.

* **A fingerprinted release was a family-level cache but not a row-level cache**: the plan skipped a family only when every expected asset existed, so one failed Android ABI caused every successful Linux, Apple, Windows and Android row under the same target fingerprint to rebuild and upload again. `scripts/plan-native-artifact-builds.mjs` now derives the exact executor matrix from the published-asset catalog and subtracts assets already present under each content-addressed tag. Empty, complete and one-row-missing fixtures prove every asset schedules exactly once, no completed row is rebuilt, and the partial case schedules only its missing ABI. The workflow's global non-cancelling concurrency group remains intentionally repository-wide because two branches may compute the same tag; a queued second run replans after the first and becomes a no-op. The uploader rechecks the asset at the mutation boundary, removed `--clobber`, and treats an in-flight winner as authoritative, so content-addressed rows are immutable rather than "last writer wins". Docker target builds now use content-validated BuildKit GHA caches scoped per bundle target. The first remote run exposed one GitHub-specific defect the local planner could not: all six full JSON matrix job outputs were discarded by Actions' "may contain secret" heuristic, and the expensive lanes stopped on `fromJSON('')`. The planner now sends only integer slot arrays across the job boundary and resolves each slot back to the canonical row after checkout, keeping arbitrary public target strings out of the heuristic without duplicating the build catalog in YAML. In the same pass, Linux became the sole policy author while macOS and Windows are isolated byte-parity witnesses, and Android runtime construction explicitly suppresses Hermes' default fbjni `ThreadScope` finalizer wrapper with `ThreadRunner{}`. That source defect is closed; Android archive, Extender link, APK and GC execution remain separate unverified gates.

* **The policy a user consumes was a function of the machine that derived it, and the nightly was pinned to macOS to keep that out of sight**: `scripts/import-defold-sdk.py` parsed the dmSDK with the host `clang++`, no `-target`, `-DDM_PLATFORM_OSX=1` written into the command, and `"platform": "arm64-macos"` written into the output whatever it had actually parsed - a label that travelled all the way into `@shared` of every published policy. Measured rather than supposed: the same parse on Ubuntu 24.04 and on macOS 15 disagreed about **79 of the 121** public dmSDK headers, starting with `dmDDF::OPTION_OFFSET_POINTERS` typed `const uint32_t` on one host and `const int` on the other, because `<stdint.h>` resolved on one and clang recovered silently on the other. The parse is now **declared**: a `declarationParse` block in `packages/bindings/overrides/dmsdk-target-macros.json` names the triple, and `upstream.lock` pins the C library headers it resolves against. The triple is `wasm32-unknown-unknown` - the one real clang triple that predefines none of `__APPLE__`, `__linux__`, `_WIN32`, `ANDROID` or `__EMSCRIPTEN__` - so **no platform branch is taken** and `graphics_native.h`'s four mutually exclusive platform includes (`<objc/objc.h>`, `<Windows.h>`, `<GL/glx.h>`, the Android EGL set) all fall to the `typedef void*` the header supplies beside each one. No machine has all four SDKs; none is needed. The neutrality is asked of the compiler (`clang++ -dM -E`) and the derivation refuses if any macro in the declared `neutralOf` list turns out to be predefined, because a clang release that started predefining one would otherwise silently change which branch every conditional takes. `-nostdlibinc` plus one `-isystem` puts a digest-pinned wasi-sysroot where the host's libc was: a single host-independent archive, Apache-2.0, headers only, and not a claim about any target's ABI. **Proven, not asserted**: the committed inventory was generated on macOS 15 with Apple clang 21.0.0, and `python3 scripts/import-defold-sdk.py --check` inside `ubuntu:24.04` with Ubuntu clang 18.1.3 reports `dmSDK coverage inventory is current` - `--check` regenerates and compares byte for byte, so two operating systems and two clang major versions produce the same 2141 declarations, the same per-target mangled names and the same diagnostics. `.github/workflows/derivation.yml` runs that comparison as a two-host matrix through to `generate-api-policy.mjs --check`, which is the policy root itself; `policy-revisions.yml` now runs on `ubuntu-24.04` and its macOS pin is gone. Three smaller defects fell out of the same pass. The vectormath library was unpacked to a **per-run temporary directory** whose random name clang then printed into the committed diagnostics; it is now a fixed path the checkout-prefix rewrite removes. The per-target mangling passes ran with `-DDM_PLATFORM_OSX=1` whatever they targeted and against the host's libc, which is why `dmStrlCpy` had a mangled name for the five Apple targets and none for Linux, Android or web. And musl spells `uint64_t` once, for one ABI, so every LP64 target was looked up as `...Ey` in archives that define `...Em` - `dmDDF::GetDescriptorFromHash` was reported **absent from four targets it is present in**, and 221 declarations sat in `target-subset` that belong in `all-targets-all-variants`. Each standard integer type is now typedef'd from clang's own `__UINT64_TYPE__`-style predefine for the target being parsed, with musl's `__DEFINED_*` guards making the sysroot defer; false absences gone. Separately, `generate-dmsdk-symbol-evidence.mjs` passed an `input` option to `execFile`, which has none, so the demangler waited forever for an end of input that never came and that pass hung on every run; it also invoked `xcrun`, which exists on no operating system but macOS. Both fixed, and the 16 declarations the demangler path exists to find are now reported as `signature-mismatch` instead of as absences. The declaration count moved 2140 -> 2141: `typedef void* id`, a declaration every non-Apple target really does get and which a macOS-shaped parse could never see. `needs-policy` (1354), `direct-candidate` (23) and the 1361 runtime-pending bindings are unchanged, so no lowering decision moved; the ABI-shape census moved 881 -> 880 because six `dmGraphics::GetNative*` functions stopped returning Apple's `id`.

* **Nothing asked whether a user could take what we publish and build a game with it**: every check here verifies one stage against its own inputs - the generators that their artifact is current, the artifact matrix that a library is where the manifest says, the policy site that a revision resolves - and all of them passed while the question a user asks went unasked. `scripts/check-end-to-end.mjs` asks it once, per Defold bundle target, in the order a user meets the stages: resolve a published policy through its own layout (including the tampered-object control), download the published host tools and per-target Hermes archives and verify every digest, `deherm create` a project from nothing, generate and type check it, and have Bob build it. The `bob` stage is also the compile check - Extender compiles the generated bindings and the extension with that target's real toolchain, and a separate compile step would be compiling with something else - and it defaults to **`https://build.defold.com`**, because `scripts/bob.sh`'s `localhost:9010` is this repository's own Extender and no user has one. **A target is declined, never skipped**: the reason is read from the manifest that already decided it, so `wasm_pthread-web` declines with its own `web-pthread-browser-host-unproven` blocker text and `x86-osx` with the glossary's "the pinned Defold sources keep the platform key only so old manifests parse", and a bundle target that appears in Defold's derived list and not in the artifact manifest is a **failure** rather than a row nobody printed. `tests/end-to-end-gate.test.mjs` is the part that runs everywhere: it checks the ledger covers all 13 declared targets, that every decline names a reason, and that a target Defold adds breaks the gate on the day it is added. 11 of 13 exercised. `.github/workflows/end-to-end.yml` runs the cheap half on push and the per-target Bob matrix nightly, one job per target so a failure is named in the job list; `scripts/bob.sh` no longer looks for java only in Homebrew's openjdk@25, which is not where a Linux runner keeps it.

* **The nightly that derives a policy for a new Defold revision had never succeeded, and the reason was that the generated surface has one address rather than one per revision**: every generator writes fixed repository paths, so `policy-revisions.yml` repinned `upstream.lock` in place and regenerated over the top - a scheduled job mutating the artifact `pnpm check` verifies - and three lines in, `generate-script-sdk.mjs` refused because `script-borrowed-handle-classification.json` still named the pinned revision. `scripts/derive-revision.mjs` now materialises the checkout into a scratch workspace, repins and regenerates **there**, and fingerprints every path the chain can write before and after to prove the checkout did not move; `--adopt` is a separate step that fingerprints first and refuses a blocked derivation, so adopting cannot launder an in-place write into a commit. The control: deriving the **pinned** revision in a workspace reproduces the committed surface byte for byte, 0 of 487 generated files differing. Moving the chain out of the workflow found a defect nothing could have caught inline - the engine slice omitted `packages/`, so CI parsed the dmSDK without Defold's vectormath archive and a CI derivation and a local derivation of the *same* revision produced different policy roots. Three generators were also taking the revision they **emit** from a reviewed override rather than from a derived input; `generate-lua-registration-surface.mjs` stamped its whole report with whatever `lua-registration-surface-targets.json` said and compared it against nothing. The drift assertions are kept and sharpened rather than relaxed: the emitted revision now comes from the imported IR or the lock, the reviewed file goes through one shared rule that refuses exactly as before for ordinary generation, and a *declared* derivation may carry a review only opt-in, only for the one revision named in its environment, and only with the carry recorded to a ledger the run reports. Every substantive check still runs against the revision being derived, which is strictly stronger than a string compare because it reads that revision's bytes. Finally, `reviewed-evidence.mjs` audits **all** reviewed claims up front instead of stopping at the first - 125 claims over 72 pinned Defold sources, discovered by shape rather than by a list - and separates a source that does not exist at the revision from one whose content moved but whose reviewed anchors all survived. The verdict for Defold 1.13.1 from the current `dev` pin is now a complete answer instead of an assertion failure, and the answer is **not derivable**: 110 of 125 claims fail, 15 because the file is absent, and the whole `bullet3d` backend exists on `dev` and not on stable. The structural blocker is fixed; the remaining one is a real engine difference that needs real review.

* **An artifact tag was a fingerprint of the files we happened to list, and the policy index had no way to name an artifact at all**: both manager scripts hashed `upstream.lock` in its entirety, which made every published byte a function of every pin in it. Measured, not theorised - changing **only** `DEFOLD_REV` rotated the host-tool tag from `7a3536af` to `35787eb7` and the target tag from `d37e4040` to `6fb21b2c`, so the nightly repin `policy-revisions.yml` performs would have rebuilt and republished all 25 artifacts for zero byte change and churned digests users had already pinned. `scripts/lib/artifact-releases.mjs` now declares the three families and hashes the lock **keys** each consumes and the **fields** of a generated manifest that decide its codegen: `hermes-host` takes `HERMES_URL`/`HERMES_REV` and `build-host-compilers.sh`; `dehermc` takes the ttsc version, `go.mod`, its Go sources and its build script, and reads `upstream.lock` not at all; `native-artifacts` takes the Hermes pin, the per-target recipe, and **only** the `sdk` and `targets` fields of `defold-bundle-targets.json`, because that file also carries `defoldRevision` and `sourceSha256` and hashing it whole would have put the coupling straight back. A consumed key the lock does not carry is a hard error and a key declared twice is refused, since a stable tag over an incomplete or ambiguous input set is the one failure content addressing exists to prevent. The old single `host-tools-<fp>` tag became `hermes-host-<fp>` and `dehermc-<fp>`: the two share no input, and one tag meant a Go transform edit republished ten unchanged LLVM compilers while a Hermes repin republished five unchanged Go binaries. `manage-host-compilers.mjs fingerprint`/`expected-assets` now take a family, `pull` fetches both by URL with no `gh`, and `native-artifacts.yml` skips each family on its own assets. The real engine coupling survives and is asserted in both directions on a temporary checkout: an `sdk` pin edit moves the target archives, a `defoldRevision` edit does not, a Hermes repin moves the two Hermes families and not `dehermc`, and a Defold repin moves nothing. Two input-set defects surfaced on the way: `build-windows.sh` - the lane that actually produces `hermes.lib` when no Defold registry credential is configured - was not hashed at all, and `build-host-compilers.sh` was hashed into the target archives although no target lane runs it (every cross build builds its own host compilers inline through `-DIMPORT_HOST_COMPILERS`). **Comments are still hashed**, so a prose-only edit to a Dockerfile republishes identical bytes; that is waste in the safe direction, and stripping them would mean parsing five languages correctly enough to bet artifact identity on it. Second half: `v1/index/<defold-sha>.json` carried `policyRoot` and `generator` and nothing else, so two content-addressed systems - the policy store and the artifact releases - had no point of contact, and a user who had just resolved "I am on Defold X" still learned which `libhermes.a` to fetch from a constant in someone's code. The entry now also carries the three tags, each family's asset names and an `indexedBy` of `bundleTarget` or `host` - the distinction a consumer gets wrong first - and the served index gains a `base.releaseAsset` template built from the same expression `packages/cli/src/release-assets.mjs` downloads from, so the index path and the `pull` path cannot reach two different URLs. `check-policy-site-resolution.mjs` resolves one archive and one host compiler over the served index, asserts both equal what the vendoring code builds, and requires a retired target to **refuse** rather than produce a plausible 404. The honest caveat is recorded in the decision: the artifact block is the one part of an entry that is not a function of the engine revision, so "written once, never rewritten" is now a claim about an entry's sha-to-root half, which is what its trust argument actually rested on.

## 2026-09-18

* **The policy the layered-cache decision describes now exists, and its shape is the part that had to be right first**: everything it needs was already generated and nothing assembled it. `scripts/generate-api-policy.mjs` derives one Defold revision's policy as **55 content-addressed subtrees - 52 namespaces plus `@shared`, `@profiles` and `@toolchain`, 6.19 MB** - under root `27f0c00d84e5` for `7f0f554f41f9`. The root hashes its subtrees rather than being a hash over a blob, because a single-file policy shares nothing between revisions and would force an explicit delta format later to recover what structure gives for free: a fixture whose `gui` routes change moves `gui` and the root, leaves **every** other subtree hash equal, and contributes exactly one new object. Two refusals make that property true rather than aspirational. **No policy object may carry the Defold revision** - `assertNoRevisionLeak` refuses the derivation otherwise, and it caught a real leak on its first run, since each profile's `runtimeHandshake` carries `defoldRevision` and `catalogSha256`; both are stripped and reconstituted at resolution time from the revision the consumer already resolved, which is checked by rebuilding `default-legacy-bullet`'s handshake from the policy alone and comparing every field. **Only engine targets belong in an engine policy** - folding in `extension-defold-xmath` and `extension-defold-astar` would make the engine's policy a function of which extensions this checkout happened to have. Defold's toolchain pins are read from `build_tools/sdk.py` and carried under **Defold's own symbol names** (28 of them, including the `PACKAGES_*` compositions), because renaming a pin into our vocabulary is the first step towards owning it; a symbol that moves, or a right-hand side the reader does not understand, is a hard failure. The reconciliation the task asked for: `upstream.lock` does not spell it `EMSCRIPTEN_VERSION` - it carries **`EMSDK_VERSION=4.0.6`**, the same restatement under another name - and the generator now refuses to derive a policy when either spelling disagrees with `EMSCRIPTEN_VERSION_STR`. At this revision they agree, and the agreement is recorded rather than assumed. The site is emitted at `<base>/v1/{index,policy,object}/…` beneath one owned prefix, with the base carried **in the shipped index** and refused outright when it would resolve to a root-level segment; the end-to-end check publishes under a deliberately *different* base than the configured one, resolves sha -> index -> policy -> objects over HTTP, verifies all 55 objects against their own paths, and then serves a tampered object at a valid path and requires the resolution to fail. A clean-store regeneration is byte-identical (57 files written on the first run, 0 on the second). `policy-site.yml` verifies, emits, resolves and deploys with `actions/deploy-pages` and derives nothing, so it builds from a clean checkout with no Defold source, no clang and no network. `policy-revisions.yml` reads `d.defold.com/<channel>/info.json` daily: a channel whose sha is already indexed publishes **nothing**, and a new sha is repinned with the digest the immutable archive served, derived, and opened as a pull request rather than pushed. **Declared, not hidden**: `import-defold-sdk.py` parses with the host `clang++` and labels its output `arm64-macos` unconditionally, so two hosts can derive two different policies for one revision - the scheduled job runs on arm64 macOS to match the label and its PR says to compare roots, but the generator still needs to pin its own toolchain the way this policy pins Defold's.

* **A typed-native unit was being uploaded to a runtime that has no Hermes, and the fix is a projection rule rather than a deleted directory**: `defold_hermes_typed_native/` declared a name and no platform gating, so Bob uploaded one project's `shermes -emit-c` output for *every* target, and a `wasm-web` build failed to link on undefined `_sh_ljs_create_environment`, `_sh_model_s22_p8_rel` and `_sh_check_native_stack_overflow`. The unit is a **transport of the `hermes` runtime** - `staticHermesCAbi` carries `runtimeId: hermes` in the canonical plan, and its emitted C calls entry points only `libhermes.a` defines - while `browserWasmHost` carries `runtimeId: browser` and embeds no Hermes at all, so a Static Hermes unit is not a slower choice there but a meaningless one. An `ext.manifest` cannot express this: Extender compiles every `src/` file of every extension it is handed, and the manifest's contexts merge across the whole build. The decision therefore lives where the upload set is decided. `packages/cli/src/typed-native.mjs` answers the runtime question from **pinned data that must agree** - the bundle-target table generated from Extender's own `build_input.yml` says `group: web`, the native-artifact manifest says `builder: browser-host`, and a disagreement between them is a data defect that throws - and an unknown platform fails closed rather than being guessed. The assembler now takes `--target`, refuses a browser-runtime target with the machine-readable code `typed-native-requires-hermes-runtime` and exit 3, and a `--reconcile` mode applies the answer to the project before Bob walks it by maintaining one `.defignore` entry, which is the mechanism Bob's own extension discovery honours (`ProjectResourceWalker.walkResources` -> `getExtensionFolders`). Both `scripts/bob.sh` and the dev session's builder call it in both directions, so a unit a native build paid for is **hidden** from a web build and revealed again by the next Hermes build; nothing expensive is deleted. Each generated source also carries `#if defined(__EMSCRIPTEN__) ... #error "deherm typed-native-requires-hermes-runtime"`, so anything bypassing the gate gets one named compile error instead of a pile of undefined symbols at link time. Verified both ways on this host: an `arm64-macos` build links `libdefold_hermes_typed_native_71.a`, the engine logs `DEHERM_EVENT typed-native-unit-registered` and `static-units-evaluated count=1`, and the game runs; a `wasm-web` build now links and bundles, with **zero** `typed_native` compile lines in the Extender log.

* **HTML5 is a first-class dev target, and it acknowledges the same fingerprint the native engine does**: `deherm dev` launches the packaged `wasm-web` build on `w` (or `--web` for a non-interactive run) beside the native engine - two projections of one session, each with its own generation, telemetry and row in the Targets view. The transports differ and the acknowledgement does not. A browser page exposes no Defold engine service, so nothing can post it a resource reload; instead the session serves the bundle on a scoped loopback port, drives a dedicated headless Chrome profile over CDP, and pushes each built bundle into the page through `globalThis.__defoldHermesDevV1.activate`. That entry point runs the **native transaction in the native order**: evaluate the candidate, require that it registered a lifecycle or a component registry *and* carries its own 64-hex fingerprint (the running one is cleared first, so the host cannot acknowledge a bundle it never ran), run the candidate's `init`, and only then finalize the outgoing generation - so a candidate that throws leaves the running generation active. Live component attachments are rebound by id through the pool's existing `reload`, which keeps the engine-side Lua proxies, their `self` tables and their component ids across the swap and runs the new `onReload`; a component whose registered schema fingerprint changed is **refused** rather than rebound, because a property-schema change is a project build. Both outcomes log the same `DEHERM_EVENT bundle-activated|bundle-rejected fingerprint=... initial=false` line the extension logs, so one parser serves both targets. Telemetry is measured or named, never imitated: live component instances, live callback roots and both capacities are real counters; `performance.memory` travels under its own `jsHeap*` names with `hermesHeapAvailable` false; and the Hermes heap, the Lua handle registry, the value bridge's arena high-water mark and - for a component-only bundle, which never receives the host's application `update` - the frame delta each come back with the reason no number exists. Four further gaps are declared rather than discovered: no typed-native transport, no engine-service reload, no wasm relink inside the session, and **no visual verification of any kind**. `pnpm test:html5:war-battles-hot-reload` runs the shipped CLI in JSON event mode, records the fingerprint the page is already running, edits one TypeScript source, and requires the page to acknowledge the exact *new* fingerprint as a non-initial activation - a rebuild that changes nothing reproduces the running fingerprint and cannot satisfy it. Evidence: `examples/war-battles-online/evidence/browser-hot-reload-wasm-web.json`. The packaged-runtime gate and the development target now share one implementation of the loopback server, the CDP client, the Chrome profile and the teardown (`packages/cli/src/dev/browser-host.mjs`), and the extension's stale "browser-host activation is not implemented" branch has been corrected to name the transport that does activate.

* **`deherm generate` no longer ships one Defold revision's types to every project**: the CLI read a pre-generated IR pinned to `7f0f554` out of the npm package and copied it into the user's project, and the only version handling refused a mismatch the user had *typed themselves* via `--defold-sdk`. Nothing read the project. A user on any other Defold revision received `7f0f554` signatures that compiled and were wrong, which is the one failure a generator may not have: a defect in a generated file is one project, a defect in a generator is every project that runs it. The revision is now **resolved before anything version-specific is read**, from seven independent observations ranked by whether each witnesses the engine in use now, is a claim the project makes about itself, or records something that already happened - and collected rather than short-circuited, because a silent precedence win between two contradictory claims is the same failure in a quieter form. Two disagreeing current claims are a blocker naming both; a stale one is a warning naming both; `--defold-sdk` overrides and says what it overrode. Three refusals are load-bearing: **a `deherm.lock` without a recorded resolution is ignored**, because trusting it launders the old assumption through a file that looks like a decision; **an unresolvable revision is a blocker that lists every source it checked and deliberately does not name the packaged SHA**, since offering it is how a user pastes it into `--defold-sdk` without knowing whether it is theirs; and **a revision with no generated surface is refused rather than served another revision's**. Detection found real project evidence nobody was reading: Extender writes the absolute `sdk/<sha>/defoldsdk` path of every compile into the build log it returns, so a project that has built its extensions once already carries a first-hand record of the engine it was compiled against. Layer 0 of the policy cache is now revision-keyed across package, user cache and project cache, and the generation key is a Merkle root whose `engineRoot` and `nativeRoot` move independently - an engine upgrade leaves every extension subtree valid and vendoring an extension leaves the engine surface valid. **Still open**: producing a surface for a revision this package did not ship. The generator pipeline is wired to repo-root paths and `upstream.lock`, so an unshipped revision is a precise blocker rather than a download.

* **The handle lane could not see a constructor, because a table-shaped parameter outranks a handle**: the headless harness produced a live `b2Joint` through `b2d.joint.create_distance` and all **82 handle-lowered `b2Joint` consumers refused it** with `handle argument codec mismatch`; 21 were exercised and every one refused a handle a real engine had just made. The cause was not a missing row. A route's *lowering family* is a single-winner precedence, and `table` is checked before `handle`, so every constructor taking a definition record - `b2d.joint.create_*`, `bullet3d.constraint.create_*`, `buffer.create` - lands in the table family. Partitioning the borrowed-handle census on that family therefore covered only routes whose **arguments** are handle-shaped, which is to say accessors, and hid every constructor: the primary way a program obtains a handle at all. The census is now admitted on a second structural basis, `declared-handle-result` - the route's single declared result **is** a reviewed handle kind, every non-absent member resolving to the same one - and each row records which basis admitted it. That is a value-shape rule, not a name pattern and not a route list, and it refuses the two shapes that only look like producers: `go.get` returns a union of scalars that merely *admits* `resource_data`, and `b2d.body.get_joints` returns a *sequence* of handles, which is a table. **415 -> 437 routes, 33 -> 55 producers.** The second half is representation: a handle-lowered consumer accepts exactly one thing, a generation-checked semantic handle rooted in the shared registry, so the **universal-value transport now produces it too** - each operation carries the dense `resultSemanticKind` of its declared result, in the same numbering `SemanticHandleKind` uses, derived by both generators from the pinned classification through one shared `scripts/lib/semantic-handle-kinds.mjs`. Nothing was added to the handle-lowering table; its consumers accept what the constructor produces because both transports now produce the same identity, and the plan's cross-transport agreement is recorded on that fact rather than on table membership. Against the live engine **all 21 refusals are gone**: 10 became `result-arity:observed` and 11 became honest engine-semantics exceptions - `b2d.joint.get_joint_angle can only be used with revolute joints.` - which is evidence about the route where there was only evidence about the transport.

* **`no-handle-producer-chain` is gone, and getting there found a positional-argument bug**: it was 3 contracts and 37 `btTypedConstraint` routes, because every `bullet3d.constraint.create_*` takes a required parameter record the harness could not inhabit. Three structural rules removed it, none naming a route: a declared record is inhabited from its **required fields only**, bounded at three levels; a Defold value type the pinned layout report models is inhabited by **the engine's own constructor**, discovered as the route with no required parameter whose single declared result is that value type *and* whose conformance case needs no context beyond the ambient engine - which is exactly what keeps `go.get_position`, whose shape also fits, from silently reading the surrounding game object instead of `vmath.vector3`; and an optional parameter sitting **before** a required one is a hole a positional Lua call still has to fill, so the minimum-arity call passes an explicit nil there and only the tail after the last required parameter may be truncated. The third rule was a real defect the engine named for us: dropping the hole shifted every later argument left, and `bullet3d.constraint.create_cone_twist` received its parameter record where it expected `body_b` and answered `Expected user type bullet3d_collision_object`.

* **A handle kind's representation belongs to the backend, not to the kind**: the classification called `box2d-world` `lua-rooted-userdata` from the **v3** sources, while Box2D v2's `PushWorld` pushes a *light* userdata with no metatable, no generation and no identity to capture - so the runtime guard was refusing by inspecting the value rather than by knowing. A kind now declares the feature its stated representation came from plus one exception per feature that implements it differently, each with its own pinned source and hash; the handle-lowering generator joins that against the availability model's feature-to-profile map and emits `capturableProfileMask` per kind. `box2d-world` is a rooted identity in `v3-bullet` and `v3-no-bullet` and nowhere else, both transports refuse by declaration, and the transcript now says `semantic handle kind is not a rooted identity in the active runtime profile`.

* **Headless conformance, same engine, same driver**: **37 observed, 0 mismatched, 0 engine faults, 3 blocked, 45 unreachable** of 85 contracts, against 31/0/0/3/48 before; **171 routes exercised across 40 fixtures in 189 exercises** against 129 across 34; `result-arity:observed` **82 -> 123**, `handle-provenance:observed` **90 -> 157**. The three blocked contracts are the same honest `buffer-data`/`buffer-stream` blockers as before - `resource.get_buffer` needs a compiled `.bufferc` the harness cannot supply.

* **Working the Lua-registration blocker queue down, and the moment the verifier stopped being a report**: the first run of `scripts/generate-lua-registration-surface.mjs` left **391 blockers over 302 of the 867 matched routes** and only **259 routes agreeing on every parameter, arity and result** - the honest number behind "926 routes supported". Five general parsing rules, no per-route or per-module knowledge, took that to **152 blockers over 110 routes and 316 agreeing**, and emptied the `undecided` bucket (48 -> **0**) entirely. (1) A file-scope function-like macro invocation *is* a function definition and is expanded in place, because `BIT_OP(bit_band, &=)`, `GET_CAMERA_DATA_PROPERTY_FN(FarZ, lua_pushnumber)` and `LUAGETSETV3(Position, PROPERTY_POSITION)` are how 48 registered symbols exist at all; the same pass found that `##` was being read as stringification, so `LuaGet##name` had been expanding to the literal `LuaGet#"Position"`. (2) A called helper name is an overload *set* resolved by the number of arguments the call supplies - the engine overloads `GuiScriptInstance_Check(lua_State*, int)` against `GuiScriptInstance_Check(lua_State*)`, and only the first addresses an argument while the second reads the running instance out of the registry; resolving both to the two-argument form had made 135 ordinary calls look like undecidable stack indices. Arity resolution also fixed the scoping heuristic it replaced: two definitions of a name with *different* argument counts are overloads, not two file-static helpers, so `dmScript::GetComponentFromLua` stopped being invisible outside its own translation unit. (3) `LUA_REGISTRYINDEX`, `LUA_GLOBALSINDEX`, `LUA_ENVIRONINDEX` and `lua_upvalueindex(n)` are pseudo-indices, not argument positions. (4) Additive arithmetic over integer literals in an index expression is folded. (5) A helper addresses *every* integer parameter its body shows stack evidence for, not just the first, because `CheckJointDefBodies(L, 1, 2, &a, &b, &world)` reads two argument positions in one call. What is left refuses honestly: 45 indices computed at runtime, 43 non-literal return expressions (`_G.unpack` and `_G.select` really are variadic in their results), 23 argument positions no recognised accessor reads, 21 documented modules with no registration array anywhere.

* **The largest disagreement family was two opposite defects wearing one label, and one of them was the parser's**: 348 parameter slots disagreed on optionality, and the report said only "declared X, derived Y". Splitting it by *what the C body does* found that the parser was manufacturing a third of them. Box2D's `CheckMaxResults` opens `if (lua_isnoneornil(L, index)) return 0;` and only then calls `luaL_checkinteger`, so the check sits on the else-path and the slot is optional - the helper model let the check win, which would have emitted a **required parameter for a slot the engine defaults**, in every project that ran the generator. Presence now dominates, including when the test is written arithmetically (`lua_gettop(L) == instance_arg` in `ResolveInstance`). The mirror error was there too: `dmScript::CheckHashOrString` reads its slot with `ToHash`, `lua_type` and `lua_tolstring` - all non-raising - and then runs `luaL_typerror(L, index, ...)` on the fall-through, so an argument-raising call at the body's own statement level now makes a slot required however it was read on the way there. Declaration-derived and body-derived families are combined rather than replaced, and the direction is chosen so the unsound failure cannot happen: the body scan is a *lower* bound, so a `required` from either side wins, because over-requiring is visible at compile time and under-requiring is not. The surviving rows now name whose defect each is: **`documentation-permits-refused-call` (37)** - declared optional, refused unconditionally by the body, a defect in the declaration *and* in any signature that follows it, with `sound.set_gain` documenting `@param [gain]` above an unconditional `luaL_checknumber(L, 2)`; **`engine-tolerates-omission` (88)** - declared required, read with a non-raising accessor, which is **not** a signature defect, because the documentation is the narrower contract and emitting it rejects no call the engine accepts; **`branch-dependent-requirement` (67)** - the check sits inside a branch and proves nothing, so it is a refusal rather than a finding. Parameter slots disagreeing: 348 -> **206**, and a route whose body recorded an undecidable index no longer claims an arity verdict at all.

* **The verifier is now a gate**: it emits a second, deliberately small artifact, `packages/bindings/generated/defold-lua-registration-gate.json`, and `scripts/generate-script-projection-ir.mjs` reads it as a declared authority the way it already reads the canonical lowering plan. Only findings backed by **positive** evidence in C source may act - a registration array that registers the same C function under another name, a registration entry commented out, a body that refuses an omission the declaration calls optional. "The parser found no registration" is *absence* of evidence with innocent explanations (a Lua-side luasocket module, a `go.property` declaration token, an excluded build variant) and never gates; nor does anything the two mutually exclusive Box2D builds do not both witness, so each finding carries one evidence row per engine target. Finding the first category needed one more structural reading: Defold writes `/*# ... @name module.member */` directly above the implementing C function, and that annotation and the registration array in the same translation unit are two independent claims about the same symbol. Attributing an annotation only when whitespace, a storage class and a return type separate it from the definition matches **435 routes across the pinned engine with zero spurious mismatches** and finds exactly one real one: `sys.set_render_enable` is documented, `sys.set_render_enabled` is what is registered. In the projection IR the 38 findings become **888 routes `registration-verified`, 37 `registration-corrected`** - a declared-optional parameter overridden to required, carrying `optionalityCorrectedBy: "lua-registration-gate"` so the override is visible rather than folded silently into the declaration - **and 1 `registration-blocked`** with the semantic hole `registration:registered-under-a-different-name`. Applying a correction is itself checked: the gate names the slot by index *and* by declared name, and the projection throws if the script IR disagrees with either. Static evidence only: `require-parameter` says the C body refuses a missing argument, not that the engine behaves as documented once it has one.

* **Three projections, one shared shape, and a silent wrong value the third one was hiding**: War Battles now has three first-class runtime records rather than three unrelated JSON files. `examples/war-battles-online/integration/projections.mjs` declares the set - `native-arm64-macos`, `browser-wasm-web`, `native-arm64-macos-typed-native-transport` - each by the four parameters that select a projection (runtime, per-route transport, reachable set, profile), what its evidence observed, and what it explicitly does not claim; each evidence document embeds that declaration verbatim, and `pnpm check:war-battles-projections` refuses a set in which a declared projection has no evidence, so a projection nobody ran is a named failure instead of a silence. Re-recording the native record against the current tree is what found the defect: with the assembled typed-native extension linked, the demonstration rocket span `war-battles:rocket-init:0.00:0.00` and expired, and `rocket-hit`/`score:100` never appeared; without it, the same source produced `1.00:0.00` and the hit. **The typed-native encoder was silently losing a `Map`.** `factory.create("#rocketfactory", position, undefined, new Map([["dir", aim]]))` sends its property table as a `Map`, which the JSI encoder handles explicitly (`kTableMap`, walking `Map.entries()`), while the generated Static Hermes bridge fell through to `for (const key in value)` - a `Map` has no enumerable own properties, so it encoded an **empty record** and the spawned component kept its property default. Not a declined value: a wrong one, arriving with no diagnostic, on exactly the transport whose whole justification is that a primitive resolves to the same observable behaviour however it is projected. `scripts/generate-typed-native-bridge.mjs` now emits the `Map` case as `DehermStaticMap` (table kind 3, the same kind the JSI encoder tags) with a matching decoder, and - structurally, rather than by listing the shapes it knows - declines any remaining object whose prototype is neither `Object.prototype` nor null, so a `Set` or a class instance falls back to the JSI bridge instead of being enumerated into nothing. Observed on a packaged arm64-macOS engine: **14 routes on `typed-native`** including `factory.create`, **exactly the two `value-type:node` routes (`gui.get_node`, `gui.set_text`) on `jsi`**, zero failures and zero dropped spans, against a control build of the same project with the extension removed that puts all **16 on `jsi`** and registers no static unit. The transport census is now recorded by `integration/check-typed-native-transport.mjs --run <with-typed-native|control>` rather than by hand, and it reads the `finalize` census - the complete fold taken after every component `final()` has made its last call - instead of a periodic prefix.

* **The shipped `DEHERM_PROFILE` default is a decision the build system now enforces**: `generated_build_config.h` is materialised by the typed-native assembler, so a `--profile` run leaves the instrumented header in the working tree and nothing about its shape says which of the two it is - the delivered binary was the instrumented one. The shipped default is telemetry **off**, and `pnpm check:profile-shipped-default` re-renders the skeleton from the assembler's own renderer and refuses any other committed content, naming the command that restores it; it also refuses an assembled extension manifest that records `profile: true`. Checking against the renderer rather than against a copy of the text is what keeps the gate and the generator from drifting apart. The switch is worth what it costs: with it off, `libdefold_hermes_68.a` links 6,928,080 bytes against 7,179,288 with it on.

* **The `@system/exit` shutdown probe now addresses one engine instead of one port**: SIGTERM and SIGINT tear the process down without running a single component `final()`, so the engine service is the only way to exercise teardown - and Defold sets `SO_REUSEADDR`/`SO_REUSEPORT` on every listening socket, so two engines on the default port both bind it and the kernel hands a connection to whichever it likes. That is how a teardown census went UNOBSERVED: a stray `dmengine` absorbed the exit post while the engine under observation kept running. Two mechanisms replace it, both required. The engine under observation is started with `DM_SERVICE_PORT=dynamic` and its port is read back out of *that child's own* transcript rather than assumed; and before anything is posted the listeners on that port are enumerated, with the set required to be exactly that process - a second listener names both pids and fails, and a census that cannot be taken (no `lsof`) is not allowed to pass as a census that found one listener. `examples/war-battles-online/integration/graceful-shutdown.mjs` owns all of it, including the pinned `system_ddf.Exit` encoding. The packaged runtime gate now terminates this way rather than by signal, so `war-battles:player-final` - emitted after a `msg.post` from `final()` returns - is part of the native projection's own evidence, and the September teardown fix has a standing regression guard rather than a one-off transcript. A failed graceful shutdown is never downgraded to a signal: a signal would produce a transcript that looks clean while proving nothing.

* **The native runtime gate now requires the whole tutorial loop, not its first frames**: its marker set was written before the tutorial port and the camera, so it could pass on an engine that never fired, never collided and never scrolled. It now requires the same behaviour the browser gate requires - camera initialisation and world bounds, GUI initialisation, player initialisation, the factory-spawned rocket, the Box2D collision, the score, the sprite-animation completion callback, and the clamped player walk - which is what makes the native and browser projections comparable rather than merely adjacent. The gate also sets the executable bit Bob's `build` step leaves off its linked engine (its `bundle` step sets it), because the mode is not part of an artifact's identity and a fresh `resolve build` should be runnable.

* **The headless conformance harness now builds the world a contract needs, and found four things by doing it**: the instrument could reach 15 of 82 script contracts because it could only synthesize scalars, so the 402 routes of the physics handle algebra - `b2Body`, `b2World`, `b2Joint`, `btRigidBody`, `btCollisionObject`, `btDiscreteDynamicsWorld` - were unreachable by construction. Two structural mechanisms replaced that: a **fixture profile** declares the components its generated collection carries, the engine configuration the driver passes for that case (opaque `key=value` tokens in the case manifest, exactly as Defold's own `test_engine.cpp` selects a backend with `--config=physics.type=3D`), and the contexts it therefore supplies; and **handle provenance** derives, per profile, a producer chain for every borrowed handle kind, where a producer is any route whose single declared result is that kind and a chain is a bounded fixpoint over the parameters it can itself satisfy. A handle kind is admissible in a profile only when every pinned Defold source the classification cites for it lies under that profile's backend directory, so 2D and 3D algebra cannot mix in one engine instance. `box2d-joint` is reached at depth two - `b2d.get_body` at two distinct component addresses feeds `b2d.joint.create_distance` - which is why the physics collection carries a second collision object: each occurrence of one handle kind in one call takes its own ordinal and an ordinal selects an address. Result: **31 observed, 0 mismatched, 0 engine faults, 3 blocked, 48 unreachable**, with **129 routes exercised across 34 fixtures** against 27 across 16, and 90 `handle-provenance:observed` records where a producer route really did yield a live engine object. `unsynthesizable-parameter-type` fell from 402 routes to 8. Three things also became *more* honest rather than larger: the plan is now built against the runtime profile the linked engine actually presents (`default-legacy-bullet`, Box2D **v2** plus Bullet) and the check asserts the profile déherm reports in the transcript matches, so 49 routes that were being called and refused by déherm's own availability gate - and recorded as observed target exceptions - are now the explicit blocker `route-unavailable-in-runtime-profile`; `context-fixture-missing` no longer reads as "write a fixture", because for `gui-scene` (103 routes) and `render-script` (12) no fixture is sufficient - `AttachLuaInstance` calls `dmScript::CheckGOInstance`, so a `.gui_script` instance cannot attach the runtime at all, and the plan records that obstacle with its source evidence in `unsuppliedContexts`; and a destructive route is admitted only when its contract has no safe route, exercised exactly once, with the repetition-based properties recorded `not-applicable` instead of manufacturing a mismatch. **Four findings only a live engine produced.** (1) `b2d.get_world` segfaults from a collection with no collision object: `CompCollisionObjectBox2DNewWorld` sets the component world to `0x0` when `m_MaxComponentInstances == 0` and `B2D_GetWorld` dereferences it, while `Bullet3D_GetWorld` in the same revision holds exactly the null guard it lacks - an upstream asymmetry, resolved here structurally by placing a contract that returns a `borrowed-engine-world` handle in a fixture that owns that world. (2) With the fault gone, déherm fails closed instead, because Box2D v2's `PushWorld` pushes a **light** userdata: `CapturedLuaRouter::read` gated on `lua_isuserdata`, which accepts light userdata, while the registry requires `LUA_TUSERDATA`, so the capture always failed and blamed *capacity* - the generated router now separates the three causes and refuses by name, and the classification's `lua-rooted-userdata` representation for `box2d-world` is revealed as v3-specific. (3) No handle-lowered consumer accepts a `box2d-joint` the engine produced: `b2d.joint.create_distance` is in neither the borrowed-handle classification nor the handle-lowering table, so its result crosses on the universal-value transport and all 82 handle-lowered `b2Joint` consumers reject it with `handle argument codec mismatch` - the classification's producer partition covers only accessor-shaped names, and every handle-returning `create_*` falls outside it. The plan now records that disagreement per profile as `agreement: producer-outside-handle-lowering`. (4) `b2d.fixture.get_aabb` aborts in `b2Fixture::GetAABB` when called before the first physics step, because `Fixture_GetAABB` range-checks `child_index` against the shape's child count while the assertion is against `m_proxyCount`, which is zero until the broad phase has the fixture; contracts now run from the déherm application's second `update` rather than `init`, which is both the fix and the confirmation. Also, for the world-space addressing lane: the harness now synthesizes optional parameters as an additive second arity, passes real component addresses for `url`-typed parameters, uses one-based inhabitants for index parameters, and its per-contract exercise cap is 16.

* **War Battles runs on the typed-native transport in a packaged engine, mixed with JSI in one Hermes runtime**: `shermes -typed -strict -O -emit-c` output is now assembled into a project-local Defold extension (`scripts/assemble-typed-native-extension.mjs`), uploaded by Bob and compiled by the pinned local Extender, and evaluated into the same runtime as the bytecode bundle before it loads (`Runtime::evaluateStaticUnits`). The AOT unit installs itself over `__defoldScriptBridgeV1`, so the transport choice is a compiled native decision per call: it claims **320 of the plan's 325 `staticHermesCAbi` routes** (five variadic ones decline) and delegates every other route, and any argument it cannot soundly marshal, to the JSI bridge it captured. In a packaged arm64-macOS debug bundle of War Battles, the drained telemetry ring reports **13 distinct routes crossing on `typed-native`** - `go.get_position`, `go.set_position`, `go.set_rotation`, `go.delete`, `vmath.vector3`, `vmath.length`, `vmath.normalize`, `vmath.quat_rotation_z`, `msg.post`, `factory.create`, `camera.get_cameras`, `camera.get_orthographic_zoom`, `sys.get_config_number` - and exactly the two `value-type:node` routes, `gui.get_node` and `gui.set_text`, still crossing on `jsi`, with zero failed crossings and zero dropped spans. A control build of the same project with the assembled extension removed puts all sixteen on `jsi` and registers no unit, so the transport split is the assembly rather than the instrument. Three C-only constructs in the emitted output are adapted structurally and assertively (tentative array definitions, implicit `void*` conversion, allocation casts) because Extender merges `ext.manifest` contexts across a build and compiles everything as C++; `NDEBUG` is matched to the packaged `libhermes.a` by reading its own model symbol. Evidence: `examples/war-battles-online/evidence/packaged-typed-native-transport-arm64-macos.json`. This is packaged-engine transport evidence, not conformance, allocation, or benchmark evidence.
* **War Battles plays in a browser, and the three things stopping it were all stale gates rather than missing transports**: the port is a component-only bundle, so on HTML5 it hit `registerUnavailableLuaApi` and every script failed at `init` before the bundle was ever read. Fixing that exposed the second gate - the browser bootstrap demanded `__defoldAppV1` and rejected a registry-only bundle, which `runtime.cpp` has always accepted - and then the third: the SDK threw for **77 value routes and 24 fixed-tuple routes** whose only sin was that their *specialized native* lane is native-only. `callScriptApi` dispatches one stable ID through one bridge, and in the browser that bridge is the generated universal direct-memory provider, which the canonical plan already marks `emit` for all 911 of them. Those two gates now carry no route; the one that remains is machine-derived from the universal generator's own callback ledger and blocks exactly `socket.newtry` and `socket.protect`. The new `component_web_backend.cpp` implements the same `BackendApi` the Hermes backend does - current-instance context, bounded adapter context, Lua `self`/property/argument encoding - but encodes into the **generated universal wire format** and hands it to a browser provider that mirrors `runtime.cpp`'s slot pool, so no second value codec exists to drift. A fresh `wasm-web` bundle then ran in headless Chrome and emitted the tutorial's whole demonstration chain from browser JavaScript into the Wasm engine log: `ui-init`, `player-init`, `player-fire`, a factory-spawned `rocket-init`, a Box2D `rocket-hit`, `score:100`, a sprite-animation `rocket-explosion-done` returning through the callback trampoline, and eleven camera samples reaching the `x` and `xy` clamps. The bundle fingerprint the browser reported matched the source resource exactly. **No pixel was inspected and none is claimed** - the evidence is the marker transcript, CDP page state, and the absence of page errors, recorded in `examples/war-battles-online/evidence/browser-runtime-wasm-web.json` and reproducible with `pnpm test:html5:war-battles`, which owns and tears down its own loopback port, Chrome profile, and server.

* **Release reachability is now a symbol set the checker resolved, not a boolean the bundler guessed**: `scripts/build.mjs` set `dynamicAccess` on the Defold API the moment *any* file under the generated script SDK was retained, with an empty symbol list - which the release planner reads as "retain everything". Every real game imports the SDK, so every release build tree-shook **zero of 913** emittable routes, and module granularity could not have done better: `gui.getNode` and `gui.newPieNode` are members of one object. The ttsc plugin now resolves reachability where it already resolves `DefoldHash` literals and resource names - a property access resolves to a symbol, the symbol to a `PropertySignature` in the generated `script/types.ts`, and the member path is rebuilt by walking that declaration's parents so a nested Lua module such as `B2dApi.body.applyForce` answers too. A derived script route symbol index joins those 926 member paths to canonical route IDs and 32-bit stable IDs, and a test checks all 926 against the independently generated `modules.ts`. **War Battles resolves 24 routes; the runtime-smoke entrypoint resolves 33** - where the bundler retains 125 for the same entrypoint because it keeps whole namespace objects, and the old planner retained 913. That one set drives the emission plan (33 of 2,287 units, 29 of 504 marshalling programs), the generated family C++ sources, the route registry, `sources.cmake`, the target gates, and a newly pruned typed-native lane whose `shermes -emit-c` output is asserted to contain no pruned `extern_c` symbol - proven non-vacuous by emitting the complete lane and finding those same symbols there. The module graph became the **cross-check**: the bundle is re-read for the `callScriptApi(<stableId>)` integers it actually emitted, every resolved route must appear among them, every retained namespace must be claimed by a resolved route, and a disagreement fails the build and the emission plan rather than picking a winner. Computed access - `gui[name]` - is detected from the object's *type*, named by file/line/column, and must be declared with `dynamicApiAccess` before a release will retain the surface for it. **Development is untouched and deliberately the inverse**: Bob still compiles the whole of `defold/defold_hermes/src/`, `DEHERM_CANONICAL_RELEASE_DIR` is still empty unless release generation sets it, and the development profile records a dynamic site instead of raising on it - reachability is computed on every rebuild only so the operator console can say "release would retain 24/926 Defold routes across 7 namespaces; development links all of them".

* **The 53,472 bytes the typed-native transport zeroed on every call, and the policy gap that let it**: `deherm_script_universal_dispatch` cost **725 ns with a stub backend that does nothing** - 180x the `c-abi-native` transport and more than twice the complete Lua bridge - and none of it was codecs. The generated dispatcher value-initialized one fixed per-call frame for all 915 routes: 32 + 4 `ScriptValue`, two 256-entry `ScriptTableEntry` arrays, a `ScriptMatrix4Arena` and a 32-slot `ScriptUrlArena`, which is 53,472 bytes of stack zeroed per dispatch whether the route could address a byte of it or not. That frame was allocation-free by the memory policy's own definition - stack-resident, bounded, never the heap - so the policy had nothing to say about it; `decisions/memory-and-hot-path-policy.md` now governs per-call *initialization* as well as allocation, requires frame scratch to be sized from the dispatched route's contract rather than the family maximum, requires unreadable value-shape constructors to *widen* the frame rather than narrow it, protects initialization that a bound, a generation counter or a fail-closed release path depends on, and adds a verification gate that a family report the per-route frame footprint and measure both its smallest and its largest frame, because a single family-wide call time hides exactly this defect. The generator now walks each route's parameters and returns separately - including inside union variants - and answers three structural questions: can this half carry a table, and can either half reach a `matrix4` or a `url`. It interns the distinct answers into **89 frame profiles over 915 routes**, emits one `runContractFrame<...>` stub per profile against a single shared dispatcher body, a dense `uint8` route-to-profile table, and the same four capacities on the `Operation` descriptor the dispatcher already validates against; a generator test parses both emitted files and asserts they are still the same numbers, since a frame narrower than its descriptor would refuse calls the descriptor accepts. Nothing is hand-written per route and `dynamic`, `record-ref`, `named` and callback shapes keep the full frame, so an unrecognized constructor costs memory instead of losing a bound. **607 of 915 routes now need no table scratch, no Matrix4 arena and no URL arena at all**; the median route's frame is 96 bytes and the mean 7,209 against the previous flat 53,472. Measured on an Apple M4 at load average 2-4, Release, before and after binaries interleaved three runs each, best-of-9 x 100,000 calls after 20,000 warm-up: `profiler.dump_frame` 733 -> **43**, `b2d.joint.get_body_b` 746 -> **55**, `bullet3d.rigid_body.apply_impulse` 736 -> **55**, `physics.wakeup` 742 -> **65**, `physics.destroy_joint` 750 -> **68**, `gui.set` 745 -> **422**, `resource.create_sound_data` 739 -> **414**, and `physics.raycast` 761 -> 742 because it genuinely takes a table and returns one. Ten shapes fit `ns = 49.4 + 0.01344 x frame bytes` with R^2 = 0.9998 - about 49 ns of real dispatch plus 13.4 ps per byte zeroed, ~74 GB/s of L1 stores - and extrapolating that fit to the old frame predicts 768 ns against a measured 733-773, so the diagnosis and the fix are the same model. The remaining zeroing was measured rather than assumed and only half of it is dead: the decoder's own argument and input-table scratch is provably written before read, but `ScriptValue` and `ScriptTableEntry` carry default member initializers, so every form that begins their lifetime also zeroes them and the alternatives are precisely what the family's ASan/UBSan gate exists to reject; the backend-filled result and output-table scratch stays zeroed because that is what makes a partially written result graph decode as absent rather than as garbage. The next lever is fewer retained bytes, not a zeroing trick - `ScriptCallFrame::urlArena` is typed `ScriptUrlArena<32>*` and `ScriptMatrix4Arena::kCapacity` is 16 in hand-written ABI, and the 256-entry table bound is a policy number because the IR states no per-route element count. No behavior moved: the recording engine still drives 915 routes over three transports with 0 violations and 0 transport divergences, the reentrancy/cycle/exhaustion/stale-handle/warm-zero-allocation gates pass in Release and under ASan+UBSan, `c-abi-native` and `lua-stack` are unchanged in the same runs, and the telemetry still compiles out. Host-harness evidence over a stub backend; no figure here has been observed inside a running Defold engine.

* **The bundle Bob archives is now bound to the TypeScript it came from**: Bob copies whatever `/deherm/app.dehermc` is on disk into the archive as a `custom_resources` entry and relates it to nothing, so a project whose bundler has not run since the last edit shipped old code in silence - the same class of fault as the stale `game.arcd` that `--archive` was added for, and one a build server that only ever runs Bob cannot notice. Every bundle already published `__DEFOLD_HERMES_BUILD_FINGERPRINT__`, a SHA-256 of its own program text that the runtime echoes on activation; nothing used it to answer the question *is this the program these sources describe*. `packages/compiler/src/bundle-freshness.mjs` defines that relation and `deherm.lock` now carries it under `buildArtifacts`: the artifact's content hash, its published fingerprint, the build settings that produced it, and the SHA-256 of every file the bundler read - all 31 of them for `examples/war-battles-online`, type-only modules the bundler discarded included, because a discarded import can still change the emitted program through a ttsc transform. `deherm verify-bundle` recomputes the binding from the working tree and `deherm verify-generated` reports it, so generated state and the artifact Bob consumes are covered by one command. Recomputation is a hash comparison over the recorded inputs and never a compile - 136 ms for the example, node startup included - which is what lets `scripts/bob.sh` run it before every Bob invocation and the dev loop rewrite it after every rebuild. A newly reachable source file cannot hide from a fixed input set, because reaching it required editing a file already in that set. The states that need different answers are reported differently: sources changed after the build, the artifact is not the recorded one, the artifact disagrees with its own fingerprint, nothing binds it, or it is absent; the first three are errors everywhere, the last two are reports by default and errors before Bob, where an artifact nobody can relate to a source tree is as unacceptable as one that provably disagrees with it. Editing `MUZZLE_OFFSET` in the example without rebuilding produced `expected fingerprint (deherm.lock): 4afe2acc…` against `fingerprint of current sources: 9b5d323c…` and named the one file that differed; rebuilding produced exactly the predicted `9b5d323c…` and the check went green. `--recompute` is the opt-in exact answer and also *clears* a conservative failure: an appended unused export changes the source digest but tree-shakes away, and re-bundling proves the artifact on disk is still the program those sources compile to. Neither supported workflow is forced - a committed bundle travels with its binding in the lock, a build machine that runs déherm rewrites the binding before Bob reads it, and nothing here needs the network. The same record shape, kind `generated-sources`, covers the `shermes -emit-c` output that a release build assembles into the extension's `src/`; that emitter is separate work, but it will inherit the freshness relation rather than invent one.

* **A verifier that reads the C registration instead of the documentation, and the 926-route surface it contradicts**: `.script_api` files and reference docs are declarations; the ground truth is the Lua C API registration and how each C function body uses the Lua stack. `scripts/generate-lua-registration-surface.mjs` and the parser in `scripts/lib/lua-c-registration.mjs` now derive a target's *registered* surface from its own C/C++ sources - an extension root, a Bob dependency archive read in place with `fflate`, or the pinned engine tree - and diff it against the declared surface. Nothing in the lane names a route or a module: namespaces come from an abstract Lua stack machine over `luaL_register`/`lua_newtable`/`lua_setfield`/`lua_getfield`, so `b2d.chain` and `bullet3d.collision_object` fall out of the C rather than being written down; registration split across translation units is followed through the call graph with the callee inheriting a copy of the caller's stack, which is what keeps the generic `dmScript::RegisterUserType` from desynchronising every namespace above it; entries generated by function-like macros such as gui's `REGGETSET(Position, position)` are expanded, including `#` stringification and C's adjacent-string-literal concatenation; and a commented-out array entry is recorded as evidence of *absence*. Arity, per-parameter types and optionality come from `luaL_check*` (required), `luaL_opt*` (optional) and `lua_to*`/`lua_is*`/`lua_isnoneornil` (present-or-not), with the helper vocabulary enumerated from the pinned dmSDK headers and then extended by reading the target's own helpers to a fixed point - Box2D's private `CheckBody` resolves to the user type `b2Body` because that is the name it was registered under, and astar's `get_map(lua_State* L, int nArg)` resolves to an optional number because its body calls `luaL_optinteger` on that slot. Which integer parameter is a stack index is decided by the body, never by its name. On the pinned engine with Box2D v3: **924 routes registered, 926 documented, 867 matched, 61 documented but unregistered, 57 registered but undocumented, and 391 blockers over 302 routes** for everything the C parse could not decide; only 259 of the 867 matched routes agree on every parameter, arity and result, which is the honest number behind "926 routes supported". The v2 backend is its own target and shows the complement: 836 registered, 135 documented but unregistered. The findings are real: `sys.set_render_enable` is documented under that name in `script_engine.cpp` while the array in the same file registers `set_render_enabled`, so the documented spelling is not callable; the fourteen `b2d.shape.*` routes and the two commented-out `b2d.body.*_user_data` entries the route-availability generator found are reproduced independently; `sprite.set_scale`, `profiler.get_lua_ref_count` and `sys.set_debugger_lightweight_hook` are registered with no documentation; and the seven `resource.*` rows reported unregistered are independently corroborated as `declaration-token` by the repository's own borrowed-handle classification. Run against the upstream sources of the two ingested extensions at their pinned revisions, it rediscovers the `.script_api` defects from C alone - `astar.use_zero`'s missing `type: function` sits next to the registration that contradicts it, all nine `map_id[optional]` markers are confirmed optional by `luaL_optinteger`, and eight of astar's nineteen registered functions turn out to be undocumented - and finds two the declarations hid: `astar.use_zero`'s documented-required first argument is read with `lua_toboolean`, so calling it with no arguments silently toggles to `false`, and `xmath.matrix4_scale` accepts a four-argument `(m, x, y, z)` form that its description mentions only in prose. The lane fails closed throughout: an undecidable C construct is a blocker with a code, a location and a reason; a declared type with no mapping rule and a derived type outside the Lua vocabulary are both `undecided` with the unmapped token named, so agreement and "could not tell" are never mixed; branch-dependent arity is reported undecided rather than as a false disagreement; and the two fixture extension targets, which vendor interface description and no native source, report `status: "unverifiable"` rather than letting an unchecked declaration read as agreement. This is generation and static-analysis evidence only - nothing here was compiled, linked, or run.

* **Addressed game-object transforms, and the two descriptors that were counting coverage they did not have**: `go.get_position`, `go.set_position` and `go.set_rotation` declared `String`, `Hash` and `Url` call shapes and implemented only the current-instance one, so a TypeScript component could not read or write another game object's transform and the War Battles camera had to consume a `msg.post("/camera#follow", "player_at", {x, y})` report from the player instead of sampling it. They are now one route with two lowerings, selected by argument count inside the generated value-binding dispatcher: no address keeps the direct native path through `game_object::resolveCurrent`, which validates the borrowed instance's generation, collection and identifier before any engine pointer read; an address goes through the same generated captured-Lua invoker the 70 URL/address routes already use, keeping a string a Lua string, a hash a Lua hash and a url a pushed `dmMessage::URL`. Restating that resolution natively would have duplicated semantics that depend on the *calling* instance's collection and socket, so Defold's own `ResolveInstance` still performs the `lua_gettop(L) == instance_arg` gate, `dmScript::ResolveURL(L, instance_arg, &receiver, 0x0)`, the same-collection socket check, `GetInstanceFromIdentifier` and the `Instance %s not found` refusal - each pinned as a generator source anchor, so a change upstream fails generation rather than silently changing behaviour. The setters' NaN guard runs before the address branch, so both forms refuse the same inputs at the same boundary. `msg.url(String)` failed its own universal descriptor for a separate and more general reason: `selectUniversalRoutes` derived a route's accepted arity from its primary parameter list alone, and `msg.url`'s one- and three-argument forms live only in the pinned IR's overload tokens, so the descriptor declared `0..0` and refused every argument before a backend saw it. Arity is now the union of the primary list and every declared overload, which also corrects `render.render_target`, `vmath.matrix4`, `vmath.matrix4_scale`, `vmath.quat`, `vmath.vector3` and `vmath.vector4`. Evidence is a packaged arm64-macOS engine at Defold `7f0f554` built through the local Extender, with the probe lane extended rather than hand-authored: probe arguments can now be literal address hashes and constructed URLs, a `void` expectation covers a no-result call whose effect a later probe reads back, and a `raises` expectation asserts the negative half of a contract. Against a second game object in the bootstrap collection, all nine addressed shapes execute - `go.get_position` and `go.set_position` in string, hash and url form, `go.set_rotation` in all three - the string and hash writes are read back by value from TypeScript, the url write and the rotation write are witnessed from plain Lua outside the TypeScript boundary, and `go.get_position("/deherm_no_such_instance")` fails closed into TypeScript instead of returning a default transform. The native probe-report invariant was one probe per binding, which is wrong for a route with several implemented call shapes; it now requires the dispositions to cover every binding rather than to equal it. The War Battles camera has not been switched back to direct sampling in this change, so its message workaround is now a choice rather than a limit.

* **Real third-party extension ingestion, and the four silent projection defects it killed**: Two published Defold extensions now ingest end to end from nothing but their own `.script_api` - [xMath](https://github.com/thejustinwalsh/defold-xmath) at `f1f27eff87d66e11521aff310e0522ac6cd7c5d6` (37 members, all projected) and [defold-astar](https://github.com/selimanac/defold-astar) at `1471c5445b0c0376bd23c377e8ef8d84e52b43bf` (16 members, 15 projected). A fixture under `tests/fixtures/defold-extension-ingestion/` resolves both the way Bob does, packing each into a dependency archive whose name reproduces Bob's own `sha1hex(url)-base64url(etag)` cache key, keeping the upstream GitHub top-level directory, and verifying every vendored file against a pinned sha256 before packing; only `ext.manifest` and `.script_api` are vendored, and `extensions.lock.json` lists what was deliberately left out. Executing it confirmed all four defects the ecosystem survey predicted and fixed them: YAML sequence unions (`type: [vector3, vector4]`) are alternations rather than `any` - Defold's own editor joins that sequence with `|`, which settles the question; named Defold value types resolve against `defold-value-layouts.json` instead of rendering `unknown`, with the transparent set *derived* from that generated file so an unprojected transparent type throws at load; nested fields spelled `members:` are read with the editor's own `(or parameters members)` precedence; and, the one that mattered, none of it degrades silently any more. An unprojectable shape is now a `{ kind: "unprojectable", code }` IR node whose member is `disposition: "blocked"`, emitted as `readonly name: never` with a `/** blocked: site=code */` comment and a throwing `never` getter so it cannot reach the bridge at runtime either; `bindings.ir.json` enumerates every blocker with a stable `script:<module>.<member>#<site>` id, `manifest.json` carries the coverage, and `deherm generate` prints the histogram. Ingestion then found three defects nobody predicted, all of them properties of how the ecosystem actually writes these files: `astar.use_zero` declares `parameters:` but no `type: function` and was silently becoming a *value* typed `unknown` - it is now the single blocker in either extension, and `type: function` upstream fixes it; nine of astar's eleven functions spell optionality as a trailing `map_id[optional]` name marker, which is neither `optional: true` nor the editor's leading-bracket form, and was being mangled into `mapIdOptional` while staying required - it is now decoded with the spelling recorded as `nameSpelling` in the IR, while any other bracketed marker blocks; and `DIRECTION_FOUR` was camel-casing to `dIRECTIONFOUR`, a lossy transform that could collide, so SCREAMING_SNAKE members keep their exact spelling as the core SDK already does. A one-entry `returns:` sequence is now one return value rather than a 1-tuple. Separately, discovery no longer answers silence when a resolved dependency ships no `ext.manifest`: it keeps the archive's full entry listing while decompressing only extension files, so Druid-shaped Lua-only libraries - 43 of the 61 most-starred portal assets - are reported by archive, file count, and Lua-module count in the inventory, `deherm extensions`, and `deherm doctor`. defold-astar's licence is unresolved and recorded as three separate facts rather than collapsed: no LICENSE file in the tree and a 404 from GitHub's licence API, an asset-portal claim of "MIT License", and vendored zlib-licensed MicroPather; asking the author to add a LICENSE file would resolve it. This is generation evidence only - both extensions' declarations type-check together with an authored consumer script, and a `@ts-expect-error` proves the blocked member is uncallable - but neither extension has been built by Extender, linked, run, or adopted into War Battles.
* **A scrolling world, a following camera, an explicit scale policy, and the teardown defect that blocked `final`**: `msg.post` from a component's `final()` failed with `Structured Lua call has no captured Defold instance` because `dmEngine::Delete` dispatches `EXTENSION_EVENT_ID_ENGINE_DELETE` *before* it releases the main collection and runs `DeleteCollections`, and the extension's handler detached the captured Lua script instances there; every component `final` afterwards had nothing to bind against. `OnEventExtension` now finalizes only the bootstrap attachment - whose game-object instance the collection teardown is about to free, so it genuinely must happen at that event - and defers `DetachCapturedLuaInstances` to `FinalizeExtension`, which the engine runs after `DeleteCollections` while the Lua state is still alive. Reproduced and then confirmed gone on a packaged arm64-macOS engine driven to a real graceful shutdown by `POST /post/@system/exit` against the engine service, which is the only way to reach `final` without a keyboard.

  On top of that, War Battles moved off its single fixed screen. `main/tutorial-world.tilemap` is 120x90 tiles (1920x1440 px), three screens wide and four tall, generated from a fixed seed by `examples/war-battles-online/tools/generate-world-tilemap.mjs` out of the art the tutorial already ships - the same four ground tiles at their measured frequencies and the same 4x2 prop at its measured density - with the authored 51x49 map copied in verbatim at tile offset 34,20 and `level.go` repositioned so the player spawn, the first tank, and the demonstration shot keep the world coordinates they had. The scale policy is deliberate and integer at every step: the reference display stays 1280x720, and a built-in `camera` component with `orthographic_projection`, `ORTHO_MODE_FIXED` and `orthographic_zoom = 2` yields exactly 640x360 world units of view, because the engine builds the frustum as `window_width / display_scale / zoom`; one world pixel is two logical and four physical pixels on a 2x display whether `high_dpi` is on or off. The rejected alternatives are recorded with it: the tutorial's stretch projection is what made 16 px art read small, lowering `display.width`/`height` would shrink the *window* because Defold's display size is both, and `use_fixed_fit_projection` picks a non-integer zoom for any window that is not an exact multiple. `main/camera.script.ts` reads `orthographic_zoom` back off the active render camera and divides the reference display size by it, so the clamp rectangle cannot drift from the projection; it smooths toward the target exponentially, adds velocity-derived look-ahead capped at 56 px and eased back to zero at rest, clamps inside the world rectangle shrunk by the half view, collapses an axis narrower than the view to its centre, and snaps the view origin to whole world pixels. No third-party extension and no hand-rolled view matrix: Defold 1.14's built-in render script already binds an enabled camera component through `camera.get_cameras()`/`render.set_camera` and draws the `gui` predicate through its own screen-space projection, so the score node needed no change at all.

  The stage exercised the camera and render-context routes it was meant to and found the gap it was meant to find. `camera.get_cameras()` and `camera.get_orthographic_zoom(url)` both execute from a game-object component and report `cameras=1`, `zoom=2.00`. World-space addressing does not: `go.get_position`, `go.set_position` and `go.set_rotation` each declare `String`, `Hash` and `Url` call shapes in `defold-script-value-bindings.json` and list only the current-instance shape as implemented, `msg.url(String)` fails its universal descriptor, and `msg.post` implements only `[String, String]` and `[String, String, Table]` of its eighteen declared shapes. A component still cannot read or write another game object's transform. The camera therefore consumes a `msg.post("/camera#follow", "player_at", {x, y})` report from the player rather than sampling it, which is the shape of the gap, not a fix for it. One unrelated blocker was fixed to get here: the `hash-literal` ttsc plugin reported a content hash but no realpath for an explicitly configured `resourceSymbols` file, so `@ttsc/unplugin` refused every transform generation with `host/realpath-proof-missing` and no War Battles bundle could be built at all.

  Engine stdout on a 16-second packaged run, zero `ERROR` and zero `WARNING` lines: `camera-init:zoom=2.00:view=640x360:cameras=1`, `camera-bounds:x=[8.0,1288.0]:y=[-172.0,908.0]`, the untouched tutorial chain (`rocket-init`, `player-fire`, `rocket-hit`, `score:100`, `rocket-explosion-done`), then the view tracking east through 560 -> 759 -> 947 -> 1125 with 44-53 px of look-ahead before pinning at `clamped=x`, turning north and pinning at `clamped=xy` on 908, and the player stopping on its own bounds at `1592.0:1072.0`. Pixel output is not claimed: nothing in this environment can take a screenshot, and no key event was injected, so `on_input` remains unclaimed for this port.

* **Measured binding-transport overhead**: The project had no measured figure for what the Lua bridge costs, so one was built rather than estimated. `DEHERM_PROFILE` is a CMake option, OFF by default, that turns on generated timing spans at every binding transport boundary; it mirrors Defold's `DM_PROFILE` discipline (`profile.h:112`) but is deliberately independent of `NDEBUG`, because Defold's profiler is unconditionally null in a release build and therefore cannot measure a shipping configuration. Nothing is instrumented by hand: `generate-script-handle-lowering.mjs`, `generate-dmsdk-borrowed-handle-bindings.mjs` and `generate-script-universal-value-bindings.mjs` each emit one uniform span at their dispatcher plus per-route identity and interned contract-shape tables, all inside `#if DEHERM_PROFILE_ENABLED`, so cost is attributable per route, per contract shape and per transport across 407 lua-stack routes over 151 shapes, 82 c-abi-native bindings over 15, and 915 typed-native operations over 45. Samples land in a preallocated 8,192-record single-producer ring of the telemetry decision's exact 32-byte layout under a new `transport span` kind whose `value_a` carries elapsed nanoseconds; a full ring increments `dropped` and never allocates, verified at 10,191,817 drops with no failure. Spans also reach `DM_PROFILE_DYN` wherever a profiler exists to receive them. Compile-out is proved, not asserted: `pnpm test:profile-compile-out` builds the same target twice and reads both artifacts with `nm -C` and `strings`, requiring eleven telemetry markers absent with the switch off and present with it on so the proof cannot pass vacuously (522,696 vs 624,296 bytes). The measurement, on Apple M4 / macOS 26.5.2 / clang 21 / Release, 20k warm-up then best-of-9 x 100k calls, one route per arity shape: the generated lua-stack transport costs **284-292 ns per call over calling the identical Lua function directly**. That decomposes into ~212 ns of `lua_cpcall` - the pinned Lua 5.1 sources compile as C with `LUA_ANSI`, so `LUAI_TRY` is `setjmp` (`luaconf.h:624`), which saves the signal mask on macOS - and **72-80 ns that deherm actually owns**: validation, the profile gate, codecs, scratch marks and stack restoration. `c-abi-native` measured 4.0 ns over a stub provider. Instrumentation itself costs 26-31 ns per span. The run also surfaced a defect nobody had measured: the `typed-native` extern_c C ABI costs **725 ns per call with a backend that does nothing**, because the generated dispatcher value-initialises 53,472 bytes of fixed per-call frame scratch every call - allocation-free by the memory policy's definition, but not cheap, and the policy says nothing about zeroing 52 KiB of stack per dispatch. Boundaries: host-harness figures over stub providers against the pinned Lua 5.1 build, not LuaJIT as the engine ships; the JSI leg is not included, these figures start at the C ABI; and no figure here has been observed inside a running Defold engine. The record format is shaped for the headless in-process harness to consume.
* **Runtime log harvesting into a deduplicated bug pool**: `deherm dev` already wrote every engine, Bob, and dev-loop line to `<project>/.deherm/dev/session.log` and nothing read it; the log is truncated at the start of every session and the packaged transcript survived only as a SHA-256 digest. `REJECTED_DIAGNOSTICS` moved out of the War Battles packaged harness into `packages/cli/src/dev/runtime-diagnostics.mjs`, so the packaged gate, the development loop, and a new harvester share one definition of what counts as a defect; the gate keeps its declaration-order whole-transcript scan while per-line classification walks a specificity order, because `error-severity` matches almost every line once something has already failed. The harvester groups an opening diagnostic with its stack frames, keys entries by a signature normalized free of timestamps, pids, ports, generations, digests, absolute directory prefixes, and line/column offsets, resolves the authored `file:line` a trace names rather than the generated bundle offset, caps stored occurrences per signature while keeping true counts, and pools an unrecognised ERROR line as `unclassified` rather than dropping it. Re-harvesting is idempotent. `deherm bugs` prints the pool, `deherm dev` appends to it as it runs, and the packaged harness harvests its transcript on success and failure without changing the gate outcome. Against the recorded 2026-09-18 session the pool yields four signatures including both defects found by hand: `msg.post` from a component's `final()` failing with `Structured Lua call has no captured Defold instance` at `main/player.script:32`, and a repeated `build-failed` whose recorded trigger is `["README.md", "README.md.tmp.<pid>.<digest>"]`. That second one is fixed here: `createWatchPathFilter` now drops every atomic-write scratch name and the dev session filters documentation-only batches out before requesting a TypeScript or Defold build, so prose edits and already-renamed temp files can no longer inflict a build failure. The pool is behavioural evidence about déherm during runs - not conformance evidence, and no completion-matrix row may be promoted from it.
* **Compile-time Defold resource names**: A literal name passed to a binding is now resolved against the project's own resources instead of failing as a black screen in a packaged engine. Nothing in the lane is an allowlist. The declaration schema is derived from pinned upstream sources: bob's `@ProtoParams(srcClass)`/`@BuilderParams(inExts)` pairs bind an extension to the message its text resources parse as, and a declaration site is a repeated sub-message field whose element carries an identity string field - a non-`(resource)`, non-`(runtime_only)` string named `id` or `name`, or the element's only string field, which is how `key_trigger { action: "fire" }` is recognized without naming input bindings anywhere. Sites sharing a trailing CamelCase word merge, so `components`/`embedded_components` and `instances`/`embedded_instances`/`collection_instances` are single addressable spaces; a site reached through another declaration site is nested and never becomes a namespace, which is what keeps `components[].properties[]` out of the table so `go.set(url, "position")` is never judged against declared script properties. That yields 30 namespaces over 18 resource kinds with zero blockers. A new `resourceNamespace` field on the binding IR's name-shaped parameters is derived from the pinned documentation the same way: the value shape says name or address, the documented noun selects the namespace kind - the parameter identifier alone suffices, prose only when it also pairs the kind with an identity word, which separates `gui.get_node`'s "id of the node" from `gui.new_text_node`'s "node text" - and the module's own resource or a sibling address parameter selects the resource. A namespace a declaring route can extend at runtime is excluded by the API's own evidence: `gui.new_texture` introduces a texture id, so `gui:texture` is open and `gui.set_texture` resolves nothing. 24 parameters resolve, 92 are addresses, 139 carry explicit unresolved reasons. `deherm generate` now writes `.deherm/generated/resource-symbols.json` - declared names with source lines, game-object component bindings, collection instances, and each component's attachment, found by the single resource referencing its proxy path - and the ttsc plugin resolves literals against it in the same checker position that lowers hash literals. `gui.getNode` resolves against the one `.gui` scene whose `script` names the component's proxy; `msg.post("#c")` within the owning game object and `"/i"` within its collection; a sprite animation against the atlas bound to the addressed component. The fail-open boundary is the design, not a caveat: no table, no attachment, no literal, a socket-qualified or bare relative address, or an addressed component with no single bound resource all produce silence, and a fixture whose names are computed, templated, or read from state compiles untouched. Findings still ride the linked-plugin apply channel rather than `ast.Diagnostic` values, no language-service completion exists yet, and the two new generators are `--check`-deterministic but not yet in the script clean-room graph.
* **Declarative operator console**: Rebuilt `deherm dev`'s TUI from 492 lines of static `ui.text` in a fixed grid into TSX components over `@rezi-ui/jsx`, loaded through an esbuild module hook so the published package keeps its single-step install. Every panel now wraps one focusable Rezi widget, which makes the focus ring, Tab/Shift-Tab traversal, click-to-focus, wheel scrolling, table row selection, and the draggable edit-loop/targets divider the framework's rather than hand-written. Overlays sit on a real layer stack and `Escape` pops exactly one. `keymap.mjs` is the single source of truth: the footer, the fuzzy command palette, and the `?` help overlay are projections of the same table that registers the bindings, and a key the runtime routes rather than the console is declared with its router instead of a handler, so help cannot advertise a binding that does not exist. Rezi's chord trie holds one binding per sequence and falls through when a `when` guard rejects, so panel-scoped keys like `up` scroll the log panel only while it holds focus and otherwise reach the focused table's row navigation. The five keys that previously fell through to `${intent.type} panel is staged but not implemented` are gone: Targets is a table of generation, fingerprint, phase, and telemetry with drill-in; Generations is the build timeline with bytes, module delta, duration, and activation outcome; the palette and help are generated from the keymap. Log and table selection copy over OSC 52 through the backend's raw-write marker so copy works across SSH, with a local `pbcopy`/`clip`/`wl-copy`/`xclip` fallback and no success reported unless a transport accepted it; log selection is the one deliberately imperative view, because `LogsConsole` has no selection model, and it keeps windowing in a `VirtualList` while hand-writing only the caret arithmetic and highlighted rows. Instances deliberately ships a "requires runtime instance channel" empty state rather than inferred rows: the engine's 1 Hz `DEHERM_EVENT telemetry` carries counts, never identities, and adding identities is a protocol change owned elsewhere. Fixed a real defect found on the way: `formatBytes` chose its unit from the signed value, so a megabyte-scale bundle shrink printed as a raw byte count. Evidence is deterministic renderer and lifecycle tests at 80x24, 120x30, and 150x48 plus a seeded fuzz over the selection caret; no PTY run was recorded, so mouse reporting, OSC 52 acceptance, and divider dragging remain unobserved on a real terminal.
* **Headless in-process Defold conformance**: Binding conformance now has a real-engine instrument. `native/headless_conformance_driver.cpp` links the déherm extension against the pinned Defold SDK archives with the null graphics/sound/hid/platform backends that Bob's `headless` variant selects, owns `main` and `dmExportedSymbols`, and steps `dmEngineCreate`/`dmEngineUpdate`/`dmEngineDestroy` per case with its own tick budget - the pattern Defold's own `engine/src/test/test_engine.cpp` uses, with each case selected by `--config=bootstrap.main_collection=...` and each verdict returned through `sys.exit` and `dmEngineGetResult`. Everything above the driver is generated from the pinned IR by `scripts/generate-headless-conformance.mjs`: the canonical lowering plan's 926 script routes intern to 82 contracts, and the generator emits one minimal collection, game object, collection proxy and Lua fixture plus one TypeScript module per *contract*, never per route. Three properties are selected by the contract record itself - `result-arity` always, `scratch-reuse` when the scratch token is `caller-owned-bounded-reentrant-scratch`, and `error-model` when the error token is `status-return-and-target-exception`. Against Defold `7f0f554` on arm64 macOS the harness observed 15 contracts, faulted on 1, mismatched on 0, and recorded 66 as unreachable with machine-readable blockers; 27 routes ran, yielding 13 `result-arity:observed`, 13 `result-arity:observed-as-target-exception`, 26 `scratch-reuse:observed` and 16 `error-model:observed`. A refused synthesized argument is recorded as a target exception, which is evidence the error model holds rather than a conformance failure. The run found a genuine engine defect that no host harness could: `script:b2d.get_world` segfaults inside `dmGameSystem::B2D_GetWorld` when reached from a collection with no physics world through the generated captured-Lua handle router, and the driver resumes its remaining cases after the fault rather than losing them. The unreachable set is itself the deliverable: 34 contracts/402 routes need a physics handle fixture (`b2Body`, `b2World`, `b2Joint`, `b2Shape`, `b2Chain`, `btRigidBody`, `btCollisionObject`, `btTypedConstraint`, `btDiscreteDynamicsWorld`), 19 contracts/124 routes need a GUI scene, render script, window or network fixture, 10 contracts are destructive under the shared execution policy, and 5 need multi-result shape modelling. This is runtime evidence only; it promotes no generation, compilation or linkage claim, and claims nothing for a contract recorded as unreachable, blocked or faulted. The `*.script.ts` / `*.gui.ts` component-proxy transport remains a separate, unclaimed lane.
* **War Battles is the tutorial again, and two component-provider defects fell out of it**: `examples/war-battles-online/defold` no longer draws its game as 264 GUI box nodes over a hidden tilemap. It is now a port of the Defold War Battles tutorial built from ordinary game objects - a tilemap level, a player with a sprite and a rocket factory, `rocket.go`/`tank.go` with kinematic collision groups `rockets`/`tanks`, and one GUI score text node - authored as `main/player.script.ts`, `main/rocket.script.ts`, and `main/ui.gui.ts`. The presentation mockup is retained unbuilt under `defold/reference/`. Attaching the first real game-object component to a packaged engine exposed two defects in the native provider, both fixed: `component_hermes_backend.cpp` read editor properties with `lua_rawget` even though Defold hands a component a userdata `self` whose metatable resolves declared properties, which missed every property and crashed LuaJIT; and generated current-instance thunks (`go.get_position`, `go.set_position`, `go.set_rotation`) resolved against a game-object context that only the legacy bootstrap attachment ever pushed, so every such call from a component failed closed with `No active game-object context`. `active_game_object_context.hpp` now carries an installable `CurrentInstanceApi`, `extension.cpp` installs a resolver that borrows the game object Defold is currently dispatching, and the component backend publishes it for the duration of a game-object dispatch. A pinned-Extender arm64-macOS engine then ran the whole tutorial loop with no rejected diagnostic: GUI node resolution, `go.get_position`, `factory.create` carrying a typed `dir` vector3 into the spawned component, `collision_response` across the two groups, `go.delete` of the reported `other_id`, a cross-context `add_score` message, the once-forward explosion and its `animation_done`, and 179.9 px of `go.set_position` movement across frames. No screenshot was taken, so pixel output is not claimed; no key event was injected, so `on_input` is not claimed for this port.

* **Transparent Defold value records on the typed-native transport**: The Static Hermes transport no longer rejects every route that mentions a Defold value. A new generator derives the fixed layouts of `vector3`, `vector4`, `quaternion`, `matrix4`, `hash`, and `url` from the pinned dmSDK headers - tuple arity, `Always size of 4 float32`, `Implemented as 4 x Vector4`, `Column major`, the `dmhash_t` typedef chain, and the four 64-bit `dmMessage::URL` fields - and classifies the thirteen remaining engine-owned value names as opaque with machine-readable reasons; an unclassified name fails generation. The typed frame gained caller-owned input float and URL arenas, generated `push_matrix4`/`push_url` entry points, bounds-checked element and URL-lane readers, and `DehermStaticMatrix4`/`DehermStaticUrl` on the sound-typed side, all sized from the layout report rather than literals. The canonical plan's typed-native gate became structural - no Lua closure, no retained Lua/engine handle, and every Defold value type transparent - which grew `runtimes.hermes.typedNativeShare` from 138 to 325 of the 913 routes the runtime reaches; blocked routes now carry exact `shape-kind:` and `value-type:` blockers. Thirteen of the fifteen War Battles APIs are now typed-native, `gui.get_node`/`gui.set_text` remaining blocked on `value-type:node`. `defold-hermes-static-runner` compiles, links, and round-trips a column-major Matrix4, a four-lane URL, an exact `dmhash_t`, and a float32 Vector3 with exact checksums; this is transport harness evidence only, not packaged Defold conformance for the 325 routes.
* **Generated script recording engine**: Added a generated null/observer Defold that replaces the engine under the real `ScriptBridgeApi` seam. One generator emits an interned route/shape/contract table, a provider that asserts each incoming call against its declared contract and synthesises a declared-shape result, a driver that replays every route through the real binding stack, a JavaScript driver for the JSI transport, and a contract-derived expected trace; there is no hand-authored per-route code. All 915 callable routes run over three transports - 865 on `jsi` through a real Hermes runtime and the real generated JSI bridge, 890 on `direct-memory` through the exported universal wire, 861 on `typed-native` through the Static Hermes frame - with zero contract violations, zero expectation divergences, and zero cross-transport divergences. `lua-stack` is declared undrivable because Lua sits below the recorded seam. Every skip carries a machine-readable reason: 23 callback-argument routes, two blocked closure-result routes, 25 `jsi` routes with no recorded handle source (the generated handle fixpoint reaches 14 of 15 kinds), and 29 `typed-native` routes blocked by the Static frame's missing URL/Matrix4 argument pushes. The first run found that two empty result tables sharing the scratch cursor alias to one address and are rejected by the universal encoder's pointer-identity cycle rule; the provider now claims a slot per table. Trace records are keyed by the canonical lowering plan's interned contract index so a later real-engine differential can diff per contract. This is contract-agreement evidence inside deherm only - explicitly not Defold engine conformance, and no completion-matrix row may be promoted from it.
* **Idiomatic Defold global namespace**: The deterministic script SDK projection now publishes Defold's raw global Lua functions as `defold.hash`, `defold.hashToHex`, and `defold.pprint` instead of the source-file-derived `builtins` namespace. Raw Lua module paths, stable IDs, runtime lookups, and historical evidence retain `builtins`; generated public types, modules, probes, package smoke consumers, and War Battles fixtures use `defold`. Generation fails on projected root collisions, and no pre-release compatibility alias is retained.
* **Fingerprint-bound HMR acknowledgement**: The development bundle's exact SHA-256 now crosses the runtime boundary. A native candidate reports a structured activation event only after evaluation, initialization, and atomic commit; rejection has a distinct event. The CLI parses engine output, joins the fingerprint to the exact compiler generation, ignores superseded acknowledgements, and keeps the TUI in `awaiting-activation` after transport HTTP 200. The target panel shows compiler generation, Defold resource generation, Hermes runtime id, and fingerprint prefix. Reducer/parser/controller/TUI tests and all native/HTML5 extension syntax checks pass; a fresh packaged War Battles HMR run remains the runtime observation gate.
* **Class-authored TypeScript components**: Added `component(Class)` beside the existing `defineComponent({...})` form. The TypeScript 7 AST generator validates context-specific base classes, zero-argument construction, static literal editor properties, and prototype lifecycle methods, then lowers both forms into the identical manifest, specialization, registry, Lua proxy, and native runtime ABI. The SDK creates one class instance per attachment, copies editor properties before `init`, binds lifecycle `this`, stores the instance non-enumerably, and retains its fields while hot reload rebinds new prototype methods. Focused generated, type-check, executable adapter/HMR, registry-bundle, War fixture, and project freshness checks pass; packaged-engine class authoring remains a separate observation gate.
* **Variable results and rooted Lua closures**: Generated universal operations now carry minimum/maximum Lua result arity derived from trailing optional returns. Dynamic Hermes roots returned Lua functions as owning JSI host functions and proves `socket.newtry`, `socket.protect`, callback multi-results, tagged protected errors, finalizer capture, context restoration, and teardown under the real Hermes/Lua and sanitizer harnesses. Native/browser SDK tuple boundaries pad omitted trailing results, while browser, raw Lua-stack transport, and Static Hermes retain the exact `higher-order-lua-closure-result-transport-unavailable` blocker for the two closure-return routes.
* **Sound-typed Static Hermes universal frame**: Replaced the raw pointer-only universal declaration with a generated strict typed value model and a reentrant fixed-capacity native frame materializer. The Static Hermes runner executes a recursive scalar/string/array/record/hash-handle/vector graph end to end. The canonical plan emits 138 routes whose complete recursive shapes exclude callbacks, handles, and Defold values; broader handle/Defold-value routes remain gated even though representative native frame codecs pass. The warmed native path remains allocation-free. Separating Static scratch bounds from the portable ABI reduced its configurable default TLS reserve from eight 64-KiB-string frames (1,522,176 bytes) to four 16-KiB-string frames (367,872 bytes), with bounded exhaustion and reentrancy still tested.
* **Cross-target release-family emission**: Updated the keyed release emitter and its gates to consume the newly authorized Static Hermes and browser/Wasm rows instead of preserving their obsolete zero-route expectation. Reachable family registries, target gates, and CMake source lists now compile for Dynamic Hermes, Static Hermes, and browser/Wasm; packaged Static/HTML5 dead-code retention remains a separate link-and-artifact proof.
* **Universal script composition and browser callback provider**: Removed the accounting/projection/universal generation cycle by extracting one dependency-free selector, so a blank clean room regenerates all 926 routes in a single forward pass. All 915 callable non-intrinsic routes retain a bounded recursive fallback, specialized lanes compose as at most one preferred overlay, and competing specialized lanes now fail closed even when a fallback exists. At this checkpoint Dynamic Hermes, Lua, and the HTML5 direct-memory provider emitted the same 911 profile-available routes. A fixed-capacity generational browser trampoline promoted the 23 lifecycle-ledger routes that are retained engine callbacks; native and JavaScript harnesses cover direct memory, nested invocation, errors, stale tokens, cleanup, and zero warmed C++ allocations. The later variable-result/rooted-closure entry above promotes `socket.newtry`/`socket.protect` on Dynamic Hermes only; browser and raw Lua-stack transport remain at 911. Packaged HTML5 execution of the wider provider remains an explicit gate. The separate Static Hermes entry records the generated typed value marshaller and its narrower 138-route promotion.
* **Callback teardown and borrowed-handle hardening**: Dynamic callback roots now invalidate their JSI functions before Hermes destruction, so retained Lua closures fail closed and collect safely afterward. Callback userdata arguments use a fixed borrowed-root ledger with deterministic success/error cleanup; browser wrappers are non-owning, Wasm token parts normalize to u32, and Lua dispatch checks the generated registry-eligibility ledger. The browser trampoline resolves Matrix4/URL arguments and results through the caller's arenas, rewinds result allocations after consumption, and proves full descriptor-pool exhaustion/reuse without warmed C++ allocation. Shared structured-table lowering rejects non-finite numeric keys before unprotected `lua_settable`, and PUC Lua stack capacity is checked before universal calls.
* **Universal dmSDK recipes**: Generated deterministic usage-materialization recipes for all 1,361 dmSDK runtime declarations across direct functions, templates, constructors, members, and destructors. All declarations have C ABI, Dynamic Hermes, Static Hermes, browser direct-memory, and TypeScript projections; 148 prefer specialized lanes and 1,213 retain the generic materializer. A mixed pinned-header selection compiles, links, executes, and completes 100,000 warmed calls with zero observed C++ allocations, without claiming that every engine symbol has linked or run.
* **Project dmSDK materialization**: Added `deherm materialize-dmsdk`, which consumes a versioned usage document and writes a deterministic usage-pruned native provider plus a hash-bound report. Its check mode detects stale generated outputs; the project manifest now ships the complete script/dmSDK universal catalogs and reports target lowering matrices instead of the obsolete pre-universal implemented/pending counts.
* **Private Lua bridge namespace**: Moved bootstrap and generated component-proxy calls from the public-looking `defold_hermes` global to `_deherm_`. The private module name is generated into the native capability contract and shared by bootstrap registration, component-provider installation, proxy manifests, tests, and examples; `deherm` remains reserved for a future intentional Lua compatibility API.
* **Workspace/public package identity split**: Renamed every private pnpm workspace package to `@deherm/*`, retained `@ts-defold/deherm` as the single npm-facing artifact, mapped internal identities to canonical raw sources in the root TypeScript configuration, and reserved `@deherm/project` for the generated context-filtered consumer SDK.
* **Caller-owned dmSDK scalar outputs**: Mechanically partitioned all 79 `scratch-out-parameters` declarations without symbol allowlists, generated seven scalar/enum output adapters across C ABI, Dynamic Hermes, Static Hermes, browser direct memory, and TypeScript, and retained row-local blockers for the other 72. Pinned headers compile every promoted signature; fake-provider ASan/UBSan, failure-zeroing, reentrancy, and 100,000-call warmed tests pass with zero observed generated-glue allocations. Real dmSDK linkage, browser exports, and packaged-engine execution remain explicitly unverified.
* **Context-typed TypeScript resources**: Added one generated suffix/context contract for `*.script.ts`→`.script`, `*.gui.ts`→`.gui_script`, `*.render.ts`→`.render_script`, and ordinary shared `*.ts`. The proxy generator records context/lifecycle/teardown metadata, reconciles only ownership-matching stale proxies, rejects unsafe overwrites and suffix collisions, validates GUI/render callback tables against pinned Defold source, and rejects render-only `final`/`onInput` hooks that Defold never calls. Project generation projects all 926 script routes into four context-filtered SDK entrypoints and TypeScript project references; `deherm typecheck` compiles all four and negative fixtures reject GUI/render/cross-suffix and raw-SDK alias bypasses. The remaining 347 unresolved context contracts are explicitly provisional. A generated native capability gate now installs all six proxy Lua names and deterministically rejects them, with zero executable methods claimed until component registration, pooled instances, reentrant context selection, property codecs, and bounded message/input codecs exist.
* **Profile-safe borrowed-handle router**: Generated all 407 selected handle descriptors with a 343-route adapter union partitioned by six exact source-derived engine profiles (8–318 executable routes per profile). Runtime initialization now validates the full schema/revision/profile/capability/count/route-set/catalog handshake before Lua lookup; there is no default profile. Lua 5.1 protected trampolines cover traversal, instance changes, calls, conversion/rooting, and restoration, with seven injected-error recovery stages, sanitizer coverage, and warmed allocation checks. Dynamic-Hermes host objects expose readonly generational identity, semantic kind, enumeration, and idempotent disposal. Evidence remains zero for packaged-engine, promoted JSI, Static-Hermes, and browser execution.
* **Private dmSDK C-string/value staging**: Mechanically selected 20 declarations, generated 14 exact C-string/value candidate adapters, and recorded six semantic blockers for restricted string domains, borrowed reverse-hash lifetime, and profiler logical context. The candidates remain private, unregistered, and unlinked from production while compile, Release, sanitizer, overlap, fixed-width ABI, range, clean-room, and canonical-plan-join tests validate the staging path without claiming public runtime support.
* **Canonical cross-target lowering plan**: Added one data-oriented compiler plan for all 2,287 API units and all 11,435 TypeScript, dynamic-Hermes, Static-Hermes, Lua-stack, and browser/Wasm dispositions. Repeated effect contracts, marshalling programs, and token/blocker sets are interned without collapsing dmSDK's composite ownership/lifetime/thread data; identity-selected semantic policies are forbidden. A separate final-build planner now tree-shakes exact reachable/profile-compatible units without regenerating the API catalog when game code changes and is joined to real bundler usage by `build:release-plan`. Content-keyed ensure skips unchanged multi-megabyte output reads and writes, while read-only repository and project verification commands recompute the plan and validate it against declared inputs, installed package authority, generated manifest, and lock.
* **Unified binding projection**: Added deterministic compositional projection IR for all 926 script routes and all 1,361 dmSDK runtime declarations, with generation kept separate from compile/link/runtime evidence. Source-derived profile parsing now infers legacy/v3 and Bullet availability from Defold manifests, covers all 455 routes in the audited registration groups, and proves two documented v3 functions are commented out of Lua registration. Every dmSDK declaration is mechanically projected with zero gaps; executable lowering is tracked separately as 45 generated adapters, 96 policy-gated adapters, and 1,220 pending lowerings. Isolated clean-room regeneration owns 67 script plus 61 dmSDK artifacts.
* **Bounded dmSDK buffer hashes**: Generated exact byte-span C ABIs and dispatch for `dmHashBuffer32`/`dmHashBuffer64`, including embedded-NUL behavior, packaged-library parity, C11 headers, invalid-bound rejection, and 100,000 warmed calls with zero observed C++ `operator new`; the arena ledger is now 12/79 generated and 67 explicitly blocked, with 1,316 dmSDK declarations remaining.
* **Borrowed-handle semantic correction**: Split two child-index destruction routes from five self-underlying invalidators and generated `hostHandleEffect: preserve` for both. Defold keeps userdata observable so parent bodies remain usable and `is_valid` can report false after self destruction. The 206 Box2D rows are also recorded as a v2/v3 documentation union requiring app-manifest/profile-aware generation before executable promotion.
* **Fixed-record runtime canary**: Installed generated captured-Lua and JSI decoding for `image.get_astc_header`, `b2d.get_version`, and `bullet3d.get_version` with caller-owned table/string scratch, exact field schemas, malformed-result rejection, and zero warmed C++ allocations. They remain outside central executable accounting until the schema/accounting dependency cycle is removed and dynamic-Hermes E2E is observed.
* **Captured-Lua route promotion**: Installed 16 generated game-object-context value-tail and eight finite overload routes in the shared adapter, proved every executable descriptor through pinned Lua 5.1, reentrancy/stale/exhaustion behavior, dynamic Hermes JSI calls, sanitizers, and a successful local Bob/Extender bundle; accounting is now 286 executable, three separate-module, and 637 pending routes. Adversarial review reproduced that four GUI and four render calls require different Defold instance kinds; generation now records those contexts and dispatch fails closed before the backend.
* **Lua-table generator ledger**: Partitioned all 148 pending Lua-table routes into three exact flat-record candidates and 145 deterministic blockers, then source-pinned the copied-value and opaque/nested blocker buckets.
* **Bounded dmSDK spans**: Added four fixed digests, two strict Base64 calls, two ASTC probes, and two XTEA calls with capacity/bounds checks, packaged-SDK behavior gates, C-ABI regressions, and clean-room ownership; 1,318 dmSDK declarations remain without generated adapters.
* **Generator ownership and adapter integration**: Central registries now drive both script and dmSDK lowering pipelines. A clean room reconstructs 49 script artifacts for all 926 routes and 27 dmSDK artifacts for all 1,361 runtime declarations from pinned inputs, rejecting unowned generated files and comparing every output byte-for-byte. The generated JSI installer and SDK barrel now expose 26 scalar plus seven enum-value dmSDK adapters; the host runner links explicit test-only stubs, while extension syntax compiles the real wrappers against the packaged SDK. This is compilation/linkage evidence, not packaged-engine observation.
* **URL and callback transport foundations**: Promoted 70 URL/address routes to generated dynamic-Hermes transport using exact four-lane `dmMessage::URL` storage, explicit JS branding, context-preserving string/hash shorthand, a reentrant fixed-capacity arena, and real Lua 5.1 adapter tests with zero warmed C++ allocations. Separately generated source-pinned lifecycle metadata for all 25 callback routes: 23 fit the fixed-capacity owner/thread/generation registry and two higher-order closures remain blocked. No callback route is counted executable before its engine adapter and payload codec exist.
* **Evidence-boundary hardening**: Reproduced that standalone accounting accepted semantically tampered URL rows and that dynamic-value generation accepted stale classifier revision/hash metadata. Accounting now regenerates canonical URL semantics from pinned inputs before promotion; the dynamic generator validates revisions, hashes, counts, unique identities, and source metadata. Generated inventory documents no longer embed mutable runtime counts and instead point to SHA-bound accounting ledgers.
* **Generated ambiguity tails**: The initial shape-only partition classified 24 of the remaining 26 Defold-value routes as captured-Lua candidates and two as codec blockers. A later exact-instance audit narrowed that executable set to 16 and generated eight GUI/render context blockers. The 20-route overload-dispatch tail partitions into eight finite `vmath` call-shape candidates and 12 structured/handle/context blockers. Both produce bounded static dispatch tables and fail closed without an injected backend. The dmSDK named-scalar tranche was also reviewed: all 21 declarations require engine, thread/TLS, or profiler-property provenance capabilities and therefore export no callable surface.
* **Generated fixed tuples and Matrix4**: Added generated lowering for 24 fixed multi-result routes and 14 Matrix4 `vmath` routes. Tuple lowering validates exact Lua stack-delta arity, positional codecs, nil positions, borrowed userdata, and copy-before-stack-restore; eight routes are publicly reachable while 16 Bullet routes remain blocked on generated handle producers. Matrix4 uses an aligned 16-float column-major frame arena with generation/index validation, nested rewind, deterministic exhaustion, and no heap fallback. Native pinned-Lua, direct math, zero-warmed-allocation, ASan/UBSan, and extension syntax proofs pass. Accounting is now 192 generated stable-ID routes, three separate timer routes, and 731 pending; only the prior 32-route packaged-engine observation remains runtime-verified.
* **Static Hermes generated script slice**: Generated strict/sound Static Hermes wrappers for three scalar-result `vmath` routes and seven concrete shapes through the same stable-ID value dispatcher. Successful calls compile, link, and execute through Static Hermes with 30,000 representative native calls and zero observed C++ `new` calls. Structured aggregate returns remain explicitly excluded until generated out-storage/arena wrappers are available.
* **Exact URL codec foundation**: Added a deterministic classifier for all 70 pending URL/address routes and 73 URL-bearing parameters plus a fixed-capacity `ScriptUrlArena`. The codec retains the pinned 32-byte `dmMessage::URL` layout—socket, reserved, path, and fragment—without JavaScript-number narrowing, rejects stale/cross-runtime/cross-arena tokens, preserves string/hash shorthand for Defold context resolution, and measures zero warmed allocations. Routes remain planned until JSI, Static Hermes, browser, Lua push/copy, and packaged-engine probe routing are generated.
* **Generated fixed-POD vmath family**: Added one source-pinned selector for 11 pure `vmath` routes and 14 exact call shapes using the existing inline Number/Vector3/Vector4/Quaternion ABI. The generator preserves the two real semantic exceptions—`euler_to_quat` accepts only a vector or exactly three numbers, and `project` rejects a zero-length target—plus Defold NaN rejection, float32 narrowing, and no implicit normalization. Stable-ID lookup now uses allocation-free binary search instead of a growing linear scan. Native focused tests use Defold's exact pinned trig lookup table; packaged Defold already supplies that symbol. A fresh arm64 macOS Defold 1.14.0 bundle executed assertion-bearing probes for all 11 new routes through dynamic Hermes; a repository-confined transcript and SHA-bound observation now verify 32 total instrumented routes. HTML5 structured-value codecs remain fail-closed.
* **Generated pending-family ledgers**: Added deterministic, source-validated classifiers for all 415 pending borrowed-handle routes and all 185 pending Lua-table/fixed-tuple routes. Handles partition exactly into 367 checked consumers, 33 producers, seven invalidators, and eight declaration-only resource tokens, with 17 pinned Defold source hashes and ownership/context policies. Tables and tuples partition into 81 mechanically generatable fixed records/tuples and 104 routes requiring explicit bounds, ownership, binary, tagged-union, sequence, map, or recursive schemas. These are implementation queues, not executable or runtime evidence.
* **Expanded clean-room regeneration**: The isolated generator gate now reconstructs 28 byte-identical artifacts for all 926 script routes, including the handle and table/tuple ledgers. Current accounting is 154 generated stable-ID routes, three separate timer routes, and 769 pending. The SHA-bound runtime observation is part of the pinned evidence input; the current aggregate input fingerprint is `0f36efab748ae9ab047f7ad68046b379387ff05f0af48f25f0c7485780e08a23`.
* **Generated GUI setter family**: One source-pinned family selector now derives 39 `gui.set_*` routes and 55 call shapes from the canonical IR plus Defold's GUI registration table; `gui.set_text` remains the single explicit Lua 5.1 `%.14g` semantic exception. Script accounting is now 143 generated stable-ID routes, three separate timer routes, and 780 pending. Every one of the 53 value routes has a deterministic probe disposition, while the 39 new setters remain planned-only with no target-evidence promotion.
* **Initial clean-room script regeneration**: Added a temporary-tree gate that copies only pinned generator inputs and exact cited Defold evidence, regenerates the full 926-route script surface, rejects unexpected generated artifacts, validates inventory-to-IR-to-SDK stable IDs and accounting, and initially byte-compared 25 committed outputs. Later entries record the expanded artifact set and current fingerprint.
* **Post-generator target proofs**: A fresh native local-Extender bundle compiled, linked, executed dynamic Hermes, ran all currently instrumented scalar/value calls, finalized, and exited zero. A fresh wasm-web bundle executed in headless Chrome with the browser host, scalar calls, exact 64-bit hash, and update lifecycle; bundle fingerprint `f7000de0a6cdc4ce92c425d49ceca1954abd79ac906963b81b3de21b33deaf35` matched native and web packaged resources. A verifier regression that confused planned-only scenarios with emitted probes was reproduced, fixed with an exhaustive disposition validator, and covered by negative tests.
* **Structured bridge sanitizer gate**: Added a repository-owned Debug harness for Defold's host-supplied logging symbol and a reproducible `test:script-value-sanitize` command. Fresh macOS ASan/UBSan execution passed the generated structured-value and flat-C-ABI tests, including reentrant context restoration, stale-handle rejection, bounded transfer, exact hashes, and zero warmed C++ allocations. Apple's ASan reports LeakSanitizer as unsupported, so full leak evidence remains a separate Linux/device and ownership-counter gate.
* **Fresh HTML5 target proof**: Served the newly bundled game on scoped loopback ports and reran the checked-in CDP verifier in dedicated headless Chrome. It exited zero with `engineStarted`, browser-host registration, the generated script bridge, `DmSdkScalar`/`ExampleMath`/`Timer`, a 640×427 canvas, `init:browser`, `module:42`, update, scalar probes, and exact 64-bit hash execution. Bundle fingerprint `ccb2463eefcfe05fc8ebb083e57b37e4af1e60662a77d538deadd980c0aaf715` matched the source and Bob-staged `.dehermc`; probe fingerprint `30e0fc542abf0832c1c44defec7483412b4ff8076177de1a981ec1347dbc0c11` matched the executed probe set. The initial restricted-sandbox run failed only with loopback `EPERM`; the approved identical run passed. Scoped Chrome/server processes and profile were removed. Structured value, address, message, factory-property, and GUI-node codecs remain guarded and unpromoted.
* **Evidence-integrity hardening**: Adversarial review found and local inspection reproduced that value probes could select declared-but-unimplemented overloads and runtime observations were not bound to the current probe-set fingerprint. Probe generation now requires `implementedCallShapes`; runtime promotion requires the current input marker, exact-line or explicitly declared prefix semantics, repository-confined SHA-bound artifacts, deterministic code-point ordering, and non-empty compile/link evidence.
* **Lifecycle safety**: Pinned engine shutdown ordering proved that extension finalization previously ran after Defold freed collections. The bootstrap now has explicit Lua detach, engine-delete pre-collection finalization, generation invalidation, single-attachment enforcement, and a clean-exit evidence mode. TypeScript updates are driven by the bootstrap script's engine-supplied `dt` inside the active game-object scope instead of extension wall-clock time.
* **Browser bridge hardening**: Mirrored the native 16-frame reentrancy bound for the Emscripten stack bridge, removed BigInt literal syntax from the linked library for older parsers, expanded HTML5 syntax checks to generated value/registry units under `-fno-exceptions -fno-rtti`, and retained explicit target-status work for non-hash Defold value codecs.
* **Five-route source boundary**: Verified from pinned Defold sources that `msg.post`, `factory.create`, and `go.delete` have public dmSDK terminal paths, while exact `gui.get_node` and `gui.set_text` require a generated Lua fallback or upstream public GUI APIs. The War Battles harness records 16 fail-closed semantic assertions and promotes none until a real packaged-engine run observes them.

## 2026-09-17

* **Generated vmath Wave 1**: Added source-pinned deterministic generation for five fixed-layout `vmath` routes, caller-owned float32 POD ABI cells, branded TypeScript values, exact native/Hermes tests, zero C++ allocations across 500,000 native dispatches, and assertion-bearing real-engine probes for all five routes in the packaged Defold 1.14.0 application; Static Hermes and browser value codecs remain open.
* **Generated hash Wave 2**: Added the pinned `builtins.hash` route with an exact uint64 POD payload and branded JavaScript `bigint`, native/browser codecs, a 500,000-cycle proof that generated dispatch requests no C++ allocations after prewarming, Hermes JSI execution, and an assertion-bearing packaged Defold probe. Defold debug engines intentionally allocate once when `dmHashBuffer64` registers each previously unseen short string for reverse lookup, matching Lua `hash()`; the War Battles executable gap fell from 9 to 8 bindings.
* **GO context wave specification**: Added a source-validated machine-readable generator/proof matrix for `go.get_position`, `go.set_position`, and `go.set_rotation`; it requires a reentrant per-component context stack, shared string/hash/URL resolver, generational async re-resolution, and 13 parity/safety/allocation scenarios before any executable claim.
* **GO current-instance proof**: Generated and executed the current-instance forms of `go.get_position`, `go.set_position`, and `go.set_rotation` through dynamic Hermes and the packaged Defold 1.14.0 engine. A fixed-capacity thread-local context stack restores nested A→B→A dispatch, rejects stale attachment generations before engine-pointer reads, and performs 500,000 warmed cycles across all nine structured routes with zero generated C++ allocations; addressed string/hash/URL forms remain pending.
* **Declarative operation generator**: Replaced per-binding-ID C++ selection with six finite, source-pinned operation templates for the nine current value/handle/GO routes. Exact template parameters, IR-derived shapes/results, scoped Defold source anchors, hash implementation evidence, and scalar/value numeric-ID collision checks fail closed.
* **Exact API accounting**: Added a deterministic partition of all 926 script APIs: 99 generated stable-ID routes, three separate timer-module routes, and 824 pending routes with structured lowering reasons. A separate matrix gives every executable route a scenario while keeping planned, instrumented, and target-observed evidence distinct.
* **Telemetry protocol decision**: Selected generated protobuf/DDF batches as the native/browser/capture schema, fed by bounded fixed-size producer rings so engine hot paths do not allocate or serialize.
* **Hot reload control plane**: Reproduced Defold's editor-to-engine DDF resource-reload path, remote build-provider behavior, Lua script state semantics, and debug-only constraints; designed a typed bundle resource, transactional Hermes generation swap, editor/direct/browser transports, and a headless-first `deherm dev` controller with a staged Rezi operator console.
* **Native reload rejection/recovery**: A real Defold debug engine now rejects a generation-2 bundle that throws at the start of `init()`, executes another generation-1 update without finalizing it, and subsequently activates and updates valid generation 3. The probe also found and fixed a candidate-runtime/JSError destruction-order crash; rollback of candidate-created native side effects and long-run leak limits remain open.
* **First real Defold API proof**: Bundled and launched the pinned arm64 engine, observed generated stable-ID calls from Hermes through the live Lua state for `bit.tohex` and `sys.get_config_string`, and observed the first TypeScript update callback. The initial apparent bridge failure was a stale `game.arcd`; local Bob builds now always refresh archives and a bounded runtime harness rejects stale evidence.
* **War Battles source map**: Verified that Defold's editor pin is an intentionally empty tutorial starter, selected the current licensed Defold revision plus the completed TSDefold project as separate source authorities, recorded the byte-identical 304-file asset set, inventoried the exact API/message/property demand, and identified `.script.ts`, spawned-property, and `.gui_script.ts` proxy gates before gameplay is ported.
* **Sound Static Hermes runtime**: Compiled and linked a strict typed C ABI unit plus a `-parse-ts -typed -strict` TypeScript lifecycle unit, then executed `init`, `update`, `onMessage`, and `final` through `IHermes::evaluateSHUnit`; retained ordinary untyped AOT only as an explicit compatibility artifact.
* **Static Hermes TypeScript draft PR**: Reproduced that TS2Flow converts function-declaration return types but leaves TypeScript annotations on function expressions, arrows, and class methods; opened draft [`facebook/hermes#2188`](https://github.com/facebook/hermes/pull/2188) with the two-visitor fix and official regression coverage, while leaving generic types and separate TypedLib concerns out of scope. Meta import checks pass; the maintainer CLA remains required.
* **Polyfill contract**: Added a machine-readable React-Native-style compatibility matrix for Hermes intrinsics, Defold-backed host APIs, browser providers, build transforms, optional features, and rejected dynamic/Node facilities; strict releases fail on untyped or missing reachable providers.
* **Universal Lua value registry**: Added fixed-capacity generational roots for long-lived Lua tables, functions, userdata, Defold values, and instances, with bounded deferred release, exact stack restoration, sanitizer coverage, and zero warmed lookup/release allocator calls; hot math values remain outside the registry.
* **Generated execution frontier**: All 926 script wrappers target a stable-ID bridge; 99 routes are executable through generated scalar/value/handle/GO adapters, three timer operations use a separate module, and 824 remain pending with machine-readable reasons. Target behavior stays explicitly unproven until observed.
* **TypeScript components**: Chose authored `*.script.ts` files with generated sibling `.script` proxies as the first attach-to-game-object backend, with pooled generational TypeScript instances and batched lifecycle dispatch; reserved a contract-compatible native component after parity is proven.
* **War Battles product gate**: Sequenced a faithful all-TypeScript War Battles port after full generated API execution, followed by a data-oriented 32-player authoritative multiplayer expansion with richer tanks, weapons, upgrades, effects, UI, bots, and soak-test gates.
* **HTML5 runtime proof**: Pinned and bootstrapped Emscripten 4.0.6, built the `wasm-web` custom engine through local Extender, ran it in headless Chrome with software WebGL, and observed `init:browser`, `module:42`, the TypeScript update lifecycle, 12 scalar Defold APIs, and exact `builtins.hash("my_hash")` across the real flat C ABI/Wasm bridge.
* **HTML5 profiles**: Documented the browser-host default and an opt-in Static Hermes extension profile that emits an exported C unit and links it with Defold into one Wasm module, gated by workload benchmarks and compatibility.
* **Local Extender proof**: Pinned Extender at `2a17252`, generated the installed Xcode 26.5/clang 21 environment, and made `bob:local:build`/`bob:local:bundle` one-command standalone macOS workflows without Google Cloud authentication.
* **Defold runtime proof**: Linked `_defold_hermes`, bundled JavaScript with `custom_resources`, launched the arm64 app, and observed the embedded-Hermes transcript `init:hermes` and `module:42`.
* **Archive hygiene**: Removed Hermes's unreferenced compiler-side `zip.c.o` from the Defold-facing archive under a fail-closed reference check; the rebuilt custom engine links without duplicate `zip_*` symbols and retains the runtime transcript.
* **Executable API audit**: Separated complete generated declarations from runtime truth: Lua-shaped SDK 0/926 wired (three timer operations proven through a separate module) and dmSDK 0/1361 TypeScript-callable (26 generated scalar thunks, 25 host behavior-tested).
* **Generator contract**: Made zero-agent, zero-per-symbol-edit generation a product gate; all ambiguity overlays must be versioned, source-validated data and fresh Defold revisions must regenerate from one CLI command.
* **React GUI frontier**: Recommended a real React mutation renderer over a pooled shadow tree and dense commit buffer, Yoga first with Clay/Preact measured alternatives, and mandatory Static Hermes/browser/device conformance before adoption.
* **Extension SDK frontier**: Reserved a post-core-API strict-TypeScript authoring flow that AOT-compiles extension logic with Static Hermes and generates the Defold bootstrap, C ABI, Lua/TypeScript metadata, and browser projection; selected a data-oriented ECS as the proving project.
* **Memory policy**: Assigned allocations to runtime, rooted-object, dispatch, stack, or compile-time lifetimes; required bounded pools, no-fallback arenas, dense hot tables, observable budgets, and scoped sanitizer/allocation evidence.
* **Semantic translation**: Defined provenance-preserving per-position tokens for source names, TypeScript synonyms, overloads, generics, ABI layouts, target lowering, and conformance; recorded reproduced and rejected adversarial-review claims.
* **Math language frontier**: Reserved checker-aware `"use math"` regions and a backend-neutral math IR for `vmath`, xMath, Static Hermes, and TypeGPU, with matching ttsc and VS Code behavior required before implementation.
* **API ground truth**: Selected the exact Defold engine SHA as the version key; matching ref-doc artifacts, packaged dmSDK headers, and resolved project extensions are hashed and may be reused from editor/Bob caches without mixing versions.
* **Generated script SDK**: Generated compiling camelCase TypeScript modules, rich TSDoc, overloads, types, and per-symbol IR for all 926 public script functions and 410 declared types; runtime implementation coverage remains a separate gate.
* **Generated dmSDK SDK**: Expanded the Clang importer to retain record fields, access, and enum values; generated a raw typed surface and ABI-strategy ledger for all 2,140 discovered declarations while explicitly hiding non-public entries.
* **VS Code ownership**: Chose VS Code as the only TypeScript editor; the planned LSP adds Defold project semantics and the DAP combines Hermes CDP with live engine-instance introspection and inline values.
* **Typed addressing**: Added template-literal Defold address types for fragments, absolute paths, socket-qualified paths, and shorthands; bare relative ids now require an explicit branded constructor instead of accepting arbitrary strings.
* **API examples**: Added a binding cookbook with a per-symbol state machine and worked scalar, current-instance, callback, URL/hash, engine-handle, and third-party-extension designs for API review.
* **Developer runtime**: Chose a Babel-free ttsc transform pipeline, transactional runtime-generation hot reload, and a shared VS Code/CDP debugger-profiler direction for native Hermes and HTML5.
* **Project IR**: Normalized extension `.script_api` declarations into stable symbol/type/lowering IR; both generated declarations and executable camelCase TypeScript SDK modules now consume it.
* **Editor setup**: Project generation now creates a TypeScript 7 configuration and non-destructive VS Code recommendations/settings, preserving any existing root project/editor files.
* **Project CLI**: Added an npm-installable `defold-hermes` binary with project discovery, extension inventory, project diagnostics, and deterministic TypeScript generation from extension `.script_api` metadata.
* **Extension inputs**: Discover local and Bob-resolved native extensions, public headers, `src`/`commonsrc` implementation files, and native-schema gaps; sanitize credentials and signed parameters from recorded dependency URLs.
* **Package verification**: Packed the package, installed it into a clean npm project, invoked its installed binary against the sample project, and upgraded the archive/YAML parsers to releases with zero reported advisories. The package and CLI were subsequently named `@ts-defold/deherm` and `deherm`.
* **Bob integration**: Reached the public Extender service with a valid extension payload; the build stopped before our compiler invocation because the pinned Defold dev SDK's `r8Cmd` platform schema is newer than the deployed service. A matching local Extender or stable cloud-compatible SDK pin is required for that final boundary.
* **Bob tooling**: Pinned and checksum-verified Bob 1.14.0 at the exact Defold revision, added a local toolchain doctor, and added explicit build/bundle commands guarded by consent before uploading native-extension inputs to a build server.
* **Review hardening**: Corrected browser timer trigger/elapsed parity, bounded and generation-isolated the HTML5 callback pool, removed callback-dispatch handle allocations, made native/browser finalization release roots after exceptions, and generated rollback for partially acquired multi-callback bindings.
* **Developer workflow**: Documented the current source, bytecode, browser, release-planning, and extension-packaging commands; separated them from the future public CLI and identified pinned Bob build/launch as the next tooling boundary.
* **TypeGPU**: Designed a build-time-only TypeGPU shader lane that emits Defold-owned shader/material assets and typed bindings while retaining Bob, glslang, SPIR-V reflection, and target cross-compilation as the authority.
* **Lua callbacks**: Generated the complete `timer.delay` callback path across Hermes JSI, the C ABI, cached Lua thunks, and deterministic one-shot/repeating release, backed by fixed-capacity callback and timer pools.
* **Lua performance**: Measured one million cached primitive calls at roughly 0.18–0.21 microseconds/call and 100,000 callback dispatches at roughly 0.39–0.43 microseconds/call with zero steady-state Lua allocator calls on local arm64 macOS release builds.
* **Sanitizers**: Ran the Lua bridge unit/benchmark and Hermes-to-Lua callback executable under AddressSanitizer plus UndefinedBehaviorSanitizer with no findings.
* **Lua backend**: Added cached generated `timer.cancel`/`timer.trigger` stack thunks, a gameplay-free instance bootstrap, fixed-capacity SoA generational handles, a no-fallback scratch arena, deferred release queueing, stack/error checks, and a pinned Defold Lua benchmark harness.
* **Profiles**: Made `dev`, `device-dev`, and `release` explicit: source-evaluated dynamic Hermes, host-produced bytecode, and reachable-only Static Hermes AOT respectively; native compilation is outside the edit loop.
* **Bytecode**: Added a matched-host `hermesc` device-development path and a lifecycle test that runs `.hbc` in the same precompiled dynamic runtime.
* **Tree shaking**: Added per-function generated ESM inputs, per-entrypoint symbol manifests derived from actual esbuild retention, conservative dynamic-registry detection, and usage-filtered binding generation.
* **Upstreaming**: Established evidence, reduction, regression-test, scope, and verification gates for Static Hermes and Defold PRs; no compiler defect has been found in the scalar `extern_c` slice.
* **Toolchain**: Pinned TypeScript 7.0.2 and matching `ttsc`/`@ttsc/unplugin` 0.30.4; routed the esbuild bundle through the TypeScript-Go plugin pass.
* **Architecture**: Adopted a hybrid model: TS-to-Lua for Defold script components, Hermes/browser for JavaScript modules, and generated bindings between them.
* **FFI**: Moved the typed module proof behind an `extern "C"` function used by native JSI and referenced by the Defold HTML5 Emscripten library.
* **Codegen**: Added a checked module schema that generates matching TypeScript and C ABI declarations.
* **Shaders**: Added Defold's GLSL/SPIR-V asset pipeline as a separate GPU lane in the architecture diagram.
* **Delivery**: Chose a Defold library/native extension as the shippable form; reserved a fork for first-class editor/resource/debugger integration.
* **Research**: Documented Defold's C# NativeAOT precedent and Hermes/Static Hermes Emscripten options.
* **Verification**: Built and ran the shared TypeScript bundle in embedded Hermes and in a real browser; both completed the same lifecycle transcript.
* **Modules**: Added a TurboModule/Nitro-shaped typed registry proof with a direct Hermes JSI host function and browser counterpart.
* **Packaging**: Produced an arm64 macOS combined Hermes archive and staged the extension headers; syntax-checked the Defold extension for macOS and HTML5.
* **Tooling**: Added an OKF structural check to the standard type-check command.
* **Initialization**: Created the OKF v0.2 bundle.
* **Research**: Recorded that the proposed `tmikov/hermes-preview` repository is not yet public and selected Meta `static_h` as the baseline.
* **Decision**: Proposed Hermes for native targets and the existing browser JavaScript VM for HTML5.
* **Plan**: Defined a contract-first native/browser vertical slice and deferred first-class Defold script components.
* **Compile-time Defold hash literals**: Added checker-bound `hashLiteral("#name")` authoring that the actual ttsc program-plugin host lowers to exact padded uint64 bigint constants. Pinned native `dmHashString64`/`dmHashBufferNoReverse64` probes validate ASCII and Unicode vectors; War Battles dogfoods nine action constants and its real incremental esbuild bundle contains no runtime hash call. Dynamic Hermes bytecode and sound-typed Static Hermes constant compilation pass, while automatic Static universal-handle materialization remains explicitly open.
* **Universal dmSDK completion path**: Added a generator-owned recipe, fixed caller-owned C ABI dispatch path, TypeScript stable-ID API, Dynamic Hermes registration metadata, Static Hermes extern-C declaration, and Embind-free browser/Wasm metadata for all 1,361 runtime declarations with zero silent omissions. The user-project compiler can now materialize reachable direct functions, methods, constructors, destructors, and template specializations from usage plus explicit semantic/type inputs. Clean-room regeneration passes, the common dispatcher builds into the native runtime, and a mixed generated `dmEndian`/`dmMath::Clamp<int32_t>`/`dmArray<uint32_t>` selection compiles, links, and runs against pinned headers. This is a complete generation path, not a claim that all 1,361 engine implementations have been linked or behavior-tested.
* **Reproducible dehermc artifacts**: `toolchains/go/build-dehermc.sh` now selects the host-matched Go binary shipped by the pinned `ttsc` package instead of a floating `go` from `PATH`. The packed-install smoke exposed the mismatch when Go 1.26.5 and the package's Go 1.26.8 produced different bytes from identical source. All five host digests are rebuilt from the package-pinned toolchain; the content-addressed release tag therefore describes the same bytes local smoke and CI publish.
* **Arbitrary extension C ABI lane**: Added an npm/CLI-exposed Clang JSON-AST generator that turns public C11 extension headers into deterministic IR, TypeScript, and 24-byte universal-cell C++ dispatch. Scalar, enum, and C-string free-function routes compile/link/run; records and unsafe pointers are cataloged with exact blockers. Added a generated browser dmSDK arena adapter with wasm32 bounds, catalog identity, UTF-8 scratch, exact bigint tags, and balanced release evidence.
* **Policy delivery is one automatic pipeline, not four workflows or a review queue**: `.github/workflows/policy.yml` is the single visible graph for channel discovery, Linux derivation, Linux/macOS/Windows byte parity, real-engine compile/link/runtime evidence, and publication. Nightly stable/beta/alpha policies accumulate in the content-addressed store and publish directly to `deherm-policy-site`; a policy PR is not a checkpoint. Defold's declarations are authoritative, reviewed lowering knowledge is advisory, conservative/default transports preserve usability, and moved reviews or unproven routes become reports and deterministic issues rather than suppressing unrelated APIs. Pull requests run the same evidence graph but cannot publish. The accepted contract is recorded in `decisions/continuous-policy-publication.md`.
* **Clean-runner Hermes header closure**: Policy run `35508523084` proved the Dynamic Hermes exact-call runner still depended on a local include-path accident after the JSI header fix: pinned `API/hermes/hermes.h` reaches `public/hermes/Public/HermesExport.h`. The test now declares all three pinned roots (`API`, `API/jsi`, and `public`) explicitly; required packaged-Hermes compilation, linking, and execution pass locally. Linux policy evidence remains pending until the follow-up pushed run is green.
* **Cross-target dmSDK and project-extension realization wave**: The canonical 486 universal-ready dmSDK vectors now run through native C ABI, real Hermes/production JSI, sound-typed Static Hermes, and the production browser JavaScript arena. Static reports planned/applicable/runtime-executed separately (`486/486/486`, zero blocked), maximum exercised arity nine, argument tag mask `0x3e`, and result tag mask `0x3f`. The real pinned Emscripten/Chrome lane runs with memory growth enabled, observes 486 calls, balances 994 reverse-order releases against 994 allocations with a 240-byte peak, and refuses evidence whose runtime counts disagree with its generated applicability partition. That gate exposed a real generator defect: C-string exact fixtures populated their address but left `auxiliary` zero. The materializer now emits the UTF-8 byte length, the browser preflight checks length and content without pretending host/wasm pointer identity is stable, and the rerun passed all 486 calls. The shared browser arena emitter now constructs its `DataView` only after any nested allocation; a forced `WebAssembly.Memory.grow` test proves the old buffer can detach without corrupting encoding. `deherm generate` also consumes every discovered local/dependency-ZIP public C header automatically, accepts exact unprefixed symbols such as `XMathDot`, retains transitive enum/record facts without leaking helper functions, passes every exact include root, and emits atomically staged revision/project-keyed IR, TypeScript, production glue, exact twins, drivers, and reports. Clang/generator/include-tree identity participates in the cache key; missing tools, drift, confinement, unsafe/bounded ZIP failures, missing sentinels, and stale owned files fail explicitly. The packed npm consumer generated extension glue from this path successfully. This remains bridge and generated-call evidence, not execution of all Defold implementations or support for the 875 dmSDK recipes still requiring call-site specialization.

## 2026-09-21

* **Installed dev-loop and contributor-cache closure**: The real War Battles `deherm dev` path exposed joined defects after cross-platform CI went green. Automatic native-extension discovery tried to re-bind déherm's own 117 runtime/typed-native implementation headers and exhausted Clang's AST output buffer; those two reserved infrastructure extensions are now reported as ignored rather than projected as user APIs. Lower-level session consumers retain component bundling when project API IR is absent, delete any stale optional symbol indexes, and emit one explicit warning that resource/route/dmSDK compile-time indexes require `deherm generate`. Descriptor-backed cache surfaces now require and authenticate their toolchain sibling as well as their artifact sibling; online public `create`/`generate`/`dev` refresh the mutable artifact mapping before selecting a surface, while explicit offline runs reuse an authenticated materialized copy. A cached generated project is reused only while its toolchain, artifact mapping, surface layer, Merkle roots, and input digests remain current. The public run also exposed a generated Static Hermes translation unit entering the normal ttsc bundle check; generated configs now keep that fixed `.deherm` `shermes -typed` staging source out of dynamic and authored TypeScript projects even with a custom generator output root. War Battles generated from the authenticated user cache with native artifact tag `libs-52a1faec5d17`, compiled its real ttsc/esbuild/Hermes-bytecode bundle using a project-relative entry, rebuilt its Static Hermes unit through the public CLI, and passed `verify-generated`; the packed npm consumer smoke independently realized the policy plus mutable artifacts sibling and completed installed `generate`, typecheck, one-shot dev, native-header projection, entry-only project discovery, and custom-output index refresh. This is development-loop, generated-state, and exact bundle evidence, not a claim that the game was visually played in this wave.

* **Revision-derived Bob platform resolution**: The manually dispatched full end-to-end matrix exposed a shared pre-Bob failure across all eleven exercised targets: `scripts/resolve-defold-platform.mjs` imported a public resolver that had never been implemented. The CLI now resolves Bob and Extender identities from the generated project's authenticated target matrix, the wrapper passes that project explicitly, and focused tests cover both macOS spellings plus an unknown-target refusal. Hosted run `35673621299` proved all eleven rows crossed that seam; `wasm-web` then built, while all ten native rows consistently exposed the next harness defect before Extender: the repository fallback correctly carried no mutable artifact mapping. Each Bob row now materializes the live published policy first so generation consumes the same authenticated surface and sibling artifact document as an installed npm client. Follow-up hosted run `35674434017` completed the local and extension-header gates and all eleven Bob targets: arm64/x86_64 macOS, arm64 iOS and simulator, arm64/x86_64 Linux, x86_64 Windows, armv7/arm64/x86_64 Android, and HTML5/Wasm. This closes the cross-platform clean-consumer delivery seam; it does not claim live gameplay behavior for the generated game.

* **dmSDK hash-state lifecycle wave**: Added a structural, revision- and archive-evidence-gated generator for all ten `dmHash{Init,Clone,UpdateBuffer,Final,Release}{32,64}` declarations. It emits a fixed-capacity-per-width, generation-tagged opaque-handle registry; stale, foreign, exhausted, double-consumed, malformed, and irrelevant uniform-dispatch arguments fail closed without raw pointer exposure. The generated exact twin compiles and runs under ASan/UBSan and observes zero C++ allocations across 100,000 warmed iterations. This is exact bridge/native ABI evidence, not packaged-engine implementation semantics. The aggregate dmSDK recipe partition is now 566 universal-ready, 74 callable generated-adapter, and 721 specialization-required; the arena ledger is 14 prior-wave, five C-string arena, and 60 explicitly blocked declarations with zero overlap/unaccounted rows.

* **Static script exact-call wave**: Generator-owned sound-typed Static Hermes callers now execute 127 `defold-value` script routes through the production universal frame and native adapter, moving Static exact coverage to 130/328 and the cross-target exact matrix to 1,960/2,158. Constructors and result predicates consume the interned canonical vector tokens; target/lane ownership, arity, frame capacities, required Matrix4/URL arenas, and release policy fail closed before a vector counts. Verification-only value inspectors are emitted only into the build-directory runner and do not enlarge the production Static transport. The 127-vector executable also passes a repeatable ASan/UBSan build and run. This is compiler/link/runtime evidence for generated call identity, argument/result shape, and transport behavior; it is not a claim that every Defold engine implementation was behavior-tested in a live game.
* **dmSDK bounded C-string adapters**: Promoted five declarations across four structural recipes into allocation-bounded generated adapters while retaining universal fallbacks for all declarations. At that wave's close, the 1,361-declaration partition was 566 universal-ready, 64 callable generated-adapter, and 731 specialization-required. Exact generation now rejects any production/report adapter-identity disagreement and hashes all nine family reports instead of correcting a stale production route. Arena admission consumes revision-matched all-target symbol evidence; both exact drivers verify native result, visible output length, NUL-inclusive required length, and zeroed state on native failure. Native exact vectors pass 64/64, ASan/UBSan passes, and 100,000 warmed adapter calls request zero C++ allocations; those results do not promote the remaining specialization-required declarations to adapter-executed evidence.
* **Source/linkage contradiction handling**: `ProfilePropertyAddBool` remains in the public TypeScript and universal recipe surface, but its optimized named-scalar adapter is machine-blocked because the pinned headers declare it while shipped symbol evidence reports no linked implementation. The generator now requires revision-matched symbol evidence for that adapter family, and issue [#117](https://github.com/ts-defold/deherm/issues/117) tracks the upstream contradiction instead of suppressing the API or failing unrelated policy publication.
* **Integrated runtime and CI closure**: The Static Hermes lifecycle build now uses the direct sound `-typed` frontend; its universal probe chooses a generated frame with the required bounded table/Matrix4/URL capacity. Runtime-smoke TypeScript inherits the root revision-derived SDK aliases. The end-to-end extension-header job installs the pinned pnpm dependency graph before staging Hermes headers. Local `pnpm check` and `pnpm test:static-hermes` pass; the CI workflow changes remain unproven on a fresh hosted runner until the pushed workflow completes.
* **Bounded OKF metadata retrieval**: Extended the existing disposable SQLite knowledge index with top-level structured frontmatter metadata and a bounded `knowledge:metadata` command. The source Markdown remains authoritative; schema changes rebuild the cache, cells and responses are size-limited, and truncation backs up to a complete UTF-8 code-point boundary before adding its ellipsis. The 15-test graph suite covers metadata, sections, outlines, and read-only SQL with two-, three-, and four-byte text. Nested YAML and full Markdown AST semantics remain intentionally outside this deterministic projection.
* **External adversarial review closure**: A read-only external review of the complete working-tree wave reported zero P0/P1/P2 findings plus three P3 observations. Independent reproduction accepted two latent hardening points: bounded OKF metadata now rejects truncated-key collisions, and named-scalar generation retains every distinct symbol/structural blocker with symbol availability first. Focused OKF and named-scalar suites pass, and the generator's `--check` confirms the present one-blocker census is byte-identical. The dense-ID observation was evaluated and rejected as a change: these are revision-keyed internal dispatch ordinals regenerated atomically with their consumers, while sparse identity hashes would add hot-path lookup cost without a demonstrated mismatch.

## 2026-09-22 - Authored debugger maps reach the live War Battles engine

The developer compiler previously handed esbuild printer-only transformed
TypeScript. The transform was correct, but its printer removed comments and
blank lines without emitting an input source map, so `player.script.ts:173`
was advertised as generated line 4284 instead of the executable statement at
4259. Hermes accepted that location and reported a verified breakpoint, but the
engine could never hit the intended statement. Dev bundling now invokes the
shipped `dehermc build` emitter with source maps after the same linked ttsc
transforms, normalizes each one-source map at the original module path, and
lets esbuild compose it into the bundle map. The real compiler regression maps
the authored statement to its exact generated JavaScript statement.

A current local-Extender engine then passed the public stdin/stdout DAP proof
against War Battles: `arena.script.ts:284` was verified, the real Hermes runtime
emitted `stopped(reason=breakpoint)`, the top `update` frame mapped to the same
authored line, evaluating `dt` returned a live number, and continue plus
disconnect completed in two consecutive debugger processes. The first rerun
exposed that the Node bridge had kept a one-frontend Hermes CDP agent alive
after WebSocket detach; the second agent accepted breakpoints but never
interrupted the runtime. Frontend detach now closes the private engine stream,
which exercises the native resume/reset/reconnect path, and both sessions pass.
`pnpm --filter @deherm/example-war-battles-online
runtime:debug` reproduces that observation while a dev session is running.
This is mapped compiler, native packaged-engine, and DAP runtime evidence. It
does not establish HTML5 breakpoint parity, editor/LSP integration, or a
debugger memory-soak claim.

## 2026-09-22 - Generated route semantics reach the language server

The language server now joins a literal to the generated SDK route and exact
argument position before offering project symbols. Attached resources,
literal-addressed component resources, and component/collection addresses use
the same generated scope metadata as the checker; dynamic sibling addresses
widen only to their classified namespaces. Completion, hover, and definition
share that candidate set. Canonical named, local, and namespace aliases are
recognized, while an unrelated import that happens to expose a Defold-shaped
name is rejected. The optional static project-message projection is consumed
only at its declared `MsgApi.post` argument and remains suggestion/navigation
evidence rather than a build rule. Focused language-server tests pass across
all three scopes, duplicate declarations, aliases, CRLF/UTF-16 positions, and
exact definition locations. This is deterministic language-service evidence;
it is not a TypeScript type-checker proof or a live VS Code UI observation.

## 2026-09-22 - War Battles HTML5 is visually and interactively playable

The current War Battles project regenerated through the public CLI, passed its
four TypeScript context checks and 32-player deterministic simulation suite,
and bundled for `wasm-web` through pinned Bob plus local Extender. The existing
browser runtime gate observed the tutorial fire/collision/score sequence,
camera clamps, eight registered TypeScript components, and offline arena
engagement. A new companion playability gate sent real Chrome keyboard events:
`W` interrupted the idle tutorial and engaged the arena in under 100 ms across
the recorded reruns. The gate
then dispatched weapon-three and fire events while the live match rendered;
only the first event has an in-game observation today.

The browser reported a live, non-lost WebGL 2 context using WebGL GLSL ES 3.00
through ANGLE/SwiftShader. Chrome's canvas-clipped composed frame contained
4,000/4,000 visible and non-black sampled pixels across more than 60 coarse
colour buckets; the roughly 65 KB PNG at
`build/evidence/war-battles-html5.png` was inspected and shows the arena,
HUD, walls, tank, terrain and projectile. Directly copying the WebGL default
framebuffer after presentation produced cleared pixels, which is permitted when
`preserveDrawingBuffer` is false, so the durable gate analyzes the compositor
screenshot rather than misclassifying that expected buffer lifecycle as a
black game. This proves the local packaged HTML5 input/render path under
software WebGL; it does not prove every hardware GPU or browser.

The checked JavaScript bundle-size source census also stopped counting the
generated `defold_hermes` and optional `defold_hermes_typed_native` installation
trees. Their target-dependent presence had made the authored-game evidence vary
with local build state. Bundle artifacts remain measured exactly; only the
source census boundary was corrected.

The subsequent full-package check found one remaining target-owned input in
that census: typed-native target selection creates a project-root `.defignore`.
The measurement now excludes that generated selector state as well. The source
census is again 495 files; the checked bundle artifacts themselves are byte
unchanged. After the correction, generated project and component verification,
all four TypeScript context checks, art and tilemap freshness, and 53 executable
tests passed. A 3,600-tick, 32-player headless match also produced identical
baseline and rollback state/replay hashes with 142 kills. This is deterministic
simulation and local runtime evidence; it is not networked multi-host evidence.

## 2026-09-22 - Defold deprecations reach generated TypeScript hovers

The script and dmSDK SDK generators now derive TSDoc `@deprecated` tags from
Defold's pinned annotation/reference sources instead of maintaining a symbol
allowlist. The current source set yields two script deprecations and fourteen
dmSDK deprecations, including the exact replacement guidance for
`label.get_text`, `label.set_text`, and
`dmScript::CheckBufferNoError`. dmSDK record, enum, alias, and variable
descriptions also reach their generated TypeScript declarations.

The generators use an enriched in-memory documentation model, then remove
documentation-only notes and derived deprecation tags from the serialized
runtime IR. Re-running the complete script runtime pipeline therefore produced
byte-identical runtime descriptors and retained the existing packaged-engine
probe marker; only generated TypeScript and the independently captured
source-pipeline SDK manifest changed. Focused source/IR/type tests and both SDK
`--check` commands pass. This is deterministic generation and TypeScript
surface evidence, not a live VS Code hover observation; the desktop remained
locked during this wave.

An independent hosted review initially reported two P0s, two P1s, two P2s,
and one P3. Reproduction rejected six claims: notes are distinct JSON entries;
the split helper cannot return embedded newlines; comment terminators are
already neutralized; current script markers are prose rather than bracketed
tags; and script aliases, classes, enums, and fields already emit docs. One P2
was valid: non-deprecation dmSDK notes were captured but omitted from output.
They now emit as TSDoc `@remarks`. Exact current-source census assertions prove
all fourteen dmSDK and both script deprecations are present.

The first published clean-client reconstruction correctly caught an omitted
recipe dependency: the manifest expected the enriched TypeScript bytes, but
the materializer had only the documentation-neutral runtime IR. Script and
dmSDK generators now emit separate 452-byte and 31,615-byte documentation
augmentations. Policy carries those source-derived facts, SDK manifest entries
name them as inputs, and the installed compiler joins them by exact declaration
identity before rendering. Runtime IR and its descriptor ABI remain unchanged.

## 2026-09-22 - Policy identity follows the documentation realizer

The repository-wide check detected that the documentation-realizer change had
been committed after its policy root was last derived. The policy's semantic
subtree references were already current, but the root still named the preceding
generator digest. Running the owning policy generator with pruning replaced the
single obsolete root with the root derived from the exact current compiler and
materializer sources, and updated the revision index and review manifest. No
runtime IR, SDK recipe, Defold revision, subtree object, or realizer capability
changed. `pnpm check:api-policy` and the repository-wide generated-state check
are the authority for this repair; it is policy-store consistency evidence, not
new engine-runtime evidence.

## 2026-09-22 - Public TypeScript ergonomics and extension ingestion close

The roadmap's public TypeScript acceptance matrix is complete. Contextual
`DefoldHash` string literals lower through the actual TypeScript transform while
dynamic strings retain runtime hashing. The public SDK exports `defold` while
the raw `builtins` route identity remains internal ABI data. Object/factory and
class authoring both lower through the same generated component proxy contract
for `.script.ts`, `.gui.ts`, and `.render.ts`; generated editor properties and
context-specific tsconfigs fail closed on illegal context imports.

Project discovery feeds local extensions, resolved dependency ZIPs, and
symlinked extensions into the same inventory. Their `.script_api` declarations
produce deterministic TypeScript and runtime IR, while schema-selected C and
C++ headers produce ABI IR, glue, blockers, and exact-call verification twins.
The packed npm consumer also generated a previously unseen extension header
without a source checkout. Source-derived TSDoc and deprecation augmentation is
carried by policy and reconstructed by the installed compiler.

Focused ergonomics/component/extension verification passed 65 tests; the wider
CLI/package/toolchain matrix passed 102 tests; and `pnpm check` passed after the
policy identity repair. These are generation, type-check, compile/link fixture,
and package-boundary results. They do not replace the separate real-engine
evidence already recorded for core routes, nor the still-pending literal VS Code
visual observation while the desktop is locked.

## 2026-09-22 - War Battles audio, restart, and clean packaged evidence

War Battles now owns five deterministically generated PCM WAV cues for fire,
hit, explosion, pickup, and round start. The Defold arena embeds those sound
components and the TypeScript component triggers them from observed match
events. `R` is a generated input binding that restarts the offline match through
`ArenaMatch.restart()`, clears presentation cursors and effects, advances the
round counter, and updates the HUD. Generated-audio freshness, RIFF/WAVE headers,
resource wiring, and restart wiring are asserted by the example integration
suite; those checks prove deterministic inputs and code shape, not audible
speaker output.

A fresh `wasm-web` Bob build ran in real Chrome with WebGL 2 / GLSL ES 3.0. The
playability gate delivered keyboard fire and restart events, observed the fire
and round sound-call markers, observed round two, and captured the composed game
frame at `build/evidence/war-battles-html5.png`. The inspected frame shows the
arena, tutorial-derived tank and terrain art, HUD, `ROUND 2`, and the restart
hint. This is browser-host input, engine, render, and `sound.play` call evidence;
it is not proof that a physical audio device emitted sound.

The native build exposed a stale-archive defect in the Bob wrapper seam:
`bob-local.sh` discarded the documented additional Bob arguments, so callers
could not insert Bob's `clean` command. The wrapper now forwards them. A clean
`clean resolve build bundle` rebuilt the archive, after which the packaged
arm64-macOS engine detected 315 generated Lua symbols, loaded generation one
through Dynamic Hermes with the generated typed-native transport reachable,
ran the tutorial collision/score sequence and eight-player arena engagement,
then exited cleanly through `@system/exit`. Both native and browser evidence
files are hash-bound to the resulting artifacts and current source inputs.

## 2026-09-23 - Installed HMR preserves module state and drains transients

Adversarial review rejected the earlier interpretation of the installed HMR
soak. Although runtime id `1`, arena instance `0:1`, and all 19 persistent
component identities survived, live component instances rose monotonically
from 51 to 222 while world entities declined. Reproduction confirmed that the
same-realm bundle transaction re-evaluated `arena-match.ts`: replacement
component definitions closed over a fresh undefined module singleton, so
rockets and pickups returned before their stale-object deletion checks.

The revision-neutral SDK now exports `hmrPersistentState(key, create)`, an
explicit keyed cell held by the active realm. The project materializer ships
the helper without Defold-version facts, and War Battles uses it for the arena
singleton. The installed validator now records exact transient identities and
requires a detach after the first accepted generation; it also rejects errors,
activation rejection, protocol violations, and stderr across the whole session.
POSIX cleanup probes the owned process group even after its leader exits, and
the component runtime de-duplicates a late proxy `on_reload` after a lifecycle
dispatch already delivered the callback. Follow-up audit tightened that claim:
duplicate explicit proxy notifications are also once-per-generation; the final
health sweep runs after process exit and stream closure; Windows fails closed
if `taskkill /T` cannot address the original tree; and source restoration runs
even when process cleanup fails.

Focused generator, package-boundary, TypeScript, and HMR tests passed 60 cases,
and the native 1,000-cycle HMR harness passed under ASan and
UBSan. The fresh six-edit installed-package run used the local Extender, Bob,
and custom Defold engine. Gameplay reached tick 918; component counts were
`51, 49, 41, 42, 44, 33, 35`; transient populations were
`32, 30, 22, 23, 25, 14, 16`; exact identities proved 56 detaches after the
first accepted generation. This is installed native HMR evidence for the
packed package and current arm64-macOS engine, not Windows cleanup or browser
HMR evidence.
## 2026-09-23 - Source-derived script constant lowering and stable runtime transport

The packaged War Battles run exposed that `camera.ORTHO_MODE_FIXED` was still
generated as `getScriptApiValue`, which had no universal provider. Constant
values are now mechanically derived from the pinned Defold C/C++ registration
surface and headers. The generated report reconciles all 483 SDK constants
against the v3/v2 registration trees and six runtime manifest profiles: 342
are identical source literals from unconditional core registration tables and
inline in Dynamic Hermes, Static Hermes, and browser output; 94 registered but
feature-gated or non-literal values use generated stable IDs through the
universal ScriptCallFrame/Lua adapter; 47 declarations are
`profile-unavailable` in the selected registration trees, retain generated
stable operations, and carry `constant-not-registered` availability evidence
rather than being mislabeled globally impossible. Generic `physics` constants
are core-registered even when the selected backend is `physics_null`, while
optional `b2d`/`bullet3d` routes carry their feature profiles. Equal literals
from an unclassified or optional scope remain runtime-backed. `camera.ORTHO_MODE_FIXED`
is source-derived as `0`, not a hand-curated override. Runtime-backed constants
are represented as zero-argument universal operations (including generated
browser/static tables), so no accessor relies on the removed name-addressed
lookup. A native adapter fixture now checks exact nested lookup, zero arity,
stack balance, profile absence, and `json.null` as a retained generic Lua
userdata/lightuserdata handle distinct from `nil`. This is generated transport
and source-evaluation evidence;
packaged engine execution remains a separate gate.

The broad generated-family ASan/UBSan run also exposed a fixture-only profile
detection mismatch in the handle-router test: the fixture had installed only
adapter-executable routes even though production profile detection compares the
source registration surface. The fixture now installs the generated
registration-profile mask for detection while keeping dispatch availability on
the runtime adapter mask. All generated script families, including the constant
adapter and the 405-route handle router across all six profiles, pass the broad
sanitizer gate with the existing bounded-allocation and lifecycle assertions.

## 2026-09-23 - Bounded online presentation and pre-welcome fallback

The War Battles online client now has a fixed-capacity presentation history for
the 32-player roster. Each remote hull/turret transform keeps the previous and
current authoritative samples and is linearly sampled across the server-
advertised snapshot cadence (three 60 Hz ticks / 20 Hz by default); the local
player's transform continues to come directly from the predicted/reconciled
`BattleWorld`. Defold's tank component
uses the caller-owned sampler, so remote actors smooth without changing
simulation state or allocating per frame. `BattleClient` also exposes reject
and close lifecycle callbacks with a `welcomed` bit. The arena routes dial
failure, pre-welcome rejection, and pre-welcome close into the already-created
offline `PlayableBattle`; a post-welcome disconnect is deliberately not
silently reclassified as offline. Focused tests cover the interpolation bounds,
local immediacy, and pre-welcome close report. This tranche does not claim
reconnect after welcome or delta-compressed snapshots. The Deno server adapter
also closes a session whose readiness promise rejects, releases its receiver,
and removes pending MatchServer bookkeeping; a deterministic focused test
covers that failure path.

## 2026-09-23 - Real Chrome-to-Deno WebTransport protocol gate

War Battles now has an owned loopback integration gate that creates a short-lived
P-256 certificate, launches the Deno 2.9 QUIC/HTTP3 server, bundles the real
browser transport plus `BattleClient`, drives headless Chrome, and removes all
resources on completion. The first real run proved the handshake, welcome and
datagram lane but exposed Deno's server stream-credit limit because the adapter
opened one unidirectional stream per snapshot. The server implementation now
opens one persistent stream and repeats the existing bounded five-byte frames
on it; fragmented and coalesced frames are decoded incrementally, and
backpressure retains only the newest pending snapshot. Focused adapter tests
prove the single-stream property; the real loopback gate deliberately does not
promote that unit observation into a runtime stream-open count. The
mechanically source-bound recorded run joined slot 1 in a 32-player roster,
applied three authoritative snapshots, sent nine input datagrams, and observed
the authoritative MatchServer accept at least three of them. This is genuine
loopback HTTP/3/WebTransport protocol evidence; it is not WAN/ingress, native
Defold, adverse-network, 32-human-load, persistent-stream runtime, or allocation
evidence.

A local adversarial pass then reproduced three transport ownership failures
before this wave was committed: protocol errors released the logical player but
did not close the QUIC session, each backpressured control frame could retain an
independent waiter, and caller-owned reliable/datagram buffers could be mutated
while an asynchronous write still referenced them. Protocol failure now closes
the underlying session exactly once. Server control frames enter a fixed FIFO
(32 frames / 256 KiB) before stream creation and one pump owns all backpressure;
overflow closes fail-closed, while snapshots remain latest-only. Reliable
payloads are owned before the first await, and tick datagrams use four
preallocated staging slots, returning `backpressured` rather than allocating or
growing a queue when all four are in flight. Focused delayed-writer and
never-resolving-stream tests cover each bound. This is structural/unit evidence;
the loopback run above separately proves successful real transport traffic.

A final teardown pass closed the two remaining stream/session lifetime gaps.
Each client-originated bidirectional reliable stream now cancels its unused
readable half, while the server closes and releases the unused reverse writer;
a peer reset of that reverse half remains stream-local rather than terminating
the session. The datagram writer is aborted and released exactly once on
terminal close. A capacity-rejected Deno connection also retains the upgraded
session long enough to close it when `session.ready` rejects. Repeated-stream,
peer-reset, datagram teardown, and rejected-readiness tests cover these paths.
The source-bound loopback evidence was then regenerated on this exact tree and
observed three snapshots, nine client inputs, and at least three inputs
accepted by the authoritative match.

The release review then reproduced two final bounded-resource gaps. A blocked
persistent writer could accumulate one `writer.ready` waiter per arriving
snapshot because the microtask guard did not cover the active async pump; one
active-pump flag now keeps that at exactly one while the latest snapshot is
coalesced. Capacity-rejected Deno sessions also awaited readiness before close,
so a peer could retain one task and upgraded session indefinitely; the server
now closes immediately after upgrade and merely observes a later readiness
rejection. Deterministic regressions exercise a 100-snapshot blocked-writer
flood and a readiness promise that never settles. The protocol table was also
corrected to the current 37-byte welcome and documents its trailing cadence
byte.

The same integration wave rebuilt and re-observed the packaged arm64-macOS and
HTML5/Wasm games. Native Defold loaded the current Dynamic Hermes bundle, ran
the tutorial collision/score chain, engaged the offline arena and exited
cleanly. The browser gate now attaches CDP before the first navigation so it
cannot miss bootstrap logs, and checks Defold's viewport-dependent auto-fit
camera by authored projection, aspect ratio and world bounds instead of pinning
the native `2.00` zoom. The current Chrome run loaded all eight components,
completed the tutorial, exercised every clamp state and engaged the arena with
no page errors.

## 2026-09-23 - Compact authoritative snapshot tranche

The War Battles server/client snapshot lane now has a session-local fixed-capacity
baseline. New or recovering sessions receive a 17,576-byte keyframe (16-byte
codec header plus the existing 17,560-byte raw world image); established
sessions receive sorted, non-overlapping changed-byte runs. Keyframes recur at
least every 20 snapshot frames, and a latest-only backpressure/replacement
result forces the next frame to be a keyframe. The client rejects a delta whose
base tick is unavailable rather than applying partial state.

The focused `test/core.test.mjs` codec case proves a 32-player reconstruction,
exact-base enforcement, and malformed-run rejection. An independent 200-frame
32-player veteran-bot measurement recorded normal deltas from 2,015 to 3,262
bytes (p50 2,398), compared with the previous fixed 17,568-byte message. This
is in-process protocol evidence and a fixed-storage design claim; it is not a
WAN compression, packet-loss latency, or VM allocation benchmark. The core
sources and generated Defold mirror were synchronized with `pnpm sync`.

An adversarial backpressure test then found that advancing a session baseline
before an asynchronous latest-only send completed could let a replacement
delta depend on an undelivered frame. `ServerSession` now allows one snapshot
send in flight, retains exactly one latest pending raw state, and forces that
pending frame to a keyframe. The focused regression delivers a blocked first
frame followed by a replacement and asserts that the replacement is a
keyframe, not a dependent delta. This closes the baseline/replacement claim
without adding a queue.

Because the snapshot envelope changed, the protocol version is now 3. The
focused codec test mutates a valid frame to legacy version 2 and proves the
decoder rejects it at the envelope gate; the generated Defold mirror and the
protocol documentation were refreshed with `pnpm sync`.

The codec review also found four transient `Uint8Array.subarray` views inside
the encode/decode loops. Those copies now use a bounded indexed helper, so the
codec itself creates no typed-array views or heap objects after setup. The
server's final `snapshotFrame` payload view remains at the transport send
boundary and is explicitly outside this codec claim. The 200-frame veteran-bot
measurement is now a deterministic focused test with exact results: 200 frames,
10 keyframes, normal minimum 2,015 bytes, p50 2,398 bytes, and keyframe maximum
17,576 bytes.

The same rollback review closed an omitted `playerBoostTicks` byte in the
generated snapshot path. The source serializer and restore now carry the
field, and the core test sets a nonzero boost timer, restores it, and asserts
the value survives; the 32-player ten-minute replay also continues to match
its uninterrupted state hash.

## 2026-09-23 - War Battles reconnect/resume tranche

The post-welcome lifecycle now keeps one rotating resume credential per slot.
When an authenticated transport closes, its slot is released for bot takeover
but remains reserved for a bounded tick-based grace window. A new connection
that presents the current credential restores the same player id and existing
world state, rotates the credential, and starts a new session-local snapshot
baseline; the first frame is consequently a complete keyframe. The client
clears pending snapshot bytes and acknowledgement bits at reconnect/welcome so
no old delta can seed the new stream.

Unknown, stale, active-session, and foreign-match non-zero credentials fail
closed with `REJECT_BAD_RESUME`; they never consume a fresh anonymous slot.
The focused core tests cover state and identity retention, keyframe recovery,
credential rotation, grace expiry, and invalid/stale/foreign rejection. This
is deterministic in-process lifecycle evidence. The token generator remains a
non-cryptographic placeholder and does not claim persistence or deployment
authentication.

Welcome credential issuance is two-phase: the next token is staged into the
welcome buffer and committed only after a reliable `sent` disposition. A
rejected or closed welcome releases the slot without invalidating the prior
credential, including the initial anonymous join case; focused tests cover
both retry paths and successful rotation making the old token stale. A failed
resumed welcome also retains the original grace deadline rather than turning
the prior credential into an unbounded reservation. Separately, a terminal
snapshot-send disposition now closes the server session and releases its slot;
focused regressions cover both lifecycle edges.

The follow-up snapshot hardening rejects nonzero reserved bytes and keyframes
with a nonzero base tick. Client decode and restore failures now invalidate the
baseline, report only the first root error, drop dependent deltas, and accept
frames again only after a valid keyframe. Focused regressions cover both codec
header rejection and recovery after decode/restore failure.

## 2026-09-23 - War Battles chassis vertical slice

War Battles now projects four data-driven chassis through the authoritative
simulation, reliable control lane, rollback/resume snapshot, bots, Defold
adapter, HUD, generated art and packaged bundle. Each row defines bounded
health/armour, movement and handling, knockback response, weapon compatibility,
role and unlock cost. A per-player four-bit unlock mask makes the cost one-time;
switching an unlocked chassis neither charges again nor refills armour. Invalid
chassis controls fail closed, incompatible weapon requests are rejected, and
bots exclude weapon pads their current chassis cannot use.

The art owner now emits all four chassis for blue, red, green and sand teams.
Remote and local presentations retain the chassis across respawn and show the
appropriate wreck while dead. Generated atlas/source mirrors, component
proxies and the déherm bundle were rebuilt through their owners.

Evidence is split by boundary. The deterministic core suite passes 57/57,
including unlock, weapon-mask, movement, rollback/resume and invalid-control
cases. The complete example gate passes 114/114. The owned 32-player soak,
impaired authoritative-load, real QUIC/WebTransport loopback, bundle-size and
packaged arm64-macOS Defold records were regenerated from the final sources.
The packaged engine loaded bundle generation 1, executed the tutorial
collision/score chain, engaged the eight-player arena and exited gracefully.
The same fingerprint was then bundled by pinned Bob/local Extender for
`wasm-web` and exercised in real Chrome with the browser host, WebGL canvas,
all eight components, the same tutorial/arena marker chain and no page errors.
The 200-frame deterministic snapshot trace now measures 1,918–3,160-byte
normal deltas with a 2,433-byte median and ten 17,640-byte recovery keyframes.
These are local deterministic/runtime observations; they do not claim WAN
latency, production ingress, or a human visual-quality judgment.

## 2026-09-23 - War Battles branching weapon tranche

The second Stage-3 vertical slice adds two data-driven branches to each of the
six existing weapons. Branch rows contain fixed stat deltas, and the core
captures the selected branch on each projectile so in-flight shots remain
authoritative after a later selection. Each player has a fixed 12-bit unlock
mask plus six packed two-bit selections. The first branch purchase charges its
cost once; selecting any already-unlocked branch is free.

Branch selection uses a reliable control action, survives the versioned world
snapshot through rollback/delta/reconnect, and is mirrored into Defold through
the canonical sync step. Bots choose branches through the same world method
using a stable tick/slot hash. Defold exposes branch one/two as Q/E and shows
the active branch in the compact HUD status. Invalid branch ids fail closed.
Adversarial review found that the incompatible snapshot growth had not bumped
the outer protocol and that bot fire decisions still used base weapon range,
splash and bounce values. Protocol v5 now rejects v4 handshakes and frames
before either peer can interpret the wrong layout; bots derive those tactical
values from the same selected branch rows captured by fired projectiles. A
negative close-range test proves Cannon Blast's larger self-damage radius
suppresses fire where the base cannon may fire. Focused core coverage is 59/59.
The raw snapshot is now 17,752 bytes and the
keyframe 17,768 bytes; the deterministic 200-frame trace measures normal
deltas 1,869–3,201 bytes with a 2,438-byte median. This remains in-process
protocol/simulation evidence, not a VM allocation benchmark. The final sources
also passed the owner-run 32-player load and soak records, real Chrome-to-Deno
QUIC/WebTransport loopback, packaged arm64 Defold launch and graceful exit, and
Bob wasm-web plus Chrome/WebGL2 runtime/playability gates. The browser gate
observed the tutorial-to-arena marker chain, restart and sound markers and a
fully composited frame; it is automated browser evidence rather than a human
visual-quality judgment or WAN test.

## 2026-09-23 - Policy realization gate audit

The committed policy derivation and site-resolution checks passed for Defold
`7f0f554f41f9dce1e0ddff99bf08200657d1ee05`, including all 193 authenticated
objects and the tampered-object rejection control. A direct run of the compiler
surface materializer exposed a stale migration-debt byte assertion: all 28 SDK
files and all 118 revision outputs had already matched their current canonical
bytes, but the test still expected the previous 106-snapshot byte total. The
sentinel was updated to the measured 1,717,737 bytes, and the materializer test
is now part of the root `pnpm check` chain so policy-only reconstruction cannot
silently fall outside the normal gate again.

The evidence remains one-revision evidence. The package/policy ownership split,
capability contract, content-addressed cache, idempotent realization, and
revision-leak checks are executable. One unchanged packed package has not yet
been tested against two independently derived Defold revisions, so routine
cross-version compatibility is the next structural proof rather than a fact
inferred from the current green revision.

The latest scheduled run supplied a more specific cross-version failure: all
three stable/beta/alpha scratch derivations stopped before parsing because the
workspace repinned `DEFOLD_SDK_URL` and `DEFOLD_SDK_SHA256` but never hydrated
that exact SDK. `derive-revision.mjs` now runs the existing digest-verifying
`defold-sdk` bootstrap inside every scratch workspace after repinning and before
the evidence audit/generator chain. A focused invariant test pins that ordering
input. This fixes missing revision data; it does not itself prove that the
downstream parsers and emitters handle each newly unblocked revision.

The first real 1.13.1 derivation then reached script generation and exposed a
second revision leak: the first SDK pass read the prior revision's generated Lua
registration/profile catalogs before their owning generators ran. Script SDK
generation is now split into a semantic bootstrap pass (IR/types only) and a
final constants/modules pass after registration, borrowed-handle classification,
and route profiles have been regenerated. The final surface remains owned by the
same generator; the extra pass only removes the circular previous-revision seed.

The next 1.13.1 attempt reached typed-native generation and correctly lacked the
newer Bullet3D routes, while the carried canonical plan still selected them.
Typed-native selection now treats a different-revision plan as an optimization
hint: it intersects selected stable IDs with the derived revision's universal
frames, records absent routes as declined, and leaves them on JSI. Same-revision
plan/frame drift remains fatal. This preserves the complete API while avoiding
an invalid Static Hermes claim for a route the target engine does not expose.

The resumed 1.13.1 pipeline then found two named runtime profiles with the same
exact Lua function-presence vector. The generator already computed conservative
profile equivalence, but an older uniqueness assertion still aborted before that
result could be emitted and the generated detector ignored the equivalence
metadata. Equivalence now keys the actual registration-presence vector, emits a
canonical profile index/mask, and lets the native detector return that
representative only when every matching profile belongs to the same class.

Materializing the first emitted 1.13.1 policy exposed another mixed-revision
input: derivation regenerated dmSDK TypeScript but not the complete dmSDK
binding pipeline, so its scalar catalog named `EndianSwap16` while the derived
SDK IR did not. The declared derivation now runs the full dmSDK runtime pipeline,
then rebuilds the canonical lowering plan from the finished dmSDK/script inputs
and reruns typed-native plus recording consumers before policy publication.

A fresh full 1.13.1 derivation then proved two more revision leaks. The scalar
thunk generator embedded the current SDK revision in a lifecycle-evidence path;
it now builds that path from the selected dmSDK IR revision and a focused test
rejects literal `/sdk/<revision>/defoldsdk` paths in that package-owned emitter.
The dmSDK runtime also consumed current-revision target metadata and symbol
evidence. The derivation chain now regenerates Defold's bundle-target registry
from the selected source and measures symbol linkage from that revision's exact
SDK archive before any dmSDK lowering consumes it. A historical target present
in source metadata but absent from the published SDK link plan is reported as an
unavailable target rather than aborting every other target's evidence.

The optimized dmSDK families were then made route-local and source-derived:
named scalar, enum, digest/span/hash, arena, borrowed handle, scratch scalar-out,
and C-string specialization drift now withdraws only that optimization while the
universal recipe remains. Target-conditionals are generated from the selected
Defold bundle manifests instead of being copied from the checkout pin. The
canonical lowering planner no longer asserts the current revision's literal API
counts; it verifies the current input sets and their self-consistency.

The unchanged package/compiler code subsequently completed the full Defold
1.13.1 derivation: 19 dmSDK steps, 31 script steps, the canonical lowering plan,
typed-native bridge, recording engine, and a 19.50 MB policy with 56 namespaces
and 197 subtrees. Its dmSDK catalog contains 1,336 universal recipes with zero
omissions. Policy-only materialization wrote 20 documents, 28 SDK files, and
118 repository outputs; a second pass wrote zero files. All SDK files and
repository outputs matched the historical source-pipeline result byte-for-byte,
and all 19 non-sentinel IR documents were semantically equal after JSON parsing.
This closes the two-revision structural proof. It is generation/materialization
evidence, not a claim that every emitted binding was run in a live engine.

## 2026-09-24 - War Battles command-beacon objective tranche

The next Stage-3 product slice adds a fixed central command beacon to team
matches. `BattleWorld` counts live team-1/team-2 tanks in a 96 px radius each
tick, advances signed capture progress, decays contested progress toward
neutral, and awards a team objective point after 180 authoritative ticks. The
owner, progress, both team scores, and capture events are part of the fixed
snapshot header; protocol 7 therefore rejects peers that cannot decode the
expanded 17,760-byte raw image and 17,776-byte keyframe. A three-point score
ends offline team rounds through the existing bounded restart path.

Bots periodically select the beacon as their movement goal through the same
input staging path as humans. The Defold HUD owns one additional text node for
owner/progress/score and coalesces capture events into the existing bounded
announcement node. Free-for-all remains inert because team-zero players never
contribute. Focused core coverage proves capture, event emission, snapshot
restore and state-hash equality; integration coverage checks the authored HUD
node and generated source path. These are deterministic/in-process and source
integration observations, not a visual-quality or WAN claim.

## 2026-09-24 - Static application selection and native reattachment seam

The native extension now distinguishes a single Static Hermes application unit
from bounded auxiliary transport/polyfill units. Auxiliaries evaluate first and
the application evaluates last through `Runtime::loadStatic`; the presence of
an application is authoritative and prevents fallback to `/deherm/app.dehermc`.
The registry uses fixed static storage, permits a same-role re-registration as
an idempotent Defold engine-reboot operation, and rejects null, cross-role,
second-application, and over-capacity registrations. Script detach discards the
finalized native runtime and unbinds the inspector; a subsequent attachment
re-evaluates the registered application or the retained bytecode resource.

A focused native executable compiles the production registry and proves empty
state, stable auxiliary order, same-role idempotence, role conflicts, the
single-application invariant, and the sixteen-unit bound. Extension syntax
checks cover 61 native/debug and 58 HTML5 translation units. The packaged
War Battles engine proof remains Dynamic Hermes and loaded
`/deherm/app.dehermc`; no authored War Battles module is registered as the
Static application yet, so this wave proves the runtime selection/lifecycle
seam rather than a full Static gameplay graph.

## 2026-09-24 - Packed SDK emitter and repository generator separation

The npm package boundary audit found that the policy materializer imported
script and dmSDK modules which also contained repository paths, reference-
archive ingestion, reviewed overrides, and generator runners. Those modules
are now split by ownership: `packages/compiler/src/sdk/` contains only the
supplied-input emitters used by policy materialization, while the private
`packages/generator/src/sdk/` modules own source ingestion and repository
writes. Repository command shims and generator-source registries point at the
private owners; materialization continues to reproduce the generated SDK.

The packed-file classifier now fails closed when a path has neither a forbidden
nor a positive stable classification. The previously implicit root metadata
and binary files have explicit classes, and focused tests distinguish private
generator entrypoints from the exact packed SDK emitters and pin their exported
capabilities. The measured dry-run tarball remains 214 files. All 214 are
classified, all five generated exceptions retain explicit package-side
provenance, the 14 public entrypoints reach 87 local runtime inputs, and no
packed file contains the full, 12-character, or binary-Base64 locked Defold
revision identity.

## 2026-09-24 - War Battles acknowledged admission and crash-durable state

The reconnect protocol is now version 8. A welcome stages a credential, but the
server commits its generation only after the client echoes the exact 40-byte
credential in `welcome-ack`; a locally enqueued welcome is no longer treated as
remote receipt. Missing acknowledgement closes and releases the session after
five seconds. A focused loss test proves that dropping only the acknowledgement
keeps the prior credential current and resumable. Admission expiry and grace
windows now use bounded half-range uint32 serial ordering, including a focused
wraparound credential and ledger test.

The Deno WebSocket fallback rejects missing and cross-origin upgrades by
default, permits only loopback HTTP(S) origins without configuration, and uses
an exact configured allowlist for deployments. Durable session and world files
share one replacement primitive that syncs the temporary file before rename
and syncs the containing directory afterward where the host supports directory
sync. Compose runs a bounded root-only volume ownership migrator, then runs the
long-lived server as fixed uid/gid 10001.

Focused TypeScript admission/protocol/durability tests pass. The real
Chrome-to-Deno HTTP/3 gate completed protocol-v8 admission, three snapshots,
and at least three server-accepted datagram inputs. The Bob-built Defold 1.14.0 macOS
application also re-ran to graceful exit and refreshed its source-bound runtime
evidence. These observations prove the named loopback and packaged boundaries;
they do not claim WAN ingress, public certificate deployment, matchmaking,
application identity, secret-manager integration, or native Defold networking.

## 2026-09-24 - Policy-realization and installed-experience ledger audit

The policy-only consumer has no remaining correctness dependency on a Defold
checkout. Focused materialization/client tests regenerate the 28 SDK files,
118 revision outputs, and lowering plan against authenticated source-pipeline
hashes; reject document, descriptor, capability, version, and path tampering;
reuse a warm authenticated cache offline; and write nothing on a second pass.
Issue #93 therefore remains a size and ownership optimization only. Its precise
remaining compatibility-source debt is 12 SDK files (105,573 materialized
bytes) and 106 revision outputs (1,720,303 bytes), plus redundant derived
documents in the 25,078,691-byte reachable policy graph. The current npm dry
run is 605,060 compressed bytes and 2,557,962 unpacked bytes; those package and
policy measurements remain separate.

Issue #96's previously named literal VS Code gap is closed by the checked VS
Code 1.129.1 record showing current-schema live values at all four authored
arena property declarations. The installed-HMR soak remains historical evidence
bound to its recorded package digest; after `0b75079` changed the package, its
current-tree checker correctly reports stale. That freshness result does not
erase the observed soak or reopen completed developer-experience functionality.
The development-session test fixtures had not adopted the revision-policy
component contract required by the public `deherm dev` path, so four tests
failed before entering the loop. They now install the same generated contract
fixture; all nine focused session tests pass without introducing a package-side
fallback or weakening the package/policy boundary.

## 2026-09-24 - Generated Defold host facade and pilot last-chance loop

The project generator now emits one collision-checked `defold` object by
combining the selected policy's actual Defold-root members with déherm's stable
host adapter. War Battles and new scaffolds consume `defold.log` through
`@deherm/project`; authored gameplay no longer declares the private
`__defoldHostV1` transport symbol. The generated context surfaces retain their
policy masks instead of widening back to the complete Defold root. Focused CLI,
package, and host tests pass, and a regenerated War Battles project type-checks
all shared, game-object, GUI, and render contexts against Defold revision
`7f0f554f41f9dce1e0ddff99bf08200657d1ee05`.

War Battles now carries authoritative tank, infantry, and dead modes. A tank
loss ejects a fragile pistol-equipped pilot; depot entry acquires a replacement
tank; moving hostile tanks can crush pilots; and terminal death alone scores.
Snapshot version 7 carries the mode, the HUD points toward the nearest depot,
and bots use persistent reaction-window aim rather than rereading exact target
position every tick. All 67 focused core tests pass, including ejection,
terminal scoring, snapshot restore, depot acquisition, crushing, bot difficulty,
and deterministic 32-player bandwidth. Generated Defold mirrors are fresh and
War Battles type-checks. These checks prove deterministic logic and source
projection; an updated Bob/Chrome visual playability observation is still a
separate gate.

## 2026-09-24 - War Battles production-art direction and sponsored portrait seam

The showcase now has separate zero-credit art-direction mockups for the title,
combat HUD, and full battlefield under `examples/war-battles-online/design/`.
The world target replaces the flat repeated tutorial grass with a readable
volcanic-industrial tile grammar and calls out the complete production families:
terrain, cover, hazards, objectives, tanks/turrets, ejected heroes, pickups,
projectiles, effects, wrecks, and minimap/HUD composition. These images are
design targets only; they are not runtime evidence or atlas inputs.

Sprite Fusion produced one reviewed 64x64 driver portrait family and one
eight-frame idle animation for 30 credits total. The API wrapper records request
ids, input hashes, output asset ids, local paths, and remaining credits without
persisting the credential. `tools/generate-hud-art.mjs` owns explicit frame cuts,
two-pixel padding, anchor metadata, hashes, the Defold atlas, and freshness
verification. The runtime title carries a readable `PIXEL ART SPONSORED BY
SPRITE FUSION` lockup. Driver content now assigns one stable identity to every
one of the 32 authoritative player/tank slots while sharing four planned visual
variants; the same identity survives tank ejection and replacement. A cold
Bob/Chrome screenshot is still required before claiming the new title/HUD as
visually proven in engine.

Sprite Fusion then produced two nine-candidate, 16px-class world batches for 30
additional credits, bringing the total spend to 60 and the recorded remaining
balance to 3,240. The pickup-pedestal batch is useful source art: the compact
first candidate is selected as the neutral pickup base, with detailed variants
reserved for depots and rare pickups. The request named basalt floor did not
satisfy its seamless, opaque terrain contract. It is not shipped as terrain;
five candidates are reclassified as refinery vents, lava fissures, and pipe
props. This exposed the correct tool boundary: Sprite Fusion's documented API
owns source-art generation, while checked-in local generators and Defold's
native formats own tileset grammar, weighted variants, collisions, gameplay
roles, atlas assembly, seeded maps, and freshness checks. The browser Tilemap
Editor has no documented automation API and is not a build dependency. No
further credits were spent while making that correction.

The approved world subset is now mechanically integrated without another API
call. `tools/generate-world-art.mjs` validates the immutable Sprite Fusion
selection and request manifests, normalizes the chosen pickup pedestal and five
hazard/pipe motifs into a deterministic 96x16 atlas, and rejects stale hashes,
asset IDs, or dimensions. `tools/generate-art.mjs` imports those six roles into
the single Defold `arena-tiles.tilesource`; `tools/generate-arena-tilemap.mjs`
then emits a native `decor` layer from the authoritative four hazard positions
and uses the selected pedestal at authoritative pickup pads. Focused generation,
freshness checks, and the four world-art tests pass. This proves deterministic
projection and native map emission; it does not yet prove the new pixels are
visually correct in a running engine.

## 2026-09-24 - Native Defold map proof and restart-required resource lane

The checked-in arena generator owns the map rather than depending on an
undocumented external editor API. It deterministically emits Defold's native
`arena-tiles.tilesource` and three-layer `arena.tilemap`; focused world-art,
freshness, TypeScript, and integration checks pass. A Bob-built macOS engine
then rendered the generated terrain, concrete structures, markings, imported
Sprite Fusion refinery props, pickups, tanks, projectiles, leaderboard, and HUD.
The live engine logged `war-battles:title-hidden-by-deploy` after a real HID
mouse event. This is visual/runtime evidence for the current native map path,
not a claim that the art direction is finished; the observed ground variants
remain too repetitive for the production target.

That exercise also found a false HMR claim. Bob rebuilt and reloaded
`game.input_binding`, but the active collection retained the action table it had
when its input stack was created. The dev coordinator now classifies authored
`.input_binding` files with `game.project`, native extensions, and extension
manifests as restart-required resources. After the successful Bob build it logs
the exact sources, gracefully stops the running engine, and relaunches it
instead of treating the resource reload acknowledgement as activation. An
input-binding-only batch also bypasses the TypeScript compiler, so it cannot
announce an unchanged bundle as a new HMR generation. The focused classifier
tests, all 20 dev-core tests, oxlint, and oxfmt pass.

A fresh TUI session then supplied runtime evidence for the automatic branch. A
whitespace-only `input/game.input_binding` edit produced a Bob build and the
explicit `restarting for non-reloadable Defold resource` diagnostic, stopped
engine PID 86903 with `SIGTERM`, launched PID 87017, reconnected the native
Hermes inspector with connection epoch 2, and resumed component snapshots and
telemetry. Restoring the file byte-for-byte repeated the restart with PID 87195.
The session contained only startup compiler generation 1: neither input-only
edit emitted a second compiler generation. This proves the native debug-session
restart coordinator on this macOS host; it is not evidence that Defold can
hot-swap an active input action table in process.

## 2026-09-24 - Integrated generated-state seal after GUI handle and HMR repairs

The GUI borrowed-handle repair was regenerated through its owning lowering
pipeline, then propagated through the binding plan, recording engine,
typed-native bridge, component capability, Static Hermes War Battles
projection, content-addressed API policy, and frozen source-pipeline SDK
manifest. The resulting policy root is
`4b1ddb27e67dddf0b3ad2cef99a25e0e7a4cbc1bafc772f406f14ccd92939674`.
The complete `pnpm check` passes: 926 script routes reconcile exactly, all
1,361 dmSDK recipes remain materializable, both clean-room regeneration gates
are byte-identical, policy-only SDK reconstruction matches the explicit
old-pipeline fixture, and all type, LSP, resource-semantic, War Battles
projection, performance, session, and knowledge gates pass.

Focused native evidence also passes after the reseal. Seventeen generated
handle tests cover all 407 classified routes, exact optional/nil arity, legacy
GUI-node codec compatibility, deterministic generation, warning-clean C++, and
the pinned Lua 5.1 router. The ASan/UBSan generated-family suite executes 405
adapter-supported handle routes across six engine profiles, plus URL, dynamic
value, callback, value-tail, overload, table-record, recording, and dmSDK
families. It reports protected-error, stale-handle, kind-mismatch, reentrancy,
exhaustion, and lifecycle success with zero warmed allocation calls. Two
upstream-commented Box2D user-data routes remain source contradictions in the
published report; they are not suppressed from the mirrored public surface.

The War Battles durability suite exposed one scheduling-sensitive test helper:
under parallel host load, twelve fixed `setImmediate` turns did not always
outlast the asynchronous HMAC resume handshake. The product path was repeatably
healthy in isolation. The test now waits for the bounded handshake state change
for at most 64 event-loop turns and still asserts the exact `ready` state and
player identity; the complete 80-test game/session suite passes afterward.

## 2026-09-24 - Installed HMR freshness and diagnostic closure

The packed-package HMR command was not reaching the reload transaction. Its
driver silently defaulted to offline resolution, so a current stable runtime
source tree could compile against an older authenticated generated surface for
the same Defold revision. The reproduced failure was exact: the stable scalar
adapter referenced `script_handle_lowering::LegacyHandleApi`, while the cached
generated header predated that type. A second independent default pointed the
dev-SDK build at the production hosted Extender, which rejected the SDK's
`r8Cmd` platform field before native compilation. Neither failure was evidence
against the Hermes HMR transaction.

The installed soak now refreshes policy by default, preserves an explicit
offline request, and uses the pinned local Extender unless the caller supplies a
different server. Native Bob failure collection now follows Extender's actual
`build/<platform>/log.txt` output rather than the compiled-resource
`build/default` tree, and aggregate soak errors print their nested root causes.
Focused launch-policy, diagnostic, and dev-builder tests pass. A fresh command
with no environment overrides completed six live component edits through the
packed npm package: the engine retained 40 entities, began with 51 components,
emitted seven telemetry samples, and peaked at 56 components. This is native
macOS packed-package HMR and telemetry evidence. Non-reloadable Defold resource
changes remain rebuild-and-restart behavior, and the hosted production Extender
remains incompatible with this pinned dev SDK.

## 2026-09-24 - Installed HMR proof leaves the project unchanged

A fresh rerun reproduced the repaired six-cycle transaction through the packed
npm package and pinned local Extender: 40 entities survived, the baseline held
51 components, seven runtime telemetry samples arrived, and transient gameplay
peaked at 56 components. Running the command inside the restricted network
sandbox instead failed before engine launch with the surfaced policy-fetch
error; that is environment evidence, not a runtime activation failure.

The successful proof exposed a separate harness side effect. The installed CLI
correctly regenerated `defold/deherm.lock` for its harness-only
`main/arena.script.ts` entry and temporary edit fingerprint, but cleanup only
restored the authored TypeScript source. The same run also replaced the
application bytecode and its sidecars, leaving the restored lock inconsistent
with the next build. The driver now treats the generated lock and application
artifacts as part of its owned transaction: it snapshots the exact pre-run
bytes, waits for the complete CLI/Bob/engine process tree to close, then
restores each file or removes it when the pre-run state was absent. A focused
filesystem test covers both cases. Runtime behavior and cleanup evidence remain
separate.

## 2026-09-24 - Seeded Defold-native arena grammar

War Battles no longer couples its live component to two hard-coded crate and
sandbag tile ids. A shared semantic projector now converts the authoritative
`ArenaMap` into caller-owned ground, decor, and mark role buffers. The art
generator emits three complete role-to-tile contracts and an explicit
four-neighbour wall grammar covering all sixteen masks; the native `.tilemap`
generator and the live component consume the same generated TypeScript
contract.

Focused evidence passes for all sixteen masks, the allocation-free projection,
all three theme tables, generated-art freshness, seam and opacity checks,
Defold-source mirroring, TypeScript context checking, and temporary native
`.tilemap` materialization for frontier, refinery, and canyon seeds. The
generated atlas was visually inspected at an integer 8x scale. The default
frontier map now has fresh packaged-native runtime evidence; a non-default map
seed has compile and generated-resource evidence but has not yet been observed
in a live packaged engine.

## 2026-09-24 - Current War Battles HMR remains transactional

A fresh packed-package/native run disproved the suspected runtime regression.
Six consecutive edits produced six distinct bundle fingerprints, each was
acknowledged by the running Hermes runtime, gameplay advanced to tick 781, and
the arena instance plus persistent component identities survived. The run
started with 40 entities and 51 components, peaked at 55 components, and
observed 65 transient identity detachments after the first accepted reload.
The refreshed evidence is recorded in
`examples/war-battles-online/evidence/installed-hmr-soak-native.json`.

The investigation did expose a false-negative harness configuration. A
one-cycle soak could complete a real reload and then inevitably fail the
post-first-reload detachment assertion, which requires at least two accepted
reloads by definition. The command, evidence validator, and runner now reject
cycle counts below two before starting Defold. This is harness correctness;
the six-cycle native transaction above is the runtime evidence.

## 2026-09-24 - Browser HMR uses the pinned development Extender

The browser HMR gate reproduced a target-connect timeout while native HMR
continued to activate exact bundle fingerprints and report live telemetry. The
browser session had omitted its build-server selection, so Bob sent the pinned
Defold development SDK to the production Extender. Production rejected the
SDK's newer `r8Cmd` schema before an HTML5 page existed; this was a build-lane
configuration failure, not a browser activation failure.

Native and browser HMR now consume the same environment-overridable local
development launch policy. A fresh wasm-web run against the pinned local
Extender connected the browser host, observed browser telemetry, rebuilt an
authored TypeScript edit, and acknowledged the exact new fingerprint
`5d10d3df80ac54660862328251030989d26a39c233921bda9a7149d09a8b66c3`
as browser generation 3. The gate also fails immediately on the real Bob or
browser diagnostic and restores `deherm.lock` plus the mirrored application
bundle and sidecars only after the dev process has exited. This is browser
event/page evidence, not visual canvas evidence.

The broader Static Hermes gate then caught the reason all mirrored artifacts
must participate in cleanup: restoring the lock alone left the browser gate's
development bundle on the canonical Bob input path. The public one-shot
compiler owner regenerated the canonical application and lock together, the
packaged native runtime re-observed that bundle through graceful teardown, and
a subsequent browser HMR run preserved the bundle, bytecode, source map, and
lock hashes exactly. The 12-test Static Hermes product gate and packaged-runtime
freshness check pass against the refreshed artifact.

## 2026-09-24 - Non-default arena theme executes in packaged Defold

The remaining seeded-art runtime boundary is now explicit. The
`runtime:arena-theme` gate edits only a temporary `main.collection` map-seed
property, builds into an isolated Bob output through the pinned local Extender,
runs the packaged native engine, requires the refinery theme marker and normal
arena initialization, performs the same component-aware graceful shutdown as
the primary packaged gate, then restores the source bytes and removes the owned
output. A fresh arm64-macOS run observed
`war-battles:arena-theme:refinery:seed=1` and exited cleanly through
`@system/exit`.

The first attempted seed also produced useful negative evidence: a large
32-bit integer authored as a Defold number property was rounded by the compiled
float property representation (`1463898691` became `1463898752`). The final
gate uses an exactly representable editor seed and tests that constraint.
Full-width network and simulation seeds are still uint32 values after entering
TypeScript. The successful marker proves the generated component executed the
non-default tile projection without a rejected engine diagnostic; it does not
claim human visual inspection or browser/GPU parity.

## 2026-09-25 - Windows native WebTransport links multi-config dependency outputs

The first full native-artifact matrix after the QUIC replication wave compiled
the WebTransport core on Windows but failed while linking its C++ runtime test.
MSBuild placed the pinned Mbed TLS archives under `library/Release`, while the
picoquic discovery variables named the single-config `library` path. The root
CMake graph now includes `CMAKE_CFG_INTDIR` only for multi-config generators,
so MSBuild resolves its selected configuration and Ninja/Make retain their
existing paths. A source-level contract test guards the distinction. Local
single-config native compilation and tests remain separate evidence; the
replacement Windows matrix is the authority for the MSBuild path.

The matrix then proved the Windows compile, native runtime test, and archive
upload, but its final cross-host audit found that the Windows packager had
computed a different release fingerprint from the Linux planner. Git had
materialized the same source text with CRLF, and the fingerprint hashed checkout
bytes rather than canonical source text. Native artifact identity v3 now hashes
all declared text inputs after deterministic LF normalization. A fixture
rewrites the CMake input to CRLF and requires the identity to remain unchanged;
real source edits still rotate it. The earlier mixed-identity release remains
invalid evidence and is not consumed by the generated index.

## 2026-09-25 - War Battles simulation ticks wrap as uint32 end to end

The network admission ledger was wrap-safe, but the live simulation was not:
`MatchServer`, `BattleWorld`, `BattleClient`, offline play, and bots still mixed
plain JavaScript ordering with a uint32 wire clock. A match reaching
`0xffffffff` could reject the next queued input, misorder post-wrap snapshots,
stop prediction replay, and store the last-input tick as a negative `Int32`.

All simulation paths now use the shared half-range serial helpers. The input
ring has an explicit fixed validity bitmap, so `0xffffffff` no longer aliases
an empty slot. Snapshot version 8 consumes the reserved per-player byte for a
last-input validity bit and preserves the tick as uint32; protocol version 10
makes the wire incompatibility fail closed. Two focused regressions cross the
boundary through world/snapshot restore and through the complete welcomed
client/server prediction, redundant-datagram, bot, and snapshot path. Core
tests and TypeScript context checks pass. Generator-owned evidence was refreshed
before this wave, and the public `pnpm stack` path subsequently rebuilt the Bob
archive and observed protocol-10 native admission, accepted QUIC-datagram
inputs, and repeated Hermes heap/frame/root/handle/arena telemetry. This local
runtime does not promote the result to WAN or cross-host evidence.

## 2026-09-25 - Reliable admission is ordered and native close owns its bytes

The reported `control message before hello` was a real ordering bug: one QUIC
stream delivered frames in order, but the server dispatched its asynchronous
HELLO and later synchronous control callbacks concurrently. A fixed 32-frame,
256-KiB queue now serializes that dispatch without copying retained immutable
frames. Client control and ping are unavailable until WELCOME_ACK has been
queued. Positive delayed-admission coverage and negative pre-HELLO, pre-ACK,
and queue-overflow coverage pass as part of the 98-test core suite.

The native close path separately retained a pointer into command scratch and
closed QUIC with the mapped WebTransport application code. The packet loop now
owns the reason in fixed storage, sends WT_CLOSE_SESSION plus CONNECT FIN, and
uses a bounded H3_NO_ERROR connection teardown. Fresh ASan/UBSan and native
tests pass. A live picoquic/Deno probe observed exact local code `1` and reason
`known-close-reason`; Deno reported `256:` because version 2.9.7 exposes the raw
H3_NO_ERROR connection close and does not consume the post-handshake capsule.
The local exact result is runtime evidence. The connection backlog transition
supports peer transport receipt only; it is not promoted to proof of Deno
application-level capsule consumption.

## 2026-09-25 - WebTransport snapshots supersede unfinished state

War Battles now treats the fixed snapshot-send ring as unfinished transport
work rather than acknowledgement history. Before admitting a newer 20 Hz
authoritative frame, the server aborts every older unsettled per-snapshot stream;
every settled disposition releases its slot immediately. A host that ignores
cancellation remains constrained by the existing eight slots and injected-clock
300 ms stale deadline, so latest-state preference does not turn a broken host
into unbounded stream creation. Delta safety is unchanged: every frame still
uses only the latest client-applied acknowledgement as its base, never an
unacknowledged sibling.

A joined `MatchServer` to stream-shaped WebTransport regression stalls the old
stream at `writer.ready`, observes exactly one stream-local abort, and then
observes the newer tick cross a fresh stream without closing the session. A
second frozen-clock regression settles twenty consecutive sends and proves that
completed work never consumes the eight unfinished slots. The cancellation-
ignoring regression still proves the hard cap, and the complete core plus new
focused suite passes 105/105. This is deterministic adapter evidence, not a WAN
congestion or packet-capture observation; independent streams avoid stream-order
head-of-line blocking but still share QUIC connection congestion.

## 2026-09-25 - Snapshot bandwidth has ordinary and adversarial bounds

The first bandwidth ledger found 46,386 application payload bytes/second/client
in the deterministic 32-player 20 Hz trace. Of 463,860 bytes, 330,932 were
four-byte byte-run headers; the codec was paying more to describe changes than
to carry them. Protocol 11 now uses unsigned-varint gap/length runs, sparse
keyframes, and canonical inactive projectile records. The same owner-recorded
trace is 30,022.2 bytes/second/client (240.18 Kbit/s), p95 is 1,726 bytes, and
the largest keyframe is 4,558 bytes. The keyframe target passes; the ordinary
24,000-byte/s and p95 1,100-byte targets do not.

The evidence now also carries the non-statistical hard bound: a full 17,904-byte
frame at every 20 Hz send is 358,080 bytes/second/client, or 91.67 Mbit/s of
server payload for 32 clients before transport overhead. It fails the explicit
64,000-byte/s adversarial target. This closes the measurement gap but not the
format frontier. The next format must use schema field masks, bounded integer
widths, and trajectory-shaped missile creation/change/removal so fixed pool
capacity is never confused with live network state.

Focused core, latest-state, presentation-smoothing, and performance tests pass
113/113 after the change. This is deterministic codec evidence, not a packet
capture and not a WAN throughput claim.

## 2026-09-25 - Protocol 12 carries projectile trajectories, not repeated poses

The rollback image remains an exact 17,888-byte local structure. Protocol 12
now projects it into an 11,232-byte network image whose 15-byte projectile
records use bounded integer fields. Position is encoded as the fixed-point
trajectory phase `position - tick * displacement` modulo the 15-bit coordinate
field; lifetime is encoded as the modulo-256 expiry tick. Both are invariant
during straight flight. Spawn, bounce, pierce/correction, and despawn therefore
change the acknowledged-baseline image, while ordinary motion does not. The
client expands each record back to exact rollback `x`, `y`, and remaining life.

The checked 32-player ten-second trace sends 218,587 bytes at 15 Hz: 21,858.7
application payload bytes/second/client, with 1,340-byte p50, 2,750-byte p95,
and 4,358-byte maximum/keyframe. Projectile attribution fell from 24,234 to
15,287 bytes. The runtime enforces a 3 KiB normal frame, one recovery frame per
second, and a 12 KiB recovery ceiling. That bounds admitted application payload
at 54,256 bytes/second/client, excluding QUIC and lower-layer overhead. Player
changes and byte-run metadata now dominate; field-mask player projection is the
next bandwidth target.

Focused coverage proves exact compact/expand round trips, byte-identical
straight trajectories across a uint16 tick boundary and modulo-256 expiry,
fail-closed
range/reserved-bit handling, all 512 live projectiles inside the fixed recovery
frame, and recovery-credit admission. The deterministic performance harness
also expands and byte-compares every projected snapshot before reconciliation.
This is codec and in-process scheduling evidence, not WAN packet-capture or VM
allocation evidence.

## 2026-09-25 - Protocol 13 compacts exact player state and redundant inputs

The local rollback image remains 17,888 bytes, but the network projection now
stores every 96-byte player record in an exact 66-byte schema. Narrowed fields
have explicit content/simulation bounds, unbounded velocities and counters stay
full width, six reserved bits reject noncanonical payloads, and the performance
harness still expands and byte-compares every complete rollback image. Together
with the trajectory records, this reduces the fixed network image to 10,272
bytes and its framed recovery capacity to 10,288 bytes.

The client still samples and predicts input at 60 Hz, but the unreliable lane
now emits at 30 Hz. Its two new commands plus prior two-command loss window sit
behind one match/player, acknowledgement, tick, and sequence header. A command
adds six bytes, so the steady-state datagram is 50 bytes instead of four
32-byte packets. Tick and uint16 sequence ages are reconstructed across wrap,
and a bounded reconciliation rewind starts a new contiguous suffix instead of
producing an ambiguous bundle. The decoder validates checksum, exact length,
canonical ages, reserved bits, and every command before simulation admission.

The checked 32-player trace now records 20,165.9 downstream application bytes
per second/client and 1,500 upstream bytes per second/client. Its p50/p95/
maximum frames are 1,252/2,167/3,909 bytes. The enforced downstream admission
bound is 53,296 bytes/second/client because at most one 10,288-byte recovery may
replace one of fifteen 3,072-byte normal frames per second. These are codec and
in-process application-payload measurements; QUIC/H3/TLS/UDP/IP overhead and
WAN behavior remain unmeasured. Generic byte-run metadata and player changes
remain the dominant downstream cost, so a field-aware delta plus an explicit
hitscan event journal is the next network tranche.

The cadence follows the source-backed Quake III shape rather than copying a
number from memory: [`CL_CreateNewCommands`](https://github.com/id-Software/Quake-III-Arena/blob/master/code/client/cl_input.c)
creates commands at the client frame cadence, while `CL_ReadyToSendPacket`
throttles packet emission and lets commands accumulate; stock
[`cl_maxpackets`](https://github.com/id-Software/Quake-III-Arena/blob/master/code/client/cl_main.c)
defaults to 30 and `cl_packetdup` defaults to 1. Our fixed simulation produces
exactly two new 60 Hz commands between sends and retains the preceding pair as
the explicit redundant window.

Adversarial review closed two pre-commit gaps. Player compaction now applies the
same gameplay bounds as expansion (`overdriveTicks <= 600`,
`boostCharge <= 90`), so every encoder-accepted record is decoder-accepted.
The one-slot pre-`WELCOME_ACK` input buffer now retains the newest tick under
uint32 serial ordering, with a uint16 sequence tie-breaker for same-tick
corrections; a later-arriving stale QUIC datagram cannot regress admission.
Focused negative and cross-lane reordering tests cover both fixes.

## 2026-09-25 - Protocol 14 removes deterministic clock motion from player deltas

The exact network projection now treats four monotonically decreasing player
timers as expiry phases, and accepted input tick/sequence coordinates as phases
relative to the enclosing snapshot tick. Those values reconstruct byte-for-byte
into the broad rollback image, including across uint32 tick wrap, but remain
stable in the acknowledged network image while the underlying clock advances.
Zero countdowns retain a distinct stable sentinel. The projection also applies
the source-enforced `TANK_MAX_IMPULSE_SPEED` component bound, representing each
velocity in 18 bits rather than retaining an unneeded signed 32-bit lane. This
shrinks each player record from 66 to 62 bytes and the fixed network image from
10,272 to 10,144 bytes.

Source review found that movement clamped velocity before projectile impacts,
which allowed a post-impact value to exceed the named ceiling until the next
tick. The authoritative step now reasserts the same vector-magnitude ceiling
after projectiles, objectives, and hazards. A focused boundary test covers the
invariant; the encoder still rejects a caller-mutated out-of-range snapshot.
The 18-bit projection therefore rests on an enforced simulation rule, not only
the current deterministic workload.

The deterministic 32-player, 15 Hz trace falls from 20,165.9 to 14,466
application payload bytes/second/client. Median/p95/largest frames move from
1,252/2,167/3,909 to 858/1,968/3,621 bytes. Player data falls from 112,051 to
86,242 trace bytes and run metadata from 68,585 to 37,395; projectile bytes stay
15,287. The ordinary, keyframe, upstream, and adversarial admission targets
remain green. The 8,000-byte/s stretch and 1,100-byte p95 targets remain open,
so separate exact owner correction versus remote presentation state remains the
next compression frontier.

Focused codec tests prove exact all-field round trips, a post-movement mortar
impulse reaching the new velocity boundary, noncanonical countdown and
reserved-bit rejection, retained inactive input sequence, timer and input
phases across uint32 wrap, and all-projectile recovery capacity. The
performance harness expands and byte-compares every network image before using
it for reconciliation. These are deterministic in-process codec measurements,
not WAN packet capture, transport-overhead, wall-clock, or VM-allocation
evidence.

## 2026-09-25 - Capped-link matrix closes snapshot supersession starvation

The authoritative load seam now serializes every production transport payload
through independent per-client uplink/downlink speed caps in addition to its
seeded latency, jitter, datagram loss, reordering, queue capacity, and
backpressure. Loss is applied after bottleneck serialization, so a dropped
datagram does not create free bandwidth. Its evidence schema records offered,
serialized, delivered, dropped, cancelled, backpressured, and direction-
attributed bytes; peak queued bytes; maximum serialization delay; ten-second
workload utilization; and the explicit application-payload-only boundary.

The first 160 Kbit/s downlink run reproduced a product failure: the server
superseded snapshots every 66.7 ms, while serialization plus modeled latency
often exceeded that interval. Almost every stream was cancelled before the
client could establish a delta base, and input lead adaptation consequently
collapsed. The server now retains a fixed two-stream bandwidth-delay window per
session and coalesces new snapshot samples while both writes are unfinished.
It neither grows a reliable backlog nor starves a capped path. Focused adapter
tests prove two writes may pipeline, a third unfinished ordinary frame is
coalesced, settled sends release capacity, and recovery/stale deadlines remain
bounded.

The sealed three-profile, 32-client matrix covers 256/32, 160/24, and 128/20
Kbit/s downlink/uplink caps. With successively adverse latency, jitter, and
loss, it records input acceptance of 97.32%, 94.81%, and 92.74% and downlink
application-payload utilization of 55.37%, 87.80%, and 87.72%; zero remote
interpolation discontinuities; bounded queues; no protocol errors; and exact
final convergence for every client. Each client is driven by the production
`NetworkBotDriver` and shared `BotController`, not a synthetic input pattern;
all 32 stage 600 commands and even the least-active bot emits at least 474
non-idle commands in every profile. Aim assistance is disabled exactly as in
the production bot dashboard, so skill-dependent bot aim reaches the wire.
The edge profile intentionally exercises
datagram backpressure. Stale cancellation is instead covered by a focused
stuck-transport regression; legitimate recovery frames receive a size-aware
deadline derived from queued bytes, a 20 Kbit/s minimum serialization rate,
and one second of latency/scheduling grace. A 4.7 KB frame that needs more than
the old 300 ms cutoff now crosses the modeled 128 Kbit/s link. This is the real
`MatchServer`, `BattleClient`, shared network-bot brain, prediction,
reconciliation, and wire codec
behind a deterministic in-memory transport. It is not QUIC wire-byte,
congestion-controller, browser, native Defold, or WAN evidence.

The adversarial re-review independently reproduced the old 300 ms failure,
passed the corrected fixture against the working scheduler, and returned a ship
verdict. Its remaining scheduler observation is non-blocking: if a transport's
write promise resolves on peer acknowledgement, the fixed two-write window
measures 10 Hz at 150 ms RTT, 6 Hz at 300 ms, and 5.2 Hz at 400 ms. That needs
adapter completion-semantics evidence plus an RTT-aware byte window before it
should change. A separate rejected-write regression now proves recovery credit
is retained after transport backpressure, avoiding a 15 Hz large-keyframe retry
loop.

A final product-fidelity review caught that the constrained clients inherited
`BattleClient` aim assistance while the production bot dashboard disables it.
Disabling assistance exposed a deeper ordinary-client defect: `setAim()` was
still replaced by movement direction whenever the tank moved. `BattleClient`
now remembers that an explicit aim source exists and uses movement only as the
pre-aim fallback. A real `BattleClient` plus `NetworkBotDriver` regression
decodes the outgoing compact input bundle and proves the staged bot aim, move,
and quantization reach the wire together. The matrix additionally requires at
least half of every bot's 600 decisions to be non-idle and proves edge pressure
structurally through lower admitted bytes plus greater snapshot shedding than
the mobile profile, rather than a post-hoc utilization constant.

The live projection refresh also found a build-order seam rather than accepting
stale evidence: generated Defold sources must be synchronized before the
one-shot TypeScript bundle is compiled, and Bob must then rebuild each packaged
target that embeds that resource. The example `generate` command now performs
the source sync first. The browser gate rejected the old wasm archive by
fingerprint; a pinned Bob/local-Extender `wasm-web` bundle then passed in Chrome,
and a rebuilt arm64-macOS archive passed the packaged Defold 1.14.0 runtime with
the expected gameplay and graceful-exit markers.

## 2026-09-26 - Protocol 15 closes the eight-kilobyte snapshot target

The player region and generic run headers still owned 123,637 of the prior
144,660 ten-second snapshot bytes. Protocol 15 now compares the exact 494-bit
player schema at its 49 declared field boundaries. A delta carries one 32-slot
mask, seven mask bytes for each changed player, and canonical modular signed
varints against that session's acknowledged baseline. All 32-bit transitions,
including the signed half-range boundary, reconstruct exactly. Non-player
world, projectile, pickup, and cover state retains the sorted sparse-run codec;
keyframes retain the bounded sparse/raw recovery forms. The decoder rejects
reserved field-mask bits, named zero deltas, over-wide or noncanonical field
and run varints, foreign bases, generic runs overlapping the schema-owned
player region, invalid rollback headers/objective/cursors/cover, and foreign
match or arena identities. Client receipt decodes and expands into fixed candidate buffers,
then copies into the accepted pending buffers only after both stages succeed;
a rejected newer stream therefore cannot mutate an older complete pending
snapshot or the history base stored under its tick. Encode/decode use
caller-owned fixed buffers and introduce no per-frame container or heap table.

The default snapshot cadence is now 10 Hz while simulation and input sampling
remain 60 Hz, input datagrams remain 30 Hz, and remote presentation uses the
welcome-advertised cadence. Periodic recovery moves to 40 snapshots, preserving
a four-second interval and a 6.4-second exact-base history. The deterministic
32-player trace falls from 14,466 to 7,756.7 application payload bytes/second/
client, a 46.38% reduction. Median/p95/largest frames move from
858/1,968/3,621 to 705/921/3,300 bytes. The ordinary eight-kilobyte stretch and
1,100-byte p95 targets are now green. The hard admitted ceiling falls from
53,168 to 37,808 bytes/second/client because only nine ordinary frames plus one
recovery frame can be admitted per second.

The production 32-client matrix was tightened rather than left at the old caps:
128/32, 96/24, and 64/20 Kbit/s downlink/uplink. Every client is still driven by
the shared production bot brain for 600 decisions, every final world converges,
and no protocol error occurs. Broadband applies 100-101 snapshots at 12.45
KB/s/client admitted demand; mobile applies 86-88 at 11.75 KB/s; edge
deliberately admits 8.10 KB/s of demand through an 8 KB/s cap, records datagram
backpressure and 49.07%
snapshot cadence shedding, and still applies 51-54 snapshots. The edge input
acceptance ratio is 88.74%; this is a named consequence of the 70 +/- 35 ms,
10% loss, 20 Kbit/s uplink profile, not promoted into a healthy-link claim.

These are deterministic application-payload codec and impaired-transport
measurements. Demand counts bytes admitted during the exact ten-second window;
serialization can finish or be cancelled afterward, so it is not delivered
throughput or observed link utilization. The figures exclude WebTransport/
HTTP3 framing, QUIC ACK/retransmission and congestion-controller bytes, TLS,
UDP/IP, and link-layer overhead. The same revision was then exercised through
real Chrome-to-Deno HTTP/3/WebTransport, a Bob wasm-web browser product, and a
packaged arm64-macos Defold 1.14.0 + Hermes runtime; all three product gates
completed and refreshed their source-bound evidence independently.

## 2026-09-26 - One compiler survives four Defold revisions

The semantic-surface compatibility goal now has a clean four-revision proof.
The data-driven matrix pins current dev plus Defold 1.13.1, 1.12.0, and 1.11.0
by immutable commit. A derivation bug found by the floor lane was fixed at its
authority: repinning a Defold revision now repins `defoldsdk.zip` and its digest
alongside source, reference docs, and Bob, rather than silently parsing old
source against the current public SDK.

Historical drift no longer turns optional fast paths into release gates.
Missing callback, overload, dynamic-value, scalar-thunk, and arena-cstring
specializations are withdrawn and audited for that revision while the public
declaration remains in the universal catalog. Zero-entry generators emit valid
deterministic C/C++ tables and fail closed at dispatch. Public SDK callability
is carried as a compact per-revision recipe fact, so a source-visible function
that the packaged public headers cannot name remains generated but is not
incorrectly promoted into an exact public-SDK call corpus.

The clean-room proof copies the complete public `defoldsdk/sdk/include` header
tree consumed by that classifier. Its first implementation copied only two
headers, which made an absent clean-room input look like a legitimate
`public-sdk-declaration-absent` fact and changed the exact-call partition. The
clean room now reproduces all 1,361 current dmSDK recipes byte-for-byte with 74
specialized exact vectors, 557 public-SDK-callable universal exact vectors, and
730 retained specialization-required routes. The three counts exhaust the
declaration census; none suppresses the universal generated API.

The first public-SDK classifier incorrectly required a word boundary before a
member spelling, which can never match a C++ destructor beginning with `~`.
The corrected token-boundary rule restores five compiler-proven public
destructors to the exact-call corpus and has a suffix-rejection regression.
The classifier now also authenticates the SDK archive sentinel and the exact
sorted present/absent header inventory; a missing complete-archive header is a
revision fact, while an incomplete extraction or non-ENOENT read failure aborts.
Historical workspaces carry the exact producer working-tree fingerprint and
are rejected or freshly re-derived when the compiler changes, so the matrix
cannot silently replay a prior generator's facts.

Fresh isolated derivations and matrix runs passed for all four revisions. The
Script API/dmSDK declaration counts are current `926/1361`, 1.13.1 `807/1336`,
1.12.0 `571/1191`, and 1.11.0 `557/1063`. Each matrix lane reconstructs the
surface from authenticated policy with forward and reverse object enumeration,
requires an idempotent second materialization, compares against the independent
source-derived workspace, strictly compiles the TypeScript SDK, compiles the
specialized dmSDK and Lua exact-call fixtures, and compiles, links, and executes
the universal C ABI and public-SDK-callable exact twins. This establishes
generation, deterministic materialization, compilation, linkage, and exact-call
execution. It does not promote those results into packaged-engine, every-target,
or performance evidence; those remain separate gates.

## 2026-09-27 - First total semantic-pattern selector wave

The compiler now has a revision-neutral dmSDK pattern selector rather than
requiring each family generator to perform an unrelated route search. Patterns
are declarative structural predicates over declaration kind, ABI roles,
directions, arity, family exclusions, and required semantic tokens. They are
ranked by explicit priority and cost; equal-ranked matches fail closed; exactly
one universal fallback is mandatory. The schema rejects route, symbol, and
header selectors, and every decision carries a compact trace.

Borrowed-handle and scratch-scalar-out generation were migrated without
changing their selected census: 158/348 and 7/79 respectively. Their existing
C ABI, Dynamic Hermes/JSI, Static Hermes typed-native, browser direct-memory,
TypeScript, sanitizer, reentrancy, and warmed zero-allocation tests remain the
evidence boundary. Static Hermes remains a direct `$SHBuiltin.extern_c` target,
not a JSI alias.

The fixed-digest family no longer contains four handwritten `dmCrypt` route
entries or a `crypt.h`/symbol-prefix selector. The same structural selector now
discovers the four routes from their ABI shape and admits them only when the
pinned Clang comment AST and declaration line agree on a synchronous hash
buffer contract and exact output byte count. Focused generation, clean-room
comparison, native compile/link/runtime hashing, bounds rejection, and warmed
zero-allocation tests pass. This is generator architecture evidence, not proof
that every remaining name-selected family has already migrated.

## 2026-09-27 - Structural span-family expansion

The next four name-selected dmSDK fast paths now use the same total selector.
Base64 encode/decode derives its mode, bounded destination, and zero-capacity
query semantics from the revision's public comments. ASTC probes derive the
three scalar outputs from Clang comment data and combine them with the stable
16-byte ASTC container preflight recipe. XTEA derives operation mode, the sole
algorithm enum member, and the zero-valued success enum member from the current
IR, while its compiler recipe owns the algorithm's 128-bit key bound. Buffer
hashes derive their 32/64-bit result width and borrowed input-span contract from
ABI roles and public comments. None of the four policies retains a route ID,
header selector, symbol selector, or handwritten entry list.

Focused deterministic generation and native compile/link/runtime suites pass
for all four families. The Base64, ASTC, XTEA, and hash-span harnesses preserve
their bounds rejection and warmed zero-allocation evidence. The hash-span report
now limits its allocation claim to generated glue plus the measured default
engine configuration instead of treating one pinned implementation branch as a
global promise. All declarations still retain their universal recipe, including
the direct Static Hermes frame, beneath these specialized overlays. Hash-state
and the remaining older specialized families are deliberately not claimed as
migrated by this entry.

## 2026-09-27 - Structural hash-state lifecycle

The incremental hash-state family no longer discovers operations with a
`dmHash(Init|Clone|UpdateBuffer|Final|Release)(32|64)` symbol regex or a pinned
header. The generator infers each operation from result and parameter ABI roles,
compatible state-record identities, public summaries and parameter docs, then
verifies the revision-derived callable through the all-target symbol-evidence
matrix. The generated registry still has 10 operations across the 32- and
64-bit state widths, fixed capacity, generation-checked opaque tokens,
consuming final/release operations, fail-closed reentrancy, and no warmed heap
allocation.

The exact-call twin now emits the callable spellings and state-record types
carried by the current IR instead of containing a second handwritten ten-symbol
matrix. Focused sanitizer/runtime tests pass with 100,000 warmed iterations and
zero observed allocations. The public report records the structural selector
decision and source-derived documentation evidence per operation. This is a
specialized overlay only; all 10 declarations retain their universal and Static
Hermes recipes beneath it.

## 2026-09-27 - Revision-derived named scalars

The named-scalar generator no longer carries `dmhash_t`, `ProfileIdx`,
`Thread`, or `TlsKey` definitions, profiler macro symbol regexes, a pinned
candidate count, or a current-revision declaration ID in its package recipe.
It discovers functions structurally from fixed-width scalar ABI roles plus a
named alias resolved from the revision IR. Alias width, namespace
qualification, declaration location, and header digest are revision inputs;
the compiler-owned pattern and cell codec are stable package machinery.

The current revision still produces 21 candidates, 20 allocation-free exact
wrappers, and one archive-evidence blocker. A mutation test removes the
historical ABI-tranche label without changing discovery, and the clean-room
gate now verifies relational completeness rather than the current 20/21 count.
The exact-call runtime remains zero-allocation when warm. Every declaration,
including the blocked specialized route, retains its universal and Static
Hermes recipe.

## 2026-09-27 - Structural enum-value domains

The enum-value package recipe no longer enumerates ten current-revision
declaration IDs or assigns their emit/block dispositions. Discovery now uses
function ABI roles and requires at least one declared enum domain from the
revision IR. A generic source-semantic pass identifies registry-unregister and
documented pre-context adapter-install effects as capability-gated; every other
matching declaration receives the exact-domain fixed-cell codec. Public include
paths and translation-unit group names are derived from each revision header.

The current partition remains seven emitted and three capability-gated routes.
All seven generated C++/JSI translation units compile, the host-safe packaged
SDK routes execute with zero warmed allocations, and a focused test proves the
ten candidates are found without consulting ABI-tranche labels. Clean-room
validation now checks relational completeness instead of pinning 7/10. Every
row retains its universal and Static Hermes recipe underneath this optimized
lane.

## 2026-09-27 - Revision-derived scalar thunks

The original scalar generator no longer consumes the legacy `scalar-direct`
classification, asserts a 31-route frontier, maps six Defold header modules, or
lists five lifecycle symbols and their implementation-source anchors. It now
selects direct native primitive functions from the ABI-shape IR with the shared
compiler pattern selector. Zero-argument initialize/finalize operations are
capability-gated from their signature and source semantics; blocking and pure
browser-safe effects are derived from public documentation and ABI shape.

All revision-derived includes are emitted into one stable scalar binding source,
so a new public header does not require adding a package-side module or build
file entry. The current revision retains the same 26 emitted and five
lifecycle-gated declarations, the same 16 browser-safe routes, native Hermes
BigInt transport for `uint64_t`, and the universal Static Hermes recipe beneath
every declaration. Focused generation, C/C++ compile, source-link, exact
behavior, retention, and warmed 100,000-call zero-allocation tests pass.
Clean-room validation now checks relational completeness instead of pinning the
current 26/31 partition.

The same unmodified compiler then derived and compiled four immutable Defold
lanes. Current and 1.13.1 each selected 31 routes (26 emitted, five lifecycle
gated); 1.12.0 selected eight (six emitted, two gated); 1.11.0 selected seven
(five emitted, two gated). Each row chose the same structural pattern and every
lane completed policy materialization and compile verification. The differing
counts are direct evidence that package code is not replaying the current
revision's route inventory.

## 2026-09-27 - Explicit Defold trust boundary and sound evidence admission

The binding compiler now distinguishes authoritative product existence from
optimization proof. Pinned Defold declarations, build selection, and positive
Lua registrations authorize total API emission. Implementation analysis only
authorizes a specialized transport; insufficient evidence retains the
universal recipe rather than suppressing the API.

An adversarial audit falsified the prior `registration-verified` default and
the admission of partial Clang recovery trees. The corrective wave replaces
absence-based registration claims with a total per-route, per-engine-variant
authority ledger and makes errored translation units incapable of contributing
positive facts. Objective-C++ sources are parsed as Objective-C++ rather than
forced through C++. Synthetic authority-state cases and compiler-error cases
exercise the capability boundary instead of pinning individual Defold symbols.

The remaining soundness work is explicit: make semantic facts causal rather
than co-occurrence based, make one compiler-owned selection plan authoritative
for every family emitter, make clean-room source closure independent of
generated outputs, and put fresh cross-revision relational checks in the
blocking verification graph.

The same wave removed two provenance-only invalidation edges. Static Hermes
vmath now checks a relational partition instead of a reviewed whole-descriptor
hash and frozen current-revision counts. Native probe identity hashes the
executable call plan rather than upstream reporting metadata. A fresh packaged
arm64-macOS Defold 1.14.0 run executed all 14 scalar probes, all 49 value probes,
lifecycle update, and clean shutdown; the evidence log and its authenticated
manifest were recorded from that run.

Generation also exposed and closed a hidden two-pass cycle. Script handle and
universal reports now precede the canonical lowering-plan checkpoint, and
typed-native plus recording-engine consumers run only after that checkpoint.
One generation immediately followed by check-mode succeeds without a second
repair pass.

The dmSDK clean-room proof is no longer circular. Its source closure is now
derived conservatively from all pinned public dmSDK function names and the
Defold engine tree, rather than from the generated semantic-fact artifact being
verified. The proof also carries the complete engine and SDK include closure,
so a clean-room translation unit has the same admission outcome as the source
checkout. Synthetic add, remove, rename, ignored-test, and forged-generated-
report cases pass, followed by byte-identical regeneration of every owned
dmSDK artifact.

The bounded-span semantic extractor now preserves resolved call identities,
local initializers, controlling branches, compound writes, and call-graph
edges. Fixed digest, Base64, ASTC, and XTEA selection join those relations
instead of accepting independent syntax that merely appears in the same body.
New blocking metamorphic tests inject a codec-looking telemetry call, a false
ASTC minimum and output writes, and a 999-byte XTEA scratch array; none changes
the selected production recipe. Removing the actual controlled capacity query,
called parser edge, or key copy forces universal fallback. The causality suite
is now part of the root `pnpm check` graph.

## 2026-09-27 - Compiler-owned bounded-span selection plan

The first four prose-sensitive dmSDK families now share one authenticated
selection plan. The compiler reads the revision IR, ABI shapes, causal Clang
facts, and stable fixed-digest/Base64/ASTC/XTEA recipes, evaluates every
structurally relevant declaration, and records one ranked winner or universal
fallback. The four family generators no longer import or invoke the pattern
selector; they authenticate and consume the plan.

The current revision selects the same ten optimized routes (4 + 2 + 2 + 2), so
the transport and allocation behavior did not regress. New gates reject forged
pattern/family/rank relationships, prove every emitted family row is owned by
the plan, and prevent the four emitters from silently reintroducing independent
selection. The dmSDK clean room owns the new plan and reproduced 116 artifacts
byte-for-byte; focused compile, link, behavior, and zero-warmed-allocation tests
remain unchanged.

## 2026-09-27 - Relational lowering census across Defold revisions

The current, 1.13.1, 1.12.0, and 1.11.0 lanes were rebuilt from their pinned
sources with one working-tree compiler and all four completed policy
materialization, generated TypeScript compilation, specialized dmSDK and Lua
exact-call compilation, universal C ABI execution, and ready exact-call
execution. Their Script API/dmSDK censuses were respectively `926/1361`,
`807/1336`, `571/1191`, and `557/1063`; their lowering-family distributions
also differed, so this is cross-revision reconstruction rather than replay of a
current-revision inventory.

The run reproduced one systemic defect at 1.12.0: the lowering-plan join
required the fixed-digest report's declaration count to equal the number of
optimized discoveries. That revision legitimately had four structurally
eligible declarations, zero proven specializations, and four universal
fallback blockers. Generated-family census validation now joins to
`coverage.structurallyEligible`; focused tests accept complete fallback
partitions and reject structural declaration drift. The repeated four-revision
matrix then passed. This evidence proves generation, materialization,
compilation, linkage, and exact-call harness execution; it does not claim a
packaged engine or every target runtime for the historical lanes.

## 2026-09-27 - Compiler-owned bounded and value selection plans

The bounded-span plan now also owns the two fixed-width buffer-hash routes.
Their emitter no longer calls the selector or reconstructs a pattern registry;
the pre-plan C/C++ fact collector likewise consumes a compiler-owned structural
request helper instead of maintaining a private four-family catalog. Current
behavior remains two generated hash-span adapters, including native exact-call
behavior and zero heap primitives.

A new compiler-owned value plan now owns all 62 current structural decisions
across direct primitive scalars (31), declared enum-domain values (10), and
source-resolved named scalar aliases (21). The three family emitters only
authenticate and render their assigned rows. Tests prove canonical output under
input reordering, local fallback when source semantics are withdrawn, exact
report-to-plan identity, forged-owner rejection, and absence of selector or
catalog imports in covered emitters. The complete dmSDK clean room reproduced
1,361 declarations across 117 byte-identical artifacts; focused native compile,
link, behavior, sanitizer, and warmed zero-allocation evidence for the existing
families remains green.

The same working-tree compiler then rebuilt current Defold, 1.13.1, 1.12.0,
and 1.11.0 from their pinned sources. All four passed policy materialization,
generated TypeScript compilation, specialized dmSDK and Lua exact-call
compilation, universal C ABI execution, and ready exact-call execution. This is
cross-revision generation evidence, not packaged-engine or every-target runtime
evidence. An adversarial inventory also established the next safety boundary:
borrowed-handle and scratch-scalar-out broad shape matches include owned
finalizers/producers and atomics outside their current tranches, so those
families require derived ownership/effect facts before their selectors can move
without broadening semantics.

## 2026-09-27 - Compiler-owned atomic hash-state plan

The generation-checked dmHash state family no longer infers lifecycle roles,
calls the selector, or evaluates symbol evidence inside its emitter. A new
`@deherm/compiler` plan authenticates the revision IR, ABI shapes, symbol
matrix, and stable runtime policy, then records the complete 32- and 64-bit
five-operation lifecycle decisions. The emitter only verifies that plan and
renders its selected rows.

Admission is atomic per state type. Removing or duplicating one lifecycle
operation, introducing another state type for the same width, losing the
structural signature, or withdrawing one member's all-target/all-variant
linkage falls the whole affected lifecycle back to the universal route. The
other width remains independently optimizable. The plan also rejects policy
values the runtime previously accepted but ignored: generation width, consume
operations, reverse default, locking discipline, exhaustion behavior, and the
16-bit slot-capacity bound must now exactly describe emitted behavior.

Focused plan, emitter, generator-pipeline, native sanitizer, and warmed
zero-allocation tests pass. The current revision still selects all ten routes,
and clean-room regeneration reproduces 1,361 declarations across 118
byte-identical artifacts. The same compiler then rebuilt current Defold,
1.13.1, 1.12.0, and 1.11.0; all four passed policy materialization, generated
TypeScript compilation, specialized dmSDK and Lua exact-call compilation,
universal C ABI execution, and ready exact-call execution. This remains
generation/compile/link/harness evidence, not packaged-engine or every-target
runtime evidence. The complete root `pnpm check` also passed after the lowering
plan, typed-native bridge, War Battles projections/evidence, and content-
addressed policy store were regenerated through their owning tools.

## 2026-09-27 - Compiler-owned C-string/value plan

The UTF-8 C-string/value family no longer discovers candidates, parses public
documentation, or selects patterns inside its emitter. A fourth authenticated
`@deherm/compiler` plan owns all 20 current candidates, selects 14 structural
contracts, and records six explicit universal fallbacks. Its source hashes are
causally bound to the exact projection, SDK IR, and stable recipe objects used
to build the plan; object/text skew is rejected.

The migration preserves the previous dense dispatch order and every generated
backend byte shape except for provenance/report changes. Compiler-owned route
identity now deterministically suffixes normalized TypeScript name collisions.
Candidate membership no longer depends on a primary-family classification, and
explicit nullability, encoding, termination, embedded-NUL, retained-pointer, or
asynchronous documentation contradicts and withdraws the specialized contract.
Every withdrawn or selected candidate is relationally checked against the
1,361-entry universal recipe set.

Focused plan/emitter/pipeline tests pass 25/25. Semantic causality passes 34/34.
Clean-room regeneration reproduces 1,361 declarations across 119 byte-identical
artifacts. The generated native adapter compiles and runs under ASan/UBSan with
the existing zero-warmed-allocation assertion. One compiler then verified the
current revision plus Defold 1.13.1, 1.12.0, and 1.11.0 through policy
materialization, TypeScript/native generation, compilation, linkage, and exact-
call execution. Packaged-engine and every-target runtime behavior remain
separate evidence stages and are not promoted by these results.

The complete root `pnpm check` then passed after every dependent artifact was
regenerated through its owning tool. That final pass included the independent
old-pipeline materialization fixture, 926-route Script API accounting, all
1,361 dmSDK universal recipes, exact-call compilation and execution,
119-artifact dmSDK clean-room reproduction, the Static Hermes product gate,
the real HTTP/3 WebTransport loopback, the deterministic 32-player impairment
matrix, 131 War Battles session tests, TypeScript checks, and the OKF graph.
The refreshed runtime evidence proves those named scenarios only; it does not
promote the remaining packaged-engine or cross-target lanes to runtime-proven.

## 2026-09-27 - Borrowed-handle plan and ownership-effect foundation

An adversarial review found that the historical 158-route borrowed-handle
specialization contained eleven lifecycle, refcount, lease-return, and state-
transition operations, including property/font/job-system destruction,
text-layout acquire/release, resource reference increments, connection-pool
return, and window close/delete. The universal dmSDK route remained present, so
the defect affected the optional fast provider contract rather than API
availability.

A fifth authenticated compiler-owned plan now owns the complete 182-route
global borrowed-handle ABI envelope. It selects 147 routes under an explicitly
labeled Defold public by-value-resource trust default and sends 35 revision
contradictions to universal fallback. The emitter no longer imports the pattern
selector or catalog, and exact report-to-plan/source authentication replaces
the circular tranche/count test. Because withdrawing unsafe routes changes the
dense private provider IDs, all generated consumers moved atomically to
provider ABI v2.

The focused plan, emitter, native compile, ASan/UBSan fake-provider runtime,
and warmed zero-allocation tests pass. The full dmSDK generator reproduced all
1,361 universal recipes and the clean room reproduced 122 byte-identical
artifacts. This proves plan ownership, generation, compilation, fake-provider
behavior, sanitizer cleanliness, and the named allocation assertion; it does
not prove a packaged-engine provider or every target.

The compiler also gained a body-derived C++ ownership/effect fact foundation.
It records ownership, escape, completion, result provenance, pointer memory
effects, and write predicates by Clang declaration identity and passes
alpha-renaming, finalizer, refcount, escape, indirect-call, lease, exact-write,
span, atomic, loop, and persistent-rebind fixtures. It is not yet carried in a
published revision policy or consumed by the borrowed/scratch plans. Until that
integration lands, the 147 positive borrowed rows remain trust-default
admissions rather than source-proven ownership facts.

The source-effect artifact authenticates every scanned source and successful
translation-unit invocation. A rejected unit records the categorical
`rejected-with-diagnostics` state, but raw Clang diagnostic text is not a policy
input: include-stack formatting changed between the complete checkout and its
minimal clean room without changing any semantic observation. Removing that
presentation-only digest restored byte-identical clean-room reconstruction
without promoting a rejected AST.

## 2026-09-27 - Scratch scalar-out authenticated plan (audit-only)

The scratch scalar-out wave now has a compiler-owned authenticated plan over
the complete 30-row structural envelope. Candidate membership is derived from
ABI roles/directions and rejected-family facts, while admission additionally
requires revision-owned C++ ownership, exact-one memory, success-path write,
and synchronous/no-escape facts. Unknown or unsafe facts preserve the
universal fallback with row-local blockers. The current effect artifact
observes 10/30 rows but proves none of the full contract, so the plan selects
0 and falls back all 30. The existing 7/79 emitter and generated outputs were
left unchanged; no specialized-route regression or emitter cutover is claimed.
The plan test also checks metamorphic row-order stability and disjointness from
higher-priority specialized selections. This is plan/source/test evidence,
not packaged-engine or cross-target runtime evidence.

## 2026-09-27 - Defold source include reconstruction and exact effect joins

The ownership/effect frontend stopped treating every candidate route as an
observation of every source file and stopped passing every engine header leaf
as an include root. The former produced a multi-megabyte Cartesian report; the
latter let Defold's `dlib/math.h` shadow the compiler's system `<math.h>` and
caused valid translation units to fail. A package-owned, revision-parametric
layout recipe now recursively derives Defold's build-time module include
aliases, materializes them in a content-addressed local overlay, and
authenticates every revision-owned alias path and source hash. Exact mangled
symbol identity joins public SDK declarations to implementation definitions;
public headers are no longer force-included into unrelated translation units.

The pinned host-Clang profile now observes 160/212 structural ownership/effect
rows rather than 32/212: 142/182 in the borrowed envelope and 18/30 in the
scratch envelope. The report is about 658 KB, down from roughly 3.2 MB, and all
52 unknown rows retain machine-readable blockers. The scratch audit plan now
selects four source-proven exact-one scalar-out contracts and preserves 26
universal fallbacks. The existing production scratch emitter remains 7/79 and
no production Defold provider is installed, so this is source/plan evidence,
not packaged-engine runtime evidence or an emitter cutover.

## 2026-09-27 - Generated-header VFS and bounded AST recovery

The source-effect frontend now reconstructs two additional deterministic
Defold build seams without route or header allowlists. Per-translation-unit
`-iquote` roots resolve module-local quoted includes without allowing Defold
headers to shadow system angle includes. A content-addressed Clang VFS overlay
maps missing generated protobuf/build-tree paths to matching pinned SDK bytes,
while recursive source-local closure preserves sibling includes of projected
module headers. Translation units whose full JSON AST exceeds the bounded
buffer retry with exact qualified-namespace filters; the report records which
profile produced each observation.

The pinned host profile now observes 198/212 structural rows: 168/182 borrowed
and 30/30 scratch. The remaining 14 are explicit missing implementation joins,
one rejected join, or conflicting target/backend definitions. The report is
approximately 731 KB, covers 349 relevant sources, and authenticates 410
derived dependencies (121 search aliases, 286 source-local files, and three
virtual generated-file mappings). The scratch
audit planner additionally refuses positive admission from any observation
with compiler diagnostics. It now selects six diagnostic-free exact-one
scalar-out contracts and retains 24 universal fallbacks. This is source and
audit-plan evidence only: the production scratch provider remains unchanged,
and no packaged-engine or cross-target runtime claim is made.

## 2026-09-27 - Scratch scalar-out plan becomes the emission authority

The compiler-owned authenticated plan now drives the production scratch
scalar-out emitter directly; the emitter no longer imports the pattern catalog
or carries a second selection pass. The 30-row structural envelope yields six
source-derived routes, five compatibility-preserved routes, and 19 universal
fallbacks. Compatibility is deliberately not promoted to source proof: each of
those five rows retains its missing effect facts, and the admission applies
only while the revision-derived `scratch-out-parameters` tranche and the shared
structural pattern still agree. This preserves all seven previously generated
routes while adding four newly source-derived routes. A newly inferred route
falls back when its source proof is withdrawn, a stale plan cannot be emitted,
and overlap with higher-priority families remains rejected.

The generated ABI is now version 2 because it adds a `void` result lane for
native functions whose useful values are scalar out-parameters. That lane must
remain zero at the provider boundary, decodes to `undefined` internally, and is
omitted from the public TypeScript result record. All eleven selected pinned
signatures compile; all target projections compile; the ASan/UBSan fake-provider
harness covers every selected route, failure clearing, wrong-thread rejection,
reentrancy, and 100,000 warmed calls with zero observed C++ allocations. This
is compiler, generated-projection, header-compile, and fake-provider runtime
evidence. It is not a production-provider, packaged-engine, or browser-export
claim; `packagedEngineRuntimeVerified` remains zero.

## 2026-09-27 - Source semantics and target availability become separate evidence scopes

The shared C++ ownership/effect artifact no longer describes itself globally
as `audit-only-single-profile` while the production scratch planner consumes
its body facts. Schema version 4 carries two explicit claims instead:
diagnostic-free facts extracted from the exact pinned Defold implementation are
revision-authoritative source semantics, while symbol linkage and packaged
engine availability remain unproven by source analysis and require their own
provider/link/runtime evidence. The compiler-owned scratch planner validates
that complete contract before source-derived admission.

The pinned report still covers 212 structural rows (198 observed, 14 unknown),
and the generated result is unchanged semantically: 30 scratch candidates,
six source-derived routes, five compatibility-preserved routes, and nineteen
universal fallbacks. Focused frontend and plan tests pass after regeneration.
This wave changes evidence labeling and validation, not target linkage or
packaged-engine runtime status.

## 2026-09-27 - Borrowed handles join authenticated implementation facts

The compiler-owned borrowed-handle plan now authenticates the shared C++
ownership/effect artifact alongside IR, ABI shapes, projection, and the stable
package recipe. Its generated ABI and route census are unchanged: 182
structural candidates, 147 selected routes, and 35 universal fallbacks. Within
the selected set, 73 routes now carry diagnostic-free source proof for
non-owning, synchronous, non-escaping handle use; 74 retain the explicit
Defold public by-value-resource compatibility convention and machine-readable
source-proof gaps.

The existing lifecycle, refcount, lease, transfer, and state-transition
contradictions continue to dominate source or compatibility admission. Tests
prove that a contradiction withdraws a source-derived fast path, while source
proof withdrawal alone preserves the previously shipped route but relabels it
as compatibility-preserved. This is source/planner evidence and unchanged
generated transport output, not new target-link or packaged-engine runtime
evidence.

Repository-wide verification passed after regenerating the lowering plan,
typed-native bridge, recording-engine fixtures, War Battles Static Hermes
projection, and content-addressed policy through their owning generators.
`pnpm check` completed green; dmSDK clean-room regeneration reproduced 122
artifacts for all 1,361 universal recipes, borrowed-handle ASan/UBSan exact
calls still covered all 147 selected routes with zero warmed C++ allocations,
and policy-only materialization passed at root `9545b27ddb55` (52 namespaces,
189 subtrees, 25.26 MB). These are generation, compilation, fake-provider
runtime, sanitizer, allocation-observation, and materialization claims only.

## 2026-09-27 - Defold-contract trust is explicit in generated plans

The borrowed-handle and scratch scalar-out plans now call their non-source-
proven positive admission `defold-contract-trusted` instead of the ambiguous
`compatibility-preserved`. Coverage uses the matching
`defoldContractTrusted` field, and both plan schemas advance to version 3; the
scratch emitted report advances to version 3 as well. The package recipe now
states that only a positive Defold-revision contradiction dominates the public
contract default. Missing transitive proof through backend dispatch tables,
system libraries, or the OS remains an evidence gap and cannot by itself
withdraw a structurally valid Defold specialization.

This is an evidence-model and schema change, not a route or transport change.
The borrowed census remains 182 structural / 147 selected / 35 universal,
partitioned into 73 source-derived and 74 Defold-contract-trusted selections.
The scratch census remains 30 structural / 11 selected / 19 universal,
partitioned into six source-derived and five Defold-contract-trusted
selections. Positive lifecycle, refcount, acquire, release, return, and
destructive evidence still forces universal fallback. The broader lifecycle
family is a separate optimization frontier because multi-handle calls require
the transition position to be derived rather than invalidating every argument.

## 2026-09-27 - Handle lifecycle effects close the borrowed-envelope gap

The compiler now treats synchronous handle lifecycle operations as a
composable sibling of the pure-borrow pattern instead of sending them to the
universal fallback. The package recipe remains declaration-free. Revision IR,
public Defold contract text, ABI roles, and authenticated source observations
derive exact per-argument `borrow`, `retain`, `release`, and `finalize` vectors;
transfer and asynchronous escape still fail closed. The current 182-route
structural envelope emits 148 pure-borrow routes and 34 lifecycle routes with
zero specialization fallbacks. `AcquireInstanceIndex` is correctly one of the
148 because its result is a scalar pool index, not a resource acquisition.

Provider ABI v3 carries lifecycle effects in each descriptor and requires an
infallible transition callback. The runtime invokes that callback only after
the provider call succeeds and its result is canonical. The generated browser
descriptor, Dynamic Hermes JSI lane, Static Hermes direct-memory lane,
TypeScript API, pinned-header audit, and exact-call twins all consume the same
plan. A non-circular test matrix independently fixes the expected position and
effect of all 34 lifecycle routes, including collection-versus-instance,
pool-versus-connection, retain/release pairs, recursive descendant deletion,
and close-without-context-destruction.

Focused verification passed 204 dmSDK generator tests. That evidence includes
native compilation/linkage, exact fake-provider execution under ASan/UBSan,
transition failure ordering, and 100,000 warmed dispatches with zero observed
C++ allocations. Clean-room regeneration reproduced all 122 owned artifacts
byte-for-byte and retained a universal recipe beneath every one of the 1,361
dmSDK declarations. These are generator, compile/link, fake-provider runtime,
sanitizer, and allocation-observation claims. A packaged Defold engine provider
is still absent, so packaged-engine runtime verification remains zero.

The repository-wide `pnpm check` subsequently completed green on this exact
tree, including policy materialization, package-boundary inventory, the full
dmSDK generator and semantic-causality suites, clean-room replay, Static Hermes
reachability, War Battles/WebTransport integration tests, language-server
tests, and OKF validation.

## 2026-09-28 - 0.1 release hardening begins

Every workspace manifest, the VS Code extension, and the independently
versioned Defold WebTransport product now identify the 0.1.0 release line.
Changelogs are explicit release inputs. No Git tag or public package was
created by this change; those remain consequences of a green release gate.

The reusable HTML5 extension backend now prefers the current
`datagrams.createWritable()` WebTransport API and retains the older
`datagrams.writable` shape as a tested compatibility branch. The focused fake
browser backend and public-contract tests pass both shapes. This is structural
browser-backend evidence; the prior real Chrome/Deno evidence predates the
current-API branch and is not silently relabeled as Safari runtime evidence.

The deterministic extension ZIP now requires its own license, third-party
attribution, dependency license texts, and changelog. A standalone Lua Defold
client plus Deno echo server was added outside the déherm stack; its Deno
sources type-check and its staging test proves the Bob input contains the
extension and no package dependency or déherm reference. The release workflow
now schedules ASan/UBSan, native and HTML5 Bob builds of that staged example,
and immutable changelog-backed release notes.

The VS Code client now exposes CPU and heap capture commands backed by the
existing workspace-local CLI and standard `.cpuprofile`/`.heapsnapshot`
outputs. Type checking and 19 extension unit tests pass locally. A new
Linux/macOS/Windows release-readiness matrix owns the TUI/dev-loop, VS Code,
minimal Deno, package-contract, and HTML5-backend portable tests; those jobs
are declared but are not claimed green until GitHub executes them.

## 2026-09-28 - measured docs site

Added `docs/site/site.json` and `scripts/build-docs-site.mjs`, a generated
developer-first presentation layer for the 0.1 preview. The initial inventory
dashboard was rejected because checkout totals, CI footprints, and modeled
War Battles network bytes do not answer how a developer installs or uses the
product. The replacement leads with separate, executable four-command paths
for a new scaffold and an existing `game.project`, a real
`.script.ts` component, the TUI, VS Code/LSP/debug/profile screenshots, runtime
targets, then examples.

The quick-start audit removed the nonexistent `deherm init` command. The new
project path now uses `deherm create`, and the existing-project path uses
`deherm generate`; both lead to the real development TUI. The page names the
generated `.script` proxy attachment seam and the `p` native / `w` HTML5 play
keys. The generated HTML and focused four-test suite verify those command names
and reject a regression to the nonexistent alias.

Size and overhead claims now have two dedicated recorders. Fresh Bob `release`
bundles measured the complete War Battles arm64-macOS `.app` at 16,810,878
logical bytes and wasm-web deploy directory at 4,462,782 logical bytes. Against
stock release engines from the same pinned Bob jar, the linked native Hermes +
déherm executable delta is 9,318,272 bytes; the browser host's Wasm + JavaScript
engine-shell delta is 891,437 bytes and embeds no Hermes. The optimized native
application bytecode is 339,960 bytes. These are logical file-byte totals, not
compressed store/CDN transfer sizes.

The release transport recorder ran the generated benchmark with
`CMAKE_BUILD_TYPE=Release`, `DEHERM_PROFILE=OFF`, 20,000 warm-ups and best of
9 x 100,000 calls, then hash-bound its raw output. It measured a 3.8 ns direct
C ABI best case, a 64.6 ns median typed-native shape, and 70.9 ns median bridge
work owned by déherm beyond protected Lua in that run. These are host-harness
framing costs over stub providers, not Defold operation timings; the Lua harness
uses pinned PUC Lua 5.1 rather than shipping LuaJIT.

`pnpm check:docs-evidence` validates both records and `pnpm test:docs-site`
covers quick start, product hierarchy, copied screenshots, release-only claims,
and the immutable policy link. The policy publication workflow mounts the
output under `/docs/`; Pages publication remains a CI claim until that workflow
executes.

## 2026-09-28 - release-readiness CI lifecycle repair

The first three-host release-readiness run exposed two orchestration defects.
The root package version is stamped into `dehermc` and therefore rotated the
content-addressed compiler tag, but `package.json` was absent from the native
artifact workflow's path trigger. The workflow now watches that fingerprint
input; a manual run was started for the already-pushed 0.1 tag before any
consumer rerun. Consumer tests continue to refuse a missing compiler artifact
instead of rebuilding one implicitly.

The browser telemetry tests waited only on an unreferenced production polling
timer, allowing Node to end an otherwise idle mocked process before the timer
could fire. Their wait now owns a bounded referenced timeout. DAP pause handling
is serialized through one queue and its tests await the handler itself, so
back-to-back pause events cannot race source-map refresh and expose the preceding
frame. The installed-package polling fixture now requires a changed file
identity to remain stable for a second sample, matching the production
watcher's event debounce instead of treating an in-place truncate/refill as two
authored saves. Focused and cross-platform results are recorded only after they
run.

## 2026-09-29 - portable release gates and exact-call regeneration closure

The release-readiness matrix now streams every long-running product command
through a cross-platform Node wrapper and writes the bounded failure tail to
the GitHub step summary. The shipping `dehermc` hash-literal path remains in
`test:dev`; the repository-only raw `ttsc` source-plugin probes have their own
gate so a Node host compatibility defect cannot make the installed product
look broken. Windows installed-package fixtures use directory junctions while
POSIX hosts retain directory symlinks.

Oxc now covers the complete scripts, generator, compiler, CLI, SDK, VS Code,
and test source surfaces rather than a thirteen-file sample. `pnpm check`
executes that lint/format gate and the raw source-plugin probes before generated
state. The first broad pass found an omitted invocation-kind argument in the
dmSDK universal exact-call materializer: placement-constructor fakes were
declared `void` while their generated body returned the receiver. The emitter
now passes the source-derived invocation kind, the dmSDK pipeline regenerated
its exact twins, and all 26 focused browser/C ABI/JSI exact-call tests compile
and execute successfully.

Formatting package emitters intentionally rotated the content-addressed
lowering-plan and policy identities. Both were regenerated from their declared
inputs; policy realization remains 52 namespaces, 189 subtrees, 25.39 MB, and
the policy-only SDK reconstruction test materializes the same 28-file surface
without a Defold checkout. Real War Battles evidence was not edited around the
identity change: the Deno HTTP/3 plus headless Chrome gate re-recorded a
32-player WebTransport session with three snapshots and twelve inputs, and the
deterministic three-profile network impairment matrix was regenerated. Dev
runtime tests pass 142/142, VS Code tests pass 19/19, Defold WebTransport tests
pass 75/75, and the War Battles session subset passes 131/131. These are
generation, compile/exact-call, loopback transport, and product-test claims;
they are not a visual-quality or every-platform binary release claim.

## 2026-09-29 - Release artifact expectations are publisher-authenticated

The general Hermes target and host-tool download paths no longer create their
own expected digest from bytes they just downloaded. Every release upload now
publishes a deterministic `.integrity.json` sibling first, binding the full
input fingerprint, release identity, compressed archive digest/size, and exact
member digests/sizes. Missing sidecars make a matrix row incomplete and schedule
that row again.

Policy publication downloads those sidecars, validates them against the
generator-owned release matrix, and binds their exact hashes into the served
artifact document. The served per-revision pointer binds that document through
`artifactsSha256`; the client caches it by digest and refuses substituted bytes.
Host-tool first use independently requires GitHub's publisher-side digest for
both the sidecar and archive, with no `gh` or authenticated session required.
The target installer verifies the archive before extraction and the exact member
tree before installation. Focused tests cover a one-byte mutation, a substituted
but otherwise valid archive, a missing sidecar row, offline reuse, and a tampered
artifact document.

Artifact-reference derivation now lives outside the source-policy generator
identity. Release tags, URLs, and publisher sidecars may rotate without changing
the Defold-source-derived Merkle root; publication joins the two independent
graphs through the hash-bound per-revision pointer.

## 2026-09-29 - Lua failure containment and byte-exact counted strings

The production ScriptAdapter now contains Lua 5.1 allocator and script
`longjmp`s inside `lua_cpcall` callbacks whose restoration is explicit rather
than destructor-dependent. The generated Lua exact-call harness injects an
allocator failure while staging an 8 KiB string and verifies exact stack and
current-instance restoration, including an original Lua `nil`, followed by a
successful call. The complete generated script-family sanitizer suite passes
under ASan/UBSan and retains zero warmed C++ allocation claims for the existing
instrumented routes. This is host-harness containment evidence, not whole-engine
or device leak evidence.

`gui.set_texture_data` now derives its fifth parameter from pinned source as a
counted binary Lua string. The generator emits a byte codec, the TypeScript SDK
uses `Uint8Array | ArrayBuffer`, JSI recognizes both carriers without converting
through UTF-8, and the Lua adapter uses the exact byte length. The canonical
lowering plan, recording engine, and policy-only SDK materializer consume the
same generated semantic report. Native fixtures preserve `00 80 ff 41` through
the captured-Lua path, and real Hermes/JSI tests cover both public carriers. The
sound-typed Static Hermes executable then replayed all 517 emitted routes
through the production bounded frame and generated recording provider; its
route-aware planner preserved the byte carrier instead of falling back to the
underlying Lua string shape. A live Defold GUI-scene call is not claimed by this
wave.
The policy remains reconstructible without a Defold checkout: 52 namespaces,
190 subtrees, and 25.41 MB after adding the byte semantic document.

## 2026-09-29 - Pre-install artifact row resolution is dependency-free

The first publisher-authenticated native-artifact run failed every build row
before compilation. Public Actions metadata localized the common failure to
`Resolve the canonical build row`: that step intentionally runs before
`pnpm install`, but the planner imported the full release-integrity module and
therefore required its `fflate` archive dependency merely to append
`.integrity.json` to an asset name.

The validated sidecar naming rule now lives in a dependency-free module. The
full archive verifier re-exports it for compatibility, while the row planner
and release-shape module import the lean contract directly. A focused test
guards the pre-install import boundary, and the native-artifact planning plus
archive suites pass 34/34. The publisher-integrity input fingerprint includes
the new module, so all three content-addressed release families rotate instead
of publishing behavior changed under an existing tag. This is planner and
archive-contract evidence; the new platform archives remain unclaimed until
the repaired Actions matrix publishes and verifies them.

The War Battles link gate now copies the exact project lock that its provenance
stage verified into the disposable Bob project. Its link fixture supplies an
isolated authenticated artifact reference and all 12 gate tests pass; the
production example's older lock remains deliberately rejected until the
repaired publisher emits integrity sidecars and the public policy refreshes.

## 2026-09-29 - Pre-install artifact publication is package-dependency-free

The next Actions run proved the planner repair and completed every platform
build, but all native rows then failed at the common release-upload boundary.
The publisher's integrity generator eagerly imported the ZIP decoder even
though every general Hermes and host-tool artifact is a flat `.tar.gz`; only
the Go compiler rows passed because that lane happens to install the workspace
before publication.

The archive-integrity module now loads `fflate` only when it is actually asked
to inspect a ZIP. Tarball publication has no package import and remains usable
on the intentionally pre-install runners. The regression test copies the
integrity module and its stable naming dependency beneath a temporary directory
with no `package.json` or `node_modules` ancestor, then builds and authenticates
a real deterministic tarball. The focused artifact suites pass 35/35 and the
Defold WebTransport package suite passes 75/75. The publisher module is a
fingerprinted input, so the general and WebTransport release identities were
regenerated rather than changing behavior beneath an immutable tag. Platform
publication remains unclaimed until the new Actions matrices complete.

That matrix then reached publication on every POSIX host, while the Windows
host-compiler row failed in three seconds before the uploader's retry loop. The
remaining platform dependency was Node spawning the host `tar` executable to
inspect the archive. Tarball integrity now uses an in-process, bounded ustar
reader: it gunzips with Node, validates every header checksum and octal member
size, accepts only flat regular files, rejects truncated members or incomplete
terminators, and hashes the exact member bytes without a subprocess or scratch
extraction. The isolated pre-install test clears `PATH` while authenticating a
real tarball, and a nested-member fixture now proves the publisher rejects a
non-flat archive before release. The resulting platform releases remain
unclaimed until the next matrix completes.
## 2026-09-29 - Policy derivation validates without impersonating publication

The first end-to-end War Battles launch after publisher-authenticated artifact
delivery stopped before Bob because the public revision entry predated the new
`artifactsSha256` contract. The next policy refresh could not repair it:
`derive` invoked the hardened site CLI without either of its publication
inputs, so the CLI correctly failed with `Policy publication requires
--artifact-integrity-root or an authenticated fallback mapping` before the
publisher job ran. The workflow now invokes an explicit `--validation-only`
mode for its disposable pre-parity site. That mode uses package-derived rows
only to exercise and verify the complete emitted tree; it rejects publication
inputs, is forbidden from the publisher job by a structural test, and is never
deployed. The publisher remains fail-closed on current integrity sidecars or a
last-complete published mapping. This is workflow/site-shape evidence, not yet
evidence that Pages refreshed or that War Battles admitted its native client
and browser bots.

The repaired native-artifact run then published every target and host row, but
its summary dispatched policy refresh and end-to-end as siblings. End-to-end
failed immediately in published-policy resolution while the refresh was still
deriving, exactly reproducing the race the artifact ordering was meant to
remove. Native publication now dispatches only policy. A manually dispatched
policy graph waits for publication and its clean public consumer smoke, then
dispatches the full Bob matrix. Structural tests enforce both halves of that
ordering and reject a direct native-to-end-to-end edge.

The live recovery also exposed that the artifact callback used an ordinary
manual policy dispatch, which discovers and derives every channel revision not
yet on the site. Artifact availability is independent of that work. The callback
now selects `artifact_refresh_only`, producing an empty derivation plan while
retaining hydration, generation checks, host parity, publication, public smoke,
and ordered end-to-end dispatch. The corrected graph uses a `policy-v2`
concurrency epoch so an already-running pre-binding workflow—which cannot reach
publication under its old CLI invocation—does not indefinitely block the first
repair; corrected writers still serialize against one another.

## 2026-09-29 - War Battles full-stack acceptance and owned Extender startup

The repaired public policy advanced to root
`5bd318665e56b0407d9a302c547caf6f4ede8db0ff1d6328d9ef4c6a326f63d3`
with artifact digest
`188bac65211aebe1cbdb0363ef23ece38a3f126fb5e16874c5c7278f7c73c057`.
The first product launch then isolated an orchestration defect rather than a
game defect: `pnpm stack` selected the pinned local Extender on port 9010 but
did not start it. After the prepared service started, the finite acceptance run
built the native arm64-macOS engine, admitted the packaged Defold/Dynamic-Hermes
client through the native HTTP/3/QUIC extension, admitted 31 independent Chrome
WebTransport bot clients, applied 152 bot snapshots, sent 387 bot inputs, and
proved nonzero movement for all 31 before reporting a 32-human roster and
tearing every session down. The launcher now detects, prepares when needed, and
starts its default pinned Extender as an owned child; explicit alternate build
servers remain caller-owned. This is packaged native/network/runtime evidence,
not visual-quality review of the rendered game.

The acceptance run also refreshed the policy-derived Static Hermes sources and
thereby exposed a stale typed-native `ext.manifest`: the stack went directly
from `deherm dev` to Bob, while the repository's standalone Bob wrapper performs
typed-native assembly in between. The stack now invokes the installed CLI's
`assemble-typed-native` command after generation and before Bob. A subsequent
generated-state check proved all 17 typed-native outputs and both source
bindings current. The finite cold-stack rerun then compiled and linked the
assembled extension, registered and evaluated its Static Hermes unit in the
packaged engine, admitted the native client plus 31 independent Chrome
WebTransport/QUIC bots, observed 137 bot snapshot applications and 300 bot
input sends, and proved nonzero movement for every bot. The runtime also emitted
live heap, component-instance, Lua-handle, arena, and frame-time telemetry. This
is packaged native/link/runtime evidence for arm64 macOS, not evidence for other
platforms or a visual-quality review.

## 2026-09-29 - Docs and policy publication pointer hydration

The product documentation is built into `docs/` inside the branch-served
`deherm-policy-site`; the root remains the policy-store landing page and links
to that human-facing route. A main-branch publication run exposed a category
error in hydration: it compared the checkout's generated revision index
byte-for-byte with the published index after publication had legitimately added
`artifactsSha256`. Revision indices are authenticated replaceable pointers, not
content-addressed objects. Hydration now preserves an existing checkout-owned
pointer, refreshes published-only pointers, and retains fail-closed byte checks
for policy roots and subtree objects. A focused fixture reproduces the
publication-only artifact binding and proves it no longer blocks docs or policy
deployment.

## 2026-09-30 - Explicit native-artifact verification keeps its evidence level

Source review and a focused same-length mutation fixture confirmed an integrity
gap in the installed target-artifact repair path. The explicit assertion hashed
the installed member and rejected it, but delegated repair to the normal
development installer; that installer trusted the authenticated receipt plus
file size, reused the edited member, and let the assertion return success.
Repair now requests digest verification from the installer, while ordinary
unchanged development builds retain the intentional size-only fast path. The
focused offline-cache fixture mutates the installed library without changing
its byte count and proves explicit assertion restores the authenticated cached
bytes. This is local cache/install integrity evidence; it does not re-prove the
publisher or policy-site chain tracked by issue #113.

## 2026-09-30 - War Battles isometric production-tank projection

The selected production tank sources now materialize as four chassis families,
four team palettes, eight hull headings, and eight independently selected
turret headings. The generator validates the Sprite Fusion request manifests,
output hashes, image dimensions, and direction order before emitting 596 PNG
resources, 516 atlas animations, and the generated TypeScript animation-hash
contract. Source generation consumed 150 credits in total and left 3,075. The
art, HUD, tilemap, sync, TypeScript-context, and focused deterministic game
checks passed from the current tree.

The second hull frame is derived locally by moving only dark neutral tread-link
pixels; the generator rejects a direction when it cannot prove that at least
four pixels changed. Every team, chassis, and direction has a separate still
animation and moving loop. Game scripts select between those animations from
authoritative fixed-point velocity, so an idle tank does not churn its tracks
and the art state does not guess from presentation deltas.

The game now applies a canonical 2:1 presentation transform without changing
the authoritative Cartesian simulation. One pure module owns screen position,
projected heading, screen-relative input inversion, painter depth, and mortar
arc lift; the tilemap, tanks, turrets, projectiles, pickups, effects, camera
impacts, and local controls consume that seam. A missing remote-tank component
and stale tutorial-atlas reference were also fixed, explaining the previously
frozen overlapping bot art. A fresh Bob `wasm-web` bundle was launched in
Chromium and manually observed rendering moving distinct chassis, independent
turrets, diamond world geometry, pickups, muzzle flashes, and explosions. This
is local browser visual/runtime observation. It does not establish native or
cross-platform visual parity, and the final HUD/environment composition remains
open. The repository's recorded bundle-size and packaged-native evidence is
expectedly stale after the source/art change and was not promoted as passing.

## 2026-09-30 - War Battles world landmarks and arcade-effects wave

The ground projection now consumes a seamless 8x8 macro (64 tile roles) rather
than repeating a 4x4 macro with a hard-coded diagonal dust stroke. Four new
seeded ambient roles place sparse grass, stones, tread scuffs, and scorch marks
only on cosmetic floor cells; the authoritative map, collision, snapshots, and
network state remain unchanged. The projector continues to fill its six
caller-owned role buffers and allocates nothing on steady frames. Generator
checks cover all 64 ground roles, 16 wall masks, 11 decor roles, and three
themes, while the authored default map originally resolved 230 ambient decor cells over
10,800 ground cells.

The previously approved Sprite Fusion depot selection is now a validated
landmark rather than unused source art. The generator verifies its selection,
request manifest, request spec, asset identity, source digest, and dimensions,
then packs it into the ordinary Defold atlas. Sixteen presentation-only depot
objects are placed from the authoritative spawn table and refreshed only when
the map seed changes. They draw behind vehicles and do not participate in
collision. No additional Sprite Fusion credits were consumed.

Explosion generation now favors compact white/gold/orange/red fire lobes,
broken radial spark streaks, and late smoke breakup instead of a large grey
outlined mass. A fresh Bob `wasm-web` bundle compiled the new depot factory and
atlas; Chromium rendered the new terrain, depot landmarks, moving tanks, and
the revised effects. This is local browser visual/runtime observation. The
flat concrete-wall presentation and broader environment structure remain the
next world-art frontier; the new screenshot is not cross-platform evidence.

## 2026-09-30 - War Battles raised bunker and effect-material pass

The wall presentation now has three generated render strata over the same
authoritative collision grid: a complete terrain floor, a dark wall facade, and
the existing wall top. The facade uses the same 16-neighbour-mask projection as
the top, but a second generated tilemap component draws it five screen pixels
lower and between the floor and wall-top depth. Adjacent cells therefore merge
into one bunker mass without introducing game objects, collision state, or
steady-frame allocation. All three themes carry total wall-face tables; the
tilemap generator emits and verifies both resources, and the runtime updates
floor, facade, and top together on a seed change.

The fire-to-smoke transition was also corrected at its most visible frame. The
outer silhouette is now charcoal/purple smoke with a smaller off-centre
white/gold/orange fire pocket and separate debris streaks, rather than one dark
red radial blob. The deterministic art checks, generated-source checks,
TypeScript context checks, and focused tilemap/art integration tests pass. A
fresh pinned-Bob `wasm-web` bundle compiled both tilemaps, and Chromium rendered
the facade under the wall tops plus the revised fire/smoke effects in the live
32-player arena. This is local browser visual/runtime evidence; native and
cross-platform visual parity remain unclaimed.

The same semantic projector now derives short four-neighbour service roads from
the 16 authoritative depot positions. Sixteen composable road-mask tiles form
wider dirt beds with paired worn ruts; hazard fixtures and gameplay marks win
on overlaps, and blocked cells naturally break the cosmetic route. The default
arena now resolves 359 decor cells in total. The first browser pass exposed
lanes that became rail-thin after the isometric squash, so the generator was
corrected to use a 12-pixel bed with muted three-pixel-cadence ruts. No authored
map cells or network state were added.

## 2026-09-30 - War Battles isometric landmark composition wave

The art pipeline now owns a single provenance-pinned isometric source sheet for
nine large battlefield silhouettes: a field bunker, volcanic outcrop, supply
dump, wreck, fuel cluster, gun nest, radio mast, scrap barricade, and shell
crater. Explicit nonuniform crops are reduced by a deterministic 4x nearest-
neighbour projection, their feathered source alpha is collapsed to a hard pixel
boundary, and every cutout is bottom-registered in a common 160x128 cell. The
source digest, crop rectangles, projection, output cell, and ground line are
recorded beside the immutable source. The ordinary art generator verifies that
record and emits all nine sprites and atlas animations; no service call or
Sprite Fusion credit is required to reproduce them.

The arena now places those nine silhouettes once per seeded map. Tall bunker,
rock, supply, fuel, gun, radio, and barricade art is anchored only to the
nearest authoritative wall cell; the low wreck and crater use authoritative
floor cells. Placement is a bounded allocation-free search, refreshes only when
the map seed changes, and adds no collision, snapshot, or network state. A
fresh Deherm compile and pinned-Bob `wasm-web` bundle launched in Chromium and
rendered the new field bunker at gameplay scale over its wall footprint. This
is local HTML5 render evidence, not native/cross-platform parity, and the full
map still needs camera tours through every landmark before calling the entire
composition visually signed off.

## 2026-09-30 - War Battles release-candidate UI and product evidence closeout

The final HUD/title wave replaced the remaining stretched composite controls
with deterministic small chrome assets, a dedicated title font, a readable
deploy button, and a compact prompt strip. The owning generators now emit and
verify those assets alongside the terrain, landmarks, directional tanks,
projectiles, pickups, and arcade effects. Project generation refreshed the GUI
resource symbol table before release reachability, which caught the new
`title_prompt_back` node instead of allowing an unindexed string through the
compiler.

A fresh installed-package Deherm compile produced bundle fingerprint
`45eeea0c9b9deef86c837f8b2354bef40c7c41bd855003a55adedebd5361b4ef`.
Pinned Bob plus the local Extender rebuilt both arm64-macOS and `wasm-web` from
that bundle. Real Chrome/WebGL2 then passed input, restart, sound, visible-pixel,
and gameplay-marker checks; the retained title and gameplay captures hash to
`d98f983590a08ee9cf55aab7efd948c64c144e7290fbd4ea13419daf65b29281`
and `6018122cf3c3863cf9ed7af11f01a4a74878f9a1b9b6933c89def79a26bfc9ed`.
The packaged native engine loaded the same bundle, observed component teardown,
and exited zero. This is native runtime evidence, not native pixel evidence.

The browser product gate no longer pins historical tutorial coordinates. It
requires current semantic markers, proves fire originates at the initialized
player position, proves the scripted player moves, and derives the expected
camera rectangle from the authored Defold collection. That makes an arena or
viewport revision update the test through its real source of truth instead of
requiring unrelated literal maintenance. The five projection evidence records
were re-observed after the claim text changed: native Dynamic Hermes,
browser/direct-memory, typed-native transport, Static Hermes reachability, and
real Chrome-to-Deno HTTP/3 WebTransport are all current. The example check
passed 249/249 tests with no skips; the repository product/policy/editor/docs
suffix gate also passed. Cross-platform visual parity and a camera tour proving
every landmark composition remain outside this evidence.

## 2026-09-30 - Ordered publication gate regression coverage

The first hosted end-to-end run after the release-candidate push exposed a
stale workflow-contract assertion, not a compiler or runtime failure. The
assertion still required `native-artifacts.yml` to dispatch end-to-end
directly. The production graph intentionally dispatches an artifact-only
policy refresh instead; that graph publishes the authenticated mapping, waits
for Pages, resolves it as a clean consumer, and only then dispatches the full
Bob target matrix. Direct sibling dispatch would race the public mapping.

The gate now proves that complete ordered chain across both workflow files,
including the public-store resolution step. It is also part of the ordinary
repository `pnpm check`, so a future workflow refactor cannot remain locally
green while retaining a stale hosted-only contract. The focused twelve-test
gate and style checks pass locally. Because the package manifest is an explicit
product input, the existing real WebTransport and deterministic congestion
records correctly became stale. A fresh Chrome-to-Deno HTTP/3 run applied three
snapshots and sent twelve inputs; the seeded 32-player adverse-network matrix
also regenerated and passed its convergence, bandwidth, loss, reordering, and
queue-bound assertions. This is workflow contract and local runtime/simulation
evidence, not a hosted matrix result; hosted evidence remains pending the
follow-up push.
## 2026-10-01 - Defold 1.14 transform routes survive collection-ABI refactoring

The 1.14 beta kept the public `go.get_position`, `go.set_position`, and
`go.set_rotation` Lua contracts but changed the underlying C++ calls to carry
an explicit `Collection*`. The reviewed specialization had incorrectly pinned
the previous local ownership expression and exact argument spelling, so this
internal refactor aborted policy derivation instead of retaining the route.
The generator now validates the semantic `ResolveInstance` and transform
callees without depending on their arguments or local variable names. A focused
fixture reproducing the collection-explicit 1.14 call shape retains all three
specializations. The exact beta derivation then exposed the same policy error in
the borrowed-handle classifier: withdrawal of the reviewed `b2Body` kind left
mixed `b2World`/`b2Body` routes reaching a whole-generator assertion. Concrete
handle resolution is now codec-local; a route requiring any withdrawn kind
withdraws only that optimized lane and remains owned by the universal route.
Focused fixtures cover both cases, and the complete pinned script-runtime
generator finishes with 926 functions and 923 descriptors. An isolated
derivation of beta revision `38e809bccbbaee569866fa1564f9663a3fde4f67`
then completed all 16 stages and sealed policy root `0f7aa895b828` with 52
namespaces and 190 content-addressed subtrees while leaving the committed
surface byte-identical. This is full derivation evidence; host-parity,
real-engine, and public-site lanes still need to rerun before published 1.14
support is claimed.

The policy workflow now turns actionable specialization-withdrawal audit rows
into one durable optimization issue per reviewed recipe family. The issue body
explicitly says the universal route shipped and records revision, route, codec,
and reason; stale generated optimization issues close after a complete tracked
derivation no longer reproduces them. Derivation-stage failures remain a
separate issue class, and neither issue class changes publication authority.
Issue closure additionally requires a complete successful derivation wave, so
partial audit evidence cannot erase previously recorded optimization work.

Legacy policy wording no longer claims that missing bespoke execution opens an
`unproven` route issue. The generated route-verification artifact has already
treated every non-contradicted Defold route as verified and limits issues to
positive source/runtime contradictions; workflow labels and the accepted
publication decision now state that behavior exactly.

Explicitly commented-out upstream registrations are now classified as
`upstream-unavailable` rather than actionable `suspect` routes. Defold source
remains authoritative, the registration gate continues to prevent emission,
and issue reconciliation no longer reopens deherm issues for documentation
drift that only upstream can change.

## 2026-10-01 - dmSDK diagnostics are checkout-independent

The first hosted stable/beta/alpha derivation completed all three policy
surfaces and opened only the two grouped, non-blocking optimization issues, but
the macOS parity lane found that alpha's dmSDK inventory retained the Linux
runner's absolute parse-sysroot path in 31 Clang diagnostics. The declaration
surface itself was identical. The importer now canonicalizes a parse-sysroot
path by its repository-owned cache marker even when the cache belongs to a
different staging checkout. A focused portability test covers foreign Linux
and Windows spellings, and normalizing the hosted Linux artifact plus a local
macOS regeneration produces equal inventory objects. This is deterministic
generation evidence; the hosted parity and publication graph must rerun before
the new multi-channel policies are claimed as published.

The live tracker audit also found a final absence-of-evidence issue emitter in
the advisory engine lane. It created one `policy: real-engine evidence
unavailable` issue per revision even though publication and API emission did
not depend on that evidence. The workflow no longer creates those tickets:
engine infrastructure failures remain visible as a red Actions job and in the
uploaded evidence artifact. Issues are reserved for positive route
contradictions, grouped generator failures, and grouped optimization-family
opportunities.

The follow-up hosted run proved the inventory normalization on Linux, macOS,
and Windows, then exposed a parity-context error in the next generator. The
derived alpha artifact intentionally carries reviewed target-macro recipes
forward after rechecking their substantive source facts, but parity replayed
that artifact as an ordinary pinned generation and therefore rejected the
review revision before comparing bytes. Parity now declares the exact
`DEFOLD_REV` installed from the artifact as `DEHERM_DERIVED_REVISION` and writes
its own carry ledger. This does not weaken ordinary generation: outside the
isolated derivation/parity workflows, a mismatched reviewed revision remains a
hard error.

That replay then exposed a genuinely omitted derivation output:
`defold-dmsdk-accounting.json` was packed from the repository's pinned revision
even though its IR and symbol-evidence inputs had been regenerated for alpha.
The accounting generator is now an explicit derivation step immediately after
the complete dmSDK runtime pipeline, and the derivation-order test requires it.
A replay against the latest hosted alpha artifact proves the target-conditional
check succeeds in declared carry mode; regenerating accounting produces the
alpha census (2,157 declarations), after which the accumulated four-entry API
policy verifies unchanged.

The resulting hosted run then proved the complete derived surface reproduces on
Linux, macOS, and Windows. Publication alone failed because its release selector
consulted the npm package's pinned `release-tags.json`: alpha's newly derived SDK
compatibility fingerprint expected `libs-ecfc68268957`, while the selector had
downloaded authenticated sidecars for the package's `libs-db900fc9f9d8`. The
integrity rejection was correct; the choice of authority was not. Publication
now projects its desired archive rows from the exact installed derived surface.
If those fingerprinted releases are incomplete it retains the last complete
authenticated site mapping and publishes the policy anyway. A regression test
forbids the publish job from reading package release tags, and the projection
helper tests every archive/sidecar pair. This is local workflow and unit evidence;
hosted publication and post-publication consumer smoke remain to be rerun.

The same 1.14 artifact proved that publication fallback alone was not enough:
the derived SDK raises the iOS deployment floor from 11 to 15 and macOS from
10.15 to 12, which legitimately rotates the native archive fingerprint to
`libs-ecfc68268957`. The existing artifact workflow only observed the package's
pinned bundle-target file, so no automation could ever produce that release.
Policy derivation now dispatches native artifact production with its exact run
ID. The artifact planner extracts the derived bundle-target registry, publishes
it as a one-day intra-run input, and every target builder plus the completeness
summary installs those bytes. Publication continues immediately on the prior
authenticated mapping; completed artifacts trigger the existing artifact-only
policy refresh. This is workflow-shape evidence until the hosted derived run,
artifact matrix, refresh, and consumer smoke complete.

One more release gate remained after publication itself was made non-blocking:
the policy surface materializer rejected the complete generated SDK whenever the
retained native mapping's exact compatibility digest differed. The artifact map
is now projected at realization time. Revision-neutral host families survive,
the mismatched native family loses every selectable asset and integrity row, and
the descriptor records `pending-compatible-build`; the SDK and compiler outputs
still materialize. An exact mapping remains byte-identical and reports `ready`.
Focused tests cover both projections. This keeps unsafe archives unavailable
without converting artifact latency into API unavailability.

## 2026-10-03 - Cross-revision evidence and offline artifact authentication

The scheduled 1.14 policy run did derive the new dmSDK surface, including 1,375
universal recipes. Its runtime-evidence job then combined that IR with the
checkout's 1,361-recipe compiler module because the policy-surface archive did
not carry `packages/compiler/src/generated`. The reported missing recipe was a
mixed-revision test installation, not a generator refusal. The compiler catalog
is now an owned derived-surface root, the workflow archives it, and every
consumer job removes the stale copy before extraction. Exact-call tests also
derive declaration counts and the SDK extraction directory from the installed
IR instead of encoding the repository's pinned revision/count. An isolated
Defold 1.14.0 derivation completed all 17 deterministic steps and produced
1,375/1,375 recipes with no blocker. A second isolated derivation of the
following 1.14.1 alpha revision produced the same complete 1,375/1,375 surface,
also with no blocker; this distinguishes the workflow transport defect from a
one-revision fixture accident.

The end-to-end target archive failure was independent: the archive and its
integrity sidecar were fetched by immutable URL, then the verifier made an
anonymous GitHub release-metadata request for their publisher digests. GitHub
returned 403 after the shared runner IP exhausted its quota. All three package
release families now carry complete integrity records in generated
`release-tags.json`: sidecar SHA-256, archive SHA-256, and archive byte length.
Host-tool and target-archive consumers verify those package-bound records and
do not call the metadata API; older manifests retain the authenticated API
fallback. Focused tests prove the pinned two-request path, fail-closed malformed
records, exact release-tag regeneration, and the policy-workflow surface cut.

The final cross-revision exact-call assertions no longer treat the current
optimization census as an engine invariant. Declaration coverage, stable-ID
uniqueness, zero silent omissions, authenticated family evidence, contiguous
adapter IDs, and exact-vector coverage remain blocking. Counts such as the
number of generated adapters or public-SDK-unavailable declarations are derived
from the installed revision and checked relationally. This preserves regression
pressure without making a legitimate future Defold optimization delta fail the
nightly before its generated fallback can run.

## 2026-10-03 - One policy-surface transport contract

Policy derivation fingerprinting and all CI policy-surface producers and
consumers now import or invoke `scripts/policy-surface.mjs`. The shared manifest
covers every declared revision-output root, including the ABI and compiler
catalogs; archive installation rejects undeclared or unsafe paths before
replacing generated roots. Focused policy and cross-revision suites pass 38/38
and 48/48 respectively. This is transport/structure evidence, not new runtime
execution evidence.

## 2026-10-03 - Authenticated tool-cache reuse and release-lock reproduction

Host-tool installation now stores the authenticated publisher sidecar with the
cache entry and verifies every member's size and SHA-256 from that receipt on
every reuse, without depending on caller-supplied hashes. A focused regression
changes a cached executable to different same-length bytes and proves the next
lookup downloads and repairs it. `pnpm check:release-tags:published` downloaded
and publisher-authenticated every current sidecar and reproduced the committed
lock byte-for-byte; the package-default native-artifact summary now runs that
same exact check after release completeness. This is artifact-integrity and
workflow evidence, not target runtime evidence.

## 2026-10-03 - Policy transport preserves canonical bytes on Windows

The shared policy-surface installer canonicalizes declared generated text to LF
after extraction while leaving binary members byte-identical. This states and
enforces the generator's platform-independent byte contract at the transport
boundary instead of relying on a Windows tar implementation's newline mode.
Symlinks fail closed. Host parity installs that surface after Node, Python, pnpm,
and dependency setup so no host bootstrap can rehydrate checkout line endings
after canonicalization. The release-tag
publisher-sidecar check also imports the dependency-light artifact-reference
module directly, so the artifact summary job does not need an unrelated package
installation merely to authenticate the shipped lock.

## 2026-10-03 - Generated-text parity is semantic across host newlines

Hosted Windows evidence showed that checkout newline materialization can occur
outside archive installation: the derived dmSDK content matched, but a raw
string comparison rejected CRLF against canonical LF. Generated-text writers
still emit LF, while their checks now compare one shared newline-canonical form
and continue to reject every non-newline content change. Host-parity policy
objects hash that same canonical text; fetched policy objects and downloaded
release artifacts retain raw-byte authentication at their consumer boundary.
The recursive installer rewrite was removed because it was neither the
authority nor an effective fix.

## 2026-10-04 - Installed-package native HMR is isolated and explicit

The War Battles HMR gate now runs through a freshly packed npm boundary with an
authenticated publication-shaped policy cache, exact release-identified host
compilers, and the package-bound native archive receipt. The first live runs
found two environmental assumptions: a concurrently running game owned
Remotery's default port, and normal War Battles play now intentionally disables
the scripted evidence tour. `deherm dev` therefore accepts an explicit
`--remotery-port` and repeatable `--engine-config key=value`; the gate reserves
isolated engine-service and profiler ports and declares
`war_battles.demo=1`. Six native HMR cycles then passed with 40 gameplay
entities and 61 component instances, with seven telemetry samples and no
component growth. This is installed Dynamic Hermes/native HMR evidence; it is
not Static Hermes full-game execution evidence.

## 2026-10-04 - Structural Lua replay evidence, first complete family wave

URL replay remains 70/70, dynamic replay 11/11, fixed tuples 24/24, finite
overloads 8/20, fixed table records 3/148, and borrowed handles 407 descriptors
with 405 executable routes. Borrowed-handle evidence is split into 375
representation-only and 62 representation-plus-lifecycle rows. Metamorphic
tests now preserve these migrated specializations under irrelevant private
helper, local, and error-text changes, while removal of registration, context,
ABI, field, stack-effect, representation, or lifecycle facts withdraws the
affected specialization to universal fallback. API accounting remains 926
routes with zero omissions; focused native routers report zero warmed deherm
allocations. The next #148 pass removed the four structured callable/body gates,
exact GUI/render context-helper names, and borrowed representation/lifecycle
spelling: canonical registration and IR codecs now bound captured replay;
userdata/type/rooting and scene facts remain only where the adapter transports a
Node; borrowed lifecycle rows consume structural effect classes. Wrapper/helper
renames and private body/error changes preserve selection, while registration,
metatable/type/rooting, context, or lifecycle-effect loss withdraws only the
affected specialization. This is generated transport/dispatch evidence, not a
claim that every Defold implementation was behavior-tested in a live game.

The final adversarial pass exposed three broader proof-boundary defects rather
than route-specific exceptions. Fixed-record selection now accounts for the
modeled Lua stack construction and rejects any unmodeled stack mutator in the
registered function or its one-result producer. All consumed C/C++ evidence is
lexically comment-free while preserving string literals, so commented-out
checks cannot satisfy a capability. GUI Node and full-userdata proofs now derive
parameter, pointee, member, metatable, registration-hash, and checked-hash
relationships from data flow instead of private identifier spelling. Ten exact
mutation reproductions and 73 combined focused tests pass; full `pnpm check`,
ASan/UBSan generated-family execution, and native headless conformance also
pass. Headless execution observed 30 contracts with zero mismatches and zero
engine faults; warmed generated routers reported zero deherm allocations. This
closes issue #148's structural-evidence acceptance boundary, while retaining
universal fallback for every withdrawn specialization.

## 2026-10-04 - Published policy recipes are immutable realization contracts

Release-readiness exposed a package-upgrade compatibility defect: the public
`sdk.script.url-target-support.render.v1` policy omitted a fallback-count input,
while the compiler had changed that same recipe to emit a new export. Explicit
hash authentication correctly rejected the reconstructed file. The compiler
now preserves both published v1 input shapes byte-for-byte and assigns the
required fallback-count schema to `render.v2`; new policies require the v2
capability and package 0.1.0. A content-addressed legacy graph regression drives
the v1 shape through normal materialization and authenticates the public
`adcb0637...` output. This is policy-realizer compatibility evidence, not native
runtime evidence. A history sweep also found pre-publication emitter drift in
pruned graphs; those roots are not treated as released compatibility promises.
Regenerating the dependent project lock also made the existing headless report
match its current plan again; its generated route ledger now records 325
runtime-observed routes, 601 explicit harness gaps, 924 verified routes, and two
source-authoritative upstream-unavailable routes. No runtime claim was inferred
from the policy compatibility tests.

## 2026-10-04 - Immutable policy caches have bounded, coordinated maintenance

`deherm cache` now inventories immutable realized surfaces without trusting
their directory names or mutable pointer, reports selected/live-project/
rollback retention reasons and recorded quarantine failures, and defaults to a
non-mutating dry run. `--apply` deletes only the freshly reported reclaimable
paths. The default deterministic policy keeps current, every matching live
project reference, two rollback selections, and one diagnostic quarantine.
Project markers and a user-cache registry keep active consumers visible while
stale registry rows do not pin bytes.

Pointer replacement now uses a cross-process directory lock. Online selection
revalidates the mutable publication entry under that lock, offline selection
cannot replace a different current identity, and an older installed package
cannot regress an equivalent newer-package realization. Windows sharing
violations are returned as retryable path-specific failures rather than a
destructive partial repair. Focused tests exercise report/apply retention,
project references, serialized concurrent writers, stale online and offline
regression attempts, package-version ordering, and simulated Windows handle
contention. These are cache-lifecycle and coordination tests; retained surface
authenticity continues to come only from the existing full materialized-surface
verifier.

The policy workflow now executes that same cache-lifecycle suite inside its
existing Linux, macOS, and Windows host-parity matrix. The simulated sharing-
violation cases remain deterministic unit evidence, while the matrix separately
proves that retention, pointer locking, and cleanup execute on each supported
host filesystem and process model before policy publication.

## 2026-10-04 - Native target releases are fingerprinted by recipe family

The native target artifact family now has four immutable recipe identities:
Linux, Windows, Android, and Apple. Shared Hermes and archive/integrity inputs
remain in every identity, while platform recipes and relevant SDK facts affect
only the rows that consume them. A migration bridge maps the exact unchanged
recipe fingerprints to the already-published aggregate release; the first
changed recipe leaves that bridge and acquires its own tag without rebuilding
the other platforms. Policy and project-lock consumers accept the legacy
one-tag shape and the split `releases[target]` shape, but require every asset
row to have an exact tag/fingerprint coordinate before resolving or caching it.
The package-level release lock contains host tools only, so a newly published
native recipe never waits for a prepublication edit to generated package data.

Planner tests prove Windows-only and Linux-only scheduling, shared-Hermes
invalidation of all four recipes, missing target/executor refusal, asset/release
index equality, and rejection of an asset listing attributed to the wrong tag.
The native workflow resolves the tag and full fingerprint from each canonical
row after checkout, publishes unchanged rows nowhere, and its summary re-reads
every recipe release before refreshing policy. This is workflow-planning and
content-identity evidence; no native compiler or runtime execution was added by
this change.

## 2026-10-04 - dmSDK universal policy data compacts to authenticated recipe facts

The published policy no longer carries the 3,489,572-byte realized dmSDK
universal catalog or snapshots of its native and browser universal dispatchers.
It carries a 1,059,425-byte lossless, schema-versioned recipe object instead;
the installed compiler reconstructs the exact 5,696,531-byte report and renders
the two dispatch outputs locally. The complete current policy closure fell from
25,820,704 to 22,887,346 object bytes (11.36%) and from 190 to 188 subtrees.
Published v1 policies remain supported while v2 declares the new compiler
capability and minimum package version. Cache verification reconstructs the
report from authenticated facts rather than trusting a matching local digest.

Focused policy tests authenticate the reconstructed bytes, reject malformed or
forged recipes, and preserve the old-pipeline fixture. The dmSDK clean-room now
declares the package-owned universal output emitter as an input and regenerates
all 1,361 declarations across 122 byte-identical artifacts. This is policy
transport/materialization and clean-room generation evidence, not execution of
every Defold implementation. Issue #93 remains open for 12 SDK and 99 revision-
output compatibility sources plus other large derived semantic documents.

## 2026-10-04 - Policy migration optimizes ownership, not byte count

The remaining policy migration is now explicitly judged by reduced complexity,
maintainability, and resilience to unseen Defold revisions. Transfer size and
object count remain measured, but a smaller encoding is rejected when it merely
compresses generated output, adds another recipe dialect, duplicates an
emitter, embeds revision-specific names, or makes ordinary Defold changes
require a new npm release. This boundary rejected a byte-exact lexical encoding
of the remaining compatibility snapshots: it reduced the object graph but did
not turn generated outputs into source-derived semantic facts. Future #93
waves must instead remove ownership seams through composable compiler emitters,
preserve old-policy compatibility and frozen byte equality, and report compiler
concept/exception changes separately from storage measurements.

That simplification boundary also preserves performance as a first-class
invariant. Removing a recipe dialect cannot move a specialized route onto the
universal fallback, widen its bounded scratch/frame contract, introduce warmed
allocations, weaken tree shaking, or regress representative hot-path timings.
Emitter and dispatch migrations must compare route selection and the relevant
runtime/allocation/benchmark evidence before and after; fewer concepts or bytes
do not excuse slower generated code.

## 2026-10-04 - Script handle lowering is realized by compiler-owned emitters

The handle-lowering generator still derives all 407 route descriptors, runtime
profile masks, semantic handle kinds, codecs, and bounded dispatch contracts
from its pinned source-derived inputs. Its four pure output renderers now live
in `@deherm/compiler`; both repository generation and policy materialization
call that one implementation. The policy therefore no longer transports the
generated handle-kind header, lowering header, or lowering implementation as
compatibility snapshots. It transports the existing authenticated semantic
report and names three package capabilities.

The frozen old-pipeline fixture remains byte-identical for all three outputs
(292,822 bytes total), the direct compiler renderer test covers all four
artifacts including the TypeScript SDK projection, and the generated C++ still
compiles warning-clean. The policy/materializer suite passes legacy-v1 and
current-policy realization, cache authentication, fail-closed drift, and keyed
idempotence. No route selection or emitted runtime byte changed, so scratch
bounds, warmed allocation behavior, tree shaking, and dispatch performance are
unchanged by construction. The reachable policy graph is now 22,584,315 bytes
across 185 subtrees; 17 of 113 revision outputs are locally rendered and 96
remain compatibility snapshots. This is generation/materialization evidence,
not new live-engine runtime evidence.

## 2026-10-04 - Four script families now realize from semantic policy facts

Policy materialization now reconstructs thirteen more revision outputs through
package-owned compiler projections: eight universal-value native/browser/Static
Hermes artifacts, two scalar Lua dispatch artifacts, the full descriptor table
header, and the value-binding header and implementation. The universal renderer
uses its authenticated report plus the value-layout document; two blocked
browser callbacks add 436 bytes of explicit semantic facts. Scalar dispatch
uses its existing authenticated report. Descriptor generation is now a pure
compiler projection from the already-authenticated script IR and binding-pattern
catalog. Value bindings use a 27,170-byte normalized recipe with interned
operations, codec vocabulary, binding rows, and shape tables; generated source
text never crosses the policy boundary.

The value operation registry is a single compiler-owned authority for both
source validation and rendering, so the move did not duplicate its 40 template
implementations. All thirteen outputs remain byte-identical to the frozen old
pipeline. Focused evidence includes strict C++ descriptor compilation, scalar
generation checks, universal native compile/link and C ABI execution, bounded
recursive/reentrant callback behavior, zero warmed native allocations, browser
round trips, and pinned Static Hermes frontend compilation. Clean-room
regeneration remains byte-identical across 102 artifacts and keeps exactly 296
specialized routes: 90 scalar, 78 value, 24 fixed tuple, 70 URL/address, 26
value-tail, and eight overload routes.

The reachable policy graph is now 21,915,256 bytes across 173 subtrees. Thirty
of 113 revision outputs (1,435,417 bytes) are locally rendered; 83 outputs
(528,746 bytes) remain compatibility snapshots. The materializer still produces
all 113 outputs byte-for-byte without a Defold checkout, accepts released v1
graphs, fails closed on manifest drift, and is idempotent. These results prove
generation, native harness behavior for the exercised universal paths, and
policy realization; they do not promote every Defold engine call to live-engine
runtime evidence.

## 2026-10-04 - dmSDK family outputs realize from compact semantic facts

The package compiler now owns the emitters for scalar, named-scalar,
enum/value, C-string/value, borrowed-handle, scratch-scalar-out, fixed-digest,
Base64, ASTC, XTEA, hash-span, hash-state, and arena-C-string families. Their
thirteen revision-derived recipe documents occupy 110,989 authenticated policy
bytes and contain route selections, source-backed ABI facts, bounds, codecs,
ownership/lifetime facts, and handle kinds—not generated C++/JavaScript or
TypeScript snapshots. Repository generators and policy materialization call the
same emitters; package realization does not parse Defold source or reselect an
optimization.

The frozen old-pipeline fixture remains byte-identical for every generated SDK
and repository output. The clean-room dmSDK replay verified 1,361 declarations
across 135 byte-identical artifacts. Focused native evidence covers exact ABI
calls, strict compile/link, sanitizer runs, failure clearing, reentrancy and
bounds, and warmed allocation gates; the script clean room independently kept
all 102 artifacts and exactly 296 specialized routes byte-identical. No emitted
runtime byte or selected route changed in this ownership migration.

The reachable policy graph is now 21,513,518 bytes across 127 subtrees, and the
`@compiler` manifest is 63,671 bytes. Twenty of 28 SDK files (3,985,486 bytes)
are locally rendered while eight (38,193 bytes) remain snapshots. Eighty-five
of 113 revision outputs (1,845,392 bytes) are locally rendered while 28
(118,771 bytes) remain snapshots. Materialization remains compatible with
published v1 recipes, fail-closed on manifest drift, and keyed/idempotent. This
is generation, native harness, allocation, and materialization evidence; it is
not blanket live-engine evidence for every Defold API call.

## 2026-10-04 - The aggregate test graph is complete and non-duplicating

The fast aggregate owns 164 unique root test files and the complete `verify`
partition owns all 169 root test files, with no file scheduled twice inside
either graph. A checked test-suite audit now rejects duplicate scheduling,
unowned root suites, and near-duplicate test sources that share at least twenty
four-line blocks covering 80% of the smaller file. The five bounded-span family
suites share one deterministic generation, provenance, compiler, and native
heap-scan harness while retaining their distinct semantic, exact-call, link,
allocation, and failure-path assertions; the highest substantial static overlap
is now 32.4%.

The compiler-emission partition executes once under Node's source coverage gate.
Its package-owned emitter scope currently measures 94.52% line, 84.00% branch,
and 96.94% function coverage against required floors of 90%, 80%, and 95%.
Coverage ownership is explicit in `tests/coverage-partitions.json`, and the
runner reuses the leaf test script rather than copying its test inventory.

Focused runtime evidence also passed after the audit exposed stale seams: the
component proxy fixture now materializes the same project-local component IR
boundary used by generated projects; its Lua and Hermes E2E gates pass with zero
warmed Lua allocations. The current headless Defold plan was re-executed against
the real local engine: 30 contracts were observed with zero mismatches and zero
engine faults. A real Chrome-to-Deno WebTransport loopback run observed three
authoritative snapshots and fifteen inputs. These are bounded runtime claims;
they do not promote the remaining planned or unavailable routes to live-engine
evidence.

## 2026-10-04 - Source-semantic generation is host-independent

The first hosted aggregate run exposed a host leak in the bounded-span
source-semantic generator: macOS admitted the Apple-only Objective-C++ crypto
replacement while Linux rejected it for unavailable Apple SDK headers, and the
artifact also serialized compiler-specific diagnostic hashes. The policy fact
set now derives only from Defold's canonical portable C/C++ implementations;
target replacement sources remain the responsibility of the existing target
build matrix. Rejected translation units retain the stable source digest and a
boolean diagnostic-presence fact, never host/compiler wording.

The change preserves 10/10 observed bounded-span declarations and the existing
optimized lowering outputs. Local deterministic regeneration and the focused
source-semantic suite pass. This proves host-independent inputs for this fact
artifact; target-specific implementation equivalence remains bounded by the
cross-platform native build evidence.

## 2026-10-04 - Source-semantic host parity is byte-for-byte

The first portability pass above was incomplete: hosted Linux still rejected
the committed artifact because compiler and libc spelling remained inside
external-call identities, and Darwin/Linux assertion macros expanded into
different call trees. The compact projection now identifies unresolved
external calls by callee name rather than host-header function spelling and
omits only host assertion plumbing (`__assert_rtn`, `__assert_fail`, and
`__builtin_expect`). It retains the assertion expression itself, including the
XTEA `keylen <= 16` capacity proof.

The generator was run from the same read-only checkout on macOS and in an
Ubuntu container with Clang 18.1.3. The two
`defold-dmsdk-source-semantic-facts.json` files were byte-identical. Focused
tests cover external-call spelling normalization, assertion-plumbing removal,
semantic-guard retention, deterministic regeneration, bounded-span causality,
and the XTEA native bounds/allocation harness. Full dmSDK regeneration retained
10/10 observed source facts, 12 selected bounded-span routes with zero fallback,
and the existing family census: fixed digest 4/4, Base64 2/2, ASTC 2/2, XTEA
2/2, and hash span 2/2. This is cross-host generation and focused native-harness
evidence; it is not new packaged-engine behavior evidence.

The literal aggregate `pnpm test` gate also passed after running outside the
filesystem sandbox so its loopback-only dev, debugger, profiler, and reload
tests could bind `127.0.0.1`. The existing real-engine report was regenerated
from Defold rather than edited: 30 observations, zero mismatches, zero engine
faults, four blocked fixtures, and 52 unreachable fixtures.

## 2026-10-04 - Ownership/effect policy is byte-identical across hosts

Hosted Linux advanced past the source-semantic check and exposed the next host
leak in `defold-dmsdk-cpp-ownership-effect-facts.json`. The generator mixed full
and filtered Clang trees according to host memory/capacity behavior, serialized
host-only failed probes, retained every translation unit that happened to
include an inline definition, and hashed AST callable type/mangling spellings.
Darwin and glibc assertion expansions also changed transitive ownership facts.

The extractor now uses the qualified-namespace profile deterministically,
excludes Objective-C++ target replacements from the portable fact set, ignores
only the host assertion wrapper while preserving its child effects, derives
callable witness identities from pinned source location/name/arity, and retains
one exact definition-owning witness per semantic definition. Failed search
candidates stay fail-closed through route diagnostics but are no longer
misrepresented as positive policy observations. SDK include roots are resolved
from the requested clean-room root rather than the invoking checkout.

The same read-only checkout was generated on macOS with Apple Clang 21 and in
Ubuntu with Clang 18.1.3. The resulting ownership/effect artifacts are
byte-identical. The report contains 197 observed and 15 unknown rows; the one
new unknown is `ResourceDescriptorIncRef`, which has a public declaration but
no implementation anywhere in the pinned Defold source tree. Selection did not
regress: borrowed handles remain 182/182 specialized, scratch scalar-out remains
11 selected plus 19 universal fallbacks, all 30 scratch candidates remain
classified, and all 1,361 dmSDK declarations retain universal recipes. This is
cross-host derivation and generated-plan evidence, not new packaged-engine
runtime evidence.

## 2026-10-05 - War Battles lock represents clean-checkout generation

Hosted release-readiness exposed a stale example lock after the aggregate gate
began reconstructing its application bundle instead of depending on an ignored
local artifact. A clean `deherm generate --force` produced
`.deherm/generated/script-route-symbol-index.json` with SHA-256
`634553382b39fafa897eb8472529da42d78a9fb4b1cc69933dede3f4624f3a35`, while
the committed application source inventory still named the prior warm-worktree
digest. The example was regenerated and compiled through the public CLI; no
lock or generated output was edited manually. The recorded source digest now
matches clean generation, and the rebuilt application bundle remains
byte-identical at
`e24e93f24c7cd6f601659c2d25c38e19c0ad33668993cc64af26a08731eb363b`.

The focused Static Hermes product gate passes all twelve positive and negative
cases against that clean-input lock. This is deterministic generation,
application compilation, and gate-test evidence; hosted aggregate evidence is
reported separately by release-readiness CI.

The next clean Linux run exposed two more warm-worktree dependencies in that
focused gate: its positive cases explicitly selected `build/native/bin/shermes`
and the link staging path seeded a target archive from
`build/native-artifact-downloads`. Both paths are disposable contributor build
outputs. The positive gate now resolves the package-pinned `shermes` host
family, and staged linkage installs the policy-pinned target archive through
the same authenticated user-cache path as the public CLI. The explicit missing
compiler case remains fail-closed. This change proves the focused gate can use
customer-distributed artifacts; it does not itself claim that a hosted
aggregate or packaged engine run passed.

The following hosted aggregate reached the link test but reported
`bob-missing`: the release-readiness job bootstraps pinned source/SDK inputs,
not the contributor-only `build/tooling/bob.jar` path. The gate now falls back
to the CLI's revision-pinned, checksum-verifying Bob resolver when that local
contributor jar is absent, records any resolution error in its blocker, and
keeps the downloaded cache out of the disposable Extender project copy. Its
fake-link test injects only the Bob process result after all real provenance,
staging, target-artifact installation, and command construction have run; the
assertion prints the complete link stage and blocker set on failure. This is a
portable link-gate contract with simulated Bob output, not evidence from a real
Extender link or packaged engine execution.

The next hosted Linux aggregate reached the final OKF graph suite under the
workflow's supported Node 22 runtime and exposed an API-version assumption:
`DatabaseSync.setAuthorizer` is not present there. The SQL escape hatch now
rejects the `RECURSIVE` keyword before SQLite preparation with a scanner that
skips comments, string literals, and quoted identifiers, then installs the
SQLite authorizer as defense in depth when the runtime provides it. The
connection remains physically read-only and the existing row, cell, response,
and statement bounds remain unchanged. Focused tests cover comment-separated
recursive syntax and prove that the same word inside a literal stays valid.

That rerun passed the complete Node 22 OKF suite and then exposed three more
warm-worktree/host-format assumptions in the coverage partition. Two generated
JSI compile tests found `jsi/jsi.h` only because an ignored packaged-extension
header copy existed locally; they now include the pinned Hermes checkout's
actual `API/jsi` root as the other clean-host JSI tests do. The profile
compile-out proof also searched for Mach-O's leading underscore on two C symbol
names, which ELF intentionally omits; it now matches the source-level symbol
identity common to both formats. These changes repair test inputs and symbol
inspection only; no generated binding or production transport changed.

The subsequent hosted aggregate reached the later binding-runtime/codegen
partition and exposed four more clean-host assumptions. Three generated JSI
translation-unit tests now name the pinned Hermes `API/jsi` include root rather
than relying on an ignored extension-header copy. The ASTC harness selects the
host linker's dead-code-elimination spelling, while the XTEA packaged-library
harness now states its existing arm64-macOS scope explicitly, consistent with
the sibling packaged-library tests. The portable C probe now ends in a newline
under `-Werror`, and the Static Hermes compile test resolves the authenticated,
package-pinned `shermes` artifact instead of a contributor build directory.

With the ignored extension JSI headers removed during the run, all 42 focused
tests pass on arm64 macOS, including the generated translation units, native
ASTC/XTEA execution, warmed allocation checks, the portable C ABI, and Static
Hermes emission. This is focused host compile/runtime evidence; the aggregate
and hosted release-readiness gates are recorded only after their own runs.

The literal aggregate `pnpm test` gate then passed on arm64 macOS. That run
included the complete generated-state and clean-room checks, 307/307
binding-runtime/codegen tests, native component-runtime execution, policy and
revision derivation, CLI/TUI/debugger/profiler tests, WebTransport and War
Battles network tests, and release reachability. This is local aggregate
evidence; hosted Linux evidence remains a separate release-readiness result.

The next hosted Linux aggregate compiled the full native runtime with GCC and
reached `component_hermes_backend.cpp` after 490 of 500 native build actions.
GCC's `-Wmisleading-indentation` rejected five compressed same-line condition
and continuation sequences that Apple Clang had accepted under the same
`-Wall -Wextra -Werror` contract. The component value codec and attach cleanup
now express those control-flow boundaries on separate lines without changing
their branches, ownership, or allocation behavior. The focused native Hermes
component runtime rebuild and execution pass locally, including all three
contexts, property/lifecycle/message/input/reload/detach behavior, the bounded
recursive event codec, generation rebinding, 1,000-cycle HMR soak, and heap
telemetry. This is focused macOS compile/runtime evidence; the follow-up hosted
Linux aggregate remains the authoritative GCC result.

The first follow-up correctly failed the package-revision boundary before the
native build because the component runtime capability records the production
backend source digest. The capability was regenerated through its owning
emitter after the control-flow-only source edit; its schema and emitted header
are unchanged, and only the backend digest moved. This is generated-state
provenance, not additional runtime evidence.

The next hosted Linux aggregate passed the complete GCC/Hermes native build and
advanced to the CLI matrix suite, where one test incorrectly required a clean
source checkout to contain two ignored, locally hydrated Hermes archives. The
verification command remains strict: it still fails when a manifest-declared
archive is absent, foreign, or corrupt. The test now derives that expected
result from the command's own structured report and requires both declared and
complete verification to name every applicable gap. The focused matrix suite
passes both with all four release/debug archives installed and with the two
vendored target pairs temporarily absent, after which the original local
artifacts were restored byte-for-byte. This is clean-checkout CLI contract
evidence; it does not claim an absent archive can be bundled.

The War Battles terrain-lift pass moved the cosmetic terrace-tier recipe into
the shared core used by both the floor compositor and Defold components.
Hull, turret, and on-foot pilot now get the same continuous 0–10 screen-pixel
lift; the camera target and authoritative simulation remain unchanged. The
focused core/hex test set passed 124/124, including center-height and gradual
crossing assertions; example TypeScript typecheck and the déherm component
build passed. Bob packaged the HTML5 game, and Chromium WebGL2 input, fire,
restart, and visible-player checks passed with a captured gameplay frame.
The arm64-macOS Bob bundle and bounded packaged-engine marker/teardown gate
also passed. These are code-path and runtime observations, not a native visual
pass or proof that the terrain reaches the desired mockup quality; native UI
inspection remained unavailable because the Mac was locked.

The hex spawn/pickup follow-up replaced square-grid staged/crater decals and
old pad paint with hex inlays, cut eight raised isometric pickup sprites from a
versioned, SHA-pinned source sheet, and made every grounded runtime sprite use
one front-to-back foot-contact Z rule. A 32-player spawn audit found that the
16 authored depot centers could be reused under a full roster; the fixed,
bounded apron search now separates all 32 tank starts and checks circle
clearance for default, zero, and maximal seeds. The focused 121-test core/hex
suite, TypeScript contexts, HTML5 Bob/Chromium WebGL2 playability and native
arm64 Bob/packaged-runtime smoke passed. The browser frame is
`examples/war-battles-online/evidence/hex-pickups-sorted-browser-2026-10-07.png`.
This is not native visual inspection, a moving occlusion survey, or the final
art-quality signoff. Broad example `pnpm test` reported 18 failures, chiefly
stale source-bound evidence from the concurrent larger showcase work, an old
source-count/ground-role assumption (now made dynamic), and restricted local
socket access in the unprivileged test run; do not promote the focused result
to a full green suite.

The next hex-world presentation pass isolated the remaining square-looking
ground patch by generating diagnostic tilemaps with decor and marks omitted:
removing the marks layer removed the patch. The source was repeated flat
sandbag marks, not the sampled hex floor. The art generator now emits
SHA-pinned, explicit-cut isometric sandbag/crate cover sprites and generated
48×24 isometric spawn/pickup footprints. The arena renders those from the
authoritative sites/panels at shared foot-contact depth and removes cover
objects when destroyed; the hex tilemap has zero overlay cells. A separate
sampling correction restricts derived hex floor pixels to the top faces of
the Sprite Fusion sources, with a focused 1,099/1,110 opaque-sample check.
`pnpm art:check`, `pnpm tilemap:check`, `pnpm sync:check`, TypeScript contexts,
and the focused scene/semantic tests passed. Bob's HTML5 bundle and Chromium
WebGL2 playability gate passed with
`evidence/hex-spawn-pickup-cover-browser-2026-10-07.png`. Broader
`core.test.mjs`/`integration.test.mjs` initially found a stale soak hash and
source-bound bundle/native evidence from the larger in-flight source changes.
The owning evidence generators refreshed these after the current build. The
first longer browser gate also caught component attachment-pool exhaustion:
48 marker scripts plus cover scripts consumed slots used by live projectiles.
The cosmetic objects are now sprite-only prototypes, requiring no Hermes/Lua
attachment slots. A second longer gate no longer saw pool exhaustion but
exposed outdated gate expectations for the current 16-player roster and
HUD-aware camera bounds; the assertions were updated to the authored behavior.
The longer browser runtime gate then passed without component-pool errors.
Native Bob packaging and the bounded packaged-runtime gate also passed; that
is native execution evidence, not native visual inspection. The final focused
core/integration suite passed 133/133, and the art, tilemap, source sync, soak,
and native-runtime source-evidence freshness checks passed. Those checks do
not replace a moving native visual review of every spawn/pickup variation.

The tank-roster audit found 32 named drivers and four mechanically distinct
chassis in `core/content.ts`, but one HUD portrait animation and near-identical
runtime tracked silhouettes. Four credit-aware Sprite Fusion silhouette
requests, two explosion requests, and three driver-portrait requests were saved
with source specs, all outputs, request IDs, and remaining-credit records
(2,670 to 2,535). The shortlisted Scout/Assault/Bulwark/Artillery outputs and
eight-frame explosion are source candidates only. Rook, Brass, Spark, and Mud
are now generated by the HUD-art owner from source selections and selected by
`DriverDefinition.variant` in the GUI. HUD-art freshness, example typecheck,
118 focused core tests, déherm GUI build, Bob HTML5 bundle, and the packaged
Chromium WebGL2 playability gate passed. Its title and gameplay screenshots
show Rook's portrait at actual UI size. No new tank or effect source was added
to the runtime atlas, and the other portrait variants have not each been
visually exercised in a live client. Native visual inspection remains open.

The later tank-styling pass kept the four SHA-pinned eight-direction hull and
turret families and added declarative class markings to the shared atlas and
preview emitter. Scout has twin racing rails, Assault a breach chevron,
Bulwark a shield bar, and Artillery a range spine. Team-signal pixels are
recolored before class armor is painted, avoiding the prior ordering where
an orange class mark could be mistaken for a team slot. The focused test
measured 188–417 changed opaque source pixels per direction/class and no
alpha change; regenerated art freshness, HTML5 Bob bundling, and a live
browser capture passed. This is generator and browser evidence, not a native
visual signoff or proof that all four classes read at once in gameplay.
An independent 1254×1254 four-class shape study was then saved as
`art/direction/tank-silhouette-target-v3.png`. It specifies physical fins,
plow, shield mass, and rail/outtrigger geometry. It is concept evidence only,
not an eight-direction production source or runtime asset; no Sprite Fusion
credits were spent.

The next world-placement pass corrected visibly overloaded tiled walls.
Previously all complete wall stamps—including 3×3 hex pedestals and long
non-meadow stamps rendered as two discrete hexes—could receive 107–127 px
landmarks, and a featured tree could receive two companion trees on the same
ridge. The presentation derivation now admits only continuous meadow ridges,
one tall prop per ridge; the large source landmarks are directly resampled to
70–85 px widths with their bottom contact preserved. Collision stamps were
not changed. Focused seeded support/footprint tests and generated art checks
passed, and a real 1280×720 HTML5 opening frame was captured and inspected.
That frame is visual evidence for the opening composition, not all map seeds
or native rendering. The rebuilt arm64-macOS Bob bundle then passed the bounded
packaged-runtime gate, and the focused core/integration/visual suite passed
143/143 after refreshing its owner-generated bundle-size and native-runtime
evidence. The Mac was still locked when native pixel inspection was attempted;
native execution is not a visual signoff.
The full example suite passed 269/275 with loopback enabled; six remaining
failures were source-bound evidence freshness checks for load, capped-link
networking, performance, runtime measurement, VS Code live values, and QUIC.
Those records span unrelated systems and were not rewritten as part of the
scenery placement change. A first sandbox-only run also produced local-port
EPERM failures in fixture tests; those disappeared when rerun with permitted
loopback access. Do not present the full suite as green.

The later in-game support review rejected even the long stamp's narrow raised
top as a footing for a building or tall tree. A trial 7×7 raised platform also
read as two oversized geometric slabs and was removed. The retained rule seats
at most one building or tree directly on the meadow over an existing long
blocked stamp, suppresses only that stamp's raised *presentation* sprite, and
does not change collision or routing. The opening HTML5 frame was rebuilt with
the actual War Battles project and captured via `pnpm art:capture --live` at
`build/evidence/war-battles-world-wide.png`. The first terrain replacement
still showed many black circular rock marks, so it was rejected in the same
pass. The revised compositor makes one irregular, earth-rimmed rock scar per
macro rather than a disc per basalt source cell, and leaves those source cells
level with the meadow to avoid a stray hexagonal rim. This is browser visual
evidence for the opening view only; the road's broad scalloped edges and the
remaining cliff compositions still need art direction, and no native visual
inspection has been performed for this revision.
An additional source-D paint check removed a disconnected tan hex island: the
source role remains available, but the compositor now paints road only where
the six-neighbor route/spur graph has an edge. The final 1280×720 browser
capture was inspected after this change; focused core/hex tests passed 135/135,
`hex-terrain:check`, `art:check`, `sync:check`, project typecheck with the user
cache, lint, and OKF checks passed. The repository-wide example format check
still reports three files outside this terrain pass, including a generated
tank-art source and a generated preview JSON; those were not hand-formatted.

The next playable visual pass removed the last floating meadow ridge sprites.
Every long meadow wall stamp now deterministically receives one building, one
tree, or a paired ground-seated rock/scrap cover silhouette. The two cover
anchors are drawn from already approved, bottom-registered landmark sprites;
no new Sprite Fusion credits were spent. The original static wall cells, map
seed, routing, and network state are unchanged. Source code and a four-seed
test assert full long-stamp support and exact suppression of only the covered
raised presentation anchors. The previously selected six ridge sprites are
retired from the generated atlas, runtime kind table, and art manifest. The
art generator prunes only PNG paths explicitly named by its previous generated
manifest and absent from its new output set; source assets are preserved. A
fresh 1280×720 packaged HTML5 opening capture shows ground-seated low cover
in place of the two floating plates, and the WebGL2 browser playability gate
passes. An arm64-macOS Bob bundle and bounded packaged runtime also passed,
but the Mac is locked, so native pixels cannot be inspected or compared. This
is still an opening-view comparison; the entire map's cliff compositions and
road art are not yet visual signoff.
Final checks for this pass: generated art freshness, source mirroring, hex
terrain freshness, example lint, project TypeScript/context typecheck, targeted
formatting, OKF validation, the 16-test example integration suite, and the
packaged WebGL2 playability gate passed. The 1280×720 live HTML5 capture was
repeated after the retired frames left the atlas. The arm64-macOS package
rebuilt and the native runtime emitted the expected déherm/War Battles markers
before graceful exit; this is execution evidence, not native pixel evidence.
The full example suite passed 271/277. The six failures are source-bound
evidence freshness checks for authoritative load, capped-link networking,
performance/operability, runtime measurement, VS Code live values, and QUIC;
the changed core tree invalidates their recorded input digests. Those records
were not remeasured during the scenery pass, so do not report the full suite
as green.

The two newest Sprite Fusion floor source groups were rejected on visual
review: `frontier-hex-earth-track-v1` and `frontier-hex-service-scar-v1` read as
small raised platforms/floating steel blocks rather than seamless driveable
ground. Their immutable request outputs remain archived for provenance, but
the selected floor catalog now has 167 entries from 22 groups. The catalog,
144-cell composition preview, and continuous floor were regenerated through
their owners and passed their `--check` modes; a test asserts both rejected
groups remain outside the selected material graph. A trial of generated tire
rut strokes also failed a packaged browser visual review (ladder-like marks,
then thin scratches) and was removed instead of shipping a weak treatment.
The latest 1280×720 packaged HTML5 opening capture was inspected after that
rejection, and the Chromium WebGL2 keyboard/fire/restart playability gate
passed. The updated arm64-macOS Bob bundle passed bounded runtime startup,
fire, motion, and graceful teardown; native pixels remain uninspected while
the Mac is locked. The 33 focused terrain/cliff/integration tests pass. The
wide road itself still reads as broad and flat against the direction mockup;
no whole-map or release art signoff is claimed.
The next bounded tweak reduced the road's authored half-width from 37 to 26
floor pixels and narrowed its noisy shoulder, because connected road edges
were merging into tan pools at junctions. The packaged 1280×720 HTML5 frame
shows a cleaner but still stylized path; WebGL2 playability passed again.
The arm64-macOS bundle and source-bound bounded runtime were re-recorded for
that exact terrain revision. It remains a visual iteration, not a claim that
the battlefield matches the mockup.

The October 8 border/foliage iteration added a deterministic, half-scale
conifer scatter on clear meadow, preserving every collision byte and avoiding
spawns, pickups and non-grass roles. The prior metal border rail was isolated
as the dashed diagonal artifact in the opening frame and removed from the
runtime tilemap; the same solid perimeter remains authoritative. Seeded
grounded rock anchors provisionally mark it, but the repeated row is still
visually weak and must not be called final art. The generated meadow macro's
opposite-edge mean luma mismatch improved after a periodic source blend;
that metric did **not** fix the dashed line, which was a separate border-layer
problem. The two Sprite Fusion floor groups rejected above remain unselected,
and `pnpm hex-terrain:check` confirms the selected output is fresh.

One new cliff-face source study used the built-in image generator, not Sprite
Fusion credits. Its PNG and exact digest/prompt record are archived under
`art/source/imagegen/`. Two generated-sprite trials were packaged with Bob
and captured in Chromium at 1280×720. The first placed walls above the
border contact; moving the top lip to the contact still produced visibly
disconnected slabs over driveable-looking ground. Both trials were rejected
and their runtime atlas/script/generator changes removed through the owning
generator. The source study is not a shippable tile. This visual rejection is
stronger evidence than the successfully compiled trial; no native pixel
approval is inferred while the Mac is locked. Focused cliff/terrain tests
passed 19/19 after restoring the runtime state. The exact restored sources
passed art/terrain/tilemap/source freshness, TypeScript context typecheck,
lint, OKF validation, a fresh Bob HTML5 package, a captured 1280×720 live
frame, and the packaged Chromium WebGL2 keyboard/fire/restart gate. This
confirms the rejected candidate is absent and the game remains playable;
it does not visually approve the provisional rock border or whole map.

### 2026-10-08 - Hex terrain visibility and correct example-bundle evidence

The War Battles collection loads three tilemap components: a landscape macro,
arena decor/walls/marks, and raised wall faces. An initial diagnosis that
`tile: 0` meant an empty landscape was wrong: pinned Defold tilegrid source
loads zero as its first compiled tile index and uses `0xffff` as empty. The
visible failure was instead in the deterministic floor compositor, which had
removed all same-height meadow edges. A quiet lit/shadow meadow bevel was added
to the generator and the derived 1152px terrain regenerated. The focused
hex-terrain suite passed 10/10, including a resource-attachment and edge-value
regression, and `pnpm hex-terrain:check` passed.

The root `pnpm bob:web:bundle` defaults to the smoke project's `defold/`
directory, so its first successful run did not update War Battles. Rerunning
with `DEFOLD_HERMES_PROJECT=examples/war-battles-online/defold` compiled the
changed tilesource through pinned Bob and local Extender. The packaged
1280×720 Chromium WebGL2 keyboard/fire/restart gate passed, with a fresh
`build/evidence/war-battles-html5.png` that visibly shows the meadow hex
contours. This proves loaded-browser presentation for the new terrain, not
native visual quality, object-collision alignment, or final world-art quality.
The matching arm64-macOS Bob bundle also built and its bounded packaged runtime
gate passed: Defold 1.14.0 loaded the TypeScript bundle, engaged a 16-player
offline arena, fired, moved and exited zero. A separate interactive native
window rendered the title, but computer-use input did not advance its Deploy
screen, so no native in-match pixel claim is made. That inspection exposed
per-frame camera and telemetry lines flooding the terminal; the interactive
process was stopped and this remains an operability issue.

### 2026-10-08 - Three-tier aligned terrain and new title source

The landscape generator now reads a periodic 12×12 low/standard/high relief
field instead of assigning a uniform tier. All cells remain on one 96px hex
lattice; a two-tier traverse lifts presentation position by at most five
screen-world pixels, interpolated while driving. Tier boundaries have shallow
7/12px source faces, not stacked wall cells. Focused terrain tests passed
10/10, including tier coverage, no isolated nonstandard cells, periodic
border, and bounded sample-to-sample lift. `pnpm sync:check` and
`pnpm hex-terrain:check` passed. A fresh example Bob HTML5 package and the
1280×720 Chromium WebGL2 playability gate passed; the in-game capture is
`build/evidence/war-battles-html5.png`. The browser pixels show aligned hex
contours, but not final coast art, collision-footprint alignment, or native
in-match presentation.

The new title source is `art/source/imagegen/title-hex-frontier-v1.png`,
1672×941, SHA-256
`80855850ab12c47cd005ac359fe0e691bed42c1d100cf31dad7df7bb1cb1a925`.
Its adjacent JSON records the exact built-in image-generator prompt. A
digest-checked nearest-neighbor emitter owns the 1280×720 runtime background;
`pnpm title-art:check` and six focused world-art tests passed. The HTML5 title
capture is `build/evidence/war-battles-title-html5.png`. No Sprite Fusion
credits were spent for this background. A compact backing for the separate
Sprite Fusion sponsorship text was added after that capture to fix contrast;
the example was rebuilt and the 1280×720 packaged Chromium/WebGL2 gate passed
again. The refreshed title capture SHA-256 is
`d39a5f0050cced67989441952a66f827e7789c3660d70517fc06956f694a1233`;
inspection confirms the sponsorship remains legible against the ocean. This
is browser presentation evidence, not native in-match art signoff.
Focused art/terrain tests passed 16/16, the title GUI integration case passed,
project typecheck and touched-file formatting passed, and OKF validation
passed. The broader integration command still fails its pre-existing
`packaged-runtime-arm64-macos.json` source-freshness gate; the example-wide
format check also reports two unrelated modified files. Neither was counted
as a title-art pass, and the full example check is not green.

### 2026-10-08 - World-edge collision and bounded prediction recovery

`ArenaMap.solidAt()` was reproduced returning false for cells beyond the top
and bottom edges even though `cellAt()` returned a wall. Bounded cover-table
indexing had no exterior guard. An explicit bounds check now makes every
exterior cell solid, and the same test exercises circle resolution at the
lower edge. This is not evidence that decorative prop silhouettes match their
authoritative wall stamps.

`BattleClient.update()` previously set its remaining fixed-step accumulator
to zero whenever a render frame hit the work budget. A twelve-tick frame
stall therefore ran four ticks and lost eight, priming the next snapshot for
a large reconciliation. The client now retains at most thirty ticks of debt
and drains it over later frames; a longer pause stays bounded. This does not
change the authoritative tick or server snapshot cadence. The full core suite
passed 121/121; project typecheck, lint, and the deterministic 32-client
network impairment matrix passed. Matrix maximum local corrections remain
850/910/2352 fixed units across its three profiles, because that harness does
not inject renderer stalls. A fresh example Bob HTML5 package passed Chromium
WebGL2 playability (keyboard, fire, restart). A fresh arm64 macOS Bob bundle
passed the bounded packaged native runtime gate with Defold 1.14.0 and clean
exit. Neither gate measures long-match visual smoothness or proves prop
collision alignment; both remain open.

The prediction diagnostics now record eight fixed-width local-correction
buckets at each reconciliation, without per-call allocation. The generated
authoritative-load and impairment-matrix evidence was refreshed through its
own commands and passes freshness checks. Across the 32-client broadband,
mobile, and edge profiles respectively, correction magnitudes exceed eight
pixels in 6.60%, 12.61%, and 25.95% of samples; over-32-pixel samples are
0.38%, 1.55%, and 7.49%. Maximum-only reporting had concealed that frequency.
The full core plus source-bound evidence suite passed 124/124, with typecheck
and source mirror freshness passing. This is deterministic impaired-link
evidence, not a live QUIC or human motion capture.

The generated performance record then exposed one actual budget miss:
8,186.6 snapshot payload bytes/s per client against an 8,000-byte stretch
target. The product server and matching harness now force a periodic keyframe
every 50 rather than 40 snapshots; this remains below the 64-frame ACK
history and does not alter ACK-triggered recovery. The measured workload is
7,922.9 bytes/s and the stretch target passes. Exact wire-size tests were
updated to the newly observed smaller maximum and four rather than five
keyframes in their 200-frame trace. The 32-client impairment matrix, real
loopback Deno/Chromium QUIC gate, HTML5/WebGL2 game gate, and native Defold
1.14.0 packaged runtime gate passed after this change. Soak, bundle-size,
performance, load, network, WebTransport, browser measurement, and packaged
native evidence were refreshed through their owning recorders, not hand-edited.
The final 50-frame impairment record has local-correction maxima
899/910/2352 fixed units, over-eight-pixel rates 6.20%/13.61%/25.15%,
and over-32-pixel rates 0.34%/1.72%/7.34%. One middle profile worsened on
this measure despite the payload saving; the keyframe interval is not a
motion-smoothing fix.
The full example suite with loopback permission passed 284/285. The one
remaining VS Code visual-evidence case describes a previously observed
eight-player arena while current source defaults to sixteen; no editor
inspector session exists to re-observe it in this run. Its verifier remains
fail-closed. A new live VS Code capture is required before that suite is green.

### 2026-10-08 - Cinematic hex title background v2

The selected title-screen source is now
`art/source/imagegen/title-hex-frontier-v2.png` (1672×941, SHA-256
`87df7526fa0e631a375416b77d98d02db10770c6f0636c0b2bddca47b3dacf54`).
The prompt and digest are in its adjacent manifest. The new image frames a
quiet, aligned hex field with foreground tank silhouettes, volcanic mountains,
refinery smoke, and a coastal cliff; the central logo/menu are still separate
interactive GUI nodes. The previous v1 source is retained for comparison.
The title emitter selected v2 and regenerated the 1280×720 runtime backdrop.
`pnpm title-art:check` and all six focused world-art tests passed. The runtime
PNG itself was visually inspected at 1280×720. The example wasm-web Bob bundle
then passed the Chromium/WebGL2 packaged playability gate at both the default
and 1280×720 browser viewports. The second live composite capture is
`evidence/hex-title-v2-browser-2026-10-08.png` (SHA-256
`cfee07d072440ede98d46e56e23b3424a3d8b7ad37daf92dbb6d65c467c8a62d`);
the separate logo, deploy button, and sponsor text are legible over the
background. This verifies the browser title composition, not native display
or in-match art.

### 2026-10-08 - Hex frontier title background v3 and web build isolation

The title source moved to `art/source/imagegen/title-hex-frontier-v3.png`
(1672×941, SHA-256
`b754a0ecc2f353f991b6f2cc3329baa003b026d016b0619c8797fef1ae6cf4e3`).
The exact built-in image-generator prompt and digest are recorded in the
adjacent manifest. V1 and v2 remain archived. V3 uses a more continuous
hex-lattice island, traversable relief, a full coastal cliff, and more
distinct tank silhouettes while keeping separate GUI controls readable;
no Sprite Fusion credits were spent. The title emitter produced the
1280×720 runtime background; `pnpm title-art:check` and all six focused
world-art tests passed.

The first packaged browser capture timed out before game startup. A bounded
Chromium transcript showed `builtins/render/default.render_script` failed
with `bad header in precompiled chunk` after alternating native and web Bob
builds in the same `defold/build/bob` directory. Bob's web output is now
isolated at `defold/build/bob-wasm-web`, leaving the native runtime's
`defold/build/bob` contract unchanged. A fresh web bundle then passed the
packaged Chromium/WebGL2 keyboard, fire, and restart gate at 1280×720. The
live composite capture is
`examples/war-battles-online/evidence/hex-title-v3-browser-2026-10-08.png`
(SHA-256
`1532441afadc0cc1147028f8e720f5d4dc2c9f6336959c996c34552616cb3244`).
Inspection shows the logo, deploy card, and sponsor credit legible over the
new background. This is browser title presentation evidence only; it does
not validate native title rendering, gameplay art, or network smoothness.

### 2026-10-08 - Target-isolated Bob caches, lead experiment, and earth cliff selection

The native packaged gate reproduced a `ShaderDesc`/game-object startup failure
after a web Bob build had populated the same incremental output. The
cross-target `defold/build/bob` directory was preserved as an ignored stale
diagnostic, a clean native output was built, and the arm64 Defold 1.14.0
packaged gate passed with a graceful exit. `scripts/bob.sh` now directs
`wasm-web` output to `defold/build/bob-wasm-web` while keeping the established
native `defold/build/bob` path. A fresh packaged Chromium/WebGL2 gate passed
after the change. This is cross-target build evidence, not native visual QA.

The current 32-client impairment harness was traced at first snapshot. Its
first keyframe is 8–10 ticks old in broadband-adverse, 10–13 in
mobile-congested, and 16–20 in edge-congested. A one-time first-keyframe lead
jump was tested at ceilings of 4, 6, 8, and 16 ticks. The eight-tick ceiling
reduced edge over-eight-pixel corrections from 23.15% to 18.48% but raised
mobile from 7.66% to 8.82%; the sixteen-tick ceiling raised mobile to
10.98%. A second prototype used snapshot `playerLastInputTick` as upstream
feedback, but the broadband profile fell to 92.94% input acceptance below
its 95% floor and convergence failed. Both prototypes were removed. The
original client algorithm and generated impairment evidence again pass the
freshness gate. Downlink age and server-applied input tick each expose only
part of the timing problem; a combined estimator needs independent proof
before changing production lead. The constrained 32-player motion target is
still unmet.

A separate art pass excluded bright earth raised-cliff candidates 13 and 14
from the cold-path runtime selector, keeping darker candidate 12 and all
source images. The four-seed `hex-cliffs` suite passed 10/10, typecheck
passed, and the source mirrors and TypeScript bundle were regenerated through
their owners. Fresh HTML5 Bob/Chromium playability and arm64 Bob/packaged
runtime gates passed. The browser opening view does not frame the selected
earth cliff, so the selection is not yet a visual-art acceptance. A desktop
window visible through UI automation belonged to an older standalone
`War Battles.app` process, not the fresh `dmengine` process; its pixels were
explicitly rejected as evidence for this build.

The example's full check then found a generator/formatter mismatch in the
new tank-wreck animation table. The art emitter now writes the same multiline
table that `oxfmt` expects; `pnpm art` regenerated its owned source, and
`art/preview/` is excluded from formatting because it contains generated
diagnostic reports, not authored code. The deherm bundle was rebuilt from
that source. The Static Hermes release projection was reconstructed by its
generator after source changes; its 12 focused bridge tests pass. The full
example check reaches the test suite but is **not green**: eight source-bound
evidence tests are stale after the broader game changes (32-player load,
bundle size, packaged runtime, network impairment, performance, runtime
measurement, VS Code visual values, and WebTransport). Re-recording each
requires its own owner and observed run; no metadata digest was changed by
hand. The floor's existing low/standard/high relief uses one authored hex
lattice and a continuous tank/pilot presentation lift. That verifies code
alignment, not that every raised cliff looks grounded in gameplay.

The raised-cliff audit measured up to 45 terrain pixels of drift between
square-wall anchor positions and the authored hex centers. The cold-path
presentation projection now retains authoritative wall coordinates but emits
separate snapped visual coordinates only for a hex center inside the same
blocked stamp; duplicate visual hexes are dropped. The tilemap generator uses
the same projection and restores wall tops for unsnappable stamps instead of
hiding their collision. Four-seed raised-cliff tests pass 10/10. The HTML5
Bob package passed the Chromium/WebGL2 keyboard/fire/restart playability gate
at 1280×720 (`evidence/hex-grid-snapped-browser-2026-10-08.png`, SHA-256
`18a1bda09d0ceb81c2b3ea6cb25788d1d426777302732ca6cdb1be94aa1504ae`).
The fresh native Bob archive passed the arm64 Defold 1.14.0 packaged-runtime
gate (`evidence/packaged-runtime-arm64-macos.json`, record
`d5a960da9fa9ccdd83b346523fae15b01cfab42e73c9de6eaa29cbc114118e82`).
The browser gate's opening view did not frame a snapped cliff, and native
pixels were not inspected, so these are compile/startup/input checks plus
structural alignment evidence, not a visual signoff on cliff art. Other
source-bound evidence records remain stale against the wider evolving game.
After recording the new native packaged run, seven source-bound example tests
still fail freshness: authoritative load, bundle size, impairment matrix,
performance, runtime measurement, VS Code visual values, and WebTransport.
The timed live-browser camera tour reached another part of the battlefield
but still did not frame a corrected raised cliff; its two diagnostic captures
must not be used as acceptance evidence for the cliff placement.

### 2026-10-08 - SNK hex title background v4

The v3 title source remained a tropical panorama that did not closely match
the playable hex-world palette or tank scale. A new built-in image-generator
source, `examples/war-battles-online/art/source/imagegen/title-hex-frontier-v4.png`
(1672×941, SHA-256
`9c8ef090784984b8006a47a243f9fc096661c06cd152adf9464868eec02107ce`),
used the approved hex-world direction and an actual packaged-game capture as
references. The exact prompt and source identity are in its adjacent JSON
manifest. It depicts aligned terrain, subtle terraces, refinery, basalt cliff,
sea, and two grounded tank/driver silhouettes while leaving the middle for
separate UI. No Sprite Fusion credits were spent on this source.

The title emitter selected v4 and regenerated its 1280×720 Defold background;
`pnpm title-art:check`, the six focused world-art tests, example formatting,
example generated-state verification, and `pnpm check:knowledge` passed. A
fresh wasm-web Bob bundle and the packaged Chromium/WebGL2 playability gate passed.
The composited title capture is
`examples/war-battles-online/evidence/hex-title-v4-browser-2026-10-08.png`
(SHA-256
`83d70df418365b6d6d6a8d2d66ea5d1bd582abcec94b378204d2ff9b39eba7e2`).
Visual inspection at the 756×425 browser game scale found the logo, deploy
card, and sponsor credit readable, with tanks framing the card and the hex
field still legible. This establishes HTML5 title presentation only; it is
not native visual QA or evidence of gameplay art quality.

### 2026-10-08 - WebTransport input-channel audit against SuperTripLand

The linked SuperTripLand post identifies a browser-side queue that can retain
accepted WebTransport datagrams under congestion; its per-input-stream reset
and Worker clock address that failure. War Battles already bounds admission
and staging but had no browser-queue expiry. The browser client now requests
150 ms `outgoingMaxAge` when offered by the host. A real packaged-browser
attempt exposed Deno's `NumberIsNaN is not defined` exception in the server's
WebTransport datagram expiry setter; the hint is now client-only and optional,
and the test suite covers a throwing client setter. The timeout gate also
reports live telemetry, browser diagnostics and the server tail rather than
formatting empty state before waiting.

The 122 focused core tests and TypeScript context checks passed. The first
packaged QUIC and fallback gates also passed, but the intervening Bob command
defaulted to the repository's **smoke** project, leaving the pre-existing War
Battles archive in place. That first gate therefore did not prove the new
client code was inside its package; a later explicit example-project build
below supersedes this evidence. Neither short gate measured packet age under
congestion, native behavior, or visible network smoothness.

### 2026-10-08 - Cadence-derived first-keyframe lead and real example package

The current deterministic 16-player edge profile localized startup trouble:
775 late inputs in 600 ticks, with 16 of 18 >32-pixel local corrections in
the first 60 ticks. Its first server keyframe was 14–17 ticks old when applied,
but the prior fixed `targetDistance >= 18` rule bootstrapped only two of the
sixteen clients. The rule now recognizes a first keyframe older than two
server-advertised snapshot intervals plus the configured starting lead. This
is a cadence-relative classification, not a new send or simulation rate.
The same deterministic workload then recorded 356 late inputs and four
>32-pixel corrections for 16 clients; the 32-client edge profile recorded 809
late inputs and a 2.55% >32-pixel correction tail versus 1,156 and 3.49%
before. Broadband and mobile results remained at their previous values.
Snapshot shedding on the constrained edge link rose, so this is an improved
startup prediction trace, **not** final smooth-motion or bandwidth signoff.
The owner regenerated both source-bound load records; 127 focused tests pass.

After `pnpm sync` and deherm compilation, Bob was run with
`DEFOLD_HERMES_PROJECT=examples/war-battles-online/defold` so its source-bound
bundle fingerprint and archive belonged to the actual game. That fresh
Chromium/WebGL2 package passed the local Deno QUIC gate with datagram inputs,
and the WebSocket fallback gate passed separately. The QUIC gate now checks
that Chromium's *live* WebTransport session reports `outgoingMaxAge = 150`,
not merely that the source assigned it. The game's allocation-stable browser
telemetry additionally exposes current lead, maximum local correction, and
>32-pixel correction count. The short QUIC gate reported lead 3 and zero
corrections after three snapshots; this cannot establish long-match motion
quality. Native pixels, congested browser packet age, and sustained in-game
play remain to be verified.

The same compiled TypeScript bundle was then packaged for arm64 macOS. The
bounded native Defold 1.14.0 runtime gate passed its tutorial-to-arena marker
chain and exited cleanly with the 16-player offline match initialized. This
is native startup/gameplay execution evidence, not native online transport or
native pixel inspection. The example-project HTML5/QUIC gate emitted
`examples/war-battles-online/evidence/online-16-client-2026-10-08.png`
(756×425, SHA-256
`76a48597b401b4702cf79fbb2f0e438f90831f1b12253f1b04d41f8c8cf993b6`).
At its real gameplay scale the online frame shows the hex field, multiple
distinct tank silhouettes, landmarks, effects, and HUD with nearest-neighbor
pixel edges. One frame cannot prove seam behavior while panning, directional
animation alignment, HUD legibility at smaller windows, native rendering, or
that its presentational hexes always match collision. No Sprite Fusion credits
were used in this verification pass.

The full example suite passed 289 of 290 tests after the owner commands
refreshed the source-bound load, network, packaged-runtime, browser,
WebTransport, performance, runtime-measurement, and bundle-size records. The
remaining test is the *intentional* VS Code visual-evidence freshness check:
its September live renderer capture shows an eight-player property default,
but the October arena source declares sixteen. There is no current VS Code CDP
listener on port 9333, nor an active inspector session to support a genuine
new capture. The old screenshot and JSON have not been rewritten or promoted
as evidence of the new default. Generated-state verification, TypeScript
context checks, and the OKF structural/graph checks passed separately; these
do not substitute for the missing live editor observation.

### 2026-10-08 - Sustained packaged-browser motion on both transport lanes

The short QUIC admission gate could not distinguish a responsive moving game
from one that merely exchanged its first packets. The same Bob-packaged HTML5
game now exposes allocation-stable local pose/mode/generation telemetry and a
`--motion` gate that holds two real keyboard directions for five seconds,
samples the browser repeatedly, excludes mode/generation transitions from
same-life movement, and requires ongoing authoritative input acceptance. A
fresh example-project wasm-web archive passed on Chromium/WebGL2: 319 client
ticks, 43 subsequent snapshots, 320 additional accepted datagram inputs,
31-pixel largest same-life sample step, and zero >32-pixel local corrections.
The explicit WebSocket/TCP fallback also passed: 318 ticks, 45 subsequent
snapshots, 318 additional accepted inputs, 41-pixel largest same-life step,
and zero >32-pixel corrections. Both were localhost 16-player observations.
They do not establish impaired-path smoothness, remote-tank visual stability,
camera quality, or the native online motion path. The 32-player edge matrix
continues to show visible-jump risk and remains open work.

The native arm64 example archive was rebuilt from the same source and its
runtime record regenerated through the owner command. Load, network-matrix,
WebTransport, and bundle-size records were likewise refreshed. The complete
example suite passes 289/290 tests with loopback permitted; the only remaining
failure is the stale eight-player VS Code visual observation described above.

### 2026-10-08 - Compact combat announcement at authored game scale

The repository art workflow called for comparing a packaged browser frame at
the actual game viewport before changing HUD assets. A 1280×720 browser
viewport presents a 1205×678 game canvas; its old `ROUND 2` announcement
occupied the entire 520-pixel nine-slice width despite a seven-character
message. The authored GUI background is now centered with a north pivot, and
the existing nine-slice changes width within 144–520 pixels according to
message length. No new node, texture, or Sprite Fusion request was added.
The owner browser gate rebuilt and captured the 16-player WebGL2 scene at
`examples/war-battles-online/evidence/hud-compact-round-browser-2026-10-08.png`
(SHA-256
`8a6653a18c1cc16d40a4af6c5b06258f7836cf281cc330db90a307f39dbb6f7c`).
Visual comparison shows the short round marker as a compact badge with hex
terrain visible on both sides. The focused HUD layout tests, TypeScript
contexts, format check, and browser playability gate passed.

A fresh arm64 Defold 1.14.0 app rendered the current title correctly in the
native window, and the packaged native runtime gate again reached and exited
the offline arena. UI automation attempts to click Deploy and press movement
keys did not produce `war-battles:user-input` or a title transition in the
captured native process. This is **not** evidence that native play input is
broken: that automation path itself is not known to deliver Defold input to
the Vulkan window. Native in-match visual and interactive signoff therefore
remain open. The owner refreshed native packaged and bundle-size records;
the full example suite returns to 289/290, with only the previously disclosed
stale VS Code visual record failing.

### 2026-10-08 - Independent snapshot-stream ordering in the impairment model

The 32-player impairment harness had treated every numbered reliable channel
as one ordered stream. This was stronger than the packaged WebTransport
adapter's actual snapshot contract, where each frame owns an independent
reliable stream. The harness now preserves ordering only for session, control,
and fallback input. It counts snapshot-stream reorders separately from true
ordered-channel violations. A deterministic two-frame regression delivers
snapshot 2 before snapshot 1 and proves control 1 still precedes control 2.

The owner regenerated the authoritative-load and network-impairment records.
The 32-player broadband and edge profiles each observed one out-of-order
snapshot; mobile observed none, and all three retained convergence and no
protocol errors. Focused authoritative-load and impairment tests passed 6/6.
This corrects the fidelity of simulated transport evidence but does not
improve rendering, prediction, or the still-large edge-link correction tail.
The network model remains application-payload-only and is not a QUIC packet
capture; native/browser impaired-path visual play remains unverified.

The user then supplied the complete ten-page SuperTripLand article. Its
WebTransport claim is specifically about **client input**: datagrams appeared
to accumulate inside the browser under packet loss; one cancellable stream
per input with a 300 ms expiry stopped stale sends, and a Web Worker separated
the network clock from slow render frames. Earlier speculation that its key
recommendation was an unreliable server-snapshot lane was too broad. The
War Battles browser code has bounded datagram staging and requests a 150 ms
`outgoingMaxAge`, but there is no measured packet-departure cadence under
loss and no Worker isolation. The roadmap now records the precise experiment
needed before replacing the current 30 Hz input transport. This is source
analysis, not evidence that SuperTripLand's result transfers to our workload.

The changed example TypeScript passes `tsc --noEmit`, and focused format and
OKF checks pass. The composite `deherm typecheck --project defold` did not run
to completion: its generated manifest reports inputs mismatching the current
installed package in this broad dirty worktree. No broad regeneration was
attempted while other work is in flight; that generated-state gate remains
open rather than being counted as a pass for this tranche.

### 2026-10-08 - Packaged-browser input cadence during main-thread stalls

The existing Bob-packaged Chromium/Defold-Wasm game and local Deno QUIC server
passed a five-second normal motion gate: 313 client ticks, 43 snapshots,
314 additional server-accepted commands, no >32-pixel local correction, and
the browser applied the 150 ms datagram outgoing-expiry hint. A new
`runtime:browser:online:cadence` diagnostic samples server accepted-command
increments from Node while deliberately blocking the browser's main thread
for 180 ms four times. Two independent runs each observed a 56 ms maximum
baseline gap; the stalled windows observed 217 and 191 ms maxima. The baseline
count was 162 accepted commands over about 2.5 seconds in both runs; the
stalled count was 230 over about 4.5 seconds. Both runs reported zero client
datagram-write drops and continued to apply 56-59 snapshots.

These counts are accepted commands, not packet or wire timestamps: one input
datagram carries a bounded redundant command window. The forced stall is a
browser-main-thread scheduling probe on localhost, not network packet loss.
It shows the current game stops producing timely inputs during a long main-
thread stall, so moving only its WebTransport socket to a Worker would not
keep the Defold simulation advancing. It does not diagnose the unmeasured
internal browser datagram queue under real loss or prove WAN smoothness.

### 2026-10-08 - Real packaged-browser QUIC loss on loopback

The cadence gate now has a seeded UDP packet-loss hop between the packaged
Chromium WebTransport client and the actual Deno HTTP/3 server. Its first run
timed out and fell back to WebSocket because the proxy sent IPv4 UDP to a
`localhost` server bound on IPv6 loopback; that was a probe-routing error,
not evidence that the game's QUIC path failed. The corrected probe explicitly
binds Deno to `::1`, bridges the browser's `127.0.0.1` URL to that listener,
and begins dropping encrypted UDP packets only after the QUIC match is ready.

At 10% seeded packet loss, one run dropped 35 client-to-server and 28 reverse
QUIC packets. The browser remained on WebTransport, sent 198 input datagrams
without a client-reported write drop, applied 59 snapshots, and its unstalled
server-observed accepted-command gap topped out at 81 ms. Two 20% runs dropped
86/71 and 77/80 packets; their unstalled gaps were 137 and 111 ms, with one
and zero client-reported datagram-write drops. The refreshed no-loss control
had a 56 ms unstalled gap, but deliberate render stalls still caused a 191 ms
gap and one >32-pixel local correction. In the final 20% run, the stall-window
gap was 246 ms, no server inputs were reported late, and no >32-pixel local
correction occurred. This is one-client loopback WebTransport evidence under
real encrypted-packet loss, not WAN, full 16-player remote load, or direct
measurement of browser-internal queue age. The short run does not reproduce
the source article's 128 Hz datagram death spiral at our 30 Hz input cadence.
The normal packaged-browser five-second motion gate still passed after the
optional proxy was added. The real 20% loss motion variant also passed:
320 client ticks, 42 applied snapshots, 288 additional server-accepted input
commands, 805 world pixels of same-lifecycle movement, nine-pixel maximum
local correction, no >32-pixel local corrections, and 66/44 encrypted UDP
packets dropped toward/from Deno. These are short single-client loopback
observations; they do not sign off 16 remote clients or WAN smoothness.

### 2026-10-08 - Short stacked-hex coast and depot footprint exclusion

The continuous sampled cliff face made the coast look like a stretched slab.
`tools/generate-coast.mjs` now reads the generated raised-hex sprites only
after checking their hashes against `arena-art.json`, then composes two
staggered short rows along the front shoreline. The old image-generation study
is archived, not a runtime dependency. `pnpm generate` and
`pnpm verify:generated` now order `art` before `coast` because the coast is a
deterministic downstream projection of the checked art cells. No Sprite Fusion
API request or credit was used in this change. The first, loosely spaced
WebGL2 trial visibly left blue gaps between isolated columns; tighter overlap
produced the current
[packaged 1,280×720 capture](../../examples/war-battles-online/evidence/hex-stacked-coast-browser-2026-10-08.png)
with a connected hex-cell wall and less visual height over the ocean. The
`wasm-web` Bob bundle, arm64-macOS Bob build, focused hex-cliff tests, and
packaged WebGL2 sea-animation gate pass. The Mac desktop was locked during
this pass, so native *pixels* of this revision remain unverified.
The full example `verify:generated` gate, TypeScript context check, HTML5
playability gate, and five-second live WebTransport motion gate also pass on
this revision. The source-bound load, network-impairment, performance,
runtime-measurement, WebTransport and native packaged-runtime records were
refreshed through their owning commands. The native runtime reported the
Defold 1.14.0 engine, loaded the current TypeScript bundle, entered the
16-player arena, and exited gracefully; no engine process remained afterward.
With loopback permission the broader suite passes **294/295** tests. Its sole
failure is the live VS Code screenshot evidence: that capture still records
an eight-player editor property where the source now declares sixteen. The
Mac desktop was locked, so it was not recaptured or forged. This remains a
real, explicit editor-evidence gate rather than being counted as green.
The current packaged HTML5 build also passed a five-second browser/QUIC
motion probe with 10% seeded encrypted-packet loss: 318 client ticks, 42
snapshots, 318 accepted inputs, two-pixel maximum same-life local correction,
no correction over 32 pixels, and 18 dropped UDP packets in each direction.
That is short loopback evidence, not a WAN smoothness or 16-remote-client
signoff.

A separate seed sweep found three generated building/depot presentation
footprint overlaps among map seeds 0–255 (76, 95, 150). Landmark selection
now excludes depot footprints while leaving the authoritative wall/stamp map
unchanged. The 257-seed test (0–255 plus the product seed) passes after the
change. This is a projected-footprint gate, not a live tank-driving collision
trace or proof that every sprite alpha pixel exactly matches its collider.

### 2026-10-08 - Lower shoreline for the stacked-hex island

The two-course coast was still visually too high over the ocean. The coast
emitter now projects each hex source into a 40×18 image-pixel cell, offsets
the lower course by ten image pixels, and uses a 48-screen-world-pixel
foundation (previously 40×24, 16, and 76). The source art, palette selection,
96-pixel hex pitch, and collision map did not change; no Sprite Fusion credits
were spent. `pnpm coast` regenerated the texture and manifest. All 14 focused
hex-cliff tests passed, including the generated manifest contract. A fresh
`wasm-web` Bob bundle built successfully with local Extender, and a 1280×720
headless WebGL gallery capture was inspected at game scale. The packaged
coast-animation check passed: 889 changed ocean pixels and zero changed cliff
pixels over 430 ms. This establishes generated-image and browser-pixel
behavior, not native visual parity or gameplay quality across all camera views.

### 2026-10-08 - Grounded dry-earth walls replace floating ochre podiums

The packaged online video exposed three isolated ochre hex pedestals in the
dry-earth portion of the battlefield. The shared seeded presentation selector
previously grounded long meadow stamps but sent long dry-earth stamps through
the raised-sprite path. It now gives those dry-earth stamps a paired,
biome-consistent low-cover silhouette, using existing generated source art.
`pnpm sync` and `pnpm tilemap` regenerated Defold-local sources and wall layers
from that selector; the authoritative wall cells and collision were unchanged.
All 14 focused hex-cliff tests pass, including covered-stamp and wall-layer
checks, and the TypeScript bundle plus `wasm-web` Bob bundle built. A real
packaged HTML5/WebTransport capture at
`build/evidence/war-battles-online-impaired.mp4` was inspected at five seconds:
the ochre podiums are absent, and ground-seated cover occupies those positions.
That 10.17-second run used 65±15 ms one-way QUIC delay and 10% seeded packet
loss; it applied 73 snapshots, accepted 595 inputs (15 late), and observed a
12-pixel maximum local correction with no correction over 32 pixels. These
numbers are a single short loopback run, not WAN or 16-remote-client evidence.
The video screencast perturbs timing and is not a performance benchmark.
Native build/pixel parity and exhaustive seed-by-seed visual review remain open.
After a no-behavior-change selector refactor, the final packaged HTML5 run
reproduced the grounded-cover view with 74 snapshots, 620 accepted inputs,
zero late inputs, and a three-pixel maximum local correction under the same
configured impairment. Its video is the current file at the path above; an
extracted five-second still is
`build/evidence/war-battles-grounded-dry-earth.png`. The Mac was locked when
desktop capture was attempted, so native pixels could not be inspected.
The `arm64-macos` Bob build and a packaged native runtime smoke also passed:
Defold 1.14.0 loaded the current TypeScript bundle, entered the 16-player
arena, and exited cleanly. This is native compilation/runtime evidence, not a
native screenshot. The owned 32-player load, network-impairment, performance,
runtime-measurement, bundle-size, packaged-native, and WebTransport records
were refreshed after the source change. The example suite then passed
**297/298** tests; the remaining failure is the pre-existing VS Code visual
evidence capture declaring eight players while the game source now declares
sixteen. That screenshot was not silently rewritten or promoted as current.

### 2026-10-08 - Research and reject the first procedural island preview

Before further terrain code, read primary material from Red Blob's hex/island
map work, Maxis' Spore terrain and object-distribution papers, Hello Games'
continuous-world-generation presentation, Metanet's N++ level-design notes,
and the user-linked Supernova Files hex-isometric TileMap article (the Google
Sites URL resolves to its current site). The transferable rules are one
seeded hex attribute plan, explicit land/elevation/biome fields, separated
manufactured surfaces, spaced/scored props, floor-foot anchors, and sorting
of tall art by ground contact. Godot's particular tile-size settings do not
transfer to Defold. N++ is a curation/test reference, not evidence of a
procedural N++ terrain algorithm.

The first world-plan source-art preview was reviewed and rejected: broad dark
regions and a whole Voronoi service/metal biome lose the earlier greener
in-game art direction. The generator must classify only natural ground as a
biome and place roads, depots, buildings and walls in a separate sparse
infrastructure layer. A four-seed read-only 32-player diagnostic found no
blocked starting hulls, but the nearest pair was 48 pixels apart; a simple
independent candidate scan found 67–74 potential tank-clear placements eight
cells apart. This is capacity evidence, not a finished spawn selector. The
experimental live plan integration currently fails 15 of 151 focused tests;
no packaged browser/native signoff or performance claim is made for it.

The follow-on prototype changed `WORLD_PLAN_RULES_VERSION` to 2: only natural
materials occupy `biome`; a separate `builtSurface` holds one command pad and
a short connected route. The art compositor flattens that route as dry earth
and the pad as metal, while keeping the underlying policy fields distinct.
The broad volcanic region was reduced to an interior accent and meadow was
favored at biome boundaries. `test/world-plan.test.mjs` passed a 512-seed
sweep including built-surface land, connectivity, and sparse-budget checks.
The floor and coast were regenerated through their owners and Defold-local
sources synchronized. The focused world-plan/hex-terrain suite passed 14/14,
including byte-level planned floor samples and the legacy macro recipe. That
is generation/test evidence only; it does not supersede the outstanding
browser/native gameplay and larger integration failures above.

After reviewing the user-linked Supernova Files article, an additional
floor-anchor round-trip test was added: every land hex centre maps through
our isometric screen projection and inverse back to the same q/r coordinate.
The focused world-plan suite passes 3/3 with it. This checks coordinates,
not sprite foot placement or Defold painter-order pixels.

A separate seeded 32-start table was added to the cold world plan; the 16
tank-depot table remains distinct. Its fixed candidate lattice enforces
eight-cell centre separation and reserves each accepted start before scenic
placement. A 512-seed plan test passes tank-hull clearance and shared-region
reachability for every start. The bounded Halton prop pass was extended to
1024 candidates so extra start reservations still leave at least 27 accepted
props in those 512 seeds. First-life `BattleWorld` admissions now use the
32-start table, while respawns retain the enemy-aware depot selector. Four
read-only live-map probes found 32 unblocked starts and a 128-pixel closest
pair for seeds 0, 77, the default, and 0xffffffff. The focused 32-player
admission test passes. The Defold-local sources were synchronized through
their generator (`pnpm sync:check`: 26 fresh files), TypeScript checking and
`pnpm check:knowledge` pass. The broader focused suite remains red at
139/155; the 16 failures include obsolete symmetric-map assertions and
real visual/collision or combat-fixture migration questions. No packaged
browser/native signoff is claimed.

The next loaded-island pass removed immutable square wall stamps while
preserving destructible cover, projected every accepted world-plan prop into
one grounded landmark sprite, and hid square wall/face tiles under those
prop-owned colliders. Cliff/decor/scatter material selection now reads the
actual seed-pinned floor and built-surface plan. An attempted proportional
coast-sprite crop looked worse in the real HTML5 screenshot and was replaced
with shallow source-palette face pixels extruded from the exact planned hex
land mask (maximum seven half-resolution pixels). `pnpm coast:check`,
`pnpm tilemap:check`, `pnpm sync:check`, and TypeScript checking passed.
The packaged HTML5 playability gate passed WebGL2, input, restart, and sound;
the arm64-macOS Bob archive built and its packaged runtime gate passed engine
and arena markers. Native screenshot and all-seed seam/playability checks
remain unproven. The focused 156-test suite initially passed 140 and failed
16; subsequent tank-radius pickup/hazard placement and island-aware cover
test changes passed their targeted authority tests, but the full suite has
not yet been rerun after those changes. No Sprite Fusion credits were used.
The rerun focused suite is 143/156. HTML5 playability and native packaged
runtime were rebuilt and passed again on the latest pickup/hazard code.
Thirteen failures remain: six stale long-raised-stamp presentation tests,
the old point-symmetry assertion, and six combat/bot/prediction trace
scenarios. The two-client local prediction gap is 35 simulation units with
the client two ticks ahead; no network smoothness conclusion is drawn from
that discrepancy yet.

The user-linked Supernova Files hex-isometric article was checked against the
loaded renderer: it supports the already-documented distinction between the
logical ground anchor, taller art, and foot-based sorting; its Godot cell-size
settings are not Defold values. While checking the live island, a flood fill
found that old point-mirrored cover stamps clipped by the coast sealed one
floor cell on the default seed and nine on `0x0badf00d`. Cover placement now
uses complete interior stamps with a two-cell clear driving halo and a
pre-commit mutable-panel budget. The 512-seed connected/open-floor and
orphan-cover regression passes. The broader focused suite remains red on
combat fixtures, bot traces, legacy raised-stamp presentation, and the
two-client prediction assertion; this cover proof is not a gameplay signoff.
After re-syncing the Defold-local TypeScript copies through their generator,
`pnpm sync:check`, direct TypeScript checking, targeted oxfmt/oxlint, and
`pnpm check:knowledge` pass. The four-file focused suite is now 144/156, with
12 failures still open; no new browser or native runtime capture was made
after the cover-placement change.

The live island pass then reserved four compass depot pads before scenic
placement and shared one projected-footprint predicate between world planning
and depot selection. A 512-seed sweep found at least four depots and 28–36
props on every sampled seed. The runtime's obsolete raised-square-wall passes
were removed; source-derived scenery and collision now come from the same
world-plan records. The replaced live-world tests and repaired same-tick
prediction/combat/bot fixtures bring the focused four-file suite to 147/147.
`pnpm hex-terrain:check`, `pnpm coast:check`, `pnpm tilemap:check`,
`pnpm sync:check`, TypeScript checking, and targeted oxfmt/oxlint pass. Bob
built HTML5 and arm64; the packaged Chromium/WebGL2 playability gate and
native engine/TypeScript arena gate pass. A 1280×720 browser screenshot was
captured at `build/evidence/war-battles-island-live-2026-10-08.png`.
The native UI was locked during visual capture, so native pixel parity is
unproven. One impaired real browser/WebTransport run (65 ms one-way,
±15 ms jitter, 10% loss) passed with 35 snapshots, 307 accepted inputs,
15-pixel maximum local correction, and no correction above 32 pixels;
this is bounded-run evidence only. The full example suite is being run next;
source-bound evidence fixtures are expected to need owner-driven refresh
after the world-plan revision and are not silently counted as green.

The full example `pnpm test` run returned 278/297 passes. One stale decor
assertion was corrected to query the rendered world-plan biome and passed in
isolation; no post-fix full-suite green claim is made. The remaining reds
include stale source-bound evidence and runtime fixture expectations plus two
substantive 16-client limits. The clean simulation's maximum local correction
was 268 fixed units against a 160-unit test limit; an edge-congested run
accepted 93.79% of generated input against >94%. Both converged, but those
limits remain open rather than being silently relaxed. `pnpm check:knowledge`
passes after this record.

The procedural hex-world method was captured as a repository skill at
`.codex/skills/defold-hex-world/SKILL.md`, with a read-only multi-seed audit
and a generator-owner verification/regeneration driver. The existing Sprite
Fusion/Defold art skill was updated to clarify source-pixel versus world-plan
ownership, logical ground contacts, and actual camera-scale QA. The new
verifier passed the four generated-state checks, 148 focused tests, and a
512-seed audit on rules v3 (land 250–327, coast 58–74, props 28–36,
visible depots 4–7, starts 32). This is structural evidence; no new packaged
visual capture was made during skill creation. The skill-creator Python
validator could not start because this host Python lacks PyYAML; scripts,
frontmatter, and OKF were checked separately.

The hex-world skill was tightened after its first use: the read-only audit
can now select the actual shipped seed with `--seed default`, and its text
output exposes biome and elevation ranges rather than hiding them in JSON.
The read-only verifier now runs that default audit before its 512-seed sweep.
The default rules-v3 seed audit passed with 290 land, 62 coast, 36 props,
five visible depots, and 32 starts; a separate 0–63 sweep passed the same
structural invariants. The skill now requires default-seed camera-scale
review and labels alternate-seed previews as comparison evidence, not as
permission to seed-shop or claim gameplay quality from counts. No terrain
source, packaged engine, or paid art changed in this skill-only refinement.

The directional-unit wave found that the tank atlas already contains four
chassis with eight hull and eight turret facings each, but only canvas-centred
layer placement, not recorded socket pivots. The original ejected-driver path
rotated one `player-down` view. A deterministic hero-art generator now uses
the five tutorial infantry views to emit eight idle/walk runtime facings,
mirroring westward views. All 20 source frames carry explicit foot anchors;
the generator rejects missing, clipped, and baseline-drifting frames. The
global pixel-art-atlas skill inspector gained a strict mode and five passing
contract tests; its strict hero contact sheet passed with no crop contact,
cell overflow, or foot drift. `pnpm hero-art:check`, focused hero/core tests,
Déherm compile, Bob arm64 and HTML5 builds, native packaged startup, and
Chromium WebGL2 playability passed. Browser gameplay did not trigger ejection,
and native visual parity remains unobserved; these checks prove linkage and
ordinary game startup, not every hero animation on screen. Sprite Fusion
reference upload was denied by sandbox review; no API request or credit spend
occurred. The tank registration and distinct hero-source art gaps remain open.
The full example suite was also run: 286/299 passed in the default sandbox.
Seven failures share a loopback `listen EPERM` in the packaged-runtime test
fixtures; the other failures are source-bound records (authoritative load,
bundle measurement, capped-link matrix, VS Code, WebTransport) plus one old
integration assertion that still named the replaced tutorial atlas. That
assertion was updated to the generated hero atlas. These are not silently
counted as art or gameplay regressions, nor as a green suite; owner-driven
evidence refresh and a loopback-capable full run remain to be completed.
The owning `runtime:load:record`, `runtime:network-matrix:record`,
`bundle:size:update`, and real loopback `runtime:webtransport:record` commands
then refreshed four source-bound records. A focused 30-test slice covering
authoritative load, capped-link impairment, bundle/packaged evidence,
integration structure, and WebTransport passed 30/30. This narrows the
remaining suite gap; it does not refresh the stale VS Code live-value capture
or establish a full-suite green result.
With loopback access, the subsequent full example run passed 298/299 tests.
The sole remaining failure is the VS Code visual record: its eight-player
inline default is stale against the current sixteen-player source. The expected
default/live-value contract was updated to sixteen, and a live Déherm dev
session connected its inspector and launched the engine. The capture still
failed because the locked Mac's VS Code window did not display the new inline
value; computer-use reported the Mac could not be unlocked automatically.
The dev session was quit cleanly. No screenshot or live-value evidence was
fabricated or source-refreshed without a genuine editor observation.

The tank registration audit generated four 3-row source guides and four 8×8
mixed-aim matrices from the selected Sprite Fusion request manifests, checked
every source digest, and recorded canvas versus opaque centres. The matrices
made the selected Artillery v2 problem visible: its hull and turret each
contain a raised cabin, so a free-aim turret can show duplicate structures.
An alternate preview used the already archived v1 hull without changing the
production selection. Its 64–88 px frames (six over 80 px) visibly mismatch
the v2 turret's scale and palette; it is not a safe replacement. `node
tools/preview-tank-v2.mjs` and its bounded `--artillery-hull-v1` comparison
both completed. This is source-art diagnostic evidence, not a runtime fix or
gameplay visual signoff; production assets were not regenerated in this pass.
The preview now accepts an isolated output directory, and a focused test runs
it against a temporary directory to assert four chassis, eight facings each,
the explicit unverified registration status, and all four 8×8 matrices. The
three tank-livery/preview tests pass, and targeted oxfmt/oxlint pass. The
Artillery source defect remains unresolved; this test validates the audit
tool, not the production mount quality.

A freshly bundled wasm-web War Battles build passed real Chromium/WebGL2
playability at a 1280×720 viewport. The new bounded ejection recorder captured
the legitimate local switch to infantry at tick 304 and a subsequent on-foot
movement sample at tick 339, retaining both screenshots plus a JSON record
with image hashes in `build/evidence/`. The local position moved
(2773, 6407) → (3179, 6040); no debug-only state mutation was used. The CDP
failure list contained only one missing-favicon request, counted separately
rather than treated as a game failure. The generic atlas inspector now rejects
unused anchor-map entries, boolean coordinates, and invalid preview dimensions; its eight focused
tests pass. Its skill guidance explicitly separates source registration,
generated direction mapping, and packaged runtime evidence. The strict
inspector also accepted all 20 current tutorial infantry source frames with
the project's exact anchor map and zero planted-foot drift; this is source
registration evidence, not eight uniquely authored perspectives. A
five-second packaged WebTransport motion gate with 65±15 ms one-way delay and
10% configured loss passed: 307 accepted inputs, 37 snapshots, 15-pixel
maximum local correction, zero corrections above 32 pixels. The capture is
real runtime and transport evidence, but not every directional animation,
native visual parity, or broad WAN smoothness proof.

The next atlas-skill hardening pass found and fixed a unit mismatch in its
reusable inspector: preview `--scale` had affected `--cell` overflow checks.
Cell bounds are now computed in native atlas pixels, with the preview scaled
only after registration. Nine focused inspector tests pass, including a
1×/3×/5× invariant. The skill and project Sprite Fusion guidance now require
the actual native cell dimension and distinguish full directional art from
merely having eight files. A single-view turretless Artillery imagegen concept
was followed by an eight-view sheet, but the latter varied in perspective and
crossed cell boundaries; no source art or runtime atlas selection changed,
and no Sprite Fusion credits were spent.

In a separate 30-second packaged WebGL/WebTransport loopback run at 120±60 ms
one-way delay and 20% configured datagram loss, instrumentation found 2,410
remote interpolation rebases but only a 17-pixel maximum same-life remote
presented step, while a dead-player lifecycle produced a 231-pixel raw local
correction. A presentation-only dead-wreck pin and fixed-array local/remote
presented-step telemetry were added; 11 focused presentation/network tests,
Déherm one-shot compilation, Bob wasm-web bundle, and source-bound impairment
evidence refresh passed. A fresh 30-second packaged run after the fix reported
1,723 accepted inputs, 178 applied snapshots, 4-pixel maximum raw local
correction, 7-pixel maximum local presented step, 19-pixel maximum remote
presented step, and zero >32-pixel presented steps. The original 231-pixel
event did not recur after the change. The unit test proves dead-position
updates cannot drag a rendered wreck within one lifecycle; the final runtime
run proves only that particular impairment sample remained bounded, not that
every lifecycle or WAN path is smooth. A pre-fix 30-second H264 Chromium
capture is retained in `build/evidence/war-battles-online-impaired.mp4`; its
own local correction was only 6 pixels and it does not depict the spike.

The Artillery source pass spent 45 Sprite Fusion credits (2,205→2,160): one
targeted edit of the hosted v2 hull and two eight-direction requests. The
first direction set was rejected after measuring shrunken diagonal hull
footprints despite 64×64 canvases. The second, `artillery-low-deck-directions-v3b`,
was selected through the source manifest and regenerated by the owner. Its
eight source views have no edge contact; the generated 8×8 mixed-aim matrix
does not show the previous duplicate raised cabin. The candidate preview
tool now accepts an arbitrary named Artillery hull request without changing
the selected source, and four focused tank-art tests pass. A browser-only
frozen-gallery chassis setting exposed Artillery in the real packaged Defold
game; its 1280×720 Chromium screenshot is
`build/evidence/war-battles-artillery-v3b-browser.png`. Déherm compilation,
Bob HTML5/arm64-macOS bundles, WebGL2 playability, and native packaged
engine/Hermes startup passed. These prove source integrity, compilation, and
one live Artillery view, not per-facing semantic pivot registration or native
visual parity. The Mac was locked when native UI inspection was attempted.
The project and reusable atlas skills now explicitly check opaque subject
scale across directional outputs rather than trusting canvas dimensions.
The six source-bound load, bundle-size, packaged-runtime, performance,
runtime-measurement, and WebTransport evidence files were refreshed through
their owning commands after the source change. A full example rerun reached
302/303 passes; only the stale VS Code live-value screenshot test remains.
It requires a genuine unlocked-editor observation and was not rewritten from
metadata or treated as a game runtime regression.

The final Artillery browser-fixture pass captured all eight same-facing
Artillery directions and two mixed hull/turret angles from the packaged
WebGL2 game. The ten screenshots live under
`examples/war-battles-online/build/evidence/artillery-v3b-*.png`. They show
the selected low-deck hull without the previous duplicate cabin and a seated
turret in the sampled mixed angles. Explicit per-view pivots and native visual
parity remain unproven; a locked Mac prevented native screenshot review.
After the fixture source edit, Bob arm64-macOS and the native packaged runtime
gate passed, as did `pnpm verify:generated`. The full example suite, run with
local-loopback permission, passed 302/303 tests. Its persistent failure is
stale VS Code live-value visual evidence; one unrelated closed-snapshot test
failed under suite contention but passed isolated and on the next full run.
The driver atlas is still five authored tutorial perspectives mapped into
eight runtime facings via three mirrors. A prepared four-reference Sprite
Fusion driver spec was denied by host safety review before any PNG upload;
no request ran or credits were spent. The atlas and project art skills now
require eight-direction walk-loop inspection and explicit source provenance,
and prohibit routing around a denied exact-file upload.

Artillery mount registration now comes from the selected art data, not
hard-coded offsets in the Defold script. Per-facing hull ring and turret-base
coordinates share one fixed atlas target through
`tools/tank-registration.mjs`; the generator and source QA preview both call
it. The registration is tied to the exact Artillery request names and fails
closed if a direction is absent or the projected source exceeds its cell.
Five focused tank-art tests pass. The new 8×8 preview retains the tracks under
the turret across independent aim; two 1280×720 packaged Chromium screenshots
show sampled mixed angles after the generated atlas changed. Bob HTML5 and
arm64-macOS bundles, `pnpm verify:generated`, WebGL2 playability, typechecking,
and native headless Hermes startup pass. This establishes deterministic
Artillery mount placement and sampled visual improvement, not aesthetic
acceptance for all 64 pairings or the other three canvas-centred chassis.
Eight additional packaged Chromium same-facing captures passed after the
Artillery atlas change; their nearest-neighbor contact sheet is
`examples/war-battles-online/build/evidence/artillery-registered-eight-facing-browser.png`.
The image shows all eight source facings selected at gameplay scale, not every
frame transition or all mixed-aim pairs. The refreshed bundle-size and native
runtime evidence owners ran. The full example suite is 303/304; only the
existing locked-editor VS Code screenshot evidence fails.

Scout, Assault, and Bulwark now have source-bound, per-facing mount tables
beside Artillery. The same `tank-registration.mjs` placement is used by the
runtime atlas emitter and QA preview; an alternate source is still marked
unregistered rather than inheriting stale anchors. Four 8×8 mixed-aim sheets
were inspected, and six additional packaged Chromium/WebGL2 captures sampled
the three new classes at same-facing and independent-aim poses. The contact
sheet is `examples/war-battles-online/build/evidence/registered-three-class-browser-review.png`.
The generator wrote the changed atlas; HTML5 and arm64-macOS Bob bundles,
`pnpm verify:generated`, browser playability, and native headless Hermes
startup passed. This establishes the declared source-pivot contract and
sampled still-image improvement, not every live pair, direction-transition
smoothness, or native visual parity. No Sprite Fusion credits were spent.

### 2026-10-09 - Atlas-skill fixed-canvas gate and event-specific motion diagnosis

The reusable `pixel-art-atlas` inspector gained an optional strict
`--canvas WIDTHxHEIGHT` contract and now rejects non-PNG input disguised by
filename. Its 18 focused tests pass. All four selected 40-frame driver
families pass strict 40×40 canvas, exact inventory, and anchor inspection.
The repository Sprite Fusion skill now separates source inspection, actual
Defold atlas wiring, and packaged animation. The skill-creator frontmatter
validator could not run because its Python lacks PyYAML; this is a tool
dependency limit, not a claim that the skill was fully validated.

The default-seed world and 512-seed structural audit pass. A 7.29-second
packaged Chromium capture shows the 16-player hex game running, but it is
not a native or extended online playability proof. A 30-second packaged
WebTransport run at 65±15 ms one-way delay and 10% configured loss reported
five >32-pixel raw same-life corrections (128-pixel maximum), despite local
presentation steps below 23 pixels. Scalar per-event telemetry now records
same-tick comparability, prediction error, old predicted/presented pose,
corrected pose, and snapshot tick without per-event hot-path allocation.
Focused presentation/atlas tests (19/19), project typecheck, Déherm one-shot
compile, and Bob wasm-web bundle pass. The first diagnostic rerun recorded
1,775 accepted inputs, 221 snapshots, and no >32-pixel correction under the
same configured impairment. A second diagnostic run then reproduced a
496-pixel same-tick miss: the snapshot tick was 1,134 while the client had
replayed to tick 1,357. Reading the Deno server's fixed-step loop revealed
that `MatchServer.advance()` floored each 16/17 ms wake-up independently and
discarded fractional credit. It now carries the remainder, caps catch-up
debt at 30 ticks, and still executes at most eight steps per wake. A 60-wake,
1,000 ms focused test verifies 60 authoritative ticks, and the targeted
clock/presentation tests, lint, typecheck, generated-state check, Déherm
compile, and Bob wasm-web build pass. In the next packaged 30-second 65±15 ms,
10%-loss run, server/client advanced 1,815/1,814 ticks, the client/server
gap ended at 12 ticks, and no >32-pixel correction occurred. However, that
run counted 1,212 late inputs; a shorter 10-second run counted 75 late and
525 accepted while lead grew from three to eight ticks. A repeated long run
with that three-tick safety margin still had 1,003 late commands. The return
leg's 30 Hz datagram send window and scheduler jitter warranted a six-tick
safety margin; after the change, two otherwise identical long runs had only
4 and 69 late commands, 1,788 and 1,727 accepted, and no >32-pixel raw or
presented correction. A clean-link ten-second run accepted 614 inputs with
zero late and reached a six-tick lead. The margin trades a few additional
authority-confirmation ticks for far fewer late commands in the measured
65±15 ms/10%-loss profile. The long standard impairment harness now fails on
clock drift over 12 ticks, over 15% late observed commands, or any >32-pixel
local correction; a ten-second packaged run passed the new assertions (539
accepted, 63 late, 611/608 client/server ticks). Other WAN profiles and
native visual inspection remain open. The Mac was locked; no Sprite Fusion
credits were spent.

### 2026-10-09 - First-keyframe input phase recovery under real QUIC

The packaged browser/WebTransport impairment gate exposed an intermittent
admission failure that a single green run missed. With 65±15 ms one-way UDP
delay and 10% configured loss, one 20-second run accepted 1,200 commands with
none late; two repeats accepted **zero** moving commands and classified all
1,190 and 298 as late. In the latter run the sampled local tick was 209 while
the authoritative server was already at 209, despite an advertised eight-tick
input lead. The client still sent inputs and applied snapshots. The first
keyframe had overtaken the welcome-seeded prediction clock; reconciliation
adopted the newer snapshot but did not restore the configured future input
timeline. The diagnostic assertion now reports client/server ticks, sent
inputs, accepted/late counts, and per-second arrival windows on failure.

`BattleClient` now re-establishes a bounded lead on the **first** keyframe when
that snapshot overtakes the configured high-lead timeline. It does not
retimestamp previously predicted commands or change later snapshot handling.
The focused overtaking-keyframe regression, 12/12 presentation tests, and
127/127 core tests, two focused 16-client load tests, project typecheck,
lint, formatting, `verify:generated`, and the OKF knowledge check pass.
After regenerating the Defold mirror, recompiling
Déherm, and rebuilding the Bob wasm-web bundle, two separate five-second
packaged 16-player WebTransport runs under the same 65±15 ms/10%-loss profile
accepted 304/302 moving commands with zero late; the impairment proxy
measured packet drops in both directions. Neither run sampled a >32-pixel
local or remote presentation step. A ten-second clean-link run accepted 616
moving commands with zero late and no >32-pixel presented step.

This is **not** a claim of fully tuned authority latency: the adaptive lead
initially reached 16 ticks in the impaired five-second runs and about 12 ticks
on clean localhost. The estimator treated snapshot-cadence age as transit.
A fixed-size 12-snapshot rolling low-watermark now filters those cadence and
isolated stream-delay spikes without allocating on the snapshot path. A
focused regression verifies that one delayed stream does not inflate the
lead while sustained delay eventually does. Against
a rebuilt package, a ten-second clean-link run stayed at eight ticks and
accepted 612 moving commands with zero late. Two real 65±15 ms/10%-loss runs
also accepted 1,190 and 304 commands with zero late and no >32-pixel presented
steps; the measured lead settled at 15 and 12 ticks respectively. Local
prediction is immediate, but authoritative execution may still be farther in
the future than ideal. The next network pass should measure the actual
one-way/return-leg budget independently of snapshot cadence before lowering
the impaired lead again; do not trade admission reliability back for a
smaller number without repeated packaged impairment evidence.
The raw Sprite Fusion walk sheets also have source-cell edge contacts; the
enlarged 112-pixel green gameplay contact-sheet crop fixed screenshot clipping
but does not prove those provider source pixels are complete. The same current
source bundle assembled its typed-native unit and passed an arm64-macOS Bob
build. A launched native demo reported Defold 1.14.0, evaluated one Static
Hermes unit, activated the TypeScript bundle, initialized the 16-player offline
arena, and emitted moving camera and runtime telemetry before a deliberate
SIGINT. The Mac was locked, so the native window could not be visually
inspected; this is native startup evidence, not native visual parity or
online-native gameplay proof. Longer randomized impairment sweeps also remain
open in this tranche.

### 2026-10-09 - Default island ocean at gameplay scale

A 1205×678 packaged Chromium/WebGL2 screenshot showed the ocean's old
four-source-pixel foam shader as a prominent square checkerboard. The
deterministic coast emitter now uses a calmer sea base, clipped wave motifs
from its existing pinned Sprite Fusion source, and one-pixel animated foam
dashes. A rebuilt Bob wasm-web game passed the keyboard/arena/restart
playability gate; `build/evidence/war-battles-water-wavelets-live-v2.png`
shows the default camera without the checkerboard. The coast animation gate's
fixed ocean rectangle had become terrain under the changed island layout;
after selecting live sea-colored pixels it observed 716 changed among 63,191
sea pixels over 430 ms. A shore-color/sea-adjacency sample changed only 3–6
of about 620 candidates across three repeated packaged captures, within a
1% allowance for animated objects touching shore. The
world verifier passed 149 focused tests and its default/512-seed audits.
No Sprite Fusion credits were spent. Native visual parity, other camera/seed
compositions, and the full showcase gameplay/network polish remain open.

### 2026-10-09 - Raw walk-sheet clipping audit and padded-source prototype

The user's visual review caught source-cell clipping/tight crops in the
green/transparent Sprite Fusion strips. Across 32 four-frame walk sheets,
123/128 raw frames touch at least one cell edge; that is a clipping-risk
signal, not proof of missing pixels in all 123. The runtime 40×40 atlas
gutter does not answer whether the provider already lost source pixels. A
new deterministic `prepare-hero-animation-input.mjs` expands a hash-pinned
action-ready pose to a 64×64 transparent canvas *before* animation, with a
check mode to detect stale input. One Sprite Fusion `animate` request for
Rook/east cost 15 credits (285→270); its four output cells are 64×64 and each
retains at least eight transparent pixels on every side. The old request's
first 28×45 frame touched all four boundaries. `node --test
test/hero-art.test.mjs` passed 5/5, including a source-input and returned-cell
gutter regression; `node tools/generate-hero-art.mjs --check` passed. A
per-direction selection override then chose this Rook/east loop, and the
owning generator rebuilt the 40×40 atlas. Bob wasm-web bundled it and a
packaged Chromium/WebGL2 frozen-gallery capture exercised all eight Rook
directions; east showed three distinct sampled walk frames and no visible
crop within the 112-pixel review cell. The ordinary browser playability gate
and a natural offline ejection/walk fixture passed. The latter fixture does
not prove a naturally driven east-facing turn, and the frozen gallery is not
native visual evidence. At that point no other direction or character was
fixed and the balance was 270 credits; avoid blind retries without selecting
visibly broken cells first.

The next focused iteration selected Rook/south. Its 32×49 action-ready pose
could not fit the preparer's 64px source canvas with an eight-pixel gutter, so
the preparer now deterministically chooses the smallest supported canvas that
fits: 64px for east and 80px for south. One Sprite Fusion `animate` request
(`req_9ba92d43-a7a7-4fe7-85ef-88f34853b42e`) consumed 15 credits, leaving
255. Its four 80×80 raw frames have opaque bounds inside an eight-pixel gutter.
The per-direction source-selection override chose that request, the owning
generator rebuilt the Defold atlas, `test/hero-art.test.mjs` passed 6/6,
strict 40×40 canvas/inventory/anchor inspection passed, and both Bob wasm-web
and arm64-macos packages compiled the changed atlas. The packaged Chromium
WebGL2 eight-direction gallery selected the new south walk with distinct
sampled motion and no contact-sheet crop; the native startup smoke passed but
native visual motion was not captured. The ordinary packaged browser
playability gate also passed WebGL2 input, arena entry, firing, and restart.
A post-selection source audit finds
30/32 selected directions with at least one raw edge-touching frame, 116/128
frames overall. Edge contact is a risk signal rather than proof that each
silhouette has lost pixels. Remaining directions and natural-match turning
remain open. The full example suite passed 313/314 with loopback access; its
only failure is the pre-existing VS Code visual record, which still shows
`= 8` while current source declares 16 players. Do not alter that record
without a real editor capture. Native visual capture was unavailable because
the Mac remained locked. The art skill's authoring validator was attempted
but its bundled Python lacks PyYAML; focused formatting, lint, generated-state,
source-atlas, packaged-browser, and OKF checks passed instead.

The front-facing walk pass then used the same padded-pose recipe for Brass,
Spark, and Mud, preserving the selected pose output index for each class.
Sprite Fusion requests `req_10608c5b-6726-4a51-bfbf-fa4cca5b4f4d`,
`req_edc76603-30c1-430b-b593-ab7e2f09454a`, and
`req_655a5670-85a9-4fce-9e8a-920e0f6fbe4a` cost 15 credits each, leaving
210. Brass used an 80px source, Spark and Mud 64px. The returned four-frame
loops have no opaque edge contacts; Spark's tightest returned top margin is
seven pixels, so the regression checks an honest six-pixel minimum rather
than claiming eight from the provider. The source-selection recipe now chooses
all three, and the owning generator rebuilt their Defold frames. Focused hero
tests pass 9/9; strict 40×40 canvas, anchor, and planned-inventory inspection
passes for all four class atlases. Bob wasm-web compiled the final selection,
and separate packaged Chromium/WebGL2 eight-facing gallery captures passed
for Brass, Spark, and Mud; the south walk samples were visually reviewed at
native browser scale and remain inside the 112px capture. This is frozen
gallery evidence, not a natural combat/ejection sequence or native visual
parity. Bob arm64-macos packaged the final selection, and the native startup
smoke loaded the TypeScript bundle, entered the 16-player arena, then exited
cleanly; the locked Mac still prevented native pixel inspection. The
selected-source audit now finds 27/32 directions and 104/128 raw
frames with an edge contact. The remaining clipped-risk directions are not
claimed fixed. The final full example suite ran 317 tests with loopback
permission: 316 passed, and only the older VS Code visual record failed
because it still depicts the former eight-player default. That failure is
unrelated to the hero asset selection and requires a genuine new editor
capture, not a fixture edit.

The subsequent full example `pnpm check` ran 313 tests: 310 passed; source
inventory changes made bundle-size and native-runtime evidence stale, and
the older VS Code screenshot still records `= 8` where the current arena
source declares `players: property.number(16)`. The two source-bound records
were refreshed through `pnpm bundle:size:update` and a new native Bob build
plus `pnpm runtime:packaged:record`; the focused integration and hero tests
then passed 23/23. Do not edit the VS Code screenshot or its observation JSON
to manufacture `= 16`: it needs a new real editor capture. The Mac remained
locked when checked, so neither that capture nor native pixel inspection was
available. The native runtime smoke **did** launch Defold 1.14.0, load the
TypeScript bundle, initialize the 16-player arena, and exit cleanly.

### 2026-10-09 - HUD panel-value pass at the intended viewport

A 1280×720 browser viewport produced a 1205×678 composed Defold/WebGL2
capture. Its existing true nine-slice cards preserved borders and readable
text, but the near-black centers made the five HUD regions look like flat
black cutouts. The owner `generate-hud-art.mjs` now emits a shared brighter
slate/steel chrome palette without changing its nine-slice geometry or
portrait sources. `pnpm hud-art:check` and 7/7 focused HUD layout tests passed,
including a center-luminance guard. A fresh Bob wasm-web bundle passed the
browser keyboard/arena/fire/restart gate and saved
`build/evidence/war-battles-hud-slate-1280.png`. The screenshot supports only
this viewport and visual improvement; it does not prove native visual parity,
all responsive layouts, or production-complete HUD composition. No Sprite
Fusion credits were spent. The desktop was still locked at the last native
visual check.

### 2026-10-09 - Driver gallery framing and selected-source edge audit

The green 112px browser gallery contact sheet still read as tight to the
user, even after the original 72px crop was enlarged. The capture owner now
uses a 144px screenshot cell with a centered 80px hero-animation ROI. Four
fresh packaged Chromium/WebGL2 galleries—Rook, Brass, Spark, and Mud—passed
their real player-component idle/walk/fire/hit/death captures and retained
videos. Visual review shows the rendered characters inside the wider green
cells. This is a screenshot-framing correction, not an art-source repair.
The hero-art generator now emits a deterministic, selected-source edge audit
from pinned request bytes and validates it in `--check`; the focused hero test
passes 11/11. It finds edge contacts in 100/128 selected walk frames and
228/256 selected source frames overall. Edge contact is a clipping-risk signal
and can also result from provider auto-trimming; it does not prove that each
of those frames lost content. Existing 40×40 runtime gutters remain intact,
but cannot restore pixels if a provider cell actually truncated a silhouette.
No Sprite Fusion credits were spent on this diagnostic/framing pass. Native
visual parity and the remaining source-cell review are not established here.

### 2026-10-09 - Replaced pale mutable-cover rolls with pinned modular bags

The nine immutable `war-sandbag-module-v1` Sprite Fusion outputs were reviewed
at enlarged nearest-neighbor scale. The candidate-preview tool's fixed 48px
cell had falsely rejected this wider asset class; it now sizes its review
cell from the candidate bounds. Outputs 05 and 03 have distinct, discrete
stacked-bag silhouettes. A source-selection recipe pins their asset IDs and
the art generator validates request/spec/source hashes, 64px source gutters,
the 36×32 runtime cell, and ground contact. Its first 1:2 projection reduced
the bags too far, making them read as dark rubble. The retained 5:8 nearest-
neighbor projection keeps visible seams and at least two pixels of horizontal
gutter. The owning generator emitted the two cover PNGs and records Sprite
Fusion provenance separately from the still-OpenAI crate in `arena-art.json`.
The 1280×720 packaged Chromium/WebGL2 captures for both trials are at
`build/evidence/war-battles-sandbags-v1-1280.png` and
`build/evidence/war-battles-sandbags-v2-1280.png`; the second is visually
clearer than the original pale rolls in that loaded view. Browser keyboard,
fire, and restart passed; 7 focused art and 130 core/world tests passed.
`art:check` verified the generated files. Bob HTML5 and arm64-macOS packages
built, and a packaged native startup reached the 16-player arena and exited
cleanly. The Mac desktop was locked, so native pixels were not inspected.
This is one seeded-view cover-art improvement, not whole-map art or network
signoff. No additional Sprite Fusion credits were spent; the last recorded
provider balance remains 180. The owning `bundle:size:update` refreshed size
evidence made stale by the art change. The full example suite then passed
319/320; its sole failure is the pre-existing VS Code visual record that
still lacks the inline `players` value. Editing the fixture while the editor
desktop is locked would not be a genuine evidence repair.

### 2026-10-09 - Green-sheet clipping: one more source-loop replacement

The owner's clipping report was reproduced in old Sprite Fusion animation
sources: the Brass-west provider sheet visibly truncates the weapon in a
frame, and several selected walk sheets have opaque pixels at cell edges.
The green presentation preview adds gutter around returned pixels but cannot
restore anything already lost by the provider. The selected-source audit is
therefore kept distinct from the padded 40×40 runtime-atlas check.

The Sprite Fusion balance was checked at 150 credits before a single request.
The pinned Rook-west walk pose was placed on a 64×64 transparent input canvas
with a minimum eight-pixel gutter, then animated by request
`req_c164883e-08c2-466f-bc30-eab81b401248` (15 credits; 135 remain). All four
returned frames have opaque bounds strictly inside that source canvas and were
visually inspected in the green presentation sheet. The source-selection recipe
now chooses this request for west, preserving the existing horizontal-facing
correction; the owning generator rebuilt the Defold atlas. The gutter test now
discovers all selected padded overrides from the source recipe instead of
manually listing them. Hero-art tests passed 15/15, Bob packaged the changed
HTML5 atlas, strict Rook 40×40 inventory/anchor/canvas inspection passed, and
the packaged Chromium/WebGL2 eight-direction Rook gallery
selected nonstatic walk frames and produced a contact sheet and short video.
This is source, atlas, and frozen-gallery evidence, not natural-match turning
or native visual parity.

Nine of 32 selected walk loops now have returned-frame gutters; 23 directions
still contain at least one source-cell edge contact (88 of 128 walk frames).
The full selected source audit is 216/256 edge-contact frames, including
auto-trimmed still poses; contact is a risk signal, not a verdict that every
frame is visibly truncated. Do not present the remaining old green sheets as
finished art or claim the entire four-character animation set is clipping-free.

### 2026-10-09 - On-demand leaderboard input across keyboard, mouse, and touch

The always-open five-row leaderboard obscured the upper-right battlefield at
1280×720. The GUI now keeps the compact leader ribbon visible and expands the
roster only while Tab is held or when the ribbon is clicked/tapped. The player
component passes pointer/touch actions to the GUI input focus, and the input
binding declares `#scoreboard` on Tab. The first browser regression found that
one emulated tap delivered both a mouse-style `#deploy` press and a
`#touch_multi` press, toggling twice. A 20-frame suppression timer alone also
failed when the finger remained down longer than that window. Pointer
activation now occurs on release; a touch ID owns the whole gesture and starts
a short mouse-suppression window only after touch release.

The packaged Chromium/WebGL2 playability gate passed twice after this change.
It exercised Tab open/close, pointer click, a 400 ms held touch, touch release,
a second tap, and the existing arena/fire/restart path. The expanded and
collapsed screenshots differ across more than 33,000 top-right pixels at the
loaded 1205×678 canvas. `pnpm typecheck` passed, and focused HUD layout tests
passed 7/7. A fresh arm64-macOS Bob bundle and packaged native runtime smoke
loaded the TypeScript bundle, entered the 16-player offline arena, and exited
cleanly. This proves native startup and browser input behavior, not native
pointer/touch interaction or visual parity; those remain separate checks.

### 2026-10-09 - Spark east walk source-cell clipping repair

The green Sprite Fusion presentation strips had obscured a real distinction:
padding a review cell does not repair a source animation that already touches
its frame boundary. The selected Spark-east walk had edge contact in all four
raw 28×47 frames (the first on all four sides). The live balance was 135
credits before one padded-input animation request. The source pose was placed
on a pinned 64×64 transparent canvas with at least eight pixels of gutter;
Sprite Fusion request `req_23a54618-9ce8-4c98-9c39-d2998e19a316` cost 15 credits,
leaving 120. All four returned frames have no opaque edge contact. After
visual inspection of the green presentation strip, the source-selection
recipe chose this request for Spark east, and the owning generator rebuilt
the runtime frame set and atlas without hand-editing derived PNGs.

`generate-hero-art.mjs --check` passed; the focused hero-art suite passed
16/16, including the dynamic selected-padded-source gutter check; and the
40×40 Spark atlas passed strict planned-inventory, explicit-anchor, and canvas
inspection. Déherm rebuilt the product scripts, Bob bundled the HTML5 atlas,
and the packaged Chromium/WebGL2 Spark gallery captured all eight facings and
nonstatic walk samples. The east walk's first and fourth green-gameplay crops
retain the whole helmet, boots, and sidearm inside their 144px cells;
`build/evidence/hero-directional-runtime-spark/hero-directions.mp4` retains the
turn sequence. This is a frozen-gallery selection/motion check, not natural
match turning or native visual parity. The selected-source
audit still flags 212/256 frames, including provider-auto-trimmed stills; the
remaining old green strips must not be presented as clipping-free. At 120
credits, replacing all remaining walk loops blindly is not justified; triage
visually truncated poses first and retain source/atlas/runtime gates separately.

### 2026-10-09 - Network correction diagnosis, not a prediction signoff

The grounded-depot world-plan revision made existing correction gates red:
clean 16-client localhost has 18 active-play corrections over eight pixels
against a ceiling of 16, and the 32-client mobile-congested profile has an
over-eight-pixel ratio of 0.1166 against 0.10. The edge profile is 0.2007
against 0.20. Same-tick prediction-error buckets were added separately from
presentation correction; their similar ratios show these are actual
prediction/authority disagreements rather than merely a cross-tick visual
comparison. The tests and evidence were not relabeled or weakened to hide
those failures.

`pnpm --dir examples/war-battles-online runtime:network:diagnose clean-localhost`
and `... mobile-congested` run the production server, client, bot brain, and
snapshot codec in the deterministic application-payload harness, then report
where over-eight-pixel events occur. In the clean run, 16 of 18 events were
within 40 pixels of another actor and none within 40 pixels of a depot facade.
In mobile-congested, 261 of 321 were near another actor and four near a depot.
This is proximity correlation measured after correction, not proof that each
error was caused by an actor collision; the depot construction is unlikely to
be the direct hot path for the clean errors.

Two prediction experiments were rejected rather than retained. Extending
remote-input hold from six ticks to 7–12 improved some over-eight-pixel ratios
but increased rare maximum errors or presented steps; at 12 ticks it also
produced a clean-localhost correction above 32 pixels. Skipping remote/remote
client separation improved the mobile ratio but worsened the clean count and
edge maximum. A local-only kinematic response was worse still. The production
physics and six-tick input hold remain unchanged. Next work is to redesign or
tune dynamic actor-contact prediction with explicit visual/motion evidence,
not lower the current gates or equate this deterministic harness with a live
QUIC packet capture.

### 2026-10-09 - Shared bot spacing lowered correction frequency without bypassing collisions

The previously diagnosed moving-actor crowding was addressed in the shared
`BotController.steer` path, used by offline and network bots. A bounded,
allocation-free scan of active actors adds repulsion inside four tank radii
to the ordinary movement input. The authoritative body and map collision
solver is unchanged. Controlled strength sweeps of 1×, 2×, 3×, and 4× chose
3×: weaker settings left more clean/mobile corrections, while 4× increased
the edge-profile maximum correction and presented step sharply. A focused
test verifies a bot yields to a close tank and resumes its route after that
tank leaves; the full core suite passed 135/135.

Against the same deterministic impairment configurations, the clean
16-client count over eight pixels fell from 18 to 5. The 32-client mobile
over-eight-pixel ratio fell from 0.1166 to 0.0700 and edge from 0.2007 to
0.1464; the edge over-32-pixel ratio fell from 0.0279 to 0.0170. Broadband,
mobile, and edge input acceptance remained above 0.98. The edge maximum
correction improved from 1,636 to 1,246 fixed units, but mobile's maximum
increased from 1,166 to 1,365 units (85.3 pixels); that tail remains an
explicit network-polish defect. Presentation steps over 32 pixels stayed zero
in the deterministic harness. The updated source-bound 32-player load and
impairment records passed their owning gates; these numbers are not live QUIC
measurements.

Déherm compiled the changed TypeScript bundle, and local Bob packaged both
wasm-web and arm64-macOS. Packaged Chromium/WebGL2 playability passed at
1280×720; a 7.13-second compositor video shows the offline 16-player arena
moving, but it is too short to establish long-match visual quality or online
smoothness. The native Defold 1.14.0 runtime loaded the TypeScript bundle,
entered the 16-player arena, and exited cleanly; native pixels were not
reviewed. The full example test suite passed 344/344 after source-bound
runtime, performance, soak, and bundle-size evidence was refreshed through
its owners. This is a bounded improvement, not a showcase signoff.

### 2026-10-09 - Remaining infantry source clipping is not repaired by presentation padding

The owner correctly identified several green review-sheet cells as visibly
cut off. The selected-source audit currently reports 18 walk frames touching
left or right source-cell edges and 181 edge-contact frames across the full
256 selected idle/action/walk frames. Edge contact is a risk signal rather
than proof every pixel was lost, but the padded green review background cannot
restore a clipped helmet, weapon, or boot. `generate-hero-art.mjs --check` and
the 24 focused hero-art tests pass only the current source-selection, atlas,
and gutter contracts; they are not visual acceptance of every returned pose.
The live Sprite Fusion credits endpoint returned **0** in this turn. No paid
replacement request was sent and no source frame was falsely marked repaired.
The remaining visually clipped loops require new provider output or separately
authorized replacement art, followed by source, atlas, and packaged-motion
review before selection changes.

All pinned Sprite Fusion walk-sheet variants were compared for horizontal
source-cell contacts. The 18 selected risk frames are in Rook SW/NW, Brass
SW/E/NW, Spark SE/W/NW/N/NE, and Mud SE/SW/NW/NE. None of those affected
directions has a cleaner pinned alternative. The green previews are review
composites, not repaired source art; these directions remain art-review
blockers until new full-silhouette provider frames are available. The zero
credit balance prevented further Sprite Fusion requests in this pass.

### 2026-10-09 - Network tail ablations isolate dynamic body contact

The 32-player mobile-congested baseline under shared bot-spacing reproduced
a 0.0700 same-tick >8px prediction-error ratio and an 85.3px maximum; its
largest correction followed a 27-tick snapshot-to-local replay. A complete
trial protocol-v16 input bundle used the spare flag bit for a three-bit age
and carried six commands instead of four. The focused codec round-trip passed
and authoritative input acceptance rose from about 98% to 99.7%, but the
mobile >8px ratio increased to 0.1014, the maximum to 91.8px, and the edge
ratio to 0.1732. It also raised modeled per-client uplink payload to about
1.9 kB/s. The protocol, client, and test edits were reverted; the shipped
format remains version 15 and four commands.

Cold-path deterministic ablations kept the production server, client, codec,
and 32-player workload while changing one cause at a time. With mobile
datagram loss set to zero, the >8px ratio was still 0.0809 and the maximum
77.8px. Temporarily disabling bot firing gave 0.0818 with the normal 12%
loss. Temporarily disabling player/body separation in the shared simulation
gave 0.0131 under 12% loss and 0.0090 under zero loss. The ablation lines
were restored after measurement. This strongly implicates dynamic body
contact plus stale remote motion in replay, not solely packet loss or
projectile knockback; it is not proof that every outlier has the same cause.
Removing collisions is not a product fix. Follow-on work must retain
authoritative tank contact and test a bounded remote-body prediction model
against clean, impaired, and packaged visual motion before selection.

### 2026-10-09 - Packaged 16-player online WebTransport motion under loss

The unchanged four-command protocol and authoritative collision path were
tested in the Bob-produced wasm-web game, not just the deterministic harness.
`pnpm runtime:browser:online:impaired:video` launched packaged Chromium with
WebGL2, the Deno HTTP/3 server, and a UDP proxy configured for 65ms one-way
latency, 15ms jitter, and 10% whole-QUIC-packet loss. The 5.3-second capture
is `build/evidence/war-battles-online-impaired.mp4` with final screenshot
`build/evidence/war-battles-online-impaired-current.png`. It sampled 314 video
frames, accepted 308 authoritative inputs with none late, and reported zero
same-life local or remote presented steps above 32px. Three sampled frames
showed tanks driving/fighting and one tank ejecting to an on-foot driver.
That visual sample does not prove all facings, animations, or a full match.

The longer `pnpm runtime:browser:online:impaired:soak` exercised 30.2 seconds
of sustained keyboard motion with the same configured QUIC impairment. It
accepted 1,798 authoritative inputs, none late, applied 270 snapshots, and
reported 0 >32px local or remote presentation steps; maximum local
presentation step was 6px, remote 17px, and local correction 4px. The proxy
actually dropped 131 browser-to-server and 98 server-to-browser packets.
This is real packaged browser/QUIC evidence for one 16-player local-hosted
match profile, not proof of WAN conditions, every remote viewpoint, native
pixels, or the deterministic 32-player tail being solved. No collision or
protocol ablation was retained.

A separate arm64-macOS `dmengine` run again loaded Defold 1.14.0, evaluated
one Static Hermes unit, activated the current TypeScript bundle, initialized
the 16-player offline arena, and emitted live camera/telemetry markers. The
desktop app binding selected an older `War Battles.app` window rather than
the raw `dmengine` process, so its title-screen image cannot be attributed to
this run. Input sent to that app binding did not dismiss the title. The raw
engine process was stopped after the attempt; native arena pixels and native
online input remain unverified.

### 2026-10-09 - Current-source War Battles gate and native title check

After the UI health-label change, the owning Static Hermes projection generator
was rerun; its twelve typed-native bridge tests pass. The example's source-bound
load, capped-link network matrix, performance, runtime-measurement, QUIC, and
bundle-size records were regenerated through their measurement commands. Bob
bundled the current arm64-macOS application, and the packaged runtime record
observed Defold 1.14.0 loading the current TypeScript bundle, initializing the
16-player offline arena, and exiting cleanly. The full example `pnpm check`
passes, including 344 tests. These are current-source generation and runtime
startup results, not a visual-acceptance claim for every game state.

The freshly bundled `build/bundle/War Battles.app` was opened through desktop
control, and its title screen rendered. The running process path matched that
new bundle. A Deploy click and mapped keyboard attempts did not dismiss the
title through the desktop-control surface. A separate OS-level Command-Q
shortcut did reach and close the same app, so the desktop controller can send
keyboard events, but its short mapped key events may still miss Defold's input
sampling; a game input defect is not ruled out. Native arena pixels and native
input remain unverified. Do not promote the successful
packaged engine transcript or the title image to native gameplay evidence.

### 2026-10-09 - Adaptive local presentation correction, with raw prediction error still open

The current client keeps authoritative simulation correction immediate but now
decays the local visual offset over a bounded 100–300 ms window, targeting
roughly five displayed pixels per 60 Hz tick rather than always ending a large
correction at 100 ms. The deterministic 32-player broadband, mobile-congested,
and edge profiles retained their raw maximum prediction errors (74.75,
85.3125, and 77.875 px respectively). Their maximum presented local steps
fell from 12.625 to 9.625 px, 16.625 to 12 px, and 14.875 to 12 px. This is
presentation improvement, not a claim that prediction or dynamic-body replay
is fixed.

A freshly bundled Chromium/WebGL2 game on the Deno H3 server and impaired
QUIC proxy ran a 30.2-second online soak at 65±15 ms one-way delay and 10%
whole-packet loss. It accepted 1,748 inputs, rejected 54 late, applied 270
snapshots, and reported maximum local correction 5 px, maximum local presented
step 7 px, remote step 12 px, and no >32 px presentation steps. Shorter
repeated runs had 130, 106, and 0 late inputs respectively, so admission
quality is variable and not signed off by the best run. The raw 32-player tail,
native online visuals/input, and walk-source clipping remain open.

The full example check initially found one test still asserting that every
correction must settle by 100 ms. The test now checks that a larger correction
remains smooth past that point and settles within the 300 ms cap; the focused
presentation-smoothing suite passes 13/13. The subsequent full example
`pnpm check` passed all 344 tests, and `pnpm check:knowledge` passed.

The current-source Bob wasm-web package was rebuilt after the code change.
Its packaged Chromium/WebGL2 5.1-second impaired QUIC video run accepted 300
inputs with none late and reported maximum 7 px local and 12 px remote
presented steps. A separate 30.2-second impaired soak accepted 1,790 inputs
with none late, 272 snapshots applied, maximum 5 px local and 15 px remote
presented steps, and no same-life >32 px step. The UDP proxy dropped 141
browser-to-server and 88 server-to-browser packets in that soak. Earlier
equivalent runs did record late-input bursts, so two clean samples do not
erase the intermittency; no admission fix is claimed in this wave.

### 2026-10-09 - Per-target native release site validation

The October 9 policy derivation reported successful beta 1.14.0 and alpha
1.14.1 derivations, then failed site validation because the producer emitted
per-target native `releases` while the validator demanded family-level
`tag`/`fingerprint`. The failed job uploaded derivation reports but skipped the
policy-surface archive, so its two newly derived policy objects are not locally
available from that run. This diagnosis is from the reported run and the
checked-in producer/validator contract; it is not evidence that either
revision has been republished.

The site validator now accepts either the homogeneous family identity or a
complete per-target native release map, never both. It checks exact target
keys, declared recipes, immutable identities, and (for authenticated
publication) exact asset-to-integrity sidecars. Producer-to-validator and
negative-schema tests passed 25/25. The local validation-only site build
passed with its one checked-in revision and 105 content-addressed objects.
The local HTTP consumer check passed both for that homogeneous mapping and an
intentionally divergent `arm64-osx` fixture, resolving every native target to
its expected tag and asset. These fixtures prove the fixed schema and consumer
path, not the unpublished beta/alpha object closures or a green hosted run.
The aggregate `pnpm check` stopped earlier at the frozen source-pipeline SDK
golden, which disagrees with unrelated generated SDK edits in this dirty
checkout; `pnpm check:api-policy` likewise reports a stale local policy store.
Neither failure was attributed to the site validator. A first isolated beta
derivation without `--carry-reviews` refused reviewed inputs as designed; it
was restarted using the nightly job's carried-review mode. The beta and alpha
then derived successfully in separate scratch workspaces without adopting
repository files. The published nine-entry site was hydrated with beta, then
alpha, preserving the older entries and yielding eleven revisions and 537
unique objects. The local site builder verified every object hash, and the
HTTP consumer check passed for all eleven revisions, including each native
target's release tag, archive asset and a tampered-object rejection. Both new
revisions name Apple release `libs-apple-11b4413b669e` for `arm64-osx` and
legacy `libs-db900fc9f9d8` for `x86_64-win32`. All nine currently published
artifact documents also passed strict integrity validation. This is local
derivation and served-site evidence, not hosted publication: the public branch
still needs an authorized successful workflow run to acquire the two entries.

### 2026-10-09 - War Battles current-source native and browser recheck

After the terrain/HUD/gameplay source wave, the Static Hermes reachable-route
record was regenerated from current source. A fresh déherm TypeScript bundle
and native Bob archive were built; the bounded arm64-macOS packaged runtime
recorded Defold 1.14.0 loading the TypeScript bundle, initializing camera/UI,
engaging a 16-player offline arena, firing, moving, and exiting with code 0.
The current WebTransport Chromium/QUIC loopback harness accepted 11 inputs and
applied three snapshots. The deterministic load, network-impairment,
performance, runtime-measurement, and bundle-size records were regenerated by
their owning runners rather than edited by hand. The complete example
`pnpm check` passed, including all 345 tests.

A fresh wasm-web Bob bundle was recorded in Chromium for 7.37 seconds: 201
frames, arena engagement marker, and one fire event. Review frames from the
video show the hex coastline, props, tanks, ocean, and HUD rendering during
movement. This is browser visual evidence and a bounded native transcript,
not native gameplay pixels or a claim of finished art quality. The title
composition remains visually stronger than the playable battlefield; world
depth/prop composition, tank readability, and bottom-HUD legibility at the
captured display scale remain subjective quality work. The active War Battles
showcase goal stays open.

### 2026-10-09 - Projected prop clearance and current packaged game gate

A selected-art opaque-envelope audit found screen-space prop overlap in 413
of seeds 0–511, 836 pairs total; the default seed had none. World-plan rules
v7 now use the exact deterministic sprite variant and its selected opaque
rectangle for placement, and rendering shares the variant selector. A broad
class-wide rejection first reduced combat cover enough to fail the existing
bot-frag threshold; it was replaced with exact variant bounds, without
relaxing the test. The selected-art manifest, diagonal overlap case, and
512-seed accepted-plan overlap checks are covered by focused tests.

The world owner regenerated terrain/coast/tilemap/source mirrors and passed
161 focused tests, default and 512-seed audits. After owner regeneration of
source-bound records, the full example check passed 351/351 tests. Native and
wasm-web Bob bundles built. The packaged native transcript proves Defold
1.14.0 loads the current TypeScript bundle, enters a 16-player arena, fires,
moves, and exits. Packaged browser WebGL2 playability passed keyboard,
pointer/touch, restart, and sound markers. In a short browser QUIC run with
65 ms one-way latency, 15 ms jitter, and 10% loss, 290 inputs were accepted,
6 arrived late, maximum raw local correction was 21 pixels, and maximum
presented local/remote steps were 6/18 pixels with no >32-pixel same-life
step. A separate short run had 18 late inputs, so this is not stable long-run
input-admission evidence. The browser screenshot is
`build/evidence/war-battles-v7-final-1280.png`. Native gameplay pixels,
extended WAN smoothness, and whole-game art/playability review remain open.

### 2026-10-09 - Seed-aware shoreline camera and intermittent raw correction

Before this change, 30-second packaged WebGL2/QUIC video review showed a
north-coast drive with much of the viewport open ocean. The camera now uses
the active `WorldPlan` land mask through a cold-cached projected-anchor list
to bias its target toward nearby playable land. The per-message calculation
reuses caller storage and caps the offset at a quarter-view half-extent; it
does not alter the actor, collision, or seed. Two focused tests pass for both
shores, an interior anchor, continuity, and bounded offset. Current wasm-web
and arm64-macOS Bob bundles built. Packaged WebGL2 keyboard/pointer/touch/
restart/sound playability passed; a new 30-second impaired online video is
`build/evidence/war-battles-landward-online-30s.mp4`. Contact-sheet inspection
shows more land in the north-coast drive, but is not an all-camera visual gate.
The native packaged runtime passed startup, arena engagement, fire, move,
and graceful exit; it did not capture native gameplay pixels. The shipped
default and seeds 0–511 pass world audits on rules v7.

One earlier 30-second video-backed standard-impairment run failed its raw
local-correction >32-pixel gate; a non-video soak and a subsequent video run
passed. The probe now includes correction, lifecycle, and recent input-window
details in that assertion and saves the visual clip before throwing on a
future failure. After the camera change, a 30-second 65±15 ms one-way/10%-loss
QUIC run passed with 1,757 accepted inputs and 29 late. This is bounded
loopback evidence, not a fix for the intermittent raw correction or a WAN
smoothness signoff.

After the new camera source changed the locked release identity, the Static
Hermes projection generator refreshed its output and all 12 focused gate
tests passed. The load, headless-soak, bundle-size, packaged-native, network-
matrix, performance, runtime-measurement, and QUIC records were refreshed by
their owning commands. The full example `pnpm check` then passed lint,
format, generated-state, Static Hermes bridge, typecheck, and 353/353 tests.
The repository-wide `pnpm check` passed provenance and style, then stopped at
the frozen source-pipeline SDK golden being stale against the shared dirty
checkout. That SDK fixture failure is outside this camera/game evidence; no
checkout-backed SDK regeneration or golden update was performed here.

### 2026-10-09 - Rejected stale-body collision prediction ablations

The cold-path `runtime:network:diagnose` report now retains a bounded 32-step
nearest-actor history for each client. On the deterministic 32-player
mobile-congested profile, 205/220 same-tick >8px prediction-error events had
an actor within 40px somewhere in that history, compared with 133/220 at the
corrected sample. The largest baseline event was 68.7px and had an actor at
27.9px in recent history although the post-correction distance was 132px.
History samples include correction steps; proximity remains correlation, not
collision causality or packaged-game visual evidence.

Two production-code experiments were applied and measured, then fully
reverted. Client-only suppression of collision pairs involving a stale remote
changed the mobile >8px event count from 220 to 111 but worsened the maximum
from 68.7px to 146.3px. Suppressing only remote/remote pairs left 217 events
and a 106.4px maximum. Clean-localhost counts were 9 baseline, 14 stale-body,
and 11 remote/remote. The final code retains the original pair solver on
client and server. These numbers are deterministic application-payload
diagnostics; no new packaged runtime or WAN result is claimed for the rejected
variants.

After the diagnostic source changed, its inclusion in the source-byte inventory
made the locked bundle measurement stale by 760 bytes; the owning
`bundle:size:update` command refreshed the record without changing either
emitted bundle digest. `pnpm check:knowledge` passed, and the full War Battles
test suite passed 353/353 with local loopback access. The first sandboxed test
attempt failed at `listen EPERM 127.0.0.1`; this was a test-environment
restriction, not game behavior. No native or browser runtime was rerun for the
rejected collision experiments because they are absent from the final code.
The example aggregate `pnpm check` passed lint, format, generated-state,
typed-native bridge, typecheck, and all 353 tests. Repository-wide `pnpm check`
again stopped at the pre-existing stale frozen source-pipeline SDK golden in
the shared dirty checkout; it did not reach later root gates. This is not a
whole-repository green claim.

### 2026-10-09 - War Battles aim assist, character pivots, FX, and HUD

Changed the offline and online aim stage to use an unassisted manual direction
each tick. Keyboard assist selects only forward, visible targets and bends the
aim by a bounded step; explicit pointer/touch aim bypasses assist. Bot error
now grows deterministically with range, and strongest-skill lead accuracy was
reduced. The generated 32-player ten-minute soak record was refreshed through
`pnpm soak:record`, not edited by hand. Focused aim tests passed.

Corrected the remote hero component's 8-pixel pivot mismatch against the
local hero and selected source foot baseline. Raised event FX with the same
hex-relief projection as tanks. The owning arena-art generator now emits a
large-blast ground shockwave and debris; its frame-extent test passed. HUD
copy was shortened and brightened without changing its nine-slice geometry.
The existing tank source preview generated four 8-by-8 mixed-aim matrices;
all four packaged hero class galleries produced eight-direction contact
sheets and motion clips. Those are source and browser evidence respectively,
not native pixel proof.

The rebuilt wasm-web Bob bundle passed packaged Chromium/WebGL2 playability,
including real input and 16-player arena engagement. The rebuilt arm64-macOS
Bob archive passed native startup, arena engagement, and clean exit; its
source-bound runtime evidence was refreshed through the owning command.
The bundle-size record was likewise refreshed by `bundle:size:update` after
source changes. No paid Sprite Fusion calls were made in this pass.

The final tuning kept the network thresholds unchanged and restored the
short eight-tank combat test after an intermediate handicap produced no
frags. The final source was rebuilt for both Bob targets; Chromium/WebGL2
playability and native startup/engagement/exit passed. The War Battles
aggregate `pnpm check` passed generated-state, Static Hermes bridge,
typecheck, and all 357 tests. No repository-wide green result is claimed.

### 2026-10-10 - Apple native release upload repair

Run 38048518175 at `3cc81bfd` recorded all four Apple matrix jobs as green,
but its completeness summary failed with the Apple recipe release and eight
archive/sidecar assets absent. The uploader had an empty optional argument
array expanded under `set -u`; this fails on macOS's Bash 3.2. A local `/bin/bash`
reproduction confirmed the `unbound variable` error. The uploader now branches
on the optional target instead of expanding an empty array and verifies both
published assets before returning success. Focused mocked-release tests cover
no target, explicit target, creation failure, upload failure, and a CLI that
returns success without publishing. Local tests are not publication evidence;
the fixed commit still needs a full native-artifacts workflow dispatch, not a
failed-jobs-only rerun, followed by release-asset inspection.
Focused planner/uploader tests passed 24/24; `pnpm check:style`,
`pnpm check:test-suite`, and `pnpm check:knowledge` passed. `pnpm test:cli`
passed 135/137 with unrelated failures in a per-target coordinate assertion
and the packed SDK policy digest. Root `pnpm check` stopped at the already
stale frozen source-pipeline SDK golden. GitHub CLI authentication was invalid
at this checkpoint, so the authenticated CLI could not dispatch a run directly.
The signed fix was pushed as `a97649f7`; the uploader path triggered the full
native-artifacts run 38055622623. All four Apple rows passed. The public
`libs-apple-dcf85f379935` release then carried exactly the planner's four
archives and four integrity sidecars, each nonempty and carrying a GitHub
SHA-256 asset digest. This proves publication for the Apple recipe, not overall
workflow success: Android, Windows, and Linux rows were still running at the
last check.

### 2026-10-10 - Published release-lock handoff after native artifacts

Run 38055622623 finished every artifact matrix row successfully, then its
summary stopped at `generate-release-tags.mjs --check --published`: the
checked-in host-tool lock still named the previous Hermes/dehermc release
tags. This is a sequencing defect, not an unpublished Apple asset. Running
`pnpm generate:release-tags` downloaded and authenticated the current sidecars,
then both `pnpm check:release-tags` and
`pnpm check:release-tags:published` passed. The generated diff changes the
host-tool tags and sidecar digests; the native Apple recipe tag remains the
already-published `libs-apple-dcf85f379935`.

The summary now regenerates its workspace lock from published sidecars,
re-verifies it, preserves it as a workflow artifact, and only then dispatches
policy mapping refresh. It reports when the checked-in copy needs a signed
maintainer commit, rather than failing the mapping for an expected newly
published fingerprint. This local change and the regenerated lock still need
CI verification on the pushed commit; the policy site is not yet claimed fresh.
The authenticated checker previously stripped integrity fields before
comparison and only checked that local records were well formed. It now
compares the full generated document when publisher sidecars are available;
the focused regression rejects a stale but valid-length SHA-256. Offline
checking retains its narrower coordinate/completeness contract. Focused
planner tests passed 20/20, and both offline and published release-tag checks
passed after this change.
Signed commit `2fa7eec6` was pushed. Native-artifacts run 38058371610
completed successfully with no rebuild rows: its summary passed release
completeness, regenerated and authenticated the published lock, preserved the
lock artifact, and dispatched policy refresh. The push-triggered policy run
38058371564 also completed successfully: host parity, real-engine execution,
site publication, and clean consumer resolution all passed. The public
`v1/artifacts/20692b3a510a29dde4df99401f0881bfcec1d9fb.json` mapping
changed from `hermes-4e285d845536` / `tools-947589f92cad` to the signed
lock's `hermes-35d2ed2efe6c` / `tools-2fc387335a8d`. The summary-dispatched
artifact-refresh run 38058436093 is a second, serialized policy run; no
result is claimed for it here. The repository-wide local `pnpm check` remains
blocked at the unrelated stale frozen SDK golden in this dirty checkout.

### 2026-10-12 - Npm clean-consumer release gate

The existing source-workspace Action smoke cannot prove an independent npm
consumer because the packed-package test symlinks this checkout's dependencies.
A local manual `npm pack` produced `@ts-defold/deherm@0.1.0` at 934,335 bytes
with SHA-256 `e3513cfa61452e841b161d652e1021a01418eeaff9d7085e48c1771eeb4e488d`.
The tarball was installed outside the monorepo without a package symlink; its
CLI scaffolded from the published policy, type-checked the new project, and
Bob-bundled browser release JavaScript plus Linux release Hermes bytecode.
Defold hosted Extender jobs `job7886604478045212855` and
`job143934541425965810` completed compilation/linking. This is not packaged
runtime evidence and does not establish Windows, Apple, Android, or npm registry
publication readiness.

`node scripts/prove-npm-consumer.mjs` and a manual, read-only release-candidate CI workflow
now encode the sequence. `actionlint`, `node --check`, and `pnpm check:knowledge`
passed locally. A first automation run was interrupted after it stalled without
stage output; the script now emits stage commands and bounds each subprocess.
The networked rerun was rejected by the local approval guard: the earlier
authorized Apple upload did not cover this browser/Linux payload. The CI
workflow has not run, and the automated consumer gate must not be called green.
The first `pnpm check` reached War Battles projection evidence and failed
because adding a convenience root `package.json` script changed its recorded
source fingerprint. The workflow now invokes the proof script directly, so
this npm gate does not churn unrelated game evidence; a follow-up full check
established that it restores the frozen inventory. `pnpm check` then passed
through the complete repository gate. The clean-consumer CI workflow itself
remains unrun, and its browser/Linux Extender upload still requires distinct
authorization in this local environment.

### 2026-10-12 - Retain the exact npm release candidate

The candidate proof now checks every manifest export, declared type entry,
and binary against the packed inventory. It retains the exact `.tgz` it
tested, hashes the retained bytes again, and records the source commit and
clean-checkout state. The manual CI gate runs the full `pnpm check` first and
uploads the report **with that archive** only after the clean-consumer proof
succeeds. A local `--pack-only` run passed at commit `6d33c8c1` with the same
934,335-byte tarball and SHA-256
`e3513cfa61452e841b161d652e1021a01418eeaff9d7085e48c1771eeb4e488d`.
That mode proves inventory and retention only; it neither installs the package
nor invokes Defold. The full workflow still needs an authorized hosted
Extender run and must not be labeled green from this evidence.
The final local repository `pnpm check` passed. A subsequent focused pass
after the last inventory assertion passed `--pack-only`, `pnpm check:style`,
`pnpm check:knowledge`, and `actionlint`. In the prior isolated tarball
installation, all ten executable ESM exports imported successfully; this
extra assertion is now in the full clean-consumer gate but its new CI run is
still pending. No npm publication or external Action tag is claimed.

### 2026-10-12 - Snake as an independent npm compiler consumer

The new `examples/snake` is an authored TypeScript GUI game with a generated
`.gui_script` proxy and pure deterministic game rules. Its four rule tests,
source-workspace type-check, and one-shot development compile passed. That
workspace compile linked ten reachable Defold API routes and emitted a
27,214-byte application resource; it was not an engine run.

More importantly, `scripts/prove-npm-snake.mjs` copied **only authored files**
to a temporary project, installed the current `@ts-defold/deherm@0.1.0`
tarball without a workspace symlink, resolved the pinned policy using an
isolated cache, generated one GUI proxy, release-type-checked, compiled the
game, and verified the generated surface. The resulting resource was 27,030
bytes. The tested tarball SHA-256 was
`7d0f8197233437aa1d68af756091aef04920194000d2513ceda2ff50ec348a1e`.
The report's `user-cache` surface layer describes the materialized result;
an isolated-cache assertion confirms that directory did not exist before
generation and was populated afterward. The installed package then invoked
its signed Hermes compiler artifact to emit 37,945 bytes of native release
bytecode and projected browser release JavaScript. The latest tarball tested
after the scaffold formatter fix had SHA-256
`5fdbe9e1a2a3a9eb9579c200974182ee788703a1185ffc9b9963bf3e735a5e8b`.
The new CI workflow runs Snake before the hosted Bob stage. None of this
proves Defold loaded the `.gui` scene or executed its input callbacks; that
still requires a packaged browser/native engine run.

The monorepo workspace addition changed `pnpm-lock.yaml`, invalidating War
Battles' browser WebTransport evidence source inventory. Its owning Deno +
headless-Chrome loopback producer was rerun and observed a joined client, three
snapshots, eight sent inputs, and the server's bounded input-acceptance marker. The projection evidence gate passed
after regeneration. Snake's own `pnpm check` passed after a fresh generated
config and bundle. The scaffold formatter template now excludes generated
tsconfig/lock/editor files; its invalid nested oxlint `denyWarnings` option
was moved to the package's lint command. The repository-wide gate is pending.

### 2026-10-12 - Snake engine architecture and local runtime boundary

Snake's board now uses factory-created Defold sprite game objects: separate
head, body, and food prototypes share a three-frame atlas. A `.script.ts`
controller owns deterministic rules and sprite positions; a `.gui.ts` component
renders only score and instructions from a `msg.post("/hud#hud", "snake_state", …)`
message. Reproducible 20×20 pixel assets come from the example's art generator.
The installed-tarball proof resolved an empty policy cache, generated both
component proxies, type-checked, compiled JS, compiled native Hermes release
bytecode, projected the web target, and verified generated output. The tarball
SHA-256 was `f35020aae07c0f531cd31a3e1e727055591b674896fc7ecef6e0109546db461f`.

Bob built and bundled the updated arm64-macOS game through the local Extender;
the native Defold 1.14.0 engine loaded the TypeScript bundle and reported two
component instances with no script error during a short launch. Because the
host screen was locked, visual positioning and live keyboard input remain
unverified. The macOS build used an already-running **local** Extender; no
hosted Defold Extender upload was performed for Snake.
The repository-wide `CI=true pnpm check` passed after the sprite/message
change, including generated-state, type, release, docs, and OKF gates.

Before the architecture pivot, the GUI-only trial exposed a core runtime
adapter mismatch: `gui.newBoxNode` yielded a semantic GUI-node handle while
`gui.setColor`'s value route expected the legacy GUI-node handle. The native
adapter now falls through to the universal Lua route only for the reserved
GUI-node semantic-handle kind after a value-route call-shape mismatch; all
other value errors still fail closed. A native regression exercises accepted
GUI-node dispatch and wrong-kind rejection, with zero counted allocations.

## 2026-12-20 — Synthetic API evolution and mutation oracles

Added replayable source-generating properties to the existing native extension
and Lua registration suites. Production C++ glue is compiled and executed
against an independent source-specification oracle; Lua registration and body
facts are compared across four registration/capture forms. Nine deliberately
wrong bindings/contracts are detected. The Lua property found and shrank a real
missing `lua_getglobal` stack push; modeled that ABI effect without assuming a
value type. The focused suites pass 24 tests. These tests distinguish native
compile/link/execution from Lua parser-fact evidence and retain the existing
Static Hermes fallback properties. See
[the property audit](research/compiler-fallback-property-audit.md).

Extended validation: seed `20261220`, 200 native specifications and 200 Lua
specifications across four registration forms passed; all nine targeted mutants
were caught. The existing five lowering properties and 174 compiler-contract
tests passed. Policy CI runs 100 cases per property with a changing, logged
workflow-run seed; reruns reproduce that seed.

Final aggregate `pnpm check`, style and knowledge checks passed. Script and
dmSDK clean-room regeneration remained byte-identical; no generated bindings
were hand-edited or refreshed for this parser change. The preceding commit
`3527b390` completed policy, release-readiness, end-to-end and provenance CI
successfully. New CI results must be recorded separately after this change.

## 2026-12-20 — Code health audit and materializer cleanup

Ran exact-pinned Fallow health and duplication audits, corrected discovery to
exclude generated browser glue and staged extension copies, and added repeatable
contributor commands. Kept audits advisory; static coverage estimates are not
runtime evidence. Reduced materializer entry complexity from 99/89 to 11/7 by
co-locating SDK renderers/recipes and giving emission phases named owners. New
phases stay below 22 in both measured metrics.

Before/after per-file identity snapshots match for all 70 unchanged published
policies across SDK, native outputs, IR, toolchain and policy roots. The
14-test materializer suite (including same-length edit rejection, exact repair
and idempotence) and 62 policy/client/public-boundary tests pass. No generated
golden or policy refresh was used. Broader existing hotspots remain visible and
tracked in [issue 153](https://github.com/ts-defold/deherm/issues/153); see
[the audit](research/compiler-code-health.md) for scope, measurements and limits.

Isolated npm archive proof from clean signed commit `009d05ea` passed for
stable `6e41e89f` and previously published alpha `3869b5a3`: public imports,
scaffold, typecheck, explicit generation verification, dev bundle verification
and browser-JS/Linux-Hermes-bytecode release preparation. No Bob, native link
or game execution was claimed. The first attempt selected current live alpha
`37c615d0` and stopped on its published index HTTP 404 after passing the stable
stages; that fresh alpha remains pending policy publication and was not counted
as a passing package test.

The first aggregate stopped at local policy freshness after the materializer
source changed its declared producer fingerprint. An independent comparison
proved the complete root equal apart from `generator` (all 105 fact subtrees
unchanged). Refreshed only the repository's pinned fixture with its owner,
`generate:api-policy --prune`; its freshness check passes. This is separate from
the 70 unchanged public-policy before/after tests, which passed before that
local refresh and required no republication. Full aggregate rerun passed.

## 2026-12-20 — Packaged Snake gameplay through official Defold automation

Researched the official debug-only Automation Bridge versus the built-in engine
service/editor API. Added a typed npm `testing` export and a real TypeScript
`node:test` scenario inspecting scene bounds and GUI text, injecting native
keyboard actions and checking rendered board sprites. An initial installed-game
macOS/Metal run passed attract scoring/movement, player input, pause/resume,
wall death, restart and replay in about 9.4 seconds. The first sandboxed attempt
aborted in AppKit; the same native binary succeeded outside the sandbox.

Added clean-candidate SHA ownership in release-readiness and explicit release
proof, bounded process teardown, scene-ready waits, run/PID correlation and
independent board-pixel checks. The hardened final proof and Linux CI remain
pending. Client/type/lifecycle/visual/release evidence contract tests pass.
See [the decision](decisions/packaged-gameplay-smoke.md); browser gameplay stays
separate in [issue 154](https://github.com/ts-defold/deherm/issues/154).

Final gameplay proof: clean retained archive from signed commit `aed7667e`
(SHA-256 `445292bff62b837c78e940340baa51468b4ffb69a4010b6cf608dcbc61c8101f`)
installed into a fresh Snake project and a separate typed test controller. Public
positive/negative type contracts and the controller typechecked. Cold generation,
game/bytecode/JS preparation, a debug native Bob build and all gameplay phases
passed on macOS/Metal; the scenario took 9.54 seconds. Run UUID and PID matched.
Board-only captures contained 2884/2240 snake pixels and 1024 food pixels,
respectively. Temporary successful proof workspaces were removed by the driver.
Linux CI and HTML5 gameplay are not claimed from this local result.

CI diagnostic during this wave: previous main policy run `50633957815` failed
before engine execution in job `156243574839`: selected alpha `37c615d0`
ref-doc.zip changed from expected `9e500f56…` to `cf19fe97…`, with mirror 404.
The consumer had already installed its authenticated surface and does not need
raw reference docs. Removed only that redundant engine-lane bootstrap input;
kept producer/archive integrity and the required SDK archive. A parsed-workflow
regression preserves the input-closure boundary. This is separate from passing
gameplay evidence; the next CI run must verify the corrected engine lane.

Final local gates: `pnpm check` completed successfully (including generated-state,
clean rooms, type checks, native-extension checks, LSP, example/network suites,
and knowledge validation). After the final additive declaration/docs and consumer
bootstrap edits, the combined focused automation/candidate/policy suite passed
61 tests; style and knowledge checks also passed. The full CLI suite passed 198
tests. This does not establish the new Linux/Xvfb CI gameplay run or HTML5 gameplay.

## Automation Bridge generation boundary correction — 2026-12-20

The first gameplay smoke's HTTP wrapper was handwritten. The user rejected
presenting that as generator dogfooding, then accepted HTTP transport and
orchestration as tooling while requiring 1:1 generated routing where possible.
Added a generic source-table HTTP frontend and CLI, with an extension-specific
recipe containing only declaration selectors. The actual 2.7.0 source ZIP and
the ZIP retained by Bob both yielded 34 method/path operations with no diagnostic.
This is an observed source result, never a generation gate. The controller now
runs that generator from its installed npm package against Bob's dependency ZIP.
Generated raw operations retain `unknown` payloads; convenience response contracts
remain handwritten tooling. Do not claim payload-schema extraction or Lua-module
runtime integration from HTTP route generation. Source interpreter inspection
independently found all six registered in-game Lua methods; the project metadata
join still needs that separate source-first integration.

Installed-package generated-routing proof passed: archive `0ca0bb0a…`, producer
`09e88c5a`, cold SDK generation, game build, installed CLI HTTP generation from
Bob's actual extension ZIP, generated operation type checks, then all six native
Snake phases and board pixels in 9.35s. Run `a95a6cda-f374-4fa1-8b4e-9e828faa0609`;
protocol IR retained alongside screenshots. The full CLI suite passes 200 tests,
and focused CLI/automation/release contracts pass 62. The first aggregate attempt
caught an unused negative-test type alias; exporting that test type corrected lint
without changing package/runtime behavior. The aggregate rerun is still pending.

Final aggregate rerun passed: `pnpm check` exit 0, including SDK/source imports,
exact-call/fallback suites, both clean rooms, lowering properties, types, LSP,
example evidence checks and knowledge validation. The final HTTP diagnostic text
change separately passed all 12 focused automation/generation tests. No generated
engine bindings were hand-edited. Native installed-package runtime evidence is
limited to the reported macOS debug Snake run; Linux CI and HTML5 gameplay remain
separate evidence boundaries.

## Source-derived HTTP payloads — 2026-12-20

Re-read binding-compiler, Semantic Surface IR v2, source resolution, translation
tokens/trust boundary and generated-binding verification before continuing.
Discarded the uncommitted standalone C++ interpreter draft. Extended the existing
Clang fact frontend with opt-in ordered effects and shared its complete-AST
admission boundary; default fact artifacts retain their schema. Source is the
sole payload authority. Corrected the stale translation-token paragraph that
left source/docs conflicts awaiting review; docs now produce diagnostics only.

Reusable JSON effect rules recover nested/nullable/optional/recursive payloads,
request reader ABI types, boolean output guards, resets, loops and source buffer
trims without a per-operation schema list. The pinned source emitted all current
operation payloads with no unresolved shape diagnostics; the separate bounded
docs cross-check examined 28 fields/examples and reported no discrepancies.
Generic Clang fixtures/property tests pass; existing scalar fact tests pass.
Source exposure corrected previously handwritten cursor/frame assumptions.
Installed-package gameplay and the aggregate regression checks remain pending
for this payload extension. This is not a new full-game runtime claim yet.

Installed-package payload proof passed from clean producer `e60079fe`, archive
`94b92733edbcf8a7f4483e468a15f219f3ab129455eae74d90dcc75a5de80e05`.
The controller automatically streamed the exact game's SDK archive, retained only
headers, generated from Bob's real resolved extension ZIP using the installed
CLI, typechecked the source-derived API and validated the live native responses.
All six gameplay phases and rendered pixels passed in 9.45s; invocation
`a47af5f9-e783-432a-b178-ae6828ed4b25`. Source extraction reported no unresolved
shapes; the separate docs report checked 28 fields/examples with no discrepancy.
These are observed counts, not release admission constants. All 205 CLI tests
and the 22 focused source/automation tests passed. The full aggregate is still
running through existing source imports. A first local pack overlapped package
smoke tests, which also stage Hermes headers; the retained-candidate guard
rejected the stale archive, then serial packing and the fresh proof succeeded.
Source-only payload schema artifacts are retained with gameplay evidence. This
extends native debug coverage; browser gameplay and native release execution
remain outside this evidence claim.

Payload hardening retained callable generic JSON replies when an effect is
unresolved, with the candidate shape and reason attached to the route audit.
Documentation uncertainty is not reported as a source contradiction. Property
coverage preserves arbitrary source field names (including `__proto__`) through
both IR and emitted JavaScript, and checks overload declaration identity. All
23 focused source/transport tests and style validation passed.

The aggregate first stopped at isolated dmSDK regeneration because the new
shared Clang helper was missing from its declared source closure. Registered the
helper and added a parser-based import-closure regression, rather than another
symbol inventory. The corrected clean-room runtime regeneration and resumed
remaining aggregate phases passed; core SDK outputs were byte-identical. The
original aggregate exit was a failure, not retrospectively a clean full run.

Final fresh-package replay passed from clean producer `b5da1f67`, archive
`208e518ee06ab9da6d3c5bdbbffec0df4c6d2b5771000bbe471e2a8ba907c113`.
The isolated installed consumer generated and typechecked the game, prepared both
release resource projections, built/launched native debug Snake, and generated
its controller payloads from the actual resolved source. Invocation
`cc34e0f5-2b0a-4d69-b67a-e68e032842a5` passed all six gameplay phases, live schema
validation and both rendered-pixel checks. Original generated declarations and
the separate documentation report are retained with the run. Source diagnostics
were empty; the bounded docs report had no unresolved fields or discrepancies.
The final six-test dmSDK clean-room file passed in full, including its new import
closure regression. No browser gameplay or release-native execution is claimed.

## 2026-12-22 - Source-backed developer marketing pass

Reviewed Defold's homepage, building-block manuals and official release/web
blogs, the original ts-defold site/extension workflow, TSTL caveats, and current
CLI/editor/runtime implementation. Repositioned the site around existing
developers: JavaScript execution, project-generated bindings, and the connected
TUI/VS Code loop while retaining Defold's visual workflow. Final positioning
leads with runtime-compatible npm packages and shared game logic; there is no
migration guide or supported migration offering.
The registry currently returns E404, so source preview setup precedes separately
labelled post-publication npm commands. Corrected blanket Hermes/platform and
implicit-AOT claims, labelled dated release measurements, and described War
Battles as work in progress. No runtime behavior or benchmark data changed.

Site/deployment tests passed, including preview/npm/default-runtime
boundaries and unchanged policy URL behavior. Focused lint/format and knowledge
checks passed. Browser review verified the preview disclosure, setup CTA,
scroll navigation and 390px layout without page overflow. The local preview
is served on port 4174; no new runtime or game test was needed for copy/layout.

## 2026-12-22 - Authenticate the complete policy engine artifact consumer

Reviewing rollout failures found engine job 157106942020 fetched its release
archives, then hit an unauthenticated GitHub metadata API rate limit while
verifying publisher-side digests. Its wait step had GH_TOKEN, but the next Node
pull step did not. Moved the authentication boundary to engine job scope so all
release-consuming subprocesses receive the existing restricted workflow token.
A parsed-workflow regression checks this job-level contract. Digest, exact-tag,
sidecar and archive validation remain intact. The separate older Snake failure
was a 403 from the runner's unrelated Microsoft apt repository; the current
Snake job already passed that installation and reached gameplay.

## 2026-12-22 - JavaScript-first story and Linux source-analysis prerequisites

Removed the migration guide, comparison, links, and calls to action at the
user's direction. déherm is the next iteration of TypeScript-powered Defold,
with JavaScript/npm ecosystem use as the product story. Retained truthful
runtime/host compatibility and preview availability boundaries.

Installed Snake job 157258534124 produced incomplete AST diagnostics because
GL/glx.h was absent, followed by correctly unknown response types. Reused the
shared native-toolchain installer/preflight in both package-gameplay workflows,
including their render dependencies. They now use the same checked GLX header
prerequisites as policy source analysis, without weakening AST admission or
inventing types. The shared installer scopes apt to Ubuntu's official sources
and retries downloads; a runner's unrelated Microsoft feed previously returned
403 and must not decide whether Ubuntu toolchain packages can be installed.

## 2026-12-22 - Class component API status investigation

Confirmed the existing public class adapter uses real instance `this`, retains
one class instance per attached component, and shares object-form proxy/registry
emission. Focused component, resource/LSP and VS Code presentation tests pass.
Strict TS checks accept override/direct properties and the typed props view;
a class-method debugger source-scope probe also passes. Public examples still
show defineComponent, and no class-specific installed-game acceptance probe was
found. Reproduced stale helper dispatch after definition reload and separate
backing/class property values; native snapshot code reads the backing object.
Recorded the evidence boundary in the component decision and opened #155 with
bounded runtime/state/reload and packaged-probe deliverables. No runtime change
or new class-native execution claim was made by this investigation.

## Class state and HMR parity (#155)

Class components now use the actual class instance as runtime-owned state.
Compatible HMR stages fresh class construction and carries ordinary own data,
refreshing helpers, closures and private brands before committing slots. Plain
object definitions retain their existing state path. Classes lead the README,
site quick start, scaffold, Snake and War Battles; `defineComponent` remains an
explicit option. Constructors run on reload; JavaScript private state resets.

Evidence so far: 76 focused adapter/proxy/browser/scaffold/docs tests pass;
Snake and War Battles generate and typecheck; lint passes. Native Hermes class
lifecycle, mutated-field snapshot, rollback and 1,000-cycle reload tests pass.
Installed npm Snake gameplay/HMR and sanitizer verification are pending and are
not implied by these results.

### Installed class game evidence

Candidate commit `a258caf6` was packed as a 969,000-byte npm archive
(SHA-256 `dc16ac94e8c28f56cbd89395e0ba0cfa8bb20a996955c704deb61b99529cde6a`).
A cold isolated consumer installed it outside the workspace and generated its
own SDK/proxies. Bob built native arm64-osx debug Snake against Defold
`6e41e89fcfe6b560631b4387edbe3740c398f73c`. Automation Bridge's source-generated
HTTP client drove attract/render, keyboard movement, pause/resume, collision,
death and restart, followed by an actual watched class-helper edit.
Authenticated live state changed `tickSeconds` from `0.20000000298023224` to
`0.3`; attachment identity, board object identities/positions, score and pause
were retained, then motion resumed. Seven gameplay stages passed. Receipts:
`build/npm-snake-gameplay-proof.json`, `build/snake-gameplay/gameplay.json`,
`build/snake-gameplay/class-hmr.json`, `dev.log`, `engine.log` and screenshots.
The packaged engine was the archive's dynamic Hermes debug lane. HTML5
gameplay and release/static-AOT runtime were not exercised by this receipt.

The component-runtime ASan/UBSan run also passed lifecycle, live mutation,
rollback and 1,000 reload cycles with no reported sanitizer errors.

The installed-game harness now additionally requires a verified authored class
breakpoint, a mapped stack frame, `this` scope and `this.tickSeconds` evaluation
through the installed package's DAP adapter before the helper-edit HMR stage.
That additional debugger assertion is pending until its new receipt completes.

The added packaged debugger probe found an actual source-map identity gap:
macOS's `/var` and `/private/var` aliases named the same authored file but did
not bind to the same map entry. The debugger now resolves existing files by
physical identity, retaining URL behavior for virtual/missing/foreign-host
sources. A directory-symlink regression exercises both mapping and source
content lookup. The test launcher also waits for Bob, not just the TS bundle,
before starting the game. These additional fixes await the renewed package run.

The class conversion required refreshing War Battles' fingerprinted application
via `dev --once` and its generated static projection; all 13 static gate tests
then passed. No generated lock/projection was edited by hand.

Release media is queued after #155: capture real VS Code class debugging/live
values, TUI watcher/HMR and Snake gameplay; then delegate an energetic release
edit to the latest available Opus. Footage must demonstrate the actual tools.

### Class debugger and renewed package receipt

Candidate `b109d79a` completed the renewed isolated npm Snake run. The installed
DAP adapter bound the authored `update` breakpoint at line 119, mapped the
paused stack to `main/snake.script.ts`, exposed the `this` scope and evaluated
`this.tickSeconds` as `0.2`. After resume/disconnect, watched helper HMR changed
the authenticated live snapshot to `0.3`, preserving the board/score/pause and
attachment before movement resumed. All seven gameplay stages passed. The ten
DAP/source-map tests, including physical-path aliases and the actual dehermc
class-source round trip, also pass. The earlier failed debugger attempts are
superseded by this receipt; they were not passed off as package success.

### Final gates and package-template cache fix

Full `pnpm check` passed locally (receipt:
`/private/tmp/deherm-class-full-check2.log`). Subsequent Linux release-readiness
found a stale generated SDK copy whose TSDoc predated the source template; macOS,
Windows, installed Snake and push E2E passed. The cache key had included only
`generate.mjs`, omitting the five package-owned SDK templates it copies.
Generation identity now includes those small source inputs, and the copier uses
the same declared list. A regression edits each template independently and
requires a different key, then restores it and requires the original key.
No generated-output hashing was added to the fast reuse path. War Battles was
regenerated/recompiled through the owner; its source-lock and closed release
route tests pass. All 44 CLI tests pass, including the new invalidation test.

### Release video capture status

Recorded actual installed CLI PTY output with incremental UTF-8 decoding and
rendered its timed asciicast to a 20-second video; recorded 20 seconds of native
Snake engine frames via the source-generated Automation Bridge client. Neither
uses synthesized runtime values. Raw clips/receipts are in
`build/release-media/raw/`. Superseded temporary npm workdirs from this task were
removed after the disk filled; the current verified consumer was retained.
The direct screen-recording attempt captured the OS privacy cover, so it is not
usable footage. The user explicitly approved trusting the isolated Snake VS Code
workspace; trust was confirmed and the real `= 0.13` class-property inlay was
visible. Desktop-control requests then timed out repeatedly, blocking VS Code
motion capture. That remains a capture limitation, not proof that editor UI
footage exists. Opus alias resolved to `claude-opus-5-5` and was given only the
real TUI/game clips to edit, with instructions to label this a preview and not
fabricate missing VS Code footage or claim npm publication.

### Current candidate and completed editor footage

Candidate `e199502c` passed the final clean installed-package Snake run, including
all seven gameplay/HMR stages and the installed DAP class breakpoint/`this`
inspection. Full `pnpm check` was rerun after the template cache correction and
passed (`/private/tmp/deherm-class-full-check3.log`). The current CI run has
passed provenance, push E2E, Windows/macOS development tooling, clean npm smoke
and installed Snake; Linux aggregate checks and policy publication were still
active/pending at this observation, not reported as green.

Desktop capture recovered. After updating the previously installed local VSIX
to the current extension, a real VS Code session attached to the isolated npm
Snake game. Captured the live `tickSeconds=0.5` CodeLens, `= 0.13` source-default
inlay, native class breakpoint at `update:119`, expanded `this` state, and two
real F10 steps to line 121. Raw videos are
`build/release-media/raw/vscode-live.mp4` and `vscode-debug.mp4`; timestamped app
screenshots are their source. This supersedes the earlier capture-blocked note.
The Mac subsequently locked, preventing further optional capture, but the
requested editor clips were already recorded. Opus 5.5 received those additional
real clips to replace the initial edit's missing-editor caveat. No fabricated UI
or runtime values were used. Footage-only dev processes were stopped after use.

### Preview edits and final smoke assertion

Opus 5.5 completed `build/release-media/announcement-preview.mp4` (34.7 seconds)
and `teaser-preview.mp4` (14.4 seconds), including the real VS Code clips.
Music-free versions, original synthesized pulse stems, `contact-sheet.jpg`,
`validation.json`, `edit-notes.md` and reproducible `render.py` accompany them.
The lead reviewed the encoded-frame contact sheet and independently decoded
both MP4s without errors; video is H.264/yuv420p, 1920x1080 at 30 fps. Captions
label this a preview and do not claim npm publication, AOT footage or benchmark
results. The earlier missing-editor caveat is superseded by the final cuts.

Linux CI subsequently reached the packed-package smoke and found one remaining
assertion expecting an object-form scaffold. It now asserts the actual class
and `component(Main)` export; the separate packaged `defineComponent` test is
unchanged. Full `pnpm test:cli` passes all 207 tests after that correction.
This is a test expectation update, not a runtime or compiler workaround.

A separate custom `--build-dir` native auto-launch discrepancy found during
capture is tracked in [issue 156](https://github.com/ts-defold/deherm/issues/156),
with the observed failure, owning files and bounded launch-wiring regression.
Default installed dev auto-launch worked and supplied the recorded engine.
