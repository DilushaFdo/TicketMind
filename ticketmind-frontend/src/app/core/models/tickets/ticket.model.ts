import { TicketStatus } from './ticket-status.model';
import { TicketPriority } from './ticket-priority.model';
import { UserSummary } from './user-summary.model';

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdBy: UserSummary;
  assignedTo: UserSummary | null;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}