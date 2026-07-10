/**
 * LLM-based, confidence-scored intent classification for the WhatsApp
 * compliance agent (autonomous-compliance-agent).
 *
 * Sprint 12 Story 1: "Replace keyword-only matching with proper NLU/
 * LLM-based intent classification, confidence-scored, consistent with the
 * copilot's intent-gating pattern from Sprint 5." copilot-query's own
 * classifyIntent() is itself still keyword-only (`.includes('score')`
 * etc.) -- what this reuses from it is the *answer-generation* call
 * chain (Cohere primary, DeepSeek fallback, same Azure-hosted
 * OpenAI-compatible endpoints/model names), applied here to
 * classification instead, with an explicit confidence score the caller
 * gates on.
 *
 * Fails toward "I didn't understand" on every failure mode -- both
 * providers unreachable, a non-JSON/malformed response, or a low
 * confidence score -- rather than falling back to a keyword guess. That
 * fallback-to-guessing is exactly the audit finding this sprint exists to
 * close, so this module never does it, even when the LLM path is fully
 * unavailable.
 */

export type AgentIntent =
  | 'erasure'
  | 'access'
  | 'correction'
  | 'status_check'
  | 'consent_status'
  | 'faq'
  | 'unknown';

// Only these intents may ever be auto-handled without a human-approval
// queue item (Sprint 12 Story 3). erasure/access/correction are
// deliberately excluded -- they always create a pending rights_requests
// row, regardless of confidence.
export const SAFE_AUTO_HANDLE_INTENTS: readonly AgentIntent[] = ['status_check', 'consent_status', 'faq'];

export const RIGHTS_INTENTS: readonly AgentIntent[] = ['erasure', 'access', 'correction'];

export const CONFIDENCE_THRESHOLD = 0.6;

export interface ClassificationResult {
  intent: AgentIntent;
  confidence: number;
  // Present when the LLM path failed and this is the safe fallback --
  // useful for the audit trail to distinguish "the model said unknown"
  // from "the model was unreachable."
  fallback_reason?: string;
}

const ALLOWED_INTENTS = new Set<AgentIntent>([
  'erasure', 'access', 'correction', 'status_check', 'consent_status', 'faq', 'unknown',
]);

const SYSTEM_PROMPT = `You are an intent classifier for a WhatsApp-based DPDP (India's Data Protection Act) compliance agent. Classify the user's message into exactly one of these intents:

- erasure: user wants their data deleted/removed
- access: user wants to know what data is held about them
- correction: user wants to correct/update data held about them
- status_check: user is asking about the status of an existing request they already made
- consent_status: user is asking whether they've given/denied consent, or wants to check their consent status
- faq: general question about DPDP rights, this service, or how something works -- not a request to take any action
- unknown: anything ambiguous, unrelated, or that doesn't clearly fit the above

Respond with ONLY a JSON object, no other text: {"intent": "<one of the above>", "confidence": <number between 0 and 1>}

confidence should reflect how certain you are the message clearly expresses that intent. Ambiguous, vague, or multi-intent messages should get a low confidence score (below 0.5) even if you pick a best-guess intent.`;

const COHERE_URL = 'https://mnv-cursor-resource.services.ai.azure.com/openai/v1/chat/completions';
const DEEPSEEK_URL = 'https://mnv-codecto-resource.services.ai.azure.com/openai/v1/chat/completions';

export function parseModelResponse(raw: string): ClassificationResult | null {
  let jsonText = raw.trim();
  // Models occasionally wrap JSON in a markdown code fence despite the
  // "ONLY a JSON object" instruction -- strip it rather than failing closed
  // on a purely cosmetic formatting choice.
  const fenceMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fenceMatch) jsonText = fenceMatch[1];

  try {
    const parsed = JSON.parse(jsonText);
    const intent = parsed.intent;
    const confidence = Number(parsed.confidence);

    if (!ALLOWED_INTENTS.has(intent)) return null;
    if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1) return null;

    return { intent, confidence };
  } catch {
    return null;
  }
}

async function callModel(url: string, apiKey: string, model: string, message: string): Promise<string> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'api-key': apiKey,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message },
      ],
      temperature: 0,
    }),
  });

  if (!response.ok) {
    throw new Error(`Model API error (${response.status}): ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

/**
 * Classifies a single inbound WhatsApp message. Never throws -- every
 * failure mode (missing keys, network error, malformed response,
 * sub-threshold confidence) resolves to {intent: 'unknown', confidence: 0}
 * plus a fallback_reason, so callers can always safely branch on
 * `.intent` without a try/catch.
 */
export async function classifyIntent(message: string): Promise<ClassificationResult> {
  const cohereKey = Deno.env.get('COHERE_API_KEY');
  const deepseekKey = Deno.env.get('DEEPSEEK_API_KEY');

  let raw: string | null = null;
  let fallbackReason: string | undefined;

  if (cohereKey) {
    try {
      raw = await callModel(COHERE_URL, cohereKey, 'Cohere-command-a-plus-05-2026', message);
    } catch (cohereError) {
      console.warn('intent_classifier: Cohere failed, falling back to DeepSeek:', cohereError);
      fallbackReason = 'cohere_failed';
    }
  } else {
    fallbackReason = 'cohere_not_configured';
  }

  if (raw === null && deepseekKey) {
    try {
      raw = await callModel(DEEPSEEK_URL, deepseekKey, 'DeepSeek-V4-Pro', message);
      fallbackReason = undefined; // DeepSeek succeeded, no need to flag a fallback
    } catch (deepseekError) {
      console.warn('intent_classifier: DeepSeek failed too:', deepseekError);
      fallbackReason = 'both_providers_failed';
    }
  } else if (raw === null && !deepseekKey) {
    fallbackReason = fallbackReason ?? 'no_providers_configured';
  }

  if (raw === null) {
    return { intent: 'unknown', confidence: 0, fallback_reason: fallbackReason ?? 'no_providers_configured' };
  }

  const parsed = parseModelResponse(raw);
  if (parsed === null) {
    return { intent: 'unknown', confidence: 0, fallback_reason: 'unparseable_model_response' };
  }

  if (parsed.confidence < CONFIDENCE_THRESHOLD) {
    return { intent: 'unknown', confidence: parsed.confidence, fallback_reason: 'below_confidence_threshold' };
  }

  return parsed;
}
