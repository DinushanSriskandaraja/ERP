import PDFDocument from 'pdfkit';
import path from 'path';
import fs from 'fs';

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
          const currencySym = proposal.currency === 'LKR' ? 'Rs. ' : '$';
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

      const currSym = proposal.currency === 'LKR' ? 'Rs. ' : '$';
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
