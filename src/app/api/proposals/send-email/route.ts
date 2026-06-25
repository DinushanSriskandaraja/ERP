import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Proposal from '@/models/Proposal';
import Lead from '@/models/Lead';
import Client from '@/models/Client';
import { sendProposalEmail } from '@/lib/mail';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { proposalId } = body;

    if (!proposalId) {
      return NextResponse.json({ error: 'Missing proposal ID' }, { status: 400 });
    }

    const proposal = await Proposal.findById(proposalId)
      .populate('leadId')
      .populate('clientId');

    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }

    let recipientEmail = '';
    let recipientName = '';

    if (proposal.clientId) {
      const client = proposal.clientId as any;
      recipientEmail = client.email;
      recipientName = client.contactName || 'Client';
    } else if (proposal.leadId) {
      const lead = proposal.leadId as any;
      recipientEmail = lead.email;
      recipientName = lead.name || 'Lead';
    }

    if (!recipientEmail) {
      return NextResponse.json({ error: 'Recipient email address not found on Lead or Client' }, { status: 400 });
    }

    // Format currency string
    const currency = proposal.currency || 'USD';
    const amountStr = currency === 'LKR'
      ? `Rs. ${proposal.totalAmount.toLocaleString('en-US')} LKR`
      : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(proposal.totalAmount);

    // Send email
    const emailResult = await sendProposalEmail(
      recipientEmail,
      recipientName,
      proposal.title,
      amountStr,
      proposal.token
    );

    if (!emailResult) {
      return NextResponse.json({ error: 'Failed to dispatch email' }, { status: 500 });
    }

    // Update status if it was 'saved'
    if (proposal.status === 'saved') {
      proposal.status = 'shared';
      await proposal.save();
    }

    // Update lead status to proposal_sent if associated with a lead
    if (proposal.leadId) {
      await Lead.findByIdAndUpdate(proposal.leadId._id, { status: 'proposal_sent' });
    }

    return NextResponse.json({ success: true, message: 'Proposal email dispatched successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to send proposal email' }, { status: 500 });
  }
}
