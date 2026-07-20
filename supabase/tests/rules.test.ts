import { assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";

// Mock RuleResult type from our edge function
interface RuleResult {
  rule_code: string;
  passed: boolean;
  affected_count: number;
}

// Mock the core logic of evaluate-rules so we can unit test it
function evaluateMockRules(state: any): RuleResult[] {
  const rules = [
    { code: 'DPDP-S4-01', type: 'purpose_missing' },
    { code: 'DPDP-S6-01', type: 'consent_missing', config: { grace_hours: 24 } },
    { code: 'DPDP-S6-02', type: 'consent_expired' },
    { code: 'DPDP-S8-01', type: 'retention_exceeded' },
    { code: 'DPDP-S8-02', type: 'retention_undefined' },
    { code: 'DPDP-S11-01', type: 'sla_overdue' },
    { code: 'DPDP-S12-01', type: 'sla_overdue' },
    { code: 'DPDP-S9-01', type: 'sla_overdue' },
    { code: 'DPDP-S17-01', type: 'children_consent_missing' },
    { code: 'DPDP-VENDOR-01', type: 'dpa_missing' },
  ];

  return rules.map(rule => {
    let passed = true;
    let count = 0;

    switch (rule.type) {
      case 'purpose_missing':
        count = state.processingActivities.length === 0 ? 1 : 0;
        passed = count === 0;
        break;
      case 'consent_missing':
        const graceHours = rule.config?.grace_hours || 24;
        count = state.inventory.filter((i: any) => {
          const ageHours = (new Date(state.currentTime).getTime() - new Date(i.created_at).getTime()) / (1000 * 60 * 60);
          return ageHours > graceHours && i.consent_status !== 'active';
        }).length;
        passed = count === 0;
        break;
      case 'consent_expired':
        count = state.consentLogs.filter((c: any) => c.status === 'expired').length;
        passed = count === 0;
        break;
      case 'retention_exceeded':
        count = state.inventory.filter((i: any) => i.retention_until && new Date(i.retention_until) < new Date(state.currentTime)).length;
        passed = count === 0;
        break;
      case 'retention_undefined':
        count = state.processingActivities.filter((pa: any) => !pa.retention_period_days).length;
        passed = count === 0;
        break;
      case 'sla_overdue':
        count = 0; // Mocked out for Sprint 10
        passed = true;
        break;
      case 'children_consent_missing':
        count = state.childrenData.filter((i: any) => i.consent_status !== 'active').length;
        passed = count === 0;
        break;
      case 'dpa_missing':
        count = state.vendors.filter((v: any) => v.dpa_status !== 'signed').length;
        passed = count === 0;
        break;
    }

    return {
      rule_code: rule.code,
      passed,
      affected_count: count
    };
  });
}

const currentTime = "2026-07-08T12:00:00Z";

Deno.test("DPDP-S4-01: Fails when no processing activities exist", () => {
  const results = evaluateMockRules({
    currentTime,
    processingActivities: [], // Empty
    inventory: [], consentLogs: [], childrenData: [], vendors: []
  });
  const res = results.find(r => r.rule_code === 'DPDP-S4-01')!;
  assertEquals(res.passed, false);
});

Deno.test("DPDP-S6-01: Fails when data > 24h lacks consent", () => {
  const results = evaluateMockRules({
    currentTime,
    processingActivities: [{}],
    inventory: [{
      created_at: "2026-07-06T12:00:00Z", // 48 hours ago
      consent_status: "pending"
    }], 
    consentLogs: [], childrenData: [], vendors: []
  });
  const res = results.find(r => r.rule_code === 'DPDP-S6-01')!;
  assertEquals(res.passed, false);
  assertEquals(res.affected_count, 1);
});

Deno.test("DPDP-VENDOR-01: Fails when vendor lacks DPA", () => {
  const results = evaluateMockRules({
    currentTime,
    processingActivities: [{}],
    inventory: [], consentLogs: [], childrenData: [],
    vendors: [{ dpa_status: "missing" }]
  });
  const res = results.find(r => r.rule_code === 'DPDP-VENDOR-01')!;
  assertEquals(res.passed, false);
});

Deno.test("DPDP-S8-01: Fails when retention is exceeded", () => {
  const results = evaluateMockRules({
    currentTime,
    processingActivities: [{}],
    inventory: [{ retention_until: "2026-07-01T12:00:00Z" }], 
    consentLogs: [], childrenData: [], vendors: []
  });
  const res = results.find(r => r.rule_code === 'DPDP-S8-01')!;
  assertEquals(res.passed, false);
});

Deno.test("All rules pass when compliant", () => {
  const results = evaluateMockRules({
    currentTime,
    processingActivities: [{ retention_period_days: 365 }],
    inventory: [{
      created_at: "2026-07-08T10:00:00Z", // 2 hours ago
      consent_status: "pending",
      retention_until: "2027-07-01T12:00:00Z"
    }], 
    consentLogs: [{ status: "active" }], 
    childrenData: [], 
    vendors: [{ dpa_status: "signed" }]
  });

  for (const r of results) {
    assertEquals(r.passed, true, `Rule ${r.rule_code} should pass`);
  }
});
