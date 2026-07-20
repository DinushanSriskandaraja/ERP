import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IInvoiceItem {
  description: string;
  quantity: number;
  price: number;
}

export interface IInvoice extends Document {
  invoiceNumber: string;
  clientId: mongoose.Types.ObjectId;
  proposalId?: mongoose.Types.ObjectId;
  issueDate: Date;
  dueDate: Date;
  items: IInvoiceItem[];
  totalAmount: number;
  currency: 'USD' | 'LKR' | 'GBP' | 'AUD';
  status: 'unpaid' | 'paid';
  paymentDate?: Date;
  createdAt: Date;
}

const InvoiceItemSchema = new Schema<IInvoiceItem>({
  description: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true, default: 0 },
});

const InvoiceSchema = new Schema<IInvoice>({
  invoiceNumber: { type: String, required: true, unique: true },
  clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
  proposalId: { type: Schema.Types.ObjectId, ref: 'Proposal', required: false },
  issueDate: { type: Date, required: true, default: Date.now },
  dueDate: { type: Date, required: true },
  items: [InvoiceItemSchema],
  totalAmount: { type: Number, required: true, default: 0 },
  currency: {
    type: String,
    enum: ['USD', 'LKR', 'GBP', 'AUD'],
    default: 'USD',
  },
  status: {
    type: String,
    enum: ['unpaid', 'paid'],
    default: 'unpaid',
  },
  paymentDate: { type: Date, required: false },
  createdAt: { type: Date, default: Date.now },
});

const Invoice: Model<IInvoice> = mongoose.models.Invoice || mongoose.model<IInvoice>('Invoice', InvoiceSchema);

export default Invoice;
