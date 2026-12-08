import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { requireAuth } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Valid query types for Sprint 11
type QueryType = 'assets_storing_category' | 'vendors_processing_pii' | 'evidence_for_obligation';

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { authClient: supabase, tenant_id } = await requireAuth(req);
    const { query_type, params } = await req.json();
    if (!query_type) {
      throw new Error('query_type is required');
    }

    let results: any = [];

    switch (query_type as QueryType) {
      case 'assets_storing_category':
        // Q: "Which assets (processing_activities) store category X?"
        // A: Find PA nodes where properties->'data_categories' contains the category
        const category = params?.category;
        if (!category) throw new Error('category param required');

        const { data: paData, error: paError } = await supabase
          .from('knowledge_nodes')
          .select('label, properties')
          .eq('tenant_id', tenant_id)
          .eq('node_type', 'processing_activity')
          .contains('properties', { data_categories: [category] });

        if (paError) throw paError;
        results = paData;
        break;

      case 'vendors_processing_pii':
        // Q: "Which vendors process personal data?"
        // A: Find vendor nodes that have a 'USES' incoming edge from a PA node
        // We can do this by selecting edges where relationship='USES', joining nodes.
        // For Supabase JS without writing raw RPC, we can query edges and manually resolve, or use a view/RPC.
        // For now, let's query the edges directly.
        const { data: edges, error: edgeError } = await supabase
          .from('knowledge_edges')
          .select(`
            relationship,
            from_node:knowledge_nodes!knowledge_edges_from_node_id_fkey (
              node_type, label
            ),
            to_node:knowledge_nodes!knowledge_edges_to_node_id_fkey (
              node_type, label
            )
          `)
          .eq('tenant_id', tenant_id)
          .eq('relationship', 'USES');

        if (edgeError) throw edgeError;

        // Filter for processing_activity -> vendor
        const piiVendors = new Set<string>();
        edges?.forEach((edge: any) => {
          if (edge.from_node?.node_type === 'processing_activity' && edge.to_node?.node_type === 'vendor') {
            piiVendors.add(edge.to_node.label);
          }
        });
        results = Array.from(piiVendors);
        break;

      case 'evidence_for_obligation':
        // Q: "What evidence exists for obligation X?"
        // A: Find nodes of type 'evidence' or 'compliance_event' connected to 'obligation'
        // Since we didn't fully build the evidence graph sync yet, we will just return a placeholder logic
        // that queries the evidence_items table directly for now.
        const obligationCode = params?.obligation_code;
        if (!obligationCode) throw new Error('obligation_code param required');
        
        // This is a direct query for v1, future will use graph traversal when evidence is in graph
        const { data: evData, error: evError } = await supabase
          .from('evidence_items')
          .select('title, status, created_at')
          .eq('tenant_id', tenant_id); // we'd filter by control/obligation mapping here

        if (evError) throw evError;
        results = evData;
        break;

      default:
        throw new Error('Invalid query_type');
    }

    return new Response(JSON.stringify({ query_type, count: results.length, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
