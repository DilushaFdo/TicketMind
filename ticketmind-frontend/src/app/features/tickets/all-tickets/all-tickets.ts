import { Component, OnInit, signal } from '@angular/core';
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
export class AllTickets implements OnInit {
  // Reactive ticket data
  tickets = signal<Ticket[]>([]);

  agents: SupportAgent[] = [];

  // Filters
  searchTerm = '';
  selectedAgentId: number | null = null;
  selectedStatus = 'ALL';
  selectedPriority = 'ALL';

  // Pagination and sorting
  currentPage = 1;
  pageSize = 5;
  sortBy = 'NEWEST';

  // Reactive loading states
  isLoading = signal(false);
  errorMessage = signal('');
  hasLoaded = signal(false);

  constructor(
    private ticketService: TicketService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadSupportAgents();
    this.loadTickets();
  }

  loadTickets(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.ticketService.getAllTickets().subscribe({
      next: (tickets: Ticket[]) => {
        this.tickets.set(tickets);

        this.hasLoaded.set(true);
        this.isLoading.set(false);

        if (this.currentPage > this.totalPages && this.totalPages > 0) {
          this.currentPage = this.totalPages;
        }
      },

      error: (error) => {
        console.error('Failed to load tickets:', error);

        this.errorMessage.set('Unable to load tickets. Please try again.');

        this.isLoading.set(false);
        this.hasLoaded.set(true);
      },
    });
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

    const agent = this.getAgentById(agentId);
    return agent?.name ?? 'Unknown Agent';
  }

  get filteredTickets(): Ticket[] {
    const search = this.searchTerm.toLowerCase().trim();

    const filtered = this.tickets().filter((ticket) => {
      const matchesSearch =
        ticket.title.toLowerCase().includes(search) ||
        ticket.description.toLowerCase().includes(search) ||
        ticket.id.toString().includes(search);

      const matchesAgent =
        this.selectedAgentId === null || ticket.assignedTo?.id === this.selectedAgentId;

      const matchesStatus = this.selectedStatus === 'ALL' || ticket.status === this.selectedStatus;

      const matchesPriority =
        this.selectedPriority === 'ALL' || ticket.priority === this.selectedPriority;

      return matchesSearch && matchesAgent && matchesStatus && matchesPriority;
    });

    const priorityOrder: Record<string, number> = {
      CRITICAL: 4,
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

  getAgentById(agentId: number): SupportAgent | undefined {
    return this.agents.find((agent) => agent.id === agentId);
  }
}
