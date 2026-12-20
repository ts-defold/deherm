// Historical optimization reviews are evidence, not release permissions.
// The selected Defold source is authoritative. A revision mismatch is audited;
// callers check structural facts before specializing and otherwise retain the
// generic route. Missing/moved anchors withdraw only their specialization.
// Explicit derivation environment identities must still match the selected
// source, because joining different revisions is a real generator defect.

import { appendFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { MOVED, VOID, classifyReviewedSource, recordAudit } from "./revision-audit.mjs";

const REVISION = /^[0-9a-f]{40}$/;

/** The revision a declared derivation is deriving, if this process is inside one. */
export const DERIVED_REVISION_ENV = "DEHERM_DERIVED_REVISION";

/** Optional historical-review audit ledger. Reporting never grants or denies generation. */
export const CARRIED_REVIEW_LEDGER_ENV = "DEHERM_CARRIED_REVIEW_LEDGER";

export function isDefoldRevision(value) {
  return typeof value === "string" && REVISION.test(value);
}

/**
 * The revision this process was told it is deriving, or null for an ordinary
 * generation. A malformed value is an error rather than a silent "not deriving":
 * "nothing to carry" and "could not tell" must not look the same.
 */
export function declaredDerivation(env = process.env) {
  const value = env[DERIVED_REVISION_ENV];
  if (value === undefined || value === "") return null;
  if (!isDefoldRevision(value)) {
    throw new Error(`${DERIVED_REVISION_ENV} is not a Defold revision: ${value}`);
  }
  return value;
}

/**
 * Audit a historical review against the source revision being generated.
 *
 * @param {object} options
 * @param {string} options.input      repository-relative path of the reviewed file
 * @param {string} options.reviewed   the revision the file says it was reviewed against
 * @param {string} options.derived    the revision being generated, taken from a DERIVED
 *                                    input (the imported IR, or `upstream.lock`) and never
 *                                    from the reviewed file itself
 * @param {string} [options.detail]   what the reviewed file decides, for the message
 * @returns {{carried: boolean, input: string, reviewed: string, derived: string}}
 */
export function assertReviewedRevision({ input, reviewed, derived, detail, env = process.env }) {
  if (!isDefoldRevision(derived)) {
    throw new Error(`${input}: the revision being generated is not a Defold revision: ${derived}`);
  }
  if (!isDefoldRevision(reviewed)) {
    throw new Error(`${input}: does not name the Defold revision it was reviewed against: ${reviewed}`);
  }
  if (reviewed === derived) return { carried: false, input, reviewed, derived };

  const derivation = declaredDerivation(env);
  if (derivation !== null && derivation !== derived) {
    throw new Error(`${input}: declared derivation ${derivation} does not match selected Defold ${derived}`);
  }

  // The carry is recorded, always - to the ledger when a derivation named one,
  // and to the revision audit regardless. An unset ledger used to be fatal here,
  // which made the reporting mechanism itself into a gate. A carry that cannot
  // be written to the ledger is a thinner report, not a failed derivation.
  const record = { input, reviewed, derived, ...(detail ? { detail } : {}) };
  const ledger = env[CARRIED_REVIEW_LEDGER_ENV];
  if (ledger) {
    try {
      appendFileSync(ledger, `${JSON.stringify(record)}\n`);
    } catch {
      // See above.
    }
  }
  recordAudit({ ...record, id: input, status: "carried", reason: "revision" }, env);
  return { carried: true, ...record };
}

/**
 * A reviewed input's claim about ONE Defold source file, observed.
 *
 * This used to be an assertion: `sha256(source) === evidence.sha256`, or throw.
 * It is not one any more, and the reason is the whole design of this project.
 *
 * We are the authoritative generator for what changes between Defold revisions.
 * Defold editing its own C++ between 1.13.0 and 1.13.1 is the input to that
 * job, not a failure of it. A changed source hash is a NEW POLICY ENTRY for
 * that revision - so we know how to emit code for it, and so an entry can be
 * added, removed or swapped per version - and it never blocks a release.
 *
 * What the two records mean is unchanged, and it is worth restating because the
 * old code had them backwards. `anchors` are the exact text the reviewer's
 * conclusion rests on. `sha256` only detects that the file moved at all. The
 * old code asserted the hash BEFORE the anchors, so the record carrying the
 * actual evidence never ran: any Defold revision that touched anything in the
 * file aborted first.
 *
 * So: this classifies, records an audit line, and returns. It does not throw.
 * The caller reads `status` and decides what to emit:
 *
 *   holds / moved - the reviewed entry applies to this revision. `moved` also
 *                   carries the observed hash so the pin can be restated.
 *   void          - an anchor is gone, so the evidence for emitting is gone.
 *                   The caller withdraws that entry for this revision and the
 *                   affected routes degrade to unreviewed. That is a policy
 *                   difference between revisions, reported by name in the CI
 *                   summary as queued review work - not a build failure.
 *
 * @returns {{status: string, reason: string, observed: string|null,
 *            anchorsHeld: number, anchorsLost: string[], id: string}}
 */
export function observeReviewedSource({ input, id, source, evidence, reviewed, derived, env = process.env }) {
  const verdict = classifyReviewedSource(source, evidence);
  // Every observation is recorded, `holds` included. An audit that only carried
  // what moved could report "3 moved" without the denominator that makes 3
  // readable, and could not tell "nothing moved" apart from "nothing ran".
  {
    recordAudit(
      {
        input,
        id,
        source: evidence.source ?? evidence.path ?? null,
        status: verdict.status,
        reason: verdict.reason,
        reviewedSha: evidence.sha256,
        observed: verdict.observed,
        anchorsHeld: verdict.anchorsHeld,
        anchorsLost: verdict.anchorsLost,
        reviewed,
        derived,
      },
      env,
    );
  }
  return { ...verdict, id };
}

/**
 * Load every Defold source a reviewed input cites, tolerating the ones that are
 * not there.
 *
 * A generator that opens each cited path with a bare `readFile` dies with ENOENT
 * on the first source a revision does not have - which for Defold 1.13.1 is the
 * whole `bullet3d` backend, present on `dev` and absent from stable. That is not
 * a broken generator or a broken review; it is a backend that revision did not
 * ship, and the right response is to withdraw the entries resting on it and
 * carry on.
 *
 * Returns the texts that loaded, and the set of cited paths that are withdrawn
 * for this revision - absent, or present with a reviewed anchor gone. Callers
 * drop the routes those paths support. Every outcome is audited.
 *
 * @param {object} options
 * @param {string} options.input     repository-relative path of the reviewed file
 * @param {string} options.defoldRoot  path to `upstream/defold`
 * @param {Array<{path?: string, source?: string, sha256: string, anchors?: string[]}>} options.evidence
 * @returns {Promise<{texts: Map<string, string>, withdrawn: Set<string>, verdicts: object[]}>}
 */
export async function loadReviewedSources({ input, defoldRoot, evidence, reviewed, derived, env = process.env }) {
  const texts = new Map();
  const withdrawn = new Set();
  const verdicts = [];
  for (const record of evidence) {
    const relative = record.path ?? record.source;
    const text = await readFile(join(defoldRoot, relative), "utf8").catch(() => null);
    const verdict = observeReviewedSource({
      input,
      id: `${relative}`,
      source: text,
      evidence: record,
      reviewed,
      derived,
      env,
    });
    verdicts.push(verdict);
    if (verdict.status === VOID) withdrawn.add(relative);
    else texts.set(relative, text);
  }
  return { texts, withdrawn, verdicts };
}

/**
 * A reviewed census count, checked where it means something.
 *
 * A reviewed input records expectations like "there are 145 registered
 * box2d-v2 routes", and generators carry the same shape as bare literals -
 * `if (bindings.length !== 90)`. Those numbers are evidence: a person counted
 * them at one revision.
 *
 * A historical count is never the authority for a source-derived surface,
 * including when compiler improvements discover more at the pinned revision.
 * Internal consistency checks compare report counts with their own rows; this
 * helper compares an old observation with a new observation and only reports.
 * Asserting it turned every engine change into a refusal:
 * deriving 1.13.1 stopped at "Expected 90 scalar bindings, got 117", where 117
 * is not an error but the answer. So there the count becomes an observation and
 * the difference is reported.
 *
 * The derivation is declared in the environment rather than inferred from a
 * policy field, because most reviewed inputs do not carry a revision and the
 * one place that does know is the process that set out to derive.
 *
 * @returns {{agreed: boolean, expected: number, observed: number}}
 */
export function expectReviewedCount({ input, label, expected, observed, env = process.env }) {
  if (expected === observed) return { agreed: true, expected, observed };
  const derived = declaredDerivation(env);
  recordAudit({ input, id: label, status: MOVED, reason: "census", expected, observed, derived }, env);
  return { agreed: false, expected, observed };
}

/**
 * Two derived artifacts, checked to describe the SAME Defold revision.
 *
 * ── Why this one stays fatal, inside a derivation as well as outside ───────
 *
 * Historical review comparisons are observations in every generation mode.
 * This check is different: it compares two artifacts
 * this repository derived, and a difference says they describe different
 * revisions of Defold. Joining them - accounting rows from one revision onto an
 * IR from another - does not produce a degraded surface, it produces a wrong
 * one, stamped with whichever revision the generator happened to read first.
 *
 * Inside a derivation such a mismatch is not a property of Defold at all. The
 * chain runs in the order `scriptGenerationSteps` declares, which is a
 * topological order: by the time a step runs, everything it consumes has
 * already regenerated. So a stamp that still names the pinned revision means
 * exactly one thing - the step that writes it REFUSED earlier in this same run -
 * and that refusal is already reported by name. Continuing here would bury the
 * real refusal under a pile of derived nonsense and put a corrupt surface in
 * front of `--adopt`.
 *
 * What was wrong with it was the message. "inputs use different Defold
 * revisions" tells a reader neither which input disagrees nor that the fix is
 * somewhere else entirely. So this names each artifact and its stamp, and says
 * where to look.
 *
 * @param {object} options
 * @param {string} options.label    what the generator is producing, for the message
 * @param {Array<{path: string, revision: string}>} options.inputs
 *        every derived input, in the order the generator reads them. The first
 *        is treated as the revision being generated.
 */
export function expectSameRevision({ label, inputs }) {
  const [reference, ...rest] = inputs;
  const disagreeing = rest.filter(({ revision }) => revision !== reference.revision);
  if (!disagreeing.length) return reference.revision;
  throw new Error(
    `${label} inputs use different Defold revisions.\n` +
      `  ${reference.path}: ${reference.revision}\n` +
      disagreeing.map(({ path, revision }) => `  ${path}: ${revision}`).join("\n") +
      "\n" +
      "These are artifacts this repository derives, not reviews: one describes a different " +
      "Defold revision from the other, and emitting a surface from both would join rows " +
      "across revisions. Inside a declared derivation the chain regenerates in dependency " +
      "order, so a stamp naming the wrong revision means the step that writes it refused " +
      "earlier in this run - fix that refusal rather than this comparison.",
  );
}
