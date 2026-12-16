import { TicketPriority } from './ticket-priority.model';

export interface TicketAdminUpdateRequest {
  title: string;
  description: string;
  priority: TicketPriority;
}