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

export interface ILeadCriteria {
  marketScope?: 'local' | 'international' | '';
  country?: string;
  industry?: string;
  businessSize?: 'new' | 'small' | 'established' | 'corporate' | '';
  requirementStatus?: 'high' | 'medium' | 'low' | '';
  budget?: string;
  decisionMakerAccess?: 'direct_owner' | 'assigned_contact' | 'someone_to_contact' | '';
  communicationInterest?: 'high' | 'medium' | 'low' | '';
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
  criteria?: ILeadCriteria;
  followups: IFollowUp[];
  links: ILink[];
  createdAt: string;
}
