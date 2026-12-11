import { Injectable } from '@angular/core';
import { Ticket } from '../models/ticket.model';
import { TicketComment } from '../models/ticket-comment.model';
import { SupportAgent } from '../models/support-agent.model';
import { TicketActivity } from '../models/ticket-activity.model';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private activities: TicketActivity[] = [];

  private tickets: Ticket[] = [
    {
      id: 1001,
      title: 'Unable to login to my account',
      description: 'I cannot access my account using my credentials.',
      status: 'OPEN',
      priority: 'HIGH',
      createdAt: '2026-11-01',
      isActive: true,
    },
    {
      id: 1002,
      title: 'Payment transaction failed',
      description: 'My payment was unsuccessful but money was deducted.',
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      createdAt: '2026-11-02',
      isActive: true,
    },
  ];

  private comments: TicketComment[] = [];

  private agents: SupportAgent[] = [
    {
      id: 1,
      name: 'Alex Johnson',
      email: 'alex@example.com',
    },
    {
      id: 2,
      name: 'Sarah Williams',
      email: 'sarah@example.com',
    },
    {
      id: 3,
      name: 'Michael Brown',
      email: 'michael@example.com',
    },
  ];

  getTickets(): Ticket[] {
    return this.tickets.filter((ticket) => ticket.isActive);
  }

  createTicket(ticketData: {
    title: string;
    description: string;
    priority: string;
  }): void {
    const newTicket: Ticket = {
      id: Date.now(),
      ...ticketData,
      status: 'OPEN',
      createdAt: new Date().toISOString().split('T')[0],
      isActive: true
    };

    this.tickets.unshift(newTicket);
    this.addActivity(newTicket.id, 'Ticket created');
  }

  updateTicketStatus(ticketId: number, newStatus: string): void {
    const ticket = this.tickets.find((ticket) => ticket.id === ticketId);

    if (ticket && ticket.status !== newStatus) {
      const previousStatus = ticket.status;

      ticket.status = newStatus;

      this.addActivity(ticketId, `Status changed from ${previousStatus} to ${newStatus}`);
    }
  }

  getComments(ticketId: number): TicketComment[] {
    return this.comments.filter((comment) => comment.ticketId === ticketId);
  }

  addComment(ticketId: number, content: string): void {
    const newComment: TicketComment = {
      id: Date.now(),
      ticketId: ticketId,
      author: 'Current User',
      content: content,
      createdAt: new Date().toISOString(),
    };

    this.comments.push(newComment);

    this.addActivity(ticketId, 'Comment added');
  }

  getAgents(): SupportAgent[] {
    return this.agents;
  }

  getAgentById(agentId: number): SupportAgent | undefined {
    return this.agents.find((agent) => agent.id === agentId);
  }

  assignTicket(ticketId: number, agentId: number | null): void {
    const ticket = this.tickets.find((ticket) => ticket.id === ticketId);

    if (!ticket || ticket.assignedAgentId === agentId) {
      return;
    }

    const previousAgentId = ticket.assignedAgentId ?? null;

    ticket.assignedAgentId = agentId;

    if (agentId === null) {
      this.addActivity(ticketId, 'Ticket unassigned');
      return;
    }

    const agent = this.getAgentById(agentId);

    if (agent) {
      const description =
        previousAgentId === null
          ? `Ticket assigned to ${agent.name}`
          : `Ticket reassigned to ${agent.name}`;

      this.addActivity(ticketId, description);
    }
  }

  getActivities(ticketId: number): TicketActivity[] {
    return this.activities.filter((activity) => activity.ticketId === ticketId);
  }

  addActivity(ticketId: number, description: string): void {
    const newActivity: TicketActivity = {
      id: Date.now(),
      ticketId,
      description,
      performedBy: 'Current User',
      createdAt: new Date().toISOString(),
    };

    this.activities.push(newActivity);
  }

  getDashboardStats() {
    const activeTickets = this.getTickets();

    return {
      totalTickets: activeTickets.length,

      openTickets: activeTickets.filter((ticket) => ticket.status === 'OPEN').length,

      inProgressTickets: activeTickets.filter((ticket) => ticket.status === 'IN_PROGRESS').length,

      resolvedTickets: activeTickets.filter((ticket) => ticket.status === 'RESOLVED').length,
    };
  }

  updateTicket(ticketId: number, updatedData: Partial<Ticket>): void {
    const ticket = this.tickets.find((t) => t.id === ticketId);

    if (!ticket) return;

    const changes: string[] = [];

    if (updatedData.title !== undefined && updatedData.title !== ticket.title) {
      changes.push('title');
    }

    if (updatedData.description !== undefined && updatedData.description !== ticket.description) {
      changes.push('description');
    }

    if (updatedData.priority !== undefined && updatedData.priority !== ticket.priority) {
      changes.push('priority');
    }

    if (changes.length === 0) return;

    Object.assign(ticket, updatedData);

    this.addActivity(ticketId, `Updated ticket ${changes.join(', ')}`);
  }

  deleteTicket(ticketId: number): void {
    const ticket = this.tickets.find((t) => t.id === ticketId);

    if (!ticket || !ticket.isActive) return;

    ticket.isActive = false;

    this.addActivity(ticketId, 'Ticket deleted');
  }
}
