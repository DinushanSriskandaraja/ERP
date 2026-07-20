import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IFollowUp {
  date: Date;
  note: string;
}

export interface ILink {
  name: string;
  url: string;
}

export interface ILead extends Document {
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'new' | 'contacted' | 'proposal_sent' | 'converted' | 'lost';
  notes: string;
  followups: IFollowUp[];
  links: ILink[];
  createdAt: Date;
}

const FollowUpSchema = new Schema<IFollowUp>({
  date: { type: Date, default: Date.now },
  note: { type: String, required: true },
});

const LinkSchema = new Schema<ILink>({
  name: { type: String, required: true },
  url: { type: String, required: true },
});

const LeadSchema = new Schema<ILead>({
  name: { type: String, required: true },
  company: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  status: {
    type: String,
    enum: ['new', 'contacted', 'proposal_sent', 'converted', 'lost'],
    default: 'new',
  },
  notes: { type: String, default: '' },
  followups: [FollowUpSchema],
  links: [LinkSchema],
  createdAt: { type: Date, default: Date.now },
});

if (mongoose.connection && mongoose.connection.models['Lead']) {
  delete mongoose.connection.models['Lead'];
}
if (mongoose.models && mongoose.models.Lead) {
  delete mongoose.models.Lead;
}

const Lead: Model<ILead> = mongoose.model<ILead>('Lead', LeadSchema);

export default Lead;
