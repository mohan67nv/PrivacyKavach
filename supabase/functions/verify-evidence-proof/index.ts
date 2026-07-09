/**
 * Function: verify-evidence-proof
 * Description: Public, single-claim verification against a published
 * evidence bundle Merkle root (Sprint 3 Story 3). Given one
 * evidence_item_id, returns that item's leaf hash, its inclusion proof,
 * and the bundle's root -- along with a server-computed verified boolean
 * -- without ever returning any other evidence item's data. Safe to be
 * public: an evidence_item_id is a 128-bit random UUID, not enumerable,
 * and this endpoint only ever reveals the one leaf asked for.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { verifyMerkleProof, type MerkleProofStep } from "../_shared/merkle.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const evidenceItemId: string | undefined = body.evidence_item_id;

    if (!evidenceItemId) {
      return new Response(JSON.stringify({ error: 'evidence_item_id is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Most recent leaf for this item, in case it's been included in more
    // than one bundle over time.
    const { data: leaf, error: leafError } = await supabase
      .from('evidence_merkle_leaves')
      .select('leaf_hash, sibling_path, evidence_bundle_id, created_at')
      .eq('evidence_item_id', evidenceItemId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (leafError || !leaf) {
      return new Response(JSON.stringify({ error: 'No Merkle proof found for this evidence item' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: bundle, error: bundleError } = await supabase
      .from('evidence_bundles')
      .select('id, bundle_name, merkle_root, created_at')
      .eq('id', leaf.evidence_bundle_id)
      .single();

    if (bundleError || !bundle || !bundle.merkle_root) {
      return new Response(JSON.stringify({ error: 'Bundle root not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const proof = leaf.sibling_path as MerkleProofStep[];
    const verified = await verifyMerkleProof(leaf.leaf_hash, proof, bundle.merkle_root);

    return new Response(JSON.stringify({
      evidence_item_id: evidenceItemId,
      leaf_hash: leaf.leaf_hash,
      sibling_path: proof,
      merkle_root: bundle.merkle_root,
      bundle_name: bundle.bundle_name,
      bundle_generated_at: bundle.created_at,
      verified,
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
