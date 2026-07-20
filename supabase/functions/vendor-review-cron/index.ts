import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Look for vendors where next_review_at is within the next 7 days, or overdue,
    // and we haven't already emitted an event for them recently (we'll just do a simple scan for now).
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const { data: vendors, error: vendorsError } = await supabase
      .from('vendors')
      .select('id, name, tenant_id, next_review_at')
      .lt('next_review_at', nextWeek.toISOString());

    if (vendorsError) throw vendorsError;
    if (!vendors || vendors.length === 0) return new Response('No vendors due for review', { status: 200 });

    const ops = [];
    for (const v of vendors) {
      // For each vendor due for review, we emit a VENDOR_REVIEW_DUE event.
      // In Phase 3, this is where we'd also trigger Resend to email the tenant admin.
      
      ops.push(supabase.from('compliance_events').insert({
        tenant_id: v.tenant_id,
        event_type: 'VENDOR_REVIEW_DUE',
        subject_type: 'VENDOR',
        subject_id: v.id,
        actor_role: 'system',
        payload: {
          vendor_name: v.name,
          due_date: v.next_review_at,
          notification: 'queued_for_email_provider'
        }
      }));
    }

    await Promise.all(ops);

    return new Response(JSON.stringify({ 
      success: true, 
      events_emitted: ops.length 
    }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
