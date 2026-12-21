import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { mapLead, mapProposal } from '@/lib/mappers';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data: leadRow, error: leadError } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (leadError) throw leadError;
    if (!leadRow) {
      return Response.json({ error: 'Lead not found' }, { status: 404 });
    }

    const { data: proposalRows, error: proposalsError } = await supabase
      .from('proposals')
      .select('*')
      .eq('lead_id', id)
      .order('created_at', { ascending: false });

    if (proposalsError) throw proposalsError;

    const lead = mapLead(leadRow)!;
    const proposals = (proposalRows || []).map((row) => mapProposal(row)!);

    const logs: any[] = [];

    logs.push({
      _id: `lead-created-${lead._id}`,
      type: 'lead_created',
      date: lead.createdAt,
      title: 'Lead Created',
      description: `Lead profile for ${lead.name} (${lead.company}) was created.`,
    });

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

    proposals.forEach((p: any) => {
      logs.push({
        _id: `proposal-created-${p._id}`,
        type: 'proposal',
        date: p.createdAt,
        title: 'Proposal Created',
        description: `Proposal "${p.title}" was generated.`,
      });
      if (p.status === 'completed' || p.status === 'accepted' || p.status === 'signed') {
        logs.push({
          _id: `proposal-accepted-${p._id}`,
          type: 'proposal_accepted',
          date: p.signedAt || p.updatedAt || p.createdAt,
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
    return Response.json(
      { error: error.message || 'Failed to fetch lead docs' },
      { status: 500 }
    );
  }
}
