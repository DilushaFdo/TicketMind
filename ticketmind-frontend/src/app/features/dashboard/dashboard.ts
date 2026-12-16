import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TicketService } from '../../core/services/ticket.service';
import { Ticket } from '../../core/models/ticket.model';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private ticketService = inject(TicketService);

  tickets = signal<Ticket[]>([]);
  recentTickets = signal<Ticket[]>([]);

  isLoading = signal(true);
  errorMessage = signal('');
  hasLoaded = signal(false);

  stats = {
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
  };

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.ticketService.getMyTickets().subscribe({
      next: (tickets: Ticket[]) => {
        this.tickets.set(tickets);

        this.stats = {
          totalTickets: tickets.length,
          openTickets: tickets.filter((ticket) => ticket.status === 'OPEN').length,
          inProgressTickets: tickets.filter((ticket) => ticket.status === 'IN_PROGRESS').length,
          resolvedTickets: tickets.filter((ticket) => ticket.status === 'RESOLVED').length,
        };

        this.recentTickets.set(
          [...tickets]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5),
        );

        this.isLoading.set(false);
        this.hasLoaded.set(true);
      },

      error: (error) => {
        console.error('Failed to load dashboard:', error);

        this.errorMessage.set('Failed to load dashboard data.');
        this.isLoading.set(false);
        this.hasLoaded.set(true);
      },
    });
  }
}
