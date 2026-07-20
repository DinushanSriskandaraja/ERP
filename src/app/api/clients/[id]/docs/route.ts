import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Proposal from '@/models/Proposal';
import Invoice from '@/models/Invoice';
import Project from '@/models/Project';
import Client from '@/models/Client';
import Lead from '@/models/Lead';
import { connectToDatabase } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const client = await Client.findById(id).lean();
    if (!client) {
      return Response.json({ error: 'Client not found' }, { status: 404 });
    }

    const lead = client.leadId ? await Lead.findById(client.leadId).lean() : null;

    const [proposals, invoices, projects] = await Promise.all([
      Proposal.find({ clientId: id }).sort({ createdAt: -1 }).lean(),
      Invoice.find({ clientId: id }).sort({ createdAt: -1 }).lean(),
      Project.find({ clientId: id }).sort({ createdAt: -1 }).lean(),
    ]);

    // Format logs
    const logs = [];

    // Client Creation
    logs.push({
      _id: `client-created-${client._id}`,
      type: 'client_created',
      date: client.createdAt,
      title: 'Client Profile Created',
      description: `Client account for ${client.companyName} was created.`,
    });

    // Followups from lead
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
          date: p.updatedAt || p.createdAt, // Ideally there would be a signedAt date
          title: 'Proposal Accepted',
          description: `Proposal "${p.title}" was accepted.`,
        });
      }
    });

    // Invoices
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

    // Projects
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
    return Response.json({ error: error.message || 'Failed to fetch client docs' }, { status: 500 });
  }
}
