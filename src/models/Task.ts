import type { IEmployee } from './Employee';

export interface ISubTask {
  _id?: string;
  title: string;
  completed: boolean;
}

export interface ITask {
  _id: string;
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed';
  assigneeId?: string | IEmployee;
  dueDate?: string;
  subtasks: ISubTask[];
  createdAt: string;
}
