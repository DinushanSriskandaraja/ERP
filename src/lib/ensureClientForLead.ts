import type { SupabaseClient } from '@supabase/supabase-js';

export interface LeadRowForClient {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  links?: unknown;
}

export interface EnsureClientResult {
  clientId: string;
  created: boolean;
}

/**
 * Ensures a client profile exists in `public.clients` for a lead that reached `sale_win`.
 * Avoids duplicates by checking `lead_id` first, then case-insensitive `email`.
 */
export async function ensureClientForLead(
  supabase: SupabaseClient,
  lead: LeadRowForClient
): Promise<EnsureClientResult> {
  const { data: byLeadId, error: leadLookupErr } = await supabase
    .from('clients')
    .select('id')
    .eq('lead_id', lead.id)
    .limit(1)
    .maybeSingle();

  if (leadLookupErr) throw leadLookupErr;
  if (byLeadId) {
    return { clientId: byLeadId.id, created: false };
  }

  const normalizedEmail = String(lead.email || '').trim().toLowerCase();
  if (normalizedEmail) {
    const escapedEmail = normalizedEmail.replace(/[%_\\]/g, '\\$&');
    const { data: byEmail, error: emailLookupErr } = await supabase
      .from('clients')
      .select('id, lead_id')
      .ilike('email', escapedEmail)
      .limit(1)
      .maybeSingle();

    if (emailLookupErr) throw emailLookupErr;
    if (byEmail) {
      if (!byEmail.lead_id) {
        await supabase
          .from('clients')
          .update({ lead_id: lead.id })
          .eq('id', byEmail.id);
      }
      return { clientId: byEmail.id, created: false };
    }
  }

  const { data: createdClient, error: insertErr } = await supabase
    .from('clients')
    .insert({
      company_name: lead.company,
      contact_name: lead.name,
      email: lead.email,
      phone: lead.phone,
      lead_id: lead.id,
      address: '',
      links: Array.isArray(lead.links) ? lead.links : [],
    })
    .select('id')
    .single();

  if (insertErr) throw insertErr;

  return { clientId: createdClient.id, created: true };
}
