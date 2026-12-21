import type { IClient } from './Client';
import type { IProposal } from './Proposal';
import type { IEmployee } from './Employee';

export interface IProject {
  _id: string;
  id: string;
  name: string;
  clientId: string | IClient;
  proposalId?: string | IProposal;
  description: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'completed' | 'on_hold';
  employees: IEmployee[];
  createdAt: string;
}
