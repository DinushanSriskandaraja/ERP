import { getSupabaseAdmin } from '@/lib/db';
import {
  mapClient,
  mapCompanyProfile,
  mapInvoice,
  mapProposal,
} from '@/lib/mappers';
import { generateProposalPdf } from '@/lib/pdf';
import { sendProposalSignedCopy } from '@/lib/mail';
import { getNextInvoiceNumber } from '@/lib/invoiceHelper';
import { buildChecklistForProposal } from '@/lib/defaultServices';

type RouteParams = {
  params: Promise<{ token: string }>;
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { token } = await params;

    const { data: proposal, error } = await supabase
      .from('proposals')
      .select('*, lead:leads(*), client:clients(*)')
      .eq('token', token)
      .maybeSingle();

    if (error) throw error;
    if (!proposal) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    return Response.json(mapProposal(proposal));
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Failed to fetch proposal' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const supabase = getSupabaseAdmin();
    const { token } = await params;
    const body = await request.json();
    const { signatureName, signatureData, signatureEmail, signaturePhone } = body;

    if (!signatureName || !signatureData || !signatureEmail || !signaturePhone) {
      return Response.json(
        {
          error:
            'Signature name, canvas drawing, contact email, and phone number are required',
        },
        { status: 400 }
      );
    }

    const { data: proposalRow, error: proposalError } = await supabase
      .from('proposals')
      .select('*')
      .eq('token', token)
      .maybeSingle();

    if (proposalError) throw proposalError;
    if (!proposalRow) {
      return Response.json({ error: 'Proposal not found' }, { status: 404 });
    }

    if (proposalRow.status === 'completed') {
      return Response.json(
        { error: 'Proposal has already been signed and approved' },
        { status: 400 }
      );
    }

    let clientRow: any = null;

    if (proposalRow.client_id) {
      const { data: existingClient, error: clientErr } = await supabase
        .from('clients')
        .select('*')
        .eq('id', proposalRow.client_id)
        .maybeSingle();

      if (clientErr) throw clientErr;
      if (!existingClient) {
        return Response.json(
          { error: 'Associated Client not found' },
          { status: 404 }
        );
      }
      clientRow = existingClient;
    } else if (proposalRow.lead_id) {
      const { data: leadRow, error: leadErr } = await supabase
        .from('leads')
        .select('*')
        .eq('id', proposalRow.lead_id)
        .maybeSingle();

      if (leadErr) throw leadErr;
      if (!leadRow) {
        return Response.json(
          { error: 'Associated Lead not found' },
          { status: 404 }
        );
      }

      await supabase
        .from('leads')
        .update({ status: 'sale_win' })
        .eq('id', leadRow.id);

      const escapedEmail = String(signatureEmail)
        .trim()
        .toLowerCase()
        .replace(/[%_\\]/g, '\\$&');

      const { data: matchedClient } = await supabase
        .from('clients')
        .select('*')
        .ilike('email', escapedEmail)
        .limit(1)
        .maybeSingle();

      if (matchedClient) {
        clientRow = matchedClient;
      } else {
        const { data: createdClient, error: createClientErr } = await supabase
          .from('clients')
          .insert({
            company_name: leadRow.company,
            contact_name: signatureName,
            email: signatureEmail,
            phone: signaturePhone,
            lead_id: leadRow.id,
            address: '',
            links: [],
          })
          .select('*')
          .single();

        if (createClientErr) throw createClientErr;
        clientRow = createdClient;
      }
    } else {
      return Response.json(
        { error: 'Proposal is not associated with a lead or client' },
        { status: 400 }
      );
    }

    const signedAt = new Date().toISOString();
    const { data: updatedProposalRow, error: updatePropErr } = await supabase
      .from('proposals')
      .update({
        status: 'completed',
        signature_name: signatureName,
        signature_email: signatureEmail,
        signature_phone: signaturePhone,
        signature_data: signatureData,
        signed_at: signedAt,
        client_id: clientRow.id,
      })
      .eq('id', proposalRow.id)
      .select('*, lead:leads(*), client:clients(*)')
      .single();

    if (updatePropErr) throw updatePropErr;

    const proposal = mapProposal(updatedProposalRow)!;
    const client = mapClient(clientRow)!;

    let { data: profileRow } = await supabase
      .from('company_profiles')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!profileRow) {
      const { data: createdProfile } = await supabase
        .from('company_profiles')
        .insert({ company_name: 'Your Company Name' })
        .select('*')
        .single();
      profileRow = createdProfile;
    }

    const companyProfile = mapCompanyProfile(profileRow) || {
      companyName: 'Your Company Name',
      address: '',
      email: '',
      phone: '',
      website: '',
      taxNumber: '',
    };

    try {
      const pdfBuffer = await generateProposalPdf(proposal, companyProfile);
      await sendProposalSignedCopy(
        `${signatureEmail}, tribetek.pvt@gmail.com`,
        signatureName,
        proposal.title,
        pdfBuffer
      );
    } catch (err) {
      console.error('Failed to generate or mail signed proposal PDF:', err);
    }

    let lastInvoiceNumber: string | undefined =
      profileRow?.last_invoice_number || undefined;

    if (!lastInvoiceNumber) {
      const { data: lastInv } = await supabase
        .from('invoices')
        .select('invoice_number')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (lastInv) {
        lastInvoiceNumber = lastInv.invoice_number;
      }
    }

    const invoiceInserts: Record<string, any>[] = [];
    const paymentTerms = Array.isArray(proposal.paymentTerms)
      ? proposal.paymentTerms
      : [];

    if (paymentTerms.length > 0) {
      for (let i = 0; i < paymentTerms.length; i++) {
        const term = paymentTerms[i];
        const invoiceNumber = getNextInvoiceNumber(lastInvoiceNumber);
        lastInvoiceNumber = invoiceNumber;

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14 + i * 14);

        invoiceInserts.push({
          invoice_number: invoiceNumber,
          client_id: clientRow.id,
          proposal_id: proposalRow.id,
          issue_date: new Date().toISOString(),
          due_date: dueDate.toISOString(),
          items: [
            {
              description: `${term.milestone} (${term.percentage}% for ${proposal.title})`,
              quantity: 1,
              price: term.amount,
            },
          ],
          total_amount: term.amount,
          currency: proposal.currency || 'USD',
          status: 'unpaid',
        });
      }
    } else {
      const invoiceNumber = getNextInvoiceNumber(lastInvoiceNumber);
      lastInvoiceNumber = invoiceNumber;

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);

      invoiceInserts.push({
        invoice_number: invoiceNumber,
        client_id: clientRow.id,
        proposal_id: proposalRow.id,
        issue_date: new Date().toISOString(),
        due_date: dueDate.toISOString(),
        items: proposal.items,
        total_amount: proposal.totalAmount,
        currency: proposal.currency || 'USD',
        status: 'unpaid',
      });
    }

    const { data: createdInvoiceRows, error: invErr } = await supabase
      .from('invoices')
      .insert(invoiceInserts)
      .select('*');

    if (invErr) throw invErr;

    if (profileRow && lastInvoiceNumber) {
      await supabase
        .from('company_profiles')
        .update({ last_invoice_number: lastInvoiceNumber })
        .eq('id', profileRow.id);
    }

    const invoices = (createdInvoiceRows || []).map((row) => mapInvoice(row));

    // 5. Auto-create Default Project Checklist for the signed proposal
    try {
      let templateChecklist =
        Array.isArray(proposalRow.project_checklist) &&
        proposalRow.project_checklist.length > 0
          ? proposalRow.project_checklist
          : null;

      if (!templateChecklist && proposalRow.service_id) {
        const { data: svc } = await supabase
          .from('project_services')
          .select('default_checklist')
          .eq('id', proposalRow.service_id)
          .maybeSingle();
        if (
          svc &&
          Array.isArray(svc.default_checklist) &&
          svc.default_checklist.length > 0
        ) {
          templateChecklist = svc.default_checklist;
        }
      }

      const checklistItems = buildChecklistForProposal(
        {
          scopeOfWork: proposal.scopeOfWork,
          timeline: proposal.timeline,
        },
        templateChecklist
      );

      await supabase.from('proposal_checklists').upsert(
        {
          proposal_id: proposalRow.id,
          client_id: clientRow.id,
          service_id: proposalRow.service_id || null,
          title: proposal.title,
          items: checklistItems,
          status: 'in_progress',
        },
        { onConflict: 'proposal_id' }
      );
    } catch (checklistErr) {
      console.error('Failed to auto-create project checklist:', checklistErr);
    }

    return Response.json({
      message: 'Proposal signed and approved successfully',
      proposal,
      client,
      invoices,
    });
  } catch (error: any) {
    return Response.json(
      { error: error.message || 'Approval processing failed' },
      { status: 500 }
    );
  }
}
