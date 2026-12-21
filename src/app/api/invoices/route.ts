import { getSupabaseAdmin } from '@/lib/db';
import { mapInvoice } from '@/lib/mappers';
import { getNextInvoiceNumber } from '@/lib/invoiceHelper';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('invoices')
      .select('*, client:clients(*), proposal:proposals(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return Response.json((data || []).map((row) => mapInvoice(row)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch invoices' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { clientId, proposalId, dueDate, items, totalAmount, currency } = body;

    if (!clientId || !dueDate || !items || items.length === 0) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data: profile } = await supabase
      .from('company_profiles')
      .select('id, last_invoice_number')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    let lastInvoiceNumber: string | undefined =
      profile?.last_invoice_number || undefined;

    if (!lastInvoiceNumber) {
      const { data: lastInvoice } = await supabase
        .from('invoices')
        .select('invoice_number')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (lastInvoice) {
        lastInvoiceNumber = lastInvoice.invoice_number;
      }
    }

    const invoiceNumber = getNextInvoiceNumber(lastInvoiceNumber);

    const { data: newInvoice, error } = await supabase
      .from('invoices')
      .insert({
        invoice_number: invoiceNumber,
        client_id: clientId,
        proposal_id: proposalId || null,
        issue_date: new Date().toISOString(),
        due_date: new Date(dueDate).toISOString(),
        items,
        total_amount: totalAmount ?? 0,
        currency: currency || 'USD',
        status: 'unpaid',
      })
      .select('*, client:clients(*), proposal:proposals(*)')
      .single();

    if (error) throw error;

    if (profile) {
      await supabase
        .from('company_profiles')
        .update({ last_invoice_number: invoiceNumber })
        .eq('id', profile.id);
    }

    return Response.json(mapInvoice(newInvoice), { status: 201 });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to create invoice' },
      { status: 500 }
    );
  }
}
