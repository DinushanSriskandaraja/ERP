import type { IClient } from './Client';
import type { IProposal } from './Proposal';

export interface IInvoiceItem {
  description: string;
  quantity: number;
  price: number;
}

export interface IInvoice {
  _id: string;
  id: string;
  invoiceNumber: string;
  clientId: string | IClient;
  proposalId?: string | IProposal;
  issueDate: string;
  dueDate: string;
  items: IInvoiceItem[];
  totalAmount: number;
  currency: 'USD' | 'LKR' | 'GBP' | 'AUD';
  status: 'unpaid' | 'paid';
  paymentDate?: string;
  createdAt: string;
}
