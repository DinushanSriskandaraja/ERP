import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEmployee extends Document {
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  password?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  permissions: string[];
  createdAt: Date;
}

const EmployeeSchema = new Schema<IEmployee>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  password: { type: String, required: false },
  resetPasswordToken: { type: String, required: false },
  resetPasswordExpires: { type: Date, required: false },
  permissions: {
    type: [String],
    default: ['dashboard', 'leads', 'clients', 'proposals', 'invoices', 'accounts', 'employees', 'projects'],
  },
  createdAt: { type: Date, default: Date.now },
});

if (mongoose.models.Employee) {
  delete mongoose.models.Employee;
}
const Employee: Model<IEmployee> = mongoose.model<IEmployee>('Employee', EmployeeSchema);

export default Employee;
