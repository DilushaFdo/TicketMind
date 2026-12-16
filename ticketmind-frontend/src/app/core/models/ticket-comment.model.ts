export interface TicketComment {
  id: number;
  content: string;
  user: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}
