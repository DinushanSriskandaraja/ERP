import { getSupabaseAdmin } from '@/lib/db';
import { mapClient } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data: client, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    if (!client) {
      return Response.json({ error: 'Client not found' }, { status: 404 });
    }

    return Response.json(mapClient(client));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch client' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
    const body = await request.json();
    const { companyName, contactName, email, phone, address, links } = body;

    const { data: existing, error: fetchError } = await supabase
      .from('clients')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!existing) {
      return Response.json({ error: 'Client not found' }, { status: 404 });
    }

    const updates: Record<string, any> = {};
    if (companyName) updates.company_name = companyName;
    if (contactName) updates.contact_name = contactName;
    if (email) updates.email = email;
    if (phone) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    if (links !== undefined) {
      if (Array.isArray(links) && links.length > 5) {
        return Response.json(
          { error: 'A maximum of 5 links are allowed' },
          { status: 400 }
        );
      }
      updates.links = links;
    }

    const { data: updated, error: updateError } = await supabase
      .from('clients')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) throw updateError;

    return Response.json(mapClient(updated));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to update client' },
      { status: 500 }
    );
  }
}
