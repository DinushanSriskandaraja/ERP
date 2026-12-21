import type { ILead } from './Lead';
import type { IClient } from './Client';

import type { DefaultChecklistItem } from '@/lib/defaultServices';

export interface IProposalItem {
  description: string;
  quantity: number;
  price: number;
}

export interface IProposal {
  _id: string;
  id: string;
  leadId?: string | ILead;
  clientId?: string | IClient;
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
  signatureData?: string;
  signedAt?: string;
  techStack: string[];
  timeline: { phase: string; duration: string }[];
  scopeOfWork: string[];
  paymentTerms: { milestone: string; percentage: number; amount: number }[];
  serviceId?: string;
  projectChecklist?: DefaultChecklistItem[];
  createdAt: string;
  updatedAt?: string;
}
