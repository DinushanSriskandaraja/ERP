import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICompanyProfile extends Document {
  companyName: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  taxNumber?: string;
  lastInvoiceNumber?: string;
}

const CompanyProfileSchema = new Schema<ICompanyProfile>({
  companyName: { type: String, required: true },
  address: { type: String, required: false },
  email: { type: String, required: false },
  phone: { type: String, required: false },
  website: { type: String, required: false },
  taxNumber: { type: String, required: false },
  lastInvoiceNumber: { type: String, required: false },
});

const CompanyProfile: Model<ICompanyProfile> = mongoose.models.CompanyProfile || mongoose.model<ICompanyProfile>('CompanyProfile', CompanyProfileSchema);

export default CompanyProfile;
