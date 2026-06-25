import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProject extends Document {
  name: string;
  clientId: mongoose.Types.ObjectId;
  proposalId?: mongoose.Types.ObjectId;
  description: string;
  startDate: Date;
  endDate: Date;
  status: 'planning' | 'active' | 'completed' | 'on_hold';
  employees: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const ProjectSchema = new Schema<IProject>({
  name: { type: String, required: true },
  clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
  proposalId: { type: Schema.Types.ObjectId, ref: 'Proposal', required: false },
  description: { type: String, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ['planning', 'active', 'completed', 'on_hold'],
    default: 'planning',
  },
  employees: [{ type: Schema.Types.ObjectId, ref: 'Employee', default: [] }],
  createdAt: { type: Date, default: Date.now },
});

if (mongoose.models.Project) {
  delete mongoose.models.Project;
}

const Project: Model<IProject> = mongoose.model<IProject>('Project', ProjectSchema);

export default Project;
