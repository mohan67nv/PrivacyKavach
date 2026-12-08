/**
 * Post-hoc grounding check for copilot-query answers. Not a second LLM
 * call (cost/latency) -- a deterministic heuristic that flags the one
 * failure mode the system prompt explicitly forbids but can't enforce by
 * itself: answering confidently when there was nothing real to ground the
 * answer in (system prompt rule 2: "if the context does not contain the
 * answer, say you don't know"). This is a second layer, not a substitute
 * for that instruction -- same relationship prompt_guard.ts has to the
 * system prompt's anti-injection rules.
 *
 * Deliberately does NOT try to fact-check specific claims/numbers in the
 * answer against context_used: copilot-query's system prompt explicitly
 * allows it to act as a general DPDP "explanation layer" (rule 3), so a
 * correct general statement about a statutory obligation is expected and
 * would not appear verbatim in tenant-specific context_used. Flagging
 * that would just train users to ignore the flag.
 *
 * Also deliberately does NOT treat every empty result array as "sparse" --
 * for data_location/rights, an empty array is frequently a real, correct
 * answer (no vendors configured yet, no pending requests), not missing
 * data. Only the two unambiguous cases are treated as sparse: no
 * compliance snapshot has ever been computed (compliance_state), and the
 * question couldn't be classified into a real intent at all (unknown). A
 * genuine DB/RPC fetch error (contextFetchFailed) is the strongest and
 * most uniform signal, and applies to every intent.
 */

export type CopilotIntent = 'compliance_state' | 'data_location' | 'rights' | 'guidance' | 'unknown';

export interface GroundingCheckInput {
  intent: CopilotIntent;
  answer: string;
  contextData: unknown;
  contextFetchFailed: boolean;
}

export interface GroundingCheckResult {
  flagged: boolean;
  reasons: string[];
}

const HEDGE_PHRASES = [
  "don't know", "do not know", "no data", "not available",
  "unable to determine", "cannot determine", "can't determine",
  "no information", "insufficient data", "not sure",
  "try again", "could not retrieve", "couldn't retrieve",
  "not currently available",
];

function containsHedge(answer: string): boolean {
  const lower = answer.toLowerCase();
  return HEDGE_PHRASES.some((phrase) => lower.includes(phrase));
}

function isContextSparse(intent: CopilotIntent, contextData: unknown): boolean {
  if (intent === 'unknown') return true;
  if (intent !== 'compliance_state') return false;
  if (contextData === null || contextData === undefined || typeof contextData !== 'object') return true;
  const ctx = contextData as Record<string, unknown>;
  return ctx.latest_score === null || ctx.latest_score === undefined;
}

export function checkGrounding(input: GroundingCheckInput): GroundingCheckResult {
  const reasons: string[] = [];
  const { intent, answer, contextData, contextFetchFailed } = input;
  const trimmed = (answer ?? '').trim();

  if (trimmed.length === 0) {
    return { flagged: false, reasons: [] };
  }

  const hedged = containsHedge(trimmed);

  if (contextFetchFailed && !hedged) {
    reasons.push('context_fetch_failed_no_hedge');
  }

  if (!contextFetchFailed && isContextSparse(intent, contextData) && !hedged && trimmed.length > 40) {
    reasons.push('sparse_context_confident_answer');
  }

  return { flagged: reasons.length > 0, reasons };
}
