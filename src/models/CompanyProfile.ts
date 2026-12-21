export interface ICompanyProfile {
  _id: string;
  id: string;
  companyName: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  lastInvoiceNumber?: string;
  createdAt?: string;
  updatedAt?: string;
}
