import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { mapCompanyProfile, mapInvoice } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const [invoiceRes, profileRes] = await Promise.all([
      supabase
        .from('invoices')
        .select('*, client:clients(*), proposal:proposals(*)')
        .eq('id', id)
        .maybeSingle(),
      supabase
        .from('company_profiles')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle(),
    ]);

    if (invoiceRes.error) throw invoiceRes.error;
    if (!invoiceRes.data) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const mappedInvoice = mapInvoice(invoiceRes.data);
    const companyProfile = profileRes.data
      ? mapCompanyProfile(profileRes.data)
      : null;

    return NextResponse.json({
      ...mappedInvoice,
      companyProfile,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch invoice' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['unpaid', 'paid'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const { data: existing, error: fetchError } = await supabase
      .from('invoices')
      .select('*, client:clients(*)')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!existing) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const previousStatus = existing.status;
    const paymentDate = status === 'paid' ? new Date().toISOString() : null;

    const { data: updated, error: updateError } = await supabase
      .from('invoices')
      .update({
        status,
        payment_date: paymentDate,
      })
      .eq('id', id)
      .select('*, client:clients(*), proposal:proposals(*)')
      .single();

    if (updateError) throw updateError;

    if (previousStatus === 'unpaid' && status === 'paid') {
      const clientName = existing.client?.company_name || 'Client';
      await supabase.from('account_transactions').insert({
        type: 'income',
        amount: Number(existing.total_amount || 0),
        category: 'Invoices',
        description: `Payment received for Invoice ${existing.invoice_number} (${clientName})`,
        date: new Date().toISOString(),
        reference_invoice_id: existing.id,
      });
    } else if (previousStatus === 'paid' && status === 'unpaid') {
      await supabase
        .from('account_transactions')
        .delete()
        .eq('reference_invoice_id', existing.id);
    }

    return NextResponse.json(mapInvoice(updated));
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update invoice' },
      { status: 500 }
    );
  }
}
