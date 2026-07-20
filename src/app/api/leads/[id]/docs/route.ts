import { NextRequest, NextResponse } from 'next/server';
import Proposal from '@/models/Proposal';
import Lead from '@/models/Lead';
import { connectToDatabase } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const lead = await Lead.findById(id).lean();
    if (!lead) {
      return Response.json({ error: 'Lead not found' }, { status: 404 });
    }

    const proposals = await Proposal.find({ leadId: id }).sort({ createdAt: -1 }).lean();

    // Format logs
    const logs = [];

    // Lead Creation
    logs.push({
      _id: `lead-created-${lead._id}`,
      type: 'lead_created',
      date: lead.createdAt,
      title: 'Lead Created',
      description: `Lead profile for ${lead.name} (${lead.company}) was created.`,
    });

    // Followups from lead
    if (lead.followups) {
      lead.followups.forEach((f: any) => {
        logs.push({
          _id: f._id || `followup-${f.date}`,
          type: 'followup',
          date: f.date,
          title: 'Follow-up Logged',
          description: f.note,
        });
      });
    }

    // Proposals
    proposals.forEach((p: any) => {
      logs.push({
        _id: `proposal-created-${p._id}`,
        type: 'proposal',
        date: p.createdAt,
        title: 'Proposal Created',
        description: `Proposal "${p.title}" was generated.`,
      });
      if (p.status === 'accepted' || p.status === 'signed') {
        logs.push({
          _id: `proposal-accepted-${p._id}`,
          type: 'proposal_accepted',
          date: p.updatedAt || p.createdAt,
          title: 'Proposal Accepted',
          description: `Proposal "${p.title}" was accepted.`,
        });
      }
    });

    logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return Response.json({
      lead,
      proposals,
      logs,
    });
  } catch (error: any) {
    console.error('Error fetching lead docs:', error);
    return Response.json({ error: error.message || 'Failed to fetch lead docs' }, { status: 500 });
  }
}
