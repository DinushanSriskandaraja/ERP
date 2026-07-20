import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProposalItem {
  description: string;
  quantity: number;
  price: number;
}

export interface IProposal extends Document {
  leadId?: mongoose.Types.ObjectId;
  clientId?: mongoose.Types.ObjectId;
  title: string;
  details: string;
  items: IProposalItem[];
  totalAmount: number;
  status: 'saved' | 'shared' | 'completed' | 'declined';
  currency: 'USD' | 'LKR' | 'GBP' | 'AUD';
  version: string;
  token: string;
  signatureName?: string;
  signatureEmail?: string;
  signaturePhone?: string;
  signatureData?: string; // base64 canvas drawing
  signedAt?: Date;
  techStack: string[];
  timeline: { phase: string; duration: string }[];
  scopeOfWork: string[];
  paymentTerms: { milestone: string; percentage: number; amount: number }[];
  createdAt: Date;
}

const ProposalItemSchema = new Schema<IProposalItem>({
  description: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true, default: 0 },
});

const TimelineSchema = new Schema({
  phase: { type: String, required: true },
  duration: { type: String, required: true },
});

const PaymentTermSchema = new Schema({
  milestone: { type: String, required: true },
  percentage: { type: Number, required: true },
  amount: { type: Number, required: true },
});

const ProposalSchema = new Schema<IProposal>({
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: false },
  clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: false },
  title: { type: String, required: true },
  details: { type: String, default: '' },
  items: [ProposalItemSchema],
  totalAmount: { type: Number, required: true, default: 0 },
  status: {
    type: String,
    enum: ['saved', 'shared', 'completed', 'declined'],
    default: 'saved',
  },
  currency: {
    type: String,
    enum: ['USD', 'LKR', 'GBP', 'AUD'],
    default: 'USD',
  },
  version: {
    type: String,
    default: 'v1.0',
  },
  token: { type: String, required: true, unique: true },
  signatureName: { type: String, required: false },
  signatureEmail: { type: String, required: false },
  signaturePhone: { type: String, required: false },
  signatureData: { type: String, required: false },
  signedAt: { type: Date, required: false },
  techStack: { type: [String], default: [] },
  timeline: [TimelineSchema],
  scopeOfWork: { type: [String], default: [] },
  paymentTerms: [PaymentTermSchema],
  createdAt: { type: Date, default: Date.now },
});

if (mongoose.models.Proposal) {
  delete mongoose.models.Proposal;
}
const Proposal: Model<IProposal> = mongoose.model<IProposal>('Proposal', ProposalSchema);

export default Proposal;
