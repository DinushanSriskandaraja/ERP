export interface IAccountTransaction {
  _id: string;
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  referenceInvoiceId?: string;
  createdAt: string;
}
