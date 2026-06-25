import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Client from '@/models/Client';
import Lead from '@/models/Lead';

export async function GET() {
  try {
    await connectToDatabase();
    // Populate the origin lead details for CRM auditability
    const clients = await Client.find({}).populate('leadId').sort({ createdAt: -1 }).lean();
    return NextResponse.json(clients);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch clients' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { companyName, contactName, email, phone, address, leadId } = body;

    if (!companyName || !contactName || !email || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newClient = await Client.create({
      companyName,
      contactName,
      email,
      phone,
      address: address || '',
      leadId: leadId || undefined,
    });

    if (leadId) {
      await Lead.findByIdAndUpdate(leadId, { status: 'converted' });
    }

    return NextResponse.json(newClient, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create client' }, { status: 500 });
  }
}
