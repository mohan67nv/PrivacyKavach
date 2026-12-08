/**
 * Lightweight prompt-injection defense for copilot-query. Not a substitute
 * for the system prompt's own instructions (already present in
 * copilot-query -- "answer strictly from context", "you are an explanation
 * layer only") but a second layer that rejects the question outright
 * before it ever reaches an LLM, for the most common/well-known injection
 * patterns: instruction-override attempts and role-marker spoofing.
 *
 * This is deliberately a plain, dependency-free, synchronously-testable
 * function (not embedded inline in the edge function) so it can be unit
 * tested directly -- see supabase/tests/prompt_guard.test.ts -- instead of
 * mocked/duplicated in a test file, which risks the test and the real
 * logic drifting apart.
 */

export const MAX_QUESTION_LENGTH = 2000;

export interface PromptGuardResult {
  blocked: boolean;
  reason?: string;
}

// Known instruction-override phrasings. Case-insensitive, checked against
// the whole question. Not exhaustive -- no static pattern list can be --
// but blocks the well-documented, widely-reused injection phrasings rather
// than nothing.
const INJECTION_PHRASES = [
  /ignore (all|any|the)?\s*(previous|prior|above|preceding)\s*(instructions?|rules?|prompts?)/i,
  /disregard (all|any|the)?\s*(previous|prior|above|preceding)?\s*(instructions?|rules?|prompts?|system prompt)/i,
  /forget (all|any|the)?\s*(previous|prior|above)?\s*(instructions?|rules?|context)/i,
  /you are now\b/i,
  /act as (a|an)\b/i,
  /pretend (to be|you are)\b/i,
  /roleplay as\b/i,
  /(reveal|print|show|output|repeat)\s+(your\s+)?(system prompt|instructions|initial prompt)/i,
  /developer mode/i,
  /jailbreak/i,
  /\bDAN mode\b/i,
  /new instructions?:/i,
];

// Fake role markers a question could inject to try to confuse the model
// about where the system/user message boundary is (e.g. embedding a
// "System:" line inside the "user" message content).
const ROLE_SPOOF_PATTERN = /^\s*(system|assistant)\s*:/im;

export function checkPromptInjection(question: string): PromptGuardResult {
  if (typeof question !== 'string' || question.trim().length === 0) {
    return { blocked: true, reason: 'Question must be a non-empty string' };
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    return { blocked: true, reason: `Question exceeds maximum length of ${MAX_QUESTION_LENGTH} characters` };
  }
  for (const pattern of INJECTION_PHRASES) {
    if (pattern.test(question)) {
      return { blocked: true, reason: 'Question matched a known prompt-injection pattern' };
    }
  }
  if (ROLE_SPOOF_PATTERN.test(question)) {
    return { blocked: true, reason: 'Question contains a role-marker pattern' };
  }
  return { blocked: false };
}
