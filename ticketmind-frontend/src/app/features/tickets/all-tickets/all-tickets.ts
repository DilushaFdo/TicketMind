import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { TicketService } from '../../../core/services/ticket.service';
import { Ticket } from '../../../core/models/ticket.model';
import { SupportAgent } from '../../../core/models/support-agent.model';

// Angular Material
import { PageEvent, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-all-tickets',
  standalone: true,
  imports: [
    FormsModule,
    MatPaginatorModule,
    MatTableModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './all-tickets.html',
  styleUrl: './all-tickets.scss',
})
export class AllTickets {
  tickets: Ticket[] = [];
  agents: SupportAgent[] = [];

  searchTerm = '';
  selectedAgentId: number | null = null;
  selectedStatus = 'ALL';
  selectedPriority = 'ALL';

  currentPage = 1;
  pageSize = 5;
  sortBy = 'NEWEST';

  isLoading = false;
  errorMessage = '';
  hasLoaded = false;

  constructor(
    private ticketService: TicketService,
    private router: Router,
  ) {
    this.loadTickets();
  }

  loadTickets(): void {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      this.tickets = this.ticketService.getTickets();
      this.agents = this.ticketService.getAgents();
      this.hasLoaded = true;
    } catch (error) {
      console.error('Error loading all tickets:', error);
      this.errorMessage = 'Unable to load tickets. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  refreshTickets(): void {
    this.currentPage = 1;
    this.loadTickets();
  }

  viewTicket(ticketId: number): void {
    this.router.navigate(['/tickets', ticketId]);
  }

  getAssignedAgentName(agentId?: number | null): string {
    if (!agentId) {
      return 'Unassigned';
    }

    const agent = this.ticketService.getAgentById(agentId);
    return agent?.name ?? 'Unknown Agent';
  }

  get filteredTickets(): Ticket[] {
    const search = this.searchTerm.toLowerCase().trim();

    const filtered = this.tickets.filter((ticket) => {
      const matchesSearch =
        ticket.title.toLowerCase().includes(search) ||
        ticket.description.toLowerCase().includes(search) ||
        ticket.id.toString().includes(search);

      const matchesAgent =
        this.selectedAgentId === null || ticket.assignedAgentId === this.selectedAgentId;

      const matchesStatus = this.selectedStatus === 'ALL' || ticket.status === this.selectedStatus;

      const matchesPriority =
        this.selectedPriority === 'ALL' || ticket.priority === this.selectedPriority;

      return matchesSearch && matchesAgent && matchesStatus && matchesPriority;
    });

    const priorityOrder: Record<string, number> = {
      URGENT: 4,
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    };

    switch (this.sortBy) {
      case 'OLDEST':
        return filtered.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );

      case 'PRIORITY':
        return filtered.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);

      case 'ID':
        return filtered.sort((a, b) => b.id - a.id);

      default:
        return filtered.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }
  }

  get totalPages(): number {
    return Math.ceil(this.filteredTickets.length / this.pageSize);
  }

  get paginatedTickets(): Ticket[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredTickets.slice(startIndex, startIndex + this.pageSize);
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedAgentId = null;
    this.selectedStatus = 'ALL';
    this.selectedPriority = 'ALL';
    this.sortBy = 'NEWEST';
    this.currentPage = 1;
  }
}
