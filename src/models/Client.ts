import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IClient extends Document {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  leadId?: mongoose.Types.ObjectId;
  address: string;
  createdAt: Date;
}

const ClientSchema = new Schema<IClient>({
  companyName: { type: String, required: true },
  contactName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: false },
  address: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

const Client: Model<IClient> = mongoose.models.Client || mongoose.model<IClient>('Client', ClientSchema);

export default Client;
