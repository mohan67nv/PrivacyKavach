import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

export class EventWriter {
  constructor(private supabase: SupabaseClient) {}

  /**
   * Writes a compliance event to the append-only ledger.
   * If an edge function performs an action that isn't captured by a Postgres trigger,
   * it should call this method to ensure the evidence engine captures it.
   */
  async writeEvent(params: {
    tenant_id: string;
    event_type: string;
    actor_id?: string;
    actor_role?: string;
    subject_type?: string;
    subject_id?: string;
    payload?: any;
    ip_address?: string;
  }) {
    const { error } = await this.supabase
      .from('compliance_events')
      .insert({
        tenant_id: params.tenant_id,
        event_type: params.event_type,
        actor_id: params.actor_id,
        actor_role: params.actor_role,
        subject_type: params.subject_type,
        subject_id: params.subject_id,
        payload: params.payload || {},
        ip_address: params.ip_address,
      });

    if (error) {
      console.error(`Failed to write compliance event: ${params.event_type}`, error);
      throw error;
    }
  }
}
