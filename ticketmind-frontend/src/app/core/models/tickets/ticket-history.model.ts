export interface TicketHistory {
  id: number;
  action: string;
  oldValue: string | null;
  newValue: string | null;
  performedBy: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}