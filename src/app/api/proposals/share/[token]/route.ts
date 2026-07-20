import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Proposal from '@/models/Proposal';
import Lead from '@/models/Lead';
import Client from '@/models/Client';
import Invoice from '@/models/Invoice';
import CompanyProfile from '@/models/CompanyProfile';
import { generateProposalPdf } from '@/lib/pdf';
import { sendProposalSignedCopy } from '@/lib/mail';
import { getNextInvoiceNumber } from '@/lib/invoiceHelper';


type RouteParams = {
  params: Promise<{ token: string }>;
};

// GET: Fetch proposal details by token (public portal)
export async function GET(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { token } = await params;

    const proposal = await Proposal.findOne({ token }).populate('leadId').populate('clientId').lean();
    if (!proposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    return Response.json(proposal);
  } catch (error: any) {
    return Response.json({ error: error.message || 'Failed to fetch proposal' }, { status: 500 });
  }
}

// POST: Client approves and signs the proposal
export async function POST(request: Request, { params }: RouteParams) {
  try {
    await connectToDatabase();
    const { token } = await params;
    const body = await request.json();
    const { signatureName, signatureData, signatureEmail, signaturePhone } = body;

    if (!signatureName || !signatureData || !signatureEmail || !signaturePhone) {
      return Response.json({ error: 'Signature name, canvas drawing, contact email, and phone number are required' }, { status: 400 });
    }

    // 1. Find the proposal
    const proposal = await Proposal.findOne({ token });
    if (!proposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    if (proposal.status === 'completed') {
      return Response.json({ error: 'Proposal has already been signed and approved' }, { status: 400 });
    }

    // 2. Find and update Lead or Client
    let client;
    if (proposal.clientId) {
      client = await Client.findById(proposal.clientId);
      if (!client) {
        return Response.json({ error: 'Associated Client not found' }, { status: 404 });
      }
    } else if (proposal.leadId) {
      const lead = await Lead.findById(proposal.leadId);
      if (!lead) {
        return Response.json({ error: 'Associated Lead not found' }, { status: 404 });
      }

      // Update Lead Status
      lead.status = 'converted';
      await lead.save();

      // Find or create Client profile
      client = await Client.findOne({ email: signatureEmail });
      if (!client) {
        client = await Client.create({
          companyName: lead.company,
          contactName: signatureName,
          email: signatureEmail,
          phone: signaturePhone,
          leadId: lead._id,
          address: '', // To be filled later
        });
      }
    } else {
      return Response.json({ error: 'Proposal is not associated with a lead or client' }, { status: 400 });
    }

    // Update Proposal Status
    proposal.status = 'completed';
    proposal.signatureName = signatureName;
    proposal.signatureEmail = signatureEmail;
    proposal.signaturePhone = signaturePhone;
    proposal.signatureData = signatureData;
    proposal.signedAt = new Date();
    if (client) {
      proposal.clientId = client._id as any;
    }
    await proposal.save();

    // 3. Generate PDF Copy of the signed proposal & email it to the client
    let companyProfile = await CompanyProfile.findOne({});
    if (!companyProfile) {
      companyProfile = await CompanyProfile.create({});
    }

    try {
      
      const pdfBuffer = await generateProposalPdf(proposal, companyProfile);
      
      // Send contract copy to both client email and company's internal archive email
      await sendProposalSignedCopy(
        `${signatureEmail}, tribetek.pvt@gmail.com`,
        signatureName,
        proposal.title,
        pdfBuffer
      );
    } catch (err) {
      console.error('Failed to generate or mail signed proposal PDF:', err);
    }

    // 4. Issue Invoice(s) automatically
    const invoices = [];
    let lastInvoiceNumber = companyProfile.lastInvoiceNumber || undefined;

    if (!lastInvoiceNumber) {
      const lastInvoice = await Invoice.findOne().sort({ createdAt: -1 });
      if (lastInvoice) {
        lastInvoiceNumber = lastInvoice.invoiceNumber;
      }
    }

    if (proposal.paymentTerms && proposal.paymentTerms.length > 0) {
      for (let i = 0; i < proposal.paymentTerms.length; i++) {
        const term = proposal.paymentTerms[i];
        const invoiceNumber = getNextInvoiceNumber(lastInvoiceNumber);
        lastInvoiceNumber = invoiceNumber; // Update for next iteration

        const dueDate = new Date();
        // Stagger due dates: 14 days + 14 days per milestone
        dueDate.setDate(dueDate.getDate() + 14 + (i * 14));

        const milestoneInvoice = await Invoice.create({
          invoiceNumber,
          clientId: client._id,
          proposalId: proposal._id,
          issueDate: new Date(),
          dueDate,
          items: [{
            description: `${term.milestone} (${term.percentage}% for ${proposal.title})`,
            quantity: 1,
            price: term.amount,
          }],
          totalAmount: term.amount,
          currency: proposal.currency || 'USD',
          status: 'unpaid',
        });
        invoices.push(milestoneInvoice);
      }
    } else {
      const invoiceNumber = getNextInvoiceNumber(lastInvoiceNumber);
      lastInvoiceNumber = invoiceNumber;
      
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14); // 14-day payment term

      const invoice = await Invoice.create({
        invoiceNumber,
        clientId: client._id,
        proposalId: proposal._id,
        issueDate: new Date(),
        dueDate,
        items: proposal.items,
        totalAmount: proposal.totalAmount,
        currency: proposal.currency || 'USD',
        status: 'unpaid',
      });
      invoices.push(invoice);
    }

    if (companyProfile) {
      companyProfile.lastInvoiceNumber = lastInvoiceNumber;
      await companyProfile.save();
    }

    return Response.json({
      message: 'Proposal signed and approved successfully',
      proposal,
      client,
      invoices,
    });
  } catch (error: any) {
    return Response.json({ error: error.message || 'Approval processing failed' }, { status: 500 });
  }
}
