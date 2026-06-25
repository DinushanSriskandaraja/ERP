import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Proposal from '@/models/Proposal';
import crypto from 'crypto';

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

// PUT: Edit proposal or save as new version
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();

    const proposal = await Proposal.findById(id);
    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }

    if (proposal.status === 'completed') {
      return NextResponse.json(
        { error: 'This proposal has already been completed/signed and cannot be edited.' },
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
      versionize,
    } = body;

    if (versionize) {
      // Create as a new version
      const newVersion = incrementVersion(proposal.version);
      const token = crypto.randomBytes(24).toString('hex');

      const versionedProposal = await Proposal.create({
        leadId: leadId !== undefined ? leadId : proposal.leadId,
        clientId: clientId !== undefined ? clientId : proposal.clientId,
        title: title !== undefined ? title : proposal.title,
        details: details !== undefined ? details : proposal.details,
        items: items !== undefined ? items : proposal.items,
        totalAmount: totalAmount !== undefined ? totalAmount : proposal.totalAmount,
        status: 'saved', // New version starts as saved/draft
        currency: currency !== undefined ? currency : proposal.currency,
        version: newVersion,
        token,
        techStack: techStack !== undefined ? techStack : proposal.techStack,
        timeline: timeline !== undefined ? timeline : proposal.timeline,
        scopeOfWork: scopeOfWork !== undefined ? scopeOfWork : proposal.scopeOfWork,
        paymentTerms: paymentTerms !== undefined ? paymentTerms : proposal.paymentTerms,
      });

      return NextResponse.json(versionedProposal, { status: 201 });
    } else {
      // Overwrite/update the current proposal
      if (leadId !== undefined) proposal.leadId = leadId || undefined;
      if (clientId !== undefined) proposal.clientId = clientId || undefined;
      if (title !== undefined) proposal.title = title;
      if (details !== undefined) proposal.details = details;
      if (items !== undefined) proposal.items = items;
      if (totalAmount !== undefined) proposal.totalAmount = totalAmount;
      if (currency !== undefined) proposal.currency = currency;
      if (techStack !== undefined) proposal.techStack = techStack;
      if (timeline !== undefined) proposal.timeline = timeline;
      if (scopeOfWork !== undefined) proposal.scopeOfWork = scopeOfWork;
      if (paymentTerms !== undefined) proposal.paymentTerms = paymentTerms;

      await proposal.save();
      return NextResponse.json(proposal);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update proposal' }, { status: 500 });
  }
}

// DELETE: Remove proposal
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const proposal = await Proposal.findById(id);
    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }

    if (proposal.status === 'completed') {
      return NextResponse.json(
        { error: 'This proposal has already been completed/signed and cannot be deleted.' },
        { status: 400 }
      );
    }

    await Proposal.findByIdAndDelete(id);
    return NextResponse.json({ message: 'Proposal deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete proposal' }, { status: 500 });
  }
}
