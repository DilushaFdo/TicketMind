export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  assignedAgentId?: number | null;
  isActive: boolean;
}