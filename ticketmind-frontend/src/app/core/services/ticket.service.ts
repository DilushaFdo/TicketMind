import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { Ticket } from '../models/ticket.model';
import { TicketComment } from '../models/ticket-comment.model';
import { TicketCommentRequest } from '../models/ticket-comment-request.model';
import { SupportAgent } from '../models/support-agent.model';
import { TicketHistory } from '../models/tickets/ticket-history.model';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/tickets`;


  // GET  tickets
  getTicketById(ticketId: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiUrl}/${ticketId}`);
  }

  getMyTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/my`);
  }

  getAllTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/all`);
  }

  getAssignedTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/assigned`);
  }

  // CREATE ticket
  createTicket(ticketData: {
    title: string;
    description: string;
    priority: string;
  }): Observable<Ticket> {
    return this.http.post<Ticket>(this.apiUrl, ticketData);
  }

  // GET support agents 
  getSupportAgents(): Observable<SupportAgent[]> {
    return this.http.get<SupportAgent[]>(`${environment.apiUrl}/users/support-agents`);
  }

  // GET comments from backend
  getComments(ticketId: number): Observable<TicketComment[]> {
    return this.http.get<TicketComment[]>(`${this.apiUrl}/${ticketId}/comments`);
  }

  // GET ticket history from backend
  getTicketHistory(ticketId: number): Observable<TicketHistory[]> {
    return this.http.get<TicketHistory[]>(`${this.apiUrl}/${ticketId}/history`);
  }

  // ADD comment through backend
  addComment(ticketId: number, content: string): Observable<TicketComment> {
    const request: TicketCommentRequest = {
      content: content.trim(),
    };

    return this.http.post<TicketComment>(`${this.apiUrl}/${ticketId}/comments`, request);
  }

  // UPDATE ticket status
  updateTicketStatus(ticketId: number, status: string): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${ticketId}/status`, { status });
  }

  // ASSIGN ticket
  assignTicket(ticketId: number, assignedToId: number): Observable<Ticket> {
    return this.http.patch<Ticket>(`${this.apiUrl}/${ticketId}/assign`, { assignedToId });
  }

  // UPDATE ticket
  updateTicket(
    ticketId: number,
    ticketData: {
      title: string;
      description: string;
    },
  ): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${ticketId}`, ticketData);
  }

  // UPDATE ticket as an admin
  updateTicketAsAdmin(
    ticketId: number,
    ticketData: {
      title: string;
      description: string;
      priority: string;
    },
  ): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${ticketId}/admin`, ticketData);
  }

  // DELETE ticket
  deleteTicket(ticketId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${ticketId}`);
  }
}
