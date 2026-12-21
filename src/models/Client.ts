import type { ILead } from './Lead';

export interface ILink {
  name: string;
  url: string;
}

export interface IClient {
  _id: string;
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  leadId?: string | ILead;
  address: string;
  links: ILink[];
  createdAt: string;
}
