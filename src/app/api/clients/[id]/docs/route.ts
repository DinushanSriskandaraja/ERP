import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import {
  mapClient,
  mapInvoice,
  mapLead,
  mapProject,
  mapProposal,
} from '@/lib/mappers';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = getSupabaseAdmin();
    const { id } = await params;

    const { data: clientRow, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (clientError) throw clientError;
    if (!clientRow) {
      return Response.json({ error: 'Client not found' }, { status: 404 });
    }

    const leadPromise = clientRow.lead_id
      ? supabase
          .from('leads')
          .select('*')
          .eq('id', clientRow.lead_id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null });

    const [leadRes, proposalsRes, invoicesRes, projectsRes] = await Promise.all([
      leadPromise,
      supabase
        .from('proposals')
        .select('*')
        .eq('client_id', id)
        .order('created_at', { ascending: false }),
      supabase
        .from('invoices')
        .select('*')
        .eq('client_id', id)
        .order('created_at', { ascending: false }),
      supabase
        .from('projects')
        .select('*, project_employees(employee:employees(*))')
        .eq('client_id', id)
        .order('created_at', { ascending: false }),
    ]);

    if (leadRes.error) throw leadRes.error;
    if (proposalsRes.error) throw proposalsRes.error;
    if (invoicesRes.error) throw invoicesRes.error;
    if (projectsRes.error) throw projectsRes.error;

    const client = mapClient(clientRow)!;
    const lead = leadRes.data ? mapLead(leadRes.data) : null;
    const proposals = (proposalsRes.data || []).map((row) => mapProposal(row)!);
    const invoices = (invoicesRes.data || []).map((row) => mapInvoice(row)!);
    const projects = (projectsRes.data || []).map((row) => mapProject(row)!);

    const logs: any[] = [];

    logs.push({
      _id: `client-created-${client._id}`,
      type: 'client_created',
      date: client.createdAt,
      title: 'Client Profile Created',
      description: `Client account for ${client.companyName} was created.`,
    });

    if (lead && lead.followups) {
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

    invoices.forEach((i: any) => {
      logs.push({
        _id: `invoice-created-${i._id}`,
        type: 'invoice',
        date: i.createdAt || i.issueDate,
        title: 'Invoice Issued',
        description: `Invoice ${i.invoiceNumber} for ${i.totalAmount} was issued.`,
      });
      if (i.status === 'paid') {
        logs.push({
          _id: `invoice-paid-${i._id}`,
          type: 'invoice_paid',
          date: i.paymentDate || i.issueDate || i.createdAt,
          title: 'Invoice Paid',
          description: `Invoice ${i.invoiceNumber} was marked as paid.`,
        });
      }
    });

    projects.forEach((p: any) => {
      logs.push({
        _id: `project-created-${p._id}`,
        type: 'project',
        date: p.createdAt || p.startDate,
        title: 'Project Started',
        description: `Project "${p.name}" was started.`,
      });
    });

    logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return Response.json({
      client,
      lead,
      proposals,
      invoices,
      projects,
      logs,
    });
  } catch (error: any) {
    console.error('Error fetching client docs:', error);
    return Response.json(
      { error: error.message || 'Failed to fetch client docs' },
      { status: 500 }
    );
  }
}
