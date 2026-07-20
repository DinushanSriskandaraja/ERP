import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILink {
  name: string;
  url: string;
}

export interface IClient extends Document {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  leadId?: mongoose.Types.ObjectId;
  address: string;
  links: ILink[];
  createdAt: Date;
}

const LinkSchema = new Schema<ILink>({
  name: { type: String, required: true },
  url: { type: String, required: true },
});

const ClientSchema = new Schema<IClient>({
  companyName: { type: String, required: true },
  contactName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: false },
  address: { type: String, default: '' },
  links: [LinkSchema],
  createdAt: { type: Date, default: Date.now },
});

if (mongoose.connection && mongoose.connection.models['Client']) {
  delete mongoose.connection.models['Client'];
}
if (mongoose.models && mongoose.models.Client) {
  delete mongoose.models.Client;
}

const Client: Model<IClient> = mongoose.model<IClient>('Client', ClientSchema);

export default Client;
