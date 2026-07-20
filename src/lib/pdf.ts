import PDFDocument from 'pdfkit';
import path from 'path';
import fs from 'fs';

function getCurrencySymbol(currency: string = 'USD'): string {
  switch (currency) {
    case 'LKR': return 'Rs. ';
    case 'GBP': return '£';
    case 'AUD': return 'A$';
    case 'USD':
    default:
      return '$';
  }
}

/**
 * Generate a beautifully formatted signed Proposal PDF as a binary Buffer
 */
export function generateProposalPdf(proposal: any, companyProfile: any): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      // Draw Company Logo if it exists
      const logoPath = path.join(process.cwd(), 'asstes', 'logo.png');
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 50, 40, { width: 110 });
      }

      // Draw Company details (dynamic settings)
      doc
        .font('Helvetica')
        .fillColor('#0f172a')
        .fontSize(20)
        .text(companyProfile.companyName, 200, 40, { align: 'right' })
        .fontSize(9)
        .fillColor('#64748b')
        .text(companyProfile.address, 200, 65, { align: 'right' })
        .text(`Email: ${companyProfile.email} | Phone: ${companyProfile.phone}`, 200, 80, { align: 'right' })
        .text(`Web: ${companyProfile.website} | Reg No: ${companyProfile.taxNumber}`, 200, 95, { align: 'right' });

      // Horizontal separator line
      doc.moveTo(50, 120).lineTo(545, 120).strokeColor('#e2e8f0').lineWidth(1).stroke();

      // Title & Overview Section
      doc
        .fillColor('#ea580c')
        .font('Helvetica-Bold')
        .fontSize(16)
        .text('PROJECT PROPOSAL', 50, 140)
        .fillColor('#0f172a')
        .fontSize(12)
        .text(`Title: ${proposal.title}`, 50, 165)
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#475569')
        .text(`Status: ${proposal.status.toUpperCase()}`, 50, 185)
        .text(`Created Date: ${new Date(proposal.createdAt).toLocaleDateString()}`, 50, 200)
        .text(`Signed Date: ${proposal.signedAt ? new Date(proposal.signedAt).toLocaleDateString() : 'N/A'}`, 50, 215);

      // Resolve recipient details
      const recipientName = proposal.clientId ? proposal.clientId.contactName : (proposal.leadId ? proposal.leadId.name : 'Client');
      const recipientCompany = proposal.clientId ? proposal.clientId.companyName : (proposal.leadId ? proposal.leadId.company : 'Company');
      doc
        .fillColor('#0f172a')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('PREPARED FOR:', 350, 140)
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#475569')
        .text(recipientName, 350, 160)
        .text(recipientCompany, 350, 175)
        .text(proposal.signatureEmail || '', 350, 190)
        .text(proposal.signaturePhone || '', 350, 205);

      doc.moveTo(50, 235).lineTo(545, 235).strokeColor('#e2e8f0').lineWidth(0.5).stroke();

      // Project Overview Description
      doc
        .fillColor('#ea580c')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('Project Overview', 50, 250)
        .fillColor('#334155')
        .font('Helvetica')
        .fontSize(9)
        .text(proposal.details || 'No details provided.', 50, 270, { width: 495, align: 'justify', lineGap: 3 });

      let currentY = doc.y + 20;

      // Scope of Work deliverables
      if (proposal.scopeOfWork && proposal.scopeOfWork.length > 0) {
        doc
          .fillColor('#ea580c')
          .font('Helvetica-Bold')
          .fontSize(12)
          .text('Scope of Work & Deliverables', 50, currentY);
        currentY += 20;
        doc.font('Helvetica');
        proposal.scopeOfWork.forEach((scope: string) => {
          doc
            .fillColor('#334155')
            .fontSize(9)
            .text(`• ${scope}`, 60, currentY, { width: 485 });
          currentY = doc.y + 4;
        });
        currentY += 10;
      }

      // Timeline phases
      if (proposal.timeline && proposal.timeline.length > 0) {
        if (currentY > 650) {
          doc.addPage();
          currentY = 50;
        }
        doc
          .fillColor('#ea580c')
          .font('Helvetica-Bold')
          .fontSize(12)
          .text('Timeline & Phases', 50, currentY);
        currentY += 20;
        proposal.timeline.forEach((phase: any) => {
          doc
            .fillColor('#0f172a')
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(`${phase.phase}: `, 60, currentY, { continued: true })
            .fillColor('#475569')
            .font('Helvetica')
            .text(phase.duration);
          currentY = doc.y + 4;
        });
        currentY += 10;
      }

      // Payment Terms / Milestones
      if (proposal.paymentTerms && proposal.paymentTerms.length > 0) {
        if (currentY > 650) {
          doc.addPage();
          currentY = 50;
        }
        doc
          .fillColor('#ea580c')
          .font('Helvetica-Bold')
          .fontSize(12)
          .text('Payment Milestones', 50, currentY);
        currentY += 20;
        proposal.paymentTerms.forEach((term: any) => {
          const currencySym = getCurrencySymbol(proposal.currency);
          const formattedAmt = term.amount.toLocaleString();
          doc
            .fillColor('#0f172a')
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(`${term.milestone} (${term.percentage}%): `, 60, currentY, { continued: true })
            .fillColor('#475569')
            .font('Helvetica')
            .text(`${currencySym}${formattedAmt}`);
          currentY = doc.y + 4;
        });
        currentY += 15;
      }

      // Budget Total Box
      if (currentY > 620) {
        doc.addPage();
        currentY = 50;
      }
      doc.moveTo(50, currentY).lineTo(545, currentY).strokeColor('#ea580c').lineWidth(1.5).stroke();
      currentY += 10;

      const currSym = getCurrencySymbol(proposal.currency);
      const totalStr = `${currSym}${proposal.totalAmount.toLocaleString()}`;
      doc
        .fillColor('#ea580c')
        .font('Helvetica-Bold')
        .fontSize(14)
        .text(`Total Project Budget: ${totalStr}`, 50, currentY, { align: 'right' });
      currentY += 25;

      // Acceptance / Signatures block
      if (currentY > 580) {
        doc.addPage();
        currentY = 50;
      }

      doc.moveTo(50, currentY).lineTo(545, currentY).strokeColor('#e2e8f0').lineWidth(0.5).stroke();
      currentY += 20;

      // Contractor approval placeholder
      doc
        .fillColor('#0f172a')
        .font('Helvetica-Bold')
        .fontSize(11)
        .text('Prepared & Approved By:', 50, currentY)
        .fontSize(9)
        .fillColor('#475569')
        .font('Helvetica')
        .text(companyProfile.companyName, 50, currentY + 20)
        .text(`Authorized Date: ${new Date(proposal.createdAt).toLocaleDateString()}`, 50, currentY + 35);

      // Client drawing signature acceptance
      if (proposal.signatureName && proposal.signatureData) {
        doc
          .fillColor('#0f172a')
          .font('Helvetica-Bold')
          .fontSize(11)
          .text('Client Acceptance Signature:', 300, currentY)
          .fontSize(9)
          .fillColor('#475569')
          .font('Helvetica')
          .text(`Name: ${proposal.signatureName}`, 300, currentY + 20)
          .text(`Date: ${new Date(proposal.signedAt).toLocaleDateString()}`, 300, currentY + 35);

        try {
          const base64Data = proposal.signatureData.split(',')[1];
          if (base64Data) {
            const sigBuffer = Buffer.from(base64Data, 'base64');
            doc.image(sigBuffer, 300, currentY + 50, { width: 145, height: 45 });
          }
        } catch (err) {
          console.error('Failed to embed signature canvas image in PDF:', err);
        }
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

export function generateInvoicePdf(invoice: any, client: any, companyProfile: any = {}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      const logoPath = path.join(process.cwd(), 'public', 'logo.png');
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 50, 40, { width: 60 });
      }

      doc
        .font('Helvetica-Bold')
        .fontSize(20)
        .fillColor('#0f172a')
        .text(companyProfile?.companyName || 'Company Name', 120, 45)
        .fontSize(9)
        .fillColor('#64748b')
        .font('Helvetica')
        .text(companyProfile?.email || '', 120, 68);

      doc
        .font('Helvetica-Bold')
        .fillColor('#ea580c')
        .fontSize(28)
        .text('INVOICE', 400, 40, { align: 'right' })
        .fontSize(12)
        .fillColor('#0f172a')
        .text(`#${invoice.invoiceNumber}`, 400, 70, { align: 'right' });

      doc.moveTo(50, 110).lineTo(545, 110).strokeColor('#e2e8f0').lineWidth(1).stroke();

      // Billed To
      doc
        .fontSize(10)
        .fillColor('#94a3b8')
        .font('Helvetica-Bold')
        .text('BILLED TO:', 50, 130)
        .fillColor('#0f172a')
        .fontSize(12)
        .text(client.companyName || 'Company', 50, 145)
        .fontSize(10)
        .fillColor('#475569')
        .font('Helvetica')
        .text(client.contactName || '', 50, 160)
        .text(client.address || '', 50, 175)
        .text(client.email || '', 50, 190);

      // Meta
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#94a3b8')
        .text('ISSUE DATE:', 350, 130)
        .fillColor('#0f172a')
        .font('Helvetica')
        .text(new Date(invoice.issueDate).toLocaleDateString(), 350, 145)
        .font('Helvetica-Bold')
        .fillColor('#94a3b8')
        .text('DUE DATE:', 450, 130)
        .fillColor('#0f172a')
        .font('Helvetica')
        .text(new Date(invoice.dueDate).toLocaleDateString(), 450, 145);

      if (invoice.status === 'paid') {
         doc
           .font('Helvetica-Bold')
           .fillColor('#10b981')
           .fontSize(30)
           .text('PAID', 400, 175, { align: 'center' });
      }

      doc.moveTo(50, 220).lineTo(545, 220).strokeColor('#e2e8f0').lineWidth(1).stroke();

      // Items Table Header
      let currentY = 240;
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#94a3b8')
        .text('DESCRIPTION', 50, currentY)
        .text('QTY', 350, currentY)
        .text('PRICE', 420, currentY)
        .text('TOTAL', 500, currentY);

      currentY += 15;
      doc.moveTo(50, currentY).lineTo(545, currentY).strokeColor('#e2e8f0').lineWidth(1).stroke();
      currentY += 15;

      // Items
      doc.font('Helvetica').fillColor('#0f172a').fontSize(10);
      const invCurrSym = getCurrencySymbol(invoice.currency);
      invoice.items.forEach((item: any) => {
        const itemTotal = item.quantity * item.price;
        doc
          .text(item.description, 50, currentY, { width: 280 })
          .text(item.quantity.toString(), 350, currentY)
          .text(`${invCurrSym}${item.price.toLocaleString()}`, 420, currentY)
          .text(`${invCurrSym}${itemTotal.toLocaleString()}`, 500, currentY);
        currentY += 20;
      });

      doc.moveTo(350, currentY).lineTo(545, currentY).strokeColor('#e2e8f0').lineWidth(1).stroke();
      currentY += 15;

      // Total
      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('TOTAL DUE:', 350, currentY)
        .fillColor('#ea580c')
        .text(`${invCurrSym}${invoice.totalAmount.toLocaleString()}`, 460, currentY);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
