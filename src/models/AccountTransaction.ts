import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAccountTransaction extends Document {
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: Date;
  referenceInvoiceId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const AccountTransactionSchema = new Schema<IAccountTransaction>({
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true, default: Date.now },
  referenceInvoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', required: false },
  createdAt: { type: Date, default: Date.now },
});

const AccountTransaction: Model<IAccountTransaction> =
  mongoose.models.AccountTransaction ||
  mongoose.model<IAccountTransaction>('AccountTransaction', AccountTransactionSchema);

export default AccountTransaction;
