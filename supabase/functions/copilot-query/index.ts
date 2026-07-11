import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { checkPromptInjection } from "../_shared/prompt_guard.ts";
import { checkGrounding } from "../_shared/hallucination_guard.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type Intent = 'compliance_state' | 'data_location' | 'rights' | 'guidance' | 'unknown';

function classifyIntent(question: string): Intent {
  const lowerQ = question.toLowerCase();
  
  if (lowerQ.includes('score') || lowerQ.includes('compliance') || lowerQ.includes('status')) {
    return 'compliance_state';
  }
  if (lowerQ.includes('where') || lowerQ.includes('location') || lowerQ.includes('system') || lowerQ.includes('vendor')) {
    return 'data_location';
  }
  if (lowerQ.includes('request') || lowerQ.includes('erasure') || lowerQ.includes('rights') || lowerQ.includes('grievance')) {
    return 'rights';
  }
  if (lowerQ.includes('rule') || lowerQ.includes('law') || lowerQ.includes('dpdp') || lowerQ.includes('guidance')) {
    return 'guidance';
  }
  return 'unknown';
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const logger = createLogger(req);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Securely extract tenant_id from user's JWT instead of trusting client
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('Missing Authorization header');

    const { data: { user }, error: userError } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''));
    if (userError || !user) throw new Error('Unauthorized');

    // In our architecture, the user profile contains the tenant_id
    const { data: profile } = await supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (!profile || !profile.tenant_id) throw new Error('Tenant ID not found for user');
    const tenant_id = profile.tenant_id;

    // Rate limit per user -- this endpoint calls a paid LLM API on every
    // uncached request, and had no limit at all before.
    const rateLimiter = new PostgresRateLimiter(supabase, logger);
    const isAllowed = await rateLimiter.checkLimit(user.id, 'copilot-query', 20, 600);
    if (!isAllowed) {
      return new Response(JSON.stringify({ error: 'Too many questions. Please wait a few minutes and try again.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { question } = await req.json();
    if (!question) {
      throw new Error('question is required');
    }

    const guard = checkPromptInjection(question);
    if (guard.blocked) {
      logger.warn('copilot_query_blocked', { tenant_id, reason: guard.reason });
      return new Response(JSON.stringify({ error: 'This question could not be processed. Please rephrase it as a direct compliance question.' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const intent = classifyIntent(question);

    // Cache lookup -- keyed on the exact (tenant, intent, normalized
    // question) triple. A cache hit skips both the context fetch and the
    // LLM call entirely.
    const normalizedQuestion = question.trim().toLowerCase().replace(/\s+/g, ' ');
    const questionHash = await sha256Hex(`${intent}:${normalizedQuestion}`);

    const { data: cached } = await supabase
      .from('copilot_query_cache')
      .select('answer, context_used, flagged, flag_reasons')
      .eq('tenant_id', tenant_id)
      .eq('question_hash', questionHash)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (cached) {
      logger.info('copilot_query_cache_hit', { tenant_id, intent });
      return new Response(JSON.stringify({
        question,
        intent,
        answer: cached.answer,
        context_used: cached.context_used,
        flagged: cached.flagged ?? false,
        flag_reasons: cached.flag_reasons ?? [],
        cached: true,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }
    let contextData: any = null;
    let contextFetchFailed = false;

    switch (intent) {
      case 'compliance_state': {
        // Fetch latest snapshot
        const { data: snapshots, error: snapshotsError } = await supabase
          .from('compliance_snapshot_history')
          .select('*')
          .eq('tenant_id', tenant_id)
          .order('created_at', { ascending: false })
          .limit(1);

        // Fetch failing rules
        const { data: failedRules, error: rulesError } = await supabase.functions.invoke('evaluate-rules', {
          body: { tenant_id }
        });

        contextFetchFailed = Boolean(snapshotsError || rulesError);
        contextData = {
          latest_score: snapshots && snapshots.length > 0 ? snapshots[0] : null,
          failing_rules: (failedRules || []).filter((r: any) => !r.passed)
        };
        break;
      }

      case 'data_location': {
        // Query the graph
        const { data: graphData, error: graphError } = await supabase.functions.invoke('graph-query', {
          body: { tenant_id, query_type: 'vendors_processing_pii', params: {} }
        });
        contextFetchFailed = Boolean(graphError);
        contextData = {
          graph_findings: graphData
        };
        break;
      }

      case 'rights': {
        // Fetch pending rights requests
        const { data: requests, error: requestsError } = await supabase
          .from('rights_requests')
          .select('*')
          .eq('tenant_id', tenant_id)
          .in('status', ['pending', 'verified', 'in_progress', 'overdue']);
        contextFetchFailed = Boolean(requestsError);
        contextData = {
          pending_requests: requests || []
        };
        break;
      }

      case 'guidance': {
        // Fetch DPDP obligations
        const { data: obligations, error: obligationsError } = await supabase
          .from('dpdp_obligations')
          .select('*');
        contextFetchFailed = Boolean(obligationsError);
        contextData = {
          obligations: obligations || []
        };
        break;
      }

      default:
        contextData = { message: "Intent could not be classified. Need clarification." };
    }

    const systemPrompt = `You are the AI Copilot for PrivacyKavach, a data compliance platform.
Your job is to answer the user's question based strictly on the provided factual context.
CRITICAL RULES:
1. Do not make up facts, laws, or compliance status.
2. If the context does not contain the answer, say you don't know based on the current data.
3. You are an explanation layer only. You do not decide compliance; the rules engine does.
4. Keep your responses concise, professional, and formatted in markdown.

The user is asking about: ${intent}.
${contextFetchFailed ? '\nNOTE: Part of the data needed to answer this could not be retrieved right now due to a system error. If this affects your ability to answer accurately, say so explicitly instead of guessing.\n' : ''}
CONTEXT DATA:
${JSON.stringify(contextData, null, 2)}
`;

    // Try Cohere-command first, fallback to DeepSeek

    const cohereUrl = "https://mnv-cursor-resource.services.ai.azure.com/openai/v1/chat/completions";
    const cohereKey = Deno.env.get('COHERE_API_KEY');

    const deepseekUrl = "https://mnv-codecto-resource.services.ai.azure.com/openai/v1/chat/completions";
    const deepseekKey = Deno.env.get('DEEPSEEK_API_KEY');

    let answerText = "";

    try {
      // 1. Try Cohere-command
      if (!cohereKey) throw new Error('COHERE_API_KEY is not configured');

      const cohereResponse = await fetch(cohereUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${cohereKey}`,
          "api-key": cohereKey
        },
        body: JSON.stringify({
          model: "Cohere-command-a-plus-05-2026",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question }
          ],
          temperature: 0.1
        })
      });

      if (!cohereResponse.ok) {
        throw new Error(`Cohere API Error: ${await cohereResponse.text()}`);
      }
      
      const cohereData = await cohereResponse.json();
      answerText = cohereData.choices[0].message.content;
      
    } catch (cohereError) {
      console.warn("Cohere failed, falling back to DeepSeek:", cohereError);

      // 2. Fallback to DeepSeek
      if (!deepseekKey) throw new Error('DEEPSEEK_API_KEY is not configured');

      const deepseekResponse = await fetch(deepseekUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${deepseekKey}`,
          "api-key": deepseekKey
        },
        body: JSON.stringify({
          model: "DeepSeek-V4-Pro",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question }
          ],
          temperature: 0.1
        })
      });

      if (!deepseekResponse.ok) {
        throw new Error(`DeepSeek API Error: ${await deepseekResponse.text()}`);
      }

      const deepseekData = await deepseekResponse.json();
      answerText = deepseekData.choices[0].message.content;
    }

    // Grounding check -- flags answers that were confident despite having
    // nothing real to ground them in (see _shared/hallucination_guard.ts).
    // Computed on the raw LLM answer, before the disclaimer text below.
    const grounding = checkGrounding({ intent, answer: answerText, contextData, contextFetchFailed });
    if (grounding.flagged) {
      logger.warn('copilot_query_flagged', { tenant_id, intent, reasons: grounding.reasons });
    }

    // Append Legal Disclaimer (Safety Protocol)
    answerText += "\n\n---\n*Disclaimer: This answer is generated by AI based on your compliance data. It does not constitute legal advice.*";

    // Cache write -- 15 minute TTL. Compliance data changes, so this isn't
    // cached indefinitely; it just spares repeated identical questions
    // (a very common pattern in a chat UI) from a new LLM call within a
    // short window.
    const CACHE_TTL_MINUTES = 15;
    const { error: cacheWriteError } = await supabase
      .from('copilot_query_cache')
      .upsert({
        tenant_id,
        question_hash: questionHash,
        intent,
        answer: answerText,
        context_used: contextData,
        flagged: grounding.flagged,
        flag_reasons: grounding.reasons,
        expires_at: new Date(Date.now() + CACHE_TTL_MINUTES * 60 * 1000).toISOString(),
      }, { onConflict: 'tenant_id,question_hash' });

    if (cacheWriteError) {
      logger.error('copilot_query_cache_write_failed', cacheWriteError, { tenant_id });
    }

    const payload = {
      question,
      intent,
      answer: answerText,
      context_used: contextData, // Optionally return the context for debugging/UI transparency
      flagged: grounding.flagged,
      flag_reasons: grounding.reasons,
      cached: false,
    };

    return new Response(JSON.stringify(payload), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    logger.error('copilot_query_failed', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});

async function sha256Hex(input: string): Promise<string> {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
