import { TicketPriority } from './ticket-priority.model';

export interface TicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
}