import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Lead from '@/models/Lead';

export async function GET() {
  try {
    await connectToDatabase();
    const leads = await Lead.find({}).sort({ createdAt: -1 }).lean();
    return Response.json(leads);
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to fetch leads' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    
    const { name, company, email, phone, notes } = body;
    if (!name || !company || !email || !phone) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newLead = await Lead.create({
      name,
      company,
      email,
      phone,
      notes: notes || '',
      status: 'new',
      followups: [],
    });

    return Response.json(newLead, { status: 201 });
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to create lead' }, { status: 500 });
  }
}
