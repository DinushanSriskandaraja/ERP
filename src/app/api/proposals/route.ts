import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Proposal from '@/models/Proposal';
import Lead from '@/models/Lead';
import crypto from 'crypto';

export async function GET() {
  try {
    await connectToDatabase();
    const proposals = await Proposal.find({}).populate('leadId').populate('clientId').sort({ createdAt: -1 }).lean();
    return NextResponse.json(proposals);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch proposals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { leadId, clientId, title, details, items, totalAmount, techStack, timeline, scopeOfWork, paymentTerms, currency } = body;

    if ((!leadId && !clientId) || !title || !items || items.length === 0) {
      return NextResponse.json({ error: 'Missing required proposal fields' }, { status: 400 });
    }

    // Generate unique token for sharing
    const token = crypto.randomBytes(24).toString('hex');

    const newProposal = await Proposal.create({
      leadId: leadId || undefined,
      clientId: clientId || undefined,
      title,
      details: details || '',
      items,
      totalAmount: totalAmount || 0,
      status: 'saved',
      currency: currency || 'USD',
      version: 'v1.0',
      token,
      techStack: techStack || [],
      timeline: timeline || [],
      scopeOfWork: scopeOfWork || [],
      paymentTerms: paymentTerms || [],
    });

    // Update lead status to proposal_sent if it's associated with a lead
    if (leadId) {
      await Lead.findByIdAndUpdate(leadId, { status: 'proposal_sent' });
    }

    return NextResponse.json(newProposal, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create proposal' }, { status: 500 });
  }
}
