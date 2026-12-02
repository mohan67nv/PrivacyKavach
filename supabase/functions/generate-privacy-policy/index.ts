// Generate a DPDP Act 2023-compliant privacy policy document, assembled
// from a tenant's real configured data (processing_activities, vendors,
// grievance officer contact) -- not free-form AI generation, a template
// filled with real rows or a plain "not yet configured" placeholder
// where a tenant hasn't filled something in. V1 Launch Readiness
// Phase 4 Story 4.1.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireAuth } from "../_shared/auth.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function esc(value: unknown): string {
    return String(value ?? '').replace(/[&<>"']/g, (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string)
    );
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        // Resolve tenant_id from the caller's own JWT/profile, never from the body.
        const { tenant_id } = await requireAuth(req);
        const { format = "json" } = await req.json().catch(() => ({}));

        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const [{ data: tenant, error: tenantError }, { data: settings }, { data: activities }, { data: vendors }] =
            await Promise.all([
                supabase.from("tenants").select("*").eq("id", tenant_id).single(),
                supabase.from("tenant_settings").select("*").eq("tenant_id", tenant_id).maybeSingle(),
                supabase
                    .from("processing_activities")
                    .select("name, purpose, data_categories, legal_basis, retention_period_days, is_cross_border, vendor_id")
                    .eq("tenant_id", tenant_id),
                supabase.from("vendors").select("id, name, category, dpa_status, data_residency").eq("tenant_id", tenant_id),
            ]);

        if (tenantError || !tenant) {
            return new Response(JSON.stringify({ error: "Tenant not found" }), {
                status: 404,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        const vendorById = new Map((vendors ?? []).map((v: any) => [v.id, v]));
        const hasGrievanceOfficer = !!(settings?.grievance_officer_name && (settings?.grievance_officer_email || settings?.grievance_officer_phone));
        const crossBorderActivities = (activities ?? []).filter((a: any) => a.is_cross_border);

        const policyData = {
            generated_at: new Date().toISOString(),
            tenant: {
                name: tenant.business_name,
                industry: tenant.industry,
                gstin: tenant.gstin,
                address: [tenant.city, tenant.state, tenant.pincode].filter(Boolean).join(', ') || null,
                contact_email: settings?.contact_email || tenant.primary_email,
                contact_phone: tenant.primary_phone,
            },
            grievance_officer: hasGrievanceOfficer
                ? {
                      name: settings.grievance_officer_name,
                      email: settings.grievance_officer_email,
                      phone: settings.grievance_officer_phone,
                  }
                : null,
            processing_activities: activities ?? [],
            vendors: vendors ?? [],
            cross_border_activity_count: crossBorderActivities.length,
        };

        // Store the assembled document, same pattern as generate-ropa.
        const { data: report, error: reportError } = await supabase
            .from("compliance_reports")
            .insert({
                tenant_id,
                report_type: "privacy_policy",
                report_data: policyData,
            })
            .select()
            .single();

        if (reportError) {
            console.error("Failed to store privacy policy report:", reportError);
        }

        if (format === 'html') {
            const activityRows = (activities ?? []).length
                ? (activities as any[])
                      .map(
                          (a) => `<tr>
                            <td>${esc(a.name)}</td>
                            <td>${esc((a.data_categories ?? []).join(', ') || '—')}</td>
                            <td>${esc(a.purpose || '—')}</td>
                            <td>${esc(a.legal_basis || 'Consent')}</td>
                            <td>${a.retention_period_days ? esc(`${a.retention_period_days} days`) : '<em>Not yet defined</em>'}</td>
                          </tr>`
                      )
                      .join('')
                : `<tr><td colspan="5"><em>No processing activities have been configured yet. This section will list real data categories, purposes, and retention periods once they're added under Vendor &amp; Processing Activities management.</em></td></tr>`;

            const vendorRows = (vendors ?? []).length
                ? (vendors as any[])
                      .map(
                          (v) => `<tr>
                            <td>${esc(v.name)}</td>
                            <td>${esc(v.category || '—')}</td>
                            <td>${esc(v.dpa_status)}</td>
                            <td>${esc((v.data_residency ?? []).join(', ') || '—')}</td>
                          </tr>`
                      )
                      .join('')
                : `<tr><td colspan="4"><em>No third-party vendors have been configured yet.</em></td></tr>`;

            const grievanceSection = hasGrievanceOfficer
                ? `<p><strong>Grievance Officer:</strong> ${esc(settings.grievance_officer_name)}</p>
                   ${settings.grievance_officer_email ? `<p><strong>Email:</strong> ${esc(settings.grievance_officer_email)}</p>` : ''}
                   ${settings.grievance_officer_phone ? `<p><strong>Phone:</strong> ${esc(settings.grievance_officer_phone)}</p>` : ''}`
                : `<p><em>No Grievance Officer has been configured yet. DPDP Act 2023 requires naming a Grievance Officer with contact details in this notice -- add one in Settings before publishing this policy.</em></p>`;

            const htmlContent = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
    body { font-family: 'Inter', sans-serif; padding: 40px; color: #1a1a1a; max-width: 900px; margin: 0 auto; }
    h1 { color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
    h2 { color: #0f172a; margin-top: 30px; }
    .header { margin-bottom: 30px; }
    .section { margin-top: 24px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    th { background-color: #f8fafc; font-weight: 600; }
    .footer { margin-top: 50px; font-size: 12px; color: #64748b; text-align: center; }
    .warning { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 10px 16px; margin-top: 12px; }
</style>
</head>
<body>
    <div class="header">
        <h1>Privacy Policy</h1>
        <p><strong>${esc(tenant.business_name)}</strong></p>
        <p>Generated: ${new Date(policyData.generated_at).toLocaleString()}</p>
    </div>

    <div class="section">
        <h2>1. Who We Are</h2>
        <p>${esc(tenant.business_name)}${tenant.gstin ? ` (GSTIN: ${esc(tenant.gstin)})` : ''} operates in the ${esc(tenant.industry)} sector${policyData.tenant.address ? `, based in ${esc(policyData.tenant.address)}` : ''}.
        You can reach us at ${esc(policyData.tenant.contact_email)}${policyData.tenant.contact_phone ? ` or ${esc(policyData.tenant.contact_phone)}` : ''}.</p>
    </div>

    <div class="section">
        <h2>2. What We Collect and Why</h2>
        <table>
            <tr><th>Activity</th><th>Data Categories</th><th>Purpose</th><th>Legal Basis</th><th>Retention Period</th></tr>
            ${activityRows}
        </table>
    </div>

    <div class="section">
        <h2>3. Third-Party Vendors and Data Sharing</h2>
        <table>
            <tr><th>Vendor</th><th>Category</th><th>Data Processing Agreement</th><th>Data Residency</th></tr>
            ${vendorRows}
        </table>
    </div>

    ${policyData.cross_border_activity_count > 0 ? `
    <div class="section">
        <h2>4. Cross-Border Data Transfers</h2>
        <p>${policyData.cross_border_activity_count} of our processing activities involve transferring personal data outside India. We take steps to ensure such transfers meet DPDP Act 2023 requirements.</p>
    </div>` : ''}

    <div class="section">
        <h2>5. Your Rights Under the DPDP Act 2023</h2>
        <ul>
            <li>Right to access a summary of your personal data and processing activities</li>
            <li>Right to correction and erasure of your personal data</li>
            <li>Right to grievance redressal</li>
            <li>Right to nominate another individual to exercise these rights on your behalf, in the event of death or incapacity</li>
        </ul>
    </div>

    <div class="section">
        <h2>6. Grievance Officer</h2>
        ${grievanceSection}
    </div>

    <div class="footer">
        <p>Generated by Kavach from this organization's real configured data. Review before publishing.</p>
    </div>
</body>
</html>`;
            return new Response(htmlContent, {
                headers: { ...corsHeaders, "Content-Type": "text/html" },
            });
        }

        return new Response(
            JSON.stringify({
                success: true,
                report_id: report?.id,
                data: policyData,
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    } catch (error) {
        console.error("Privacy policy generation error:", error);
        return new Response(JSON.stringify({ error: String(error) }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
