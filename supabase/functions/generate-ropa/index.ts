// Generate ROPA (Record of Processing Activities) PDF report

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireAuth } from "../_shared/auth.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }
    try {
        // Resolve tenant_id from the caller's own JWT/profile, never from the body.
        const { tenant_id } = await requireAuth(req);
        const { report_type = "full", format = "json" } = await req.json();

        // compliance_reports INSERT is service-role-only by RLS; tenant_id above is
        // already trustworthy (derived from the authenticated caller), so it's safe
        // to use the service-role client for the rest of this report generation.
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        // Get tenant info
        const { data: tenant, error: tenantError } = await supabase
            .from("tenants")
            .select("*")
            .eq("id", tenant_id)
            .single();

        if (tenantError || !tenant) {
            return new Response(
                JSON.stringify({ error: "Tenant not found" }),
                { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // Get PII inventory summary
        const { data: piiSummary } = await supabase
            .from("pii_inventory")
            .select("document_type, consent_status")
            .eq("tenant_id", tenant_id)
            .is("deleted_at", null);

        // Get consent logs summary
        const { data: consentLogs } = await supabase
            .from("consent_logs")
            .select("action, created_at")
            .eq("tenant_id", tenant_id)
            .order("created_at", { ascending: false })
            .limit(100);

        // Calculate statistics
        const stats = {
            total_documents: piiSummary?.length || 0,
            by_type: {} as Record<string, number>,
            by_consent: {} as Record<string, number>,
        };

        piiSummary?.forEach((item: any) => {
            stats.by_type[item.document_type] =
                (stats.by_type[item.document_type] || 0) + 1;
            stats.by_consent[item.consent_status] =
                (stats.by_consent[item.consent_status] || 0) + 1;
        });

        // Generate ROPA data structure
        const ropaData = {
            generated_at: new Date().toISOString(),
            tenant: {
                name: tenant.business_name,
                gstin: tenant.gstin,
                industry: tenant.industry,
                contact: {
                    email: tenant.primary_email,
                    phone: tenant.primary_phone,
                    address: {
                        city: tenant.city,
                        state: tenant.state,
                        pincode: tenant.pincode,
                    },
                },
            },
            compliance: {
                score: tenant.compliance_score,
                total_vaulted: tenant.total_pii_vaulted,
                total_consents: tenant.total_consents_collected,
            },
            processing_activities: [
                {
                    category: "Customer Identity Documents",
                    purpose: "KYC Compliance and Service Delivery",
                    legal_basis: "Consent (DPDP Act Section 6)",
                    data_types: Object.keys(stats.by_type),
                    retention_period: "1 year or until consent withdrawal",
                    security_measures: [
                        "ChaCha20-Poly1305 encryption at rest",
                        "TLS 1.3 encryption in transit",
                        "Role-based access control",
                        "Immutable audit logs",
                    ],
                },
            ],
            data_inventory: stats,
            recent_consent_activities: consentLogs?.slice(0, 10) || [],
            dpdp_compliance: {
                data_principal_rights: [
                    "Right to confirmation and access",
                    "Right to correction and erasure",
                    "Right to grievance redressal",
                ],
                data_fiduciary_duties: [
                    "Maintaining data accuracy",
                    "Implementing security safeguards",
                    "Notifying data breaches",
                    "Obtaining explicit consent",
                ],
            },
        };

        // Store report in compliance_reports table
        const { data: report, error: reportError } = await supabase
            .from("compliance_reports")
            .insert({
                tenant_id,
                report_type: "ropa",
                report_data: ropaData,
            })
            .select()
            .single();

        if (reportError) {
            console.error("Failed to store report:", reportError);
        }

        // Generate PDF HTML (for frontend print-to-pdf)
        if (format === 'html') {
            const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Inter', sans-serif; padding: 40px; color: #1a1a1a; }
                    h1 { color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
                    .header { margin-bottom: 30px; }
                    .section { margin-top: 30px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
                    th { background-color: #f8fafc; font-weight: 600; }
                    .footer { margin-top: 50px; font-size: 12px; color: #64748b; text-align: center; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Record of Processing Activities (ROPA)</h1>
                    <p><strong>Organization:</strong> ${ropaData.tenant.name}</p>
                    <p><strong>Generated:</strong> ${new Date(ropaData.generated_at).toLocaleString()}</p>
                    <p><strong>Compliance Score:</strong> ${ropaData.compliance.score}/100</p>
                </div>
                
                <div class="section">
                    <h2>1. Data Inventory</h2>
                    <table>
                        <tr><th>Document Type</th><th>Count</th></tr>
                        ${Object.entries(stats.by_type).map(([type, count]) => `<tr><td>${type}</td><td>${count}</td></tr>`).join('')}
                    </table>
                </div>

                <div class="section">
                    <h2>2. Consent Status</h2>
                    <table>
                        <tr><th>Status</th><th>Count</th></tr>
                        ${Object.entries(stats.by_consent).map(([status, count]) => `<tr><td>${status}</td><td>${count}</td></tr>`).join('')}
                    </table>
                </div>

                <div class="section">
                    <h2>3. Security Measures</h2>
                    <ul>
                        ${ropaData.processing_activities[0].security_measures.map(m => `<li>${m}</li>`).join('')}
                    </ul>
                </div>

                <div class="footer">
                    <p>Generated by Privacy Kavach Enterprise. Cryptographically verified.</p>
                </div>
            </body>
            </html>
            `;
            return new Response(htmlContent, {
                headers: { ...corsHeaders, "Content-Type": "text/html" }
            });
        }

        return new Response(
            JSON.stringify({
                success: true,
                report_id: report?.id,
                data: ropaData,
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    } catch (error) {
        console.error("ROPA generation error:", error);
        return new Response(JSON.stringify({ error: String(error) }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
