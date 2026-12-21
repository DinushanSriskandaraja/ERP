import { getSupabaseAdmin } from '@/lib/db';
import { mapClient } from '@/lib/mappers';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('clients')
      .select('*, lead:leads(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return Response.json((data || []).map((row) => mapClient(row)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch clients' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { companyName, contactName, email, phone, address, leadId } = body;

    if (!companyName || !contactName || !email || !phone) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data: newClient, error } = await supabase
      .from('clients')
      .insert({
        company_name: companyName,
        contact_name: contactName,
        email,
        phone,
        address: address || '',
        lead_id: leadId || null,
        links: [],
      })
      .select('*')
      .single();

    if (error) throw error;

    if (leadId) {
      await supabase
        .from('leads')
        .update({ status: 'sale_win' })
        .eq('id', leadId);
    }

    return Response.json(mapClient(newClient), { status: 201 });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to create client' },
      { status: 500 }
    );
  }
}
