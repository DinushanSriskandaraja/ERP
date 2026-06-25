import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Invoice from '@/models/Invoice';
import AccountTransaction from '@/models/AccountTransaction';
import Client from '@/models/Client';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['unpaid', 'paid'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const invoice = await Invoice.findById(id).populate('clientId');
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const previousStatus = invoice.status;
    invoice.status = status;
    
    if (status === 'paid') {
      invoice.paymentDate = new Date();
    } else {
      invoice.paymentDate = undefined;
    }
    
    await invoice.save();

    // Accounts Integration:
    // If transition is from unpaid -> paid, automatically log income
    if (previousStatus === 'unpaid' && status === 'paid') {
      const clientName = (invoice.clientId as any)?.companyName || 'Client';
      await AccountTransaction.create({
        type: 'income',
        amount: invoice.totalAmount,
        category: 'Invoices',
        description: `Payment received for Invoice ${invoice.invoiceNumber} (${clientName})`,
        date: new Date(),
        referenceInvoiceId: invoice._id,
      });
    }
    // If transition is from paid -> unpaid, automatically delete ledger reference
    else if (previousStatus === 'paid' && status === 'unpaid') {
      await AccountTransaction.deleteMany({ referenceInvoiceId: invoice._id });
    }

    return NextResponse.json(invoice);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update invoice' }, { status: 500 });
  }
}
