import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Lead from '@/models/Lead';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const lead = await Lead.findById(id).lean();
    if (!lead) {
      return Response.json({ error: 'Lead not found' }, { status: 404 });
    }
    return Response.json(lead);
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to fetch lead' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const { status, notes, followupNote, name, company, email, phone, links } = body;

    const lead = await Lead.findById(id);
    if (!lead) {
      return Response.json({ error: 'Lead not found' }, { status: 404 });
    }

    if (name) lead.name = name;
    if (company) lead.company = company;
    if (email) lead.email = email;
    if (phone) lead.phone = phone;
    if (status) lead.status = status;
    if (notes !== undefined) lead.notes = notes;
    if (links !== undefined) {
      if (Array.isArray(links) && links.length > 5) {
        return Response.json({ error: 'A maximum of 5 links are allowed' }, { status: 400 });
      }
      lead.links = links;
    }

    // Log followup if provided
    if (followupNote) {
      lead.followups.push({
        date: new Date(),
        note: followupNote,
      });
      // automatically update lead status to contacted if it was new
      if (lead.status === 'new') {
        lead.status = 'contacted';
      }
    }

    await lead.save();
    return Response.json(lead);
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to update lead' }, { status: 500 });
  }
}
