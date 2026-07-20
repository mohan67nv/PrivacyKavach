import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { requireAuth } from "../_shared/auth.ts";
import { buildMerkleTree } from "../_shared/merkle.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  const logger = createLogger(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Validate Authentication
    const { tenant_id, user_id } = await requireAuth(req, supabaseClient);

    logger.info('generate_bundle_started', { tenant_id });

    // 1. Fetch DPDP Obligations & Controls
    const { data: obligations } = await supabaseClient
      .from('dpdp_obligations')
      .select('*, compliance_controls(*)');

    // 2. Fetch Evidence Items for Tenant
    const { data: evidenceItems } = await supabaseClient
      .from('evidence_items')
      .select('*')
      .eq('tenant_id', tenant_id)
      .eq('status', 'current');

    // 3. Compute Missing Controls
    const missingControls: any[] = [];
    obligations?.forEach(obl => {
      obl.compliance_controls?.forEach(ctrl => {
        const hasEvidence = evidenceItems?.some(ei => ei.control_id === ctrl.id);
        if (!hasEvidence) {
          missingControls.push({
            obligation_code: obl.code,
            control_code: ctrl.code,
            title: ctrl.title,
            evidence_types_required: ctrl.evidence_types
          });
        }
      });
    });

    // 4. Construct Bundle Payload
    const bundlePayload = {
      tenant_id,
      generated_at: new Date().toISOString(),
      generated_by: user_id,
      scope: 'full',
      summary: {
        total_obligations: obligations?.length || 0,
        total_controls: obligations?.reduce((acc, obl) => acc + (obl.compliance_controls?.length || 0), 0),
        active_evidence_count: evidenceItems?.length || 0,
        missing_controls_count: missingControls.length
      },
      missing_evidence: missingControls,
      evidence_items: evidenceItems
    };

    // 5. Compute SHA-256 Hash
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(bundlePayload));
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const bundleHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    // 6. Build a Merkle tree over the evidence items so a single item can
    // later be verified against the published root without exposing the
    // rest of the bundle (see verify-evidence-proof).
    let merkleRoot: string | null = null;
    const items = evidenceItems ?? [];
    if (items.length > 0) {
      const leafHashes = await Promise.all(items.map((item: any) => leafHashForEvidenceItem(item)));
      const { root, proofs } = await buildMerkleTree(leafHashes);
      merkleRoot = root;

      const { data: bundle, error: bundleError } = await supabaseClient
        .from('evidence_bundles')
        .insert({
          tenant_id,
          bundle_name: `Audit Bundle - ${new Date().toISOString().split('T')[0]}`,
          scope: 'full',
          missing_evidence: missingControls,
          generated_by: user_id,
          bundle_hash: bundleHash,
          merkle_root: merkleRoot,
        })
        .select()
        .single();

      if (bundleError || !bundle) {
        throw new Error(bundleError?.message || 'Failed to record evidence bundle');
      }

      const leafRows = items.map((item: any, index: number) => ({
        evidence_bundle_id: bundle.id,
        evidence_item_id: item.id,
        leaf_index: index,
        leaf_hash: leafHashes[index],
        sibling_path: proofs[index],
      }));

      const { error: leavesError } = await supabaseClient.from('evidence_merkle_leaves').insert(leafRows);
      if (leavesError) {
        logger.error('generate_bundle_merkle_leaves_error', leavesError, { tenant_id, bundle_id: bundle.id });
      }
    } else {
      // Nothing to prove membership of yet -- still record the bundle so
      // missing_evidence is tracked, just with no Merkle root.
      await supabaseClient.from('evidence_bundles').insert({
        tenant_id,
        bundle_name: `Audit Bundle - ${new Date().toISOString().split('T')[0]}`,
        scope: 'full',
        missing_evidence: missingControls,
        generated_by: user_id,
        bundle_hash: bundleHash,
      });
    }

    const finalBundle = {
      ...bundlePayload,
      bundle_hash_sha256: bundleHash,
      merkle_root: merkleRoot,
    };

    logger.info('generate_bundle_completed', { tenant_id, bundleHash, merkleRoot });

    return new Response(JSON.stringify(finalBundle), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    logger.error('generate_bundle_error', { error: error.message });
    return new Response(JSON.stringify({ error: error.message }), {
      status: error.status || 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

// Every evidence_items row becomes one Merkle leaf. Prefer the item's own
// artifact_hash (the SHA-256 of its actual artifact, already tamper-evident
// on its own) when present; otherwise hash the item's identifying fields so
// evidence without an uploaded artifact can still be committed to the tree.
async function leafHashForEvidenceItem(item: any): Promise<string> {
  const source = item.artifact_hash || JSON.stringify({
    id: item.id,
    evidence_type: item.evidence_type,
    status: item.status,
    source_table: item.source_table,
    source_id: item.source_id,
    collected_at: item.collected_at,
  });
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
