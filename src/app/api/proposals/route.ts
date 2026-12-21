import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/db';
import { mapProposal } from '@/lib/mappers';

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('proposals')
      .select('*, lead:leads(*), client:clients(*)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return Response.json((data || []).map((row) => mapProposal(row)));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch proposals' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();
    const {
      leadId,
      clientId,
      title,
      details,
      items,
      totalAmount,
      techStack,
      timeline,
      scopeOfWork,
      paymentTerms,
      currency,
      serviceId,
      projectChecklist,
    } = body;

    if ((!leadId && !clientId) || !title || !items || items.length === 0) {
      return Response.json(
        { error: 'Missing required proposal fields' },
        { status: 400 }
      );
    }

    const token = crypto.randomBytes(24).toString('hex');

    const { data: newProposal, error } = await supabase
      .from('proposals')
      .insert({
        lead_id: leadId || null,
        client_id: clientId || null,
        title,
        details: details || '',
        items,
        total_amount: totalAmount || 0,
        status: 'saved',
        currency: currency || 'USD',
        version: 'v1.0',
        token,
        tech_stack: techStack || [],
        timeline: timeline || [],
        scope_of_work: scopeOfWork || [],
        payment_terms: paymentTerms || [],
        service_id: serviceId || null,
        project_checklist: Array.isArray(projectChecklist) ? projectChecklist : [],
      })
      .select('*, lead:leads(*), client:clients(*)')
      .single();

    if (error) throw error;

    if (leadId) {
      await supabase
        .from('leads')
        .update({ status: 'proposal_preparation' })
        .eq('id', leadId)
        .in('status', ['prospect', 'lead', 'qualified_lead']);
    }

    return Response.json(mapProposal(newProposal), { status: 201 });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to create proposal' },
      { status: 500 }
    );
  }
}
