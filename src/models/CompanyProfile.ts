import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICompanyProfile extends Document {
  companyName: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  taxNumber: string;
  createdAt: Date;
}

const CompanyProfileSchema = new Schema<ICompanyProfile>({
  companyName: { type: String, required: true, default: 'Tribetek Solutions' },
  email: { type: String, required: true, default: 'info@tribetek.com' },
  phone: { type: String, required: true, default: '+94 77 123 4567' },
  website: { type: String, required: true, default: 'www.tribetek.com' },
  address: { type: String, required: true, default: '123 Enterprise Way, Colombo, Sri Lanka' },
  taxNumber: { type: String, default: 'PV-123456' },
  createdAt: { type: Date, default: Date.now },
});

if (mongoose.models.CompanyProfile) {
  delete mongoose.models.CompanyProfile;
}
const CompanyProfile: Model<ICompanyProfile> = mongoose.model<ICompanyProfile>('CompanyProfile', CompanyProfileSchema);

export default CompanyProfile;
