import { TicketStatus } from './ticket-status.model';
import { TicketPriority } from './ticket-priority.model';

export interface TicketResponse {
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
}