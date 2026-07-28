'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * DPDP Readiness Assessment (V1 Launch Readiness Phase 4 Story 4.2).
 *
 * Deliberately reuses the existing compliance-score backbone
 * (compute-compliance-score / evaluate-rules, built Sprint 10, given a
 * real dashboard UI in Phase 3 Story 3.3) rather than inventing a
 * second, competing scoring system -- the "readiness score" shown here
 * IS that same score. What's new is framing: dpdp_obligations grouped
 * into a guided, plain-language checklist (the obligations table's own
 * `description` column is legal/statutory phrasing, not consumer-
 * facing), with each obligation's real automated rule results nested
 * underneath it, plus a single prioritized "fix these first" list
 * across every failing rule regardless of which obligation it belongs
 * to.
 *
 * There is no self-reported "yes we have this in place" checklist
 * state anywhere in the schema (confirmed by enumerating every table in
 * supabase/migrations) -- readiness here is entirely what the
 * automated rules engine can actually verify against real tenant data,
 * not a questionnaire a tenant can answer without evidence.
 */

const OBLIGATION_PLAIN_LANGUAGE: Record<string, string> = {
  'DPDP-S4-LAWFUL-PROCESSING':
    "You need a valid, defined reason (consent, or a legal requirement) for every piece of personal data you collect or process.",
  'DPDP-S6-CONSENT':
    "Before collecting personal data, you must ask for clear, specific consent -- and make withdrawing consent just as easy as giving it.",
  'DPDP-S8-DATA-FIDUCIARY':
    "As the business handling this data, you're responsible for keeping it accurate and secure, not holding it longer than necessary, and managing vendors who process it on your behalf.",
  'DPDP-S9-CHILD-DATA':
    "If you collect data from anyone under 18, you need verifiable consent from a parent or legal guardian first.",
  'DPDP-S11-RIGHTS':
    "People have the right to see what data you hold about them, and to ask you to correct anything that's wrong.",
  'DPDP-S11-ERASURE':
    "People can ask you to delete their personal data, and you must act on that request within the law's deadline.",
  'DPDP-S12-GRIEVANCE':
    "You need a clear, working way for people to raise a complaint about how their data was handled, and you must respond within the deadline.",
  'DPDP-S17-EXEMPTIONS':
    "Some processing (e.g. for legal compliance or government functions) is exempt from certain obligations -- informational, not something to action.",
};

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const SEVERITY_COLOR: Record<string, string> = {
  critical: 'text-red-700 bg-red-50 border-red-200',
  high: 'text-orange-700 bg-orange-50 border-orange-200',
  medium: 'text-amber-700 bg-amber-50 border-amber-200',
  low: 'text-gray-600 bg-gray-50 border-gray-200',
};

interface Obligation {
  id: string;
  code: string;
  section: string | null;
  title: string;
  description: string | null;
  severity: string;
}

interface RuleResult {
  rule_id: string;
  rule_code: string;
  obligation_id: string | null;
  passed: boolean;
  severity: string;
  affected_count?: number;
  message?: string;
  remediation?: string;
}

interface ScoreResponse {
  score: number;
  status: string;
  trend: string;
  rules: RuleResult[];
  error?: string;
}

export default function ReadinessAssessmentPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [obligations, setObligations] = useState<Obligation[]>([]);
  const [scoreData, setScoreData] = useState<ScoreResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAssessment();
  }, []);

  const fetchAssessment = async () => {
    setLoading(true);
    setError(null);

    const { data: obsData } = await supabase
      .from('dpdp_obligations')
      .select('id, code, section, title, description, severity')
      .order('code', { ascending: true });
    if (obsData) setObligations(obsData);

    const { data, error: fnError } = await supabase.functions.invoke('compute-compliance-score', { body: {} });
    if (fnError || data?.error) {
      setError(data?.error || fnError?.message || 'Failed to run the readiness assessment');
    } else {
      setScoreData(data as ScoreResponse);
    }

    setLoading(false);
  };

  if (loading) return <div className="p-8">Running your DPDP readiness assessment...</div>;

  const rulesByObligation = new Map<string, RuleResult[]>();
  for (const rule of scoreData?.rules ?? []) {
    if (!rule.obligation_id) continue;
    const list = rulesByObligation.get(rule.obligation_id) ?? [];
    list.push(rule);
    rulesByObligation.set(rule.obligation_id, list);
  }

  const failedRules = (scoreData?.rules ?? [])
    .filter((r) => !r.passed)
    .sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9));

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">DPDP Readiness Assessment</h1>
        <p className="text-gray-600">
          A guided checklist of your real DPDP Act 2023 obligations, checked against your actual data -- not a
          generic questionnaire.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded text-red-700">{error}</div>
      )}

      {scoreData && !error && (
        <div className="bg-white rounded-lg shadow-md border p-6 flex items-center gap-6">
          <div className="text-5xl font-bold text-gray-900">{scoreData.score}%</div>
          <div>
            <p className="font-semibold text-lg">{scoreData.status.replace('_', ' ')}</p>
            <p className="text-sm text-gray-500">{scoreData.trend}</p>
          </div>
        </div>
      )}

      {failedRules.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-3">Fix these first</h2>
          <div className="space-y-2">
            {failedRules.map((rule) => (
              <div key={rule.rule_id} className={`border rounded-lg p-4 ${SEVERITY_COLOR[rule.severity] ?? SEVERITY_COLOR.low}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wide">{rule.severity}</span>
                  <span className="text-xs font-mono opacity-70">{rule.rule_code}</span>
                </div>
                <p className="font-medium">{rule.message}</p>
                {rule.remediation && <p className="text-sm mt-1 opacity-80">Fix: {rule.remediation}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold mb-3">Your obligations checklist</h2>
        <div className="space-y-3">
          {obligations.map((ob) => {
            const rules = rulesByObligation.get(ob.id) ?? [];
            const hasRules = rules.length > 0;
            const allPassed = hasRules && rules.every((r) => r.passed);
            const statusLabel = !hasRules
              ? 'Not automatically checked yet'
              : allPassed
              ? 'Ready'
              : 'Needs attention';
            const statusColor = !hasRules
              ? 'bg-gray-100 text-gray-600'
              : allPassed
              ? 'bg-green-100 text-green-700'
              : 'bg-amber-100 text-amber-700';

            return (
              <div key={ob.id} className="bg-white rounded-lg shadow-sm border p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-gray-400 font-mono mb-1">{ob.section || ob.code}</p>
                    <h3 className="font-semibold text-gray-900">{ob.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {OBLIGATION_PLAIN_LANGUAGE[ob.code] || ob.description}
                    </p>
                  </div>
                  <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${statusColor}`}>
                    {statusLabel}
                  </span>
                </div>
                {hasRules && !allPassed && (
                  <div className="mt-3 pt-3 border-t space-y-1">
                    {rules
                      .filter((r) => !r.passed)
                      .map((r) => (
                        <p key={r.rule_id} className="text-sm text-amber-700">
                          &middot; {r.message}
                        </p>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
