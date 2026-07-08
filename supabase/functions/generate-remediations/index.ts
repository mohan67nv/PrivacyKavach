import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the tenant ID from the auth header
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    
    // Create an auth client to get the user
    const authClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } }
    });
    
    const { data: { user }, error: userError } = await authClient.auth.getUser(token);
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const { data: userData } = await supabase.from('users').select('tenant_id').eq('id', user.id).single();
    if (!userData?.tenant_id) throw new Error('Tenant not found');
    
    const tenantId = userData.tenant_id;

    // 1. Compute the latest score and recommendations
    const { data: scoreResponse, error: scoreError } = await authClient.functions.invoke('compute-compliance-score');
    
    if (scoreError) throw new Error(`Score computation failed: ${scoreError.message}`);
    
    const recommendations: string[] = scoreResponse?.recommendations || [];

    // 2. Fetch existing OPEN tasks for this tenant
    const { data: existingTasks } = await supabase
      .from('remediation_tasks')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('status', 'open');

    const openTasks = existingTasks || [];
    
    // 3. Reconcile
    const ops = [];
    
    // Add new tasks for recommendations that don't have an open task
    for (const rec of recommendations) {
      const exists = openTasks.find(t => t.title === rec);
      if (!exists) {
        // Create new task
        // Assign priority based on keywords
        let priority = 'medium';
        if (rec.toLowerCase().includes('critical') || rec.toLowerCase().includes('immediately')) priority = 'critical';
        else if (rec.toLowerCase().includes('encrypt') || rec.toLowerCase().includes('missing')) priority = 'high';

        ops.push(
          supabase.from('remediation_tasks').insert({
            tenant_id: tenantId,
            title: rec,
            description: `Auto-generated task to address compliance gap: ${rec}`,
            priority,
            status: 'open',
            linked_violation_code: 'COMPLIANCE_GAP'
          })
        );
      }
    }

    // Close tasks that are no longer in the recommendations array
    for (const task of openTasks) {
      if (!recommendations.includes(task.title)) {
        ops.push(
          supabase.from('remediation_tasks').update({ status: 'resolved' }).eq('id', task.id)
        );
      }
    }

    // Execute operations concurrently
    await Promise.all(ops);

    return new Response(JSON.stringify({ 
      success: true, 
      processed_tasks: ops.length,
      recommendations_found: recommendations.length
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
