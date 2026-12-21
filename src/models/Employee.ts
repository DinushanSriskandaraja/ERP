export interface IEmployee {
  _id: string;
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  password?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: string;
  permissions: string[];
  createdAt: string;
}
