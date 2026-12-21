import { getSupabaseAdmin } from '@/lib/db';
import { sendProposalEmail } from '@/lib/mail';

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const { proposalId } = body;

    if (!proposalId) {
      return Response.json({ error: 'Missing proposal ID' }, { status: 400 });
    }

    const { data: proposal, error } = await supabase
      .from('proposals')
      .select('*, lead:leads(*), client:clients(*)')
      .eq('id', proposalId)
      .maybeSingle();

    if (error) throw error;
    if (!proposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    let recipientEmail = '';
    let recipientName = '';

    if (proposal.client) {
      recipientEmail = proposal.client.email;
      recipientName = proposal.client.contact_name || 'Client';
    } else if (proposal.lead) {
      recipientEmail = proposal.lead.email;
      recipientName = proposal.lead.name || 'Lead';
    }

    if (!recipientEmail) {
      return Response.json(
        { error: 'Recipient email address not found on Lead or Client' },
        { status: 400 }
      );
    }

    const currency = proposal.currency || 'USD';
    const totalAmount = Number(proposal.total_amount || 0);
    const amountStr =
      currency === 'LKR'
        ? `Rs. ${totalAmount.toLocaleString('en-US')} LKR`
        : new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: ['USD', 'GBP', 'AUD'].includes(currency) ? currency : 'USD',
          }).format(totalAmount);

    const emailResult = await sendProposalEmail(
      recipientEmail,
      recipientName,
      proposal.title,
      amountStr,
      proposal.token
    );

    if (!emailResult) {
      return Response.json(
        { error: 'Failed to dispatch email' },
        { status: 500 }
      );
    }

    if (proposal.status === 'saved') {
      await supabase
        .from('proposals')
        .update({ status: 'shared' })
        .eq('id', proposal.id);
    }

    if (proposal.lead_id) {
      await supabase
        .from('leads')
        .update({ status: 'proposal_sent' })
        .eq('id', proposal.lead_id)
        .neq('status', 'sale_win');
    }

    return Response.json({
      success: true,
      message: 'Proposal email dispatched successfully',
    });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to send proposal email' },
      { status: 500 }
    );
  }
}
