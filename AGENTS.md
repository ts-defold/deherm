# Repository instructions

This repository builds **déherm**, a deterministic TypeScript binding compiler
and Hermes runtime integration for Defold.

## Knowledge base

- The canonical Open Knowledge Format bundle is `.agents/docs/`.
- Do not preload the knowledge base or recursively follow the index. Search it
  with `pnpm knowledge:search -- <terms>`, then open only the matched documents
  and sections needed for the current task. The search command intentionally
  returns a small, bounded result set so repository history does not poison the
  working context.
- Inspect a matched document with
  `pnpm knowledge:outline -- <relative-document.md>`, then retrieve only the
  needed section with
  `pnpm knowledge:section -- <relative-document.md> <heading terms>`.
- Inspect bounded frontmatter without the document body with
  `pnpm knowledge:metadata -- <relative-document.md>`.
- Inspect its explicit graph edges with
  `pnpm knowledge:links -- <relative-document.md>` and find documents that
  reference it or one of its headings with
  `pnpm knowledge:backlinks -- <relative-document.md>`.
- The disposable SQLite graph lives below `.deherm/cache/`; use
  `pnpm knowledge:sql -- <read-only-query>` for unusual joins. Query results are
  bounded, and the cache is never an authority or correctness dependency.
- Read `.agents/docs/index.md` only when navigation or bundle structure is the
  task. Read large generated policy/evidence files through their owning summary
  or verification commands; do not dump them into agent context.
- Put new project knowledge under `.agents/docs/`.
- When behavior, evidence, or an architectural decision changes, update the
  relevant OKF document in the same change. Run `pnpm check:knowledge`.

## Generated code and evidence

- Do not hand-edit generated bindings. Change their declared inputs, policies,
  or generators, then regenerate.
- Keep generation, compilation, linkage, runtime, packaged-engine behavior,
  sanitizer results, and allocation evidence separate. Never promote one stage
  from evidence belonging to another.
- Defold and Hermes ground truth is pinned by `upstream.lock`; preserve exact
  identities, revisions, and clean-room reproducibility.
- Prefer structural value-shape/effect rules over symbol or route allowlists.
  Missing optimization evidence declines that fast path, retains the callable
  universal path, and reports machine-readable optimization work. A changed
  historical census or an unproven optimization must not block publication of
  a new Defold revision. Keep unaffected fast paths intact. Reject corrupt
  artifacts, mixed-revision joins and invalid generated ABI contracts; those
  are generator/integrity defects, not ordinary upstream evolution.
- Defold source owns API facts; installed package code owns rendered output.
  Never compare locally rendered code with an old policy producer's output hash,
  require policy republication for a compatible emitter fix, or version recipes
  merely to freeze emitted bytes. Keep authenticated input/artifact checks and
  local generated-file verification. Key realized caches by compiler code as
  well as policy/options. Test unchanged published policies across emitter
  changes; regenerating both sides of a golden is not that compatibility test.
- Standalone runtime-wide link closure must be generated from selected ABI
  facts, never a handwritten engine-symbol inventory. Focused behavior doubles
  remain scenario-owned; they must not supply global closure for an evolving
  SDK. Link stand-ins are not engine implementations; unexpected invocation
  must be explicit.
- Historical source/optimization censuses are observations in every mode, not
  release permissions. Internal report counts must still match their own rows.
- Product examples and game-specific probes consume generated bindings; they
  must not be inputs to the core binding generator or its clean-room graph.

## Verification

- Use `pnpm check` for generated-state, type, clean-room, and OKF checks.
- Use focused runtime and sanitizer scripts from `package.json` for changed
  native families; passing metadata tests alone is not runtime evidence.
- Preserve unrelated user changes and keep target-specific capability gaps
  explicit in the canonical lowering plan and `.agents/docs/`.

## Art workflows

- For deterministic isometric hex-world planning, prop/collision placement,
  coast, elevation, and seeded visual QA, read and follow
  `.codex/skills/defold-hex-world/SKILL.md`. Its scripts reuse the owning
  generators and focused tests; they do not replace packaged-game visual QA.
- For Sprite Fusion generation, Defold pixel-art integration, tilesets,
  animation atlases, or visual QA, read and follow
  `.codex/skills/sprite-fusion-defold-art/SKILL.md` before making API requests
  or editing generated art.
- Treat generated imagery as source material. Runtime atlases, nine-slice UI,
  tile roles, collision data, and Defold resources remain deterministic outputs
  of repository-owned generators.

## Human authorship and agent provenance

- Git commits are authored and committed only as
  `Justin Walsh <contact.me@thejustinwalsh.com>` and must carry his configured
  SSH signature.
- Never add an AI system, model, vendor, or agent through `Co-Authored-By`,
  `Signed-Off-By`, `Authored-By`, or any equivalent Git attribution trailer.
  Agents hold no authorship, ownership, copyright, or contributor claim.
- Agent provenance is permitted in the Open Knowledge Format `generated.by`
  metadata under `.agents/docs/`. That metadata records which tool produced a
  knowledge artifact; it is not Git authorship or a legal contribution claim.
- Run `node scripts/check-commit-provenance.mjs` before pushing. Do not bypass a
  provenance failure by changing or weakening this policy.
