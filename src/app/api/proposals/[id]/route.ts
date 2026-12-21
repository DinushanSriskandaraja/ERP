import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/db';
import { mapProposal } from '@/lib/mappers';

type RouteParams = {
  params: Promise<{ id: string }>;
};

function incrementVersion(curr: string = 'v1.0'): string {
  const match = curr.match(/^v(\d+)\.(\d+)$/);
  if (match) {
    const major = parseInt(match[1], 10);
    const minor = parseInt(match[2], 10) + 1;
    return `v${major}.${minor}`;
  }
  return 'v1.1';
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;
    const body = await request.json();

    const { data: proposal, error: fetchError } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!proposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    if (proposal.status === 'completed') {
      return Response.json(
        {
          error:
            'This proposal has already been completed/signed and cannot be edited.',
        },
        { status: 400 }
      );
    }

    const {
      leadId,
      clientId,
      title,
      details,
      items,
      totalAmount,
      currency,
      techStack,
      timeline,
      scopeOfWork,
      paymentTerms,
      serviceId,
      projectChecklist,
      versionize,
    } = body;

    if (versionize) {
      const newVersion = incrementVersion(proposal.version);
      const token = crypto.randomBytes(24).toString('hex');

      const { data: versionedProposal, error: createError } = await supabase
        .from('proposals')
        .insert({
          lead_id: leadId !== undefined ? leadId || null : proposal.lead_id,
          client_id:
            clientId !== undefined ? clientId || null : proposal.client_id,
          title: title !== undefined ? title : proposal.title,
          details: details !== undefined ? details : proposal.details,
          items: items !== undefined ? items : proposal.items,
          total_amount:
            totalAmount !== undefined ? totalAmount : proposal.total_amount,
          status: 'saved',
          currency: currency !== undefined ? currency : proposal.currency,
          version: newVersion,
          token,
          tech_stack:
            techStack !== undefined ? techStack : proposal.tech_stack,
          timeline: timeline !== undefined ? timeline : proposal.timeline,
          scope_of_work:
            scopeOfWork !== undefined ? scopeOfWork : proposal.scope_of_work,
          payment_terms:
            paymentTerms !== undefined ? paymentTerms : proposal.payment_terms,
          service_id:
            serviceId !== undefined ? serviceId || null : proposal.service_id,
          project_checklist:
            projectChecklist !== undefined
              ? projectChecklist
              : proposal.project_checklist,
        })
        .select('*, lead:leads(*), client:clients(*)')
        .single();

      if (createError) throw createError;
      return Response.json(mapProposal(versionedProposal), { status: 201 });
    }

    const updates: Record<string, any> = {};
    if (leadId !== undefined) updates.lead_id = leadId || null;
    if (clientId !== undefined) updates.client_id = clientId || null;
    if (title !== undefined) updates.title = title;
    if (details !== undefined) updates.details = details;
    if (items !== undefined) updates.items = items;
    if (totalAmount !== undefined) updates.total_amount = totalAmount;
    if (currency !== undefined) updates.currency = currency;
    if (techStack !== undefined) updates.tech_stack = techStack;
    if (timeline !== undefined) updates.timeline = timeline;
    if (scopeOfWork !== undefined) updates.scope_of_work = scopeOfWork;
    if (paymentTerms !== undefined) updates.payment_terms = paymentTerms;
    if (serviceId !== undefined) updates.service_id = serviceId || null;
    if (projectChecklist !== undefined) updates.project_checklist = projectChecklist;

    const { data: updated, error: updateError } = await supabase
      .from('proposals')
      .update(updates)
      .eq('id', id)
      .select('*, lead:leads(*), client:clients(*)')
      .single();

    if (updateError) throw updateError;
    return Response.json(mapProposal(updated));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to update proposal' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data: proposal, error: fetchError } = await supabase
      .from('proposals')
      .select('id, status')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!proposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    if (proposal.status === 'completed') {
      return Response.json(
        {
          error:
            'This proposal has already been completed/signed and cannot be deleted.',
        },
        { status: 400 }
      );
    }

    const { error: deleteError } = await supabase
      .from('proposals')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    return Response.json({ message: 'Proposal deleted successfully' });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to delete proposal' },
      { status: 500 }
    );
  }
}
