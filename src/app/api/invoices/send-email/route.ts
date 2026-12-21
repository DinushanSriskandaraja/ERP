import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { mapClient, mapCompanyProfile, mapInvoice } from '@/lib/mappers';
import { sendInvoiceEmail } from '@/lib/mail';
import { generateInvoicePdf } from '@/lib/pdf';

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { invoiceId } = body;

    if (!invoiceId) {
      return NextResponse.json(
        { error: 'Missing invoice ID' },
        { status: 400 }
      );
    }

    const { data: invoiceRow, error } = await supabase
      .from('invoices')
      .select('*, client:clients(*)')
      .eq('id', invoiceId)
      .maybeSingle();

    if (error) throw error;
    if (!invoiceRow) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const invoice = mapInvoice(invoiceRow)!;
    const client = invoiceRow.client ? mapClient(invoiceRow.client) : null;

    if (!client || !client.email) {
      return NextResponse.json(
        { error: 'Client email address not found' },
        { status: 400 }
      );
    }

    const formattedAmount = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(invoice.totalAmount);

    let pdfBuffer: Buffer | undefined;
    let companyProfile: any = null;
    try {
      const { data: profileRow } = await supabase
        .from('company_profiles')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      companyProfile = profileRow ? mapCompanyProfile(profileRow) : null;
      pdfBuffer = await generateInvoicePdf(invoice, client, companyProfile || {});
    } catch (pdfErr) {
      console.error('Failed to generate PDF for invoice email:', pdfErr);
    }

    const success = await sendInvoiceEmail(
      client.email,
      client.contactName || 'Client',
      invoice.invoiceNumber,
      formattedAmount,
      invoice.items || [],
      new Date(invoice.dueDate).toISOString(),
      pdfBuffer,
      companyProfile?.companyName || 'Our Company'
    );

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to send email via transporter' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Invoice email sent successfully',
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to send invoice email' },
      { status: 500 }
    );
  }
}
