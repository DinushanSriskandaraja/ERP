import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Client from '@/models/Client';
import CompanyProfile from '@/models/CompanyProfile';
import { getNextInvoiceNumber } from '@/lib/invoiceHelper';


export async function GET() {
  try {
    await connectToDatabase();
    // Populate client details to display invoice client name/company
    const invoices = await Invoice.find({})
      .populate('clientId')
      .populate('proposalId')
      .sort({ createdAt: -1 })
      .lean();
    return Response.json(invoices);
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to fetch invoices' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { clientId, proposalId, dueDate, items, totalAmount, currency } = body;

    if (!clientId || !dueDate || !items || items.length === 0) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const profile = await CompanyProfile.findOne({});
    let lastInvoiceNumber = profile?.lastInvoiceNumber || undefined;

    // If there is no lastInvoiceNumber in profile, check if there are any invoices in DB
    if (!lastInvoiceNumber) {
      const lastInvoice = await Invoice.findOne().sort({ createdAt: -1 });
      if (lastInvoice) {
        lastInvoiceNumber = lastInvoice.invoiceNumber;
      }
    }

    const invoiceNumber = getNextInvoiceNumber(lastInvoiceNumber);

    const newInvoice = await Invoice.create({
      invoiceNumber,
      clientId,
      proposalId: proposalId || undefined,
      issueDate: new Date(),
      dueDate: new Date(dueDate),
      items,
      totalAmount,
      currency: currency || 'USD',
      status: 'unpaid',
    });

    if (profile) {
      profile.lastInvoiceNumber = invoiceNumber;
      await profile.save();
    }

    return Response.json(newInvoice, { status: 201 });
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to create invoice' }, { status: 500 });
  }
}
