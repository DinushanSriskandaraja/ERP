import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Client from '@/models/Client';
import CompanyProfile from '@/models/CompanyProfile';
import { sendInvoiceEmail } from '@/lib/mail';
import { generateInvoicePdf } from '@/lib/pdf';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { invoiceId } = body;

    if (!invoiceId) {
      return NextResponse.json({ error: 'Missing invoice ID' }, { status: 400 });
    }

    const invoice = await Invoice.findById(invoiceId).populate('clientId');
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const client = invoice.clientId as any;
    if (!client || !client.email) {
      return NextResponse.json({ error: 'Client email address not found' }, { status: 400 });
    }

    const formattedAmount = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(invoice.totalAmount);

    // Generate PDF
    let pdfBuffer: Buffer | undefined;
    let companyProfile: any = null;
    try {
      companyProfile = await CompanyProfile.findOne({});
      pdfBuffer = await generateInvoicePdf(invoice, client, companyProfile);
    } catch (pdfErr) {
      console.error('Failed to generate PDF for invoice email:', pdfErr);
      // We will proceed without PDF if it fails, or we could return error
    }

    const success = await sendInvoiceEmail(
      client.email,
      client.contactName || 'Client',
      invoice.invoiceNumber,
      formattedAmount,
      invoice.items || [],
      invoice.dueDate.toISOString(),
      pdfBuffer,
      companyProfile?.companyName || 'Our Company'
    );

    if (!success) {
      return NextResponse.json({ error: 'Failed to send email via transporter' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Invoice email sent successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to send invoice email' }, { status: 500 });
  }
}
