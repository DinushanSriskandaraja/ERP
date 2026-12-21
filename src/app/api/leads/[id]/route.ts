import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/db';
import { ensureClientForLead } from '@/lib/ensureClientForLead';
import { normalizeLeadStatus } from '@/lib/leadStatuses';
import { mapLead } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data: lead, error } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!lead) {
      return Response.json({ error: 'Lead not found' }, { status: 404 });
    }

    return Response.json(mapLead(lead));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch lead' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
    const body = await request.json();
    const { status, notes, followupNote, name, company, email, phone, links, criteria } = body;

    const { data: existing, error: fetchError } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!existing) {
      return Response.json({ error: 'Lead not found' }, { status: 404 });
    }

    const updates: Record<string, any> = {};
    if (name) updates.name = name;
    if (company) updates.company = company;
    if (email) updates.email = email;
    if (phone) updates.phone = phone;
    if (status) updates.status = normalizeLeadStatus(status);
    if (notes !== undefined) updates.notes = notes;
    if (criteria !== undefined && typeof criteria === 'object') {
      updates.criteria = criteria;
    }

    if (links !== undefined) {
      if (Array.isArray(links) && links.length > 5) {
        return Response.json(
          { error: 'A maximum of 5 links are allowed' },
          { status: 400 }
        );
      }
      updates.links = links;
    }

    if (followupNote) {
      const currentFollowups = Array.isArray(existing.followups)
        ? existing.followups
        : [];
      updates.followups = [
        ...currentFollowups,
        {
          _id: crypto.randomUUID(),
          date: new Date().toISOString(),
          note: followupNote,
        },
      ];
      const nextStatus = updates.status ?? normalizeLeadStatus(existing.status);
      if (nextStatus === 'prospect') {
        updates.status = 'lead';
      }
    }

    const { data: updated, error: updateError } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) throw updateError;

    let clientResult: { clientId: string; created: boolean } | null = null;
    if (normalizeLeadStatus(updated.status) === 'sale_win') {
      clientResult = await ensureClientForLead(supabase, updated);
    }

    return Response.json({
      ...mapLead(updated),
      ...(clientResult
        ? { clientId: clientResult.clientId, clientCreated: clientResult.created }
        : {}),
    });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to update lead' },
      { status: 500 }
    );
  }
}
