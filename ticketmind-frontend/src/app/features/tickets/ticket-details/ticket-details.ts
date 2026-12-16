import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { DatePipe } from '@angular/common';

import { TicketService } from '../../../core/services/ticket.service';
import { Ticket } from '../../../core/models/ticket.model';
import { TicketComment } from '../../../core/models/ticket-comment.model';
import { TicketHistory } from '../../../core/models/tickets/ticket-history.model';
import { SupportAgent } from '../../../core/models/support-agent.model';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthStateService } from '../../../core/services/auth-state.service';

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
    MatProgressSpinnerModule,
  ],
  templateUrl: './ticket-details.html',
  styleUrl: './ticket-details.scss',
})
export class TicketDetails implements OnInit {
  // Reactive ticket data
  ticket = signal<Ticket | null>(null);

  // Comments and ticket history
  comments = signal<TicketComment[]>([]);
  activities = signal<TicketHistory[]>([]);

  newComment = '';
  isAddingComment = signal(false);
  commentError = signal('');

  isLoadingActivities = signal(false);
  activityError = signal('');

  // Agent assignment
  agents: SupportAgent[] = [];
  selectedAgentId: number | null = null;

  // UI states
  isEditMode = false;
  isLoading = signal(true);
  errorMessage = signal('');

  // Edit form
  editTitle = '';
  editDescription = '';
  editPriority = '';

  private ticketId!: number;

  constructor(
    private route: ActivatedRoute,
    public ticketService: TicketService,
    private router: Router,
    public authState: AuthStateService,
  ) {}

  ngOnInit(): void {
    this.ticketId = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(this.ticketId) || this.ticketId <= 0) {
      this.goBack();
      return;
    }

    this.loadSupportAgents();
    this.loadTicket();
  }

  loadTicket(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.ticketService.getTicketById(this.ticketId).subscribe({
      next: (ticket: Ticket) => {
        this.ticket.set(ticket);

        this.selectedAgentId = ticket.assignedTo?.id ?? null;

        this.loadComments();
        this.loadActivities();

        this.isLoading.set(false);
      },

      error: (error) => {
        console.error('Failed to load ticket:', error);

        if (error.status === 404 || error.status === 403) {
          this.errorMessage.set('Ticket not found or you do not have permission to view it.');
        } else {
          this.errorMessage.set('Unable to load ticket. Please try again.');
        }

        this.isLoading.set(false);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/tickets']);
  }

  updateStatus(newStatus: string): void {
    const currentTicket = this.ticket();

    if (!currentTicket) return;

    this.ticketService.updateTicketStatus(currentTicket.id, newStatus).subscribe({
      next: () => {
        this.loadTicket();
      },
      error: (error) => {
        console.error('Failed to update ticket status:', error);
      },
    });
  }

  // GET comments from backend
  loadComments(): void {
    const currentTicket = this.ticket();

    if (!currentTicket) return;

    this.commentError.set('');

    this.ticketService.getComments(currentTicket.id).subscribe({
      next: (comments) => {
        this.comments.set(comments);
      },
      error: (error) => {
        console.error('Failed to load comments:', error);
        this.commentError.set('Unable to load comments. Please try again.');
      },
    });
  }

  // GET ticket history from backend
  loadActivities(): void {
    const currentTicket = this.ticket();

    if (!currentTicket) return;

    this.isLoadingActivities.set(true);
    this.activityError.set('');

    this.ticketService.getTicketHistory(currentTicket.id).subscribe({
      next: (history) => {
        this.activities.set(history);
        this.isLoadingActivities.set(false);
      },
      error: (error) => {
        console.error('Failed to load ticket history:', error);
        this.activityError.set('Unable to load activity history.');
        this.isLoadingActivities.set(false);
      },
    });
  }

  // POST comment to backend
  addComment(): void {
    const currentTicket = this.ticket();
    const content = this.newComment.trim();

    if (!currentTicket || !content || this.isAddingComment()) return;

    this.isAddingComment.set(true);
    this.commentError.set('');

    this.ticketService.addComment(currentTicket.id, content).subscribe({
      next: (savedComment) => {
        this.comments.update((comments) => [...comments, savedComment]);

        this.newComment = '';
        this.isAddingComment.set(false);

        // Refresh history after adding a comment
        this.loadActivities();
      },
      error: (error) => {
        console.error('Failed to add comment:', error);
        this.commentError.set('Unable to add comment. Please try again.');
        this.isAddingComment.set(false);
      },
    });
  }

  assignAgent(): void {
    const currentTicket = this.ticket();

    if (!currentTicket || this.selectedAgentId === null) return;

    this.ticketService.assignTicket(currentTicket.id, this.selectedAgentId).subscribe({
      next: (updatedTicket) => {
        this.ticket.set(updatedTicket);
        this.selectedAgentId = updatedTicket.assignedTo?.id ?? null;

        // Refresh history after assignment
        this.loadActivities();
      },
      error: (error) => {
        console.error('Failed to assign ticket:', error);
      },
    });
  }

  enableEditMode(): void {
    const currentTicket = this.ticket();

    if (!currentTicket) return;

    this.editTitle = currentTicket.title;
    this.editDescription = currentTicket.description;
    this.editPriority = currentTicket.priority;

    this.isEditMode = true;
  }

  cancelEdit(): void {
    this.isEditMode = false;
  }

  saveChanges(form: NgForm): void {
    const currentTicket = this.ticket();

    if (!currentTicket) return;

    form.form.markAllAsTouched();

    if (form.invalid) return;

    const title = this.editTitle.trim();
    const description = this.editDescription.trim();

    if (title.length < 5 || title.length > 100) {
      alert('Title must contain between 5 and 100 characters.');
      return;
    }

    if (description.length < 10 || description.length > 1000) {
      alert('Description must contain between 10 and 1000 characters.');
      return;
    }

    const updateRequest = {
      title,
      description,
    };

    const update$ = this.canManagePriority()
      ? this.ticketService.updateTicketAsAdmin(currentTicket.id, {
          ...updateRequest,
          priority: this.editPriority,
        })
      : this.ticketService.updateTicket(currentTicket.id, updateRequest);

    update$.subscribe({
      next: () => {
        this.isEditMode = false;
        this.loadTicket();
      },
      error: (error) => {
        console.error('Failed to update ticket:', error);
      },
    });
  }

  deleteTicket(): void {
    const currentTicket = this.ticket();

    if (!currentTicket) return;

    const confirmed = confirm('Are you sure you want to delete this ticket?');

    if (!confirmed) return;

    this.ticketService.deleteTicket(currentTicket.id).subscribe({
      next: () => {
        this.goBack();
      },
      error: (error) => {
        console.error('Failed to delete ticket:', error);
      },
    });
  }

  canManagePriority(): boolean {
    const role = this.authState.userRole();

    return role === 'ADMIN' || role === 'SUPPORT_AGENT';
  }

  getAvailableStatusTransitions(currentStatus: string): string[] {
    const role = this.authState.userRole();

    // Regular users can only reopen resolved tickets.
    if (role === 'USER') {
      return currentStatus === 'RESOLVED' ? ['OPEN'] : [];
    }

    // Admins and support agents.
    if (role === 'ADMIN' || role === 'SUPPORT_AGENT') {
      switch (currentStatus) {
        case 'OPEN':
          return ['IN_PROGRESS'];

        case 'IN_PROGRESS':
          return ['RESOLVED'];

        case 'RESOLVED':
          return ['CLOSED'];

        default:
          return [];
      }
    }

    return [];
  }

  isTicketOwner(ticket: Ticket): boolean {
    const currentUserId = this.authState.userId();

    return currentUserId !== null && ticket.createdBy?.id === currentUserId;
  }

  loadSupportAgents(): void {
    this.ticketService.getSupportAgents().subscribe({
      next: (agents) => {
        this.agents = agents;
      },
      error: (error) => {
        console.error('Failed to load support agents:', error);
      },
    });
  }
}
