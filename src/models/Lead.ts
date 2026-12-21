import type { LeadStatus } from '@/lib/leadStatuses';

export interface IFollowUp {
  _id?: string;
  date: string;
  note: string;
}

export interface ILink {
  name: string;
  url: string;
}

export interface ILead {
  _id: string;
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: LeadStatus;
  notes: string;
  followups: IFollowUp[];
  links: ILink[];
  createdAt: string;
}
