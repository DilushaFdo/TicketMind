import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TicketService } from '../../../core/services/ticket.service';
import { Ticket } from '../../../core/models/ticket.model';
import { TicketComment } from '../../../core/models/ticket-comment.model';
import { FormsModule, NgForm } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { SupportAgent } from '../../../core/models/support-agent.model';
import { TicketActivity } from '../../../core/models/ticket-activity.model';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-ticket-details',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './ticket-details.html',
  styleUrl: './ticket-details.scss',
})
export class TicketDetails {
  ticket?: Ticket;

  activities: TicketActivity[] = [];
  comments: TicketComment[] = [];
  newComment = '';

  agents: SupportAgent[] = [];
  selectedAgentId: number | null = null;

  isEditMode = false;

  editTitle = '';
  editDescription = '';
  editPriority = '';

  constructor(
    private route: ActivatedRoute,
    public ticketService: TicketService,
    private router: Router,
  ) {
    const ticketId = Number(this.route.snapshot.paramMap.get('id'));

    this.ticket = this.ticketService.getTickets().find((ticket) => ticket.id === ticketId);

    if (this.ticket) {
      this.loadComments();
      this.loadActivities();
      this.selectedAgentId = this.ticket.assignedAgentId ?? null;
    }

    this.agents = this.ticketService.getAgents();
  }

  goBack(): void {
    this.router.navigate(['/tickets']);
  }

  updateStatus(newStatus: string): void {
    if (!this.ticket) {
      return;
    }

    this.ticketService.updateTicketStatus(this.ticket.id, newStatus);

    this.ticket.status = newStatus;
    this.loadActivities();
  }

  loadComments(): void {
    if (!this.ticket) {
      return;
    }

    this.comments = this.ticketService.getComments(this.ticket.id);
  }

  addComment(): void {
    if (!this.ticket || !this.newComment.trim()) {
      return;
    }

    this.ticketService.addComment(this.ticket.id, this.newComment.trim());

    this.newComment = '';
    this.loadComments();
    this.loadActivities();
  }

  assignAgent(): void {
    if (!this.ticket) {
      return;
    }

    this.ticketService.assignTicket(this.ticket.id, this.selectedAgentId);
    this.loadActivities();
  }

  loadActivities(): void {
    if (!this.ticket) {
      return;
    }

    this.activities = this.ticketService.getActivities(this.ticket.id);
  }

  enableEditMode(): void {
    if (!this.ticket) return;

    this.editTitle = this.ticket.title;
    this.editDescription = this.ticket.description;
    this.editPriority = this.ticket.priority;

    this.isEditMode = true;
  }

  cancelEdit(): void {
    this.isEditMode = false;
  }

  saveChanges(form: NgForm): void {
    if (!this.ticket) return;

    // Display validation errors for all fields
    form.form.markAllAsTouched();

    // Stop if the form is invalid
    if (form.invalid) {
      return;
    }

    const title = this.editTitle.trim();
    const description = this.editDescription.trim();

    // Validate after trimming whitespace
    if (title.length < 5 || title.length > 100) {
      alert('Title must contain between 5 and 100 characters.');
      return;
    }

    if (description.length < 10 || description.length > 1000) {
      alert('Description must contain between 10 and 1000 characters.');
      return;
    }

    this.ticketService.updateTicket(this.ticket.id, {
      title,
      description,
      priority: this.editPriority,
    });

    this.isEditMode = false;
    this.loadActivities();
  }

  deleteTicket(): void {
    if (!this.ticket) return;

    const confirmed = confirm('Are you sure you want to delete this ticket?');

    if (!confirmed) return;

    this.ticketService.deleteTicket(this.ticket.id);

    this.goBack();
  }
}
