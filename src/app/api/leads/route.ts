import { getSupabaseAdmin } from '@/lib/db';
import { ensureClientForLead } from '@/lib/ensureClientForLead';
import { normalizeLeadStatus } from '@/lib/leadStatuses';
import { mapLead } from '@/lib/mappers';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return Response.json((data || []).map((row) => mapLead(row)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();

    const { name, company, email, phone, notes, status, criteria } = body;
    if (!name || !company || !email || !phone) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const initialStatus = normalizeLeadStatus(status);
    const cleanCriteria =
      criteria && typeof criteria === 'object' ? criteria : {};

    const { data, error } = await supabase
      .from('leads')
      .insert({
        name,
        company,
        email,
        phone,
        notes: notes || '',
        criteria: cleanCriteria,
        status: initialStatus,
        followups: [],
        links: [],
      })
      .select('*')
      .single();

    if (error) throw error;

    let clientResult: { clientId: string; created: boolean } | null = null;
    if (initialStatus === 'sale_win') {
      clientResult = await ensureClientForLead(supabase, data);
    }

    return Response.json(
      {
        ...mapLead(data),
        ...(clientResult
          ? { clientId: clientResult.clientId, clientCreated: clientResult.created }
          : {}),
      },
      { status: 201 }
    );
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to create lead' },
      { status: 500 }
    );
  }
}
