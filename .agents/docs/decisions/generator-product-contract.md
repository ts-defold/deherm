---
type: Architecture Decision
title: Ship a deterministic API compiler, not hand-authored bindings
description: Define Deherm as a local CLI that resolves Defold inputs and generates every API projection without an LLM or per-symbol source edits.
tags: [decision, generator, cli, bindings, reproducibility, sdk, no-llm]
status: accepted
generated: { by: codex/gpt-5, at: 2026-09-17T17:55:00-04:00 }
---

# Product contract

Deherm is a tool, not a set of bindings hand-maintained by an agent. A user
points the CLI at a Defold project and version. Policy creation extracts facts
from matching Defold source/SDK/docs. The user's CLI consumes those published
facts plus installed compiler algorithms and local extensions to emit the
TypeScript/native/browser bindings; generation needs no upstream source checkout.

```sh
npx @ts-defold/deherm generate --project .
```

No LLM, network model, or human code generation is part of that command. An
agent may help develop, audit, and improve the compiler. Its output cannot be a
required build input and cannot substitute for a deterministic rule.

# The generator is the product, not its output

Revision-specific bindings and API facts are not fixed package resources.
The package ships generic emitters, helpers and runtimes. Revision-specific
bindings are generated locally from authenticated policy and project extensions.

That inverts where correctness has to live. A defect in a generated file is a
defect in one project; a defect in a generator reaches every project that runs
it, against inputs this repository has never seen. Concretely:

* **Unknown input is the normal case.** Extension `.script_api` files and native
  sources are written by third parties who follow the format loosely. Real
  examples already found: optionality spelled `map_id[optional]` rather than
  `optional: true`, a call signature declared with `parameters:` but no
  `type: function`, and a one-entry `returns:` sequence. A generator that only
  handles the shapes in this repository's fixtures is not finished.
* **Unknown optimization patterns use the generic path.** Recover declarations
  and ABI facts using language tooling, then emit the best supported structural
  lowering. Missing optimization proof retains the callable generic path and
  reports an optimization opportunity. A genuinely unparseable declaration gets
  a precise local diagnostic; it must not suppress unrelated APIs. Do not invent
  a signature or equate unfamiliar source with an invalid API.
* **Documentation is not authority.** Reference docs and `.script_api` describe
  intent; the Lua C registration and the C function body are what the engine
  actually exposes. Where they disagree, source wins and the disagreement is
  reported rather than silently resolved.
* **Crashing is a product failure.** A generator that throws on a malformed
  third-party extension has broken that user's build. Malformed input is an
  expected condition with a diagnostic, not an exception.
* **Determinism is a user-facing property.** Generated output is cached,
  committed, and diffed by users. Identical inputs must produce identical bytes
  on their machine, not only in this repository.

# Inputs and pipeline

The generator resolves and content-addresses:

1. the Defold revision selected by `game.project`, Bob, or an explicit CLI
   option;
2. its packaged dmSDK, generated reference documentation, and matching engine
   source evidence;
3. local and resolved dependency extensions, `.script_api` files, public
   headers, manifests, and native source metadata;
4. a versioned semantic overlay containing only reviewed ambiguities that
   cannot be derived mechanically.

Those inputs compile into one canonical semantic IR. Target backends then emit
TypeScript/TSDoc, ttsc metadata, dynamic-Hermes JSI, Static Hermes `extern_c`, C
ABI wrappers, Lua compatibility thunks, HTML5/browser adapters, editor/LSP
data, tests, link manifests, and a per-symbol conformance ledger.

The semantic overlay is data, not handwritten glue. Every entry names a stable
symbol, the exact source claim it resolves, the Defold revision/range, and a
structural predicate. If optimization evidence moves or disappears, withdraw
that specialization and retain the generic binding. Historical counts and
review lists never override source. Reject contradictory generated joins or
invalid ABI contracts, not normal upstream movement.

# What may be handwritten

The compiler contains a finite set of reviewed lowering templates: scalars,
values, tables, handles, callbacks, spans, records, out-parameters, overloads,
platform gates, and lifecycle capabilities. Codec and runtime implementations
for those families are normal compiler/runtime code.

The compiler must not contain a growing list of wrappers, source files, or
tests hand-selected for individual Defold functions. Current scalar-specific
module maps and symbol evidence are spike scaffolding used to discover the
templates. They must become AST/source-derived routing plus overlay data before
the affected family is called product-ready.

# Zero-edit generation gate

A backend family is product-ready only when a clean fixture can:

1. select a fresh supported Defold revision;
2. delete every generated artifact;
3. run one documented CLI command;
4. reproduce output for the same policy/compiler/options without source edits;
5. compile/link every supported target projection or record a precise blocker;
6. run generated conformance tests and update no handwritten symbol list; and
7. repeat offline from a verified local cache.

Adding, removing, or moving an ordinary Defold API declaration may change the
generated IR and artifacts; it may not require editing generator source. A
new optimization shape is reported while the generic binding remains available.
A genuinely new language/ABI construct can require a general compiler capability;
ordinary API additions, removals, moves and overloads cannot require per-symbol
package edits.

# Current verification boundary

Use the generated ABI/dispatch smoke, real-SDK compilation, property tests and
unchanged historical-policy consumers as the compatibility bar. The
[fallback audit](../research/compiler-fallback-property-audit.md) separates
recipe coverage from backend execution limits. Live game scenarios add evidence;
they are not one permission gate per Defold function. Rendered-byte goldens are
local regression fixtures, never constraints imposed on users by old policies.
