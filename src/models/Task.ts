import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISubTask {
  title: string;
  completed: boolean;
}

export interface ITask extends Document {
  projectId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed';
  assigneeId?: mongoose.Types.ObjectId;
  dueDate?: Date;
  subtasks: ISubTask[];
  createdAt: Date;
}

const SubTaskSchema = new Schema<ISubTask>({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const TaskSchema = new Schema<ITask>({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['todo', 'in_progress', 'review', 'completed'],
    default: 'todo',
  },
  assigneeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: false },
  dueDate: { type: Date, required: false },
  subtasks: [SubTaskSchema],
  createdAt: { type: Date, default: Date.now },
});

const Task: Model<ITask> =
  mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);

export default Task;
