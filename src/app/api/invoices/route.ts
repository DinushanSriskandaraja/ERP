import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Client from '@/models/Client';

export async function GET() {
  try {
    await connectToDatabase();
    // Populate client details to display invoice client name/company
    const invoices = await Invoice.find({})
      .populate('clientId')
      .populate('proposalId')
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json(invoices);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch invoices' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { clientId, proposalId, dueDate, items, totalAmount } = body;

    if (!clientId || !dueDate || !items || items.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const randomInvNum = Math.floor(100000 + Math.random() * 900000);
    const invoiceNumber = `INV-${randomInvNum}`;

    const newInvoice = await Invoice.create({
      invoiceNumber,
      clientId,
      proposalId: proposalId || undefined,
      issueDate: new Date(),
      dueDate: new Date(dueDate),
      items,
      totalAmount,
      status: 'unpaid',
    });

    return NextResponse.json(newInvoice, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create invoice' }, { status: 500 });
  }
}
