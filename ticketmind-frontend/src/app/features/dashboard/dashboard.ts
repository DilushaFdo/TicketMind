import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TicketService } from '../../core/services/ticket.service';
import { Ticket } from '../../core/models/ticket.model';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})

export class Dashboard {
  stats = {
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
  };

  recentTickets: Ticket[] = [];

  isLoading = false;
  errorMessage = '';
  hasLoaded = false;

  constructor(private ticketService: TicketService) {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      this.stats = this.ticketService.getDashboardStats();

      this.recentTickets = this.ticketService
        .getTickets()
        .slice()
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);

      this.hasLoaded = true;
    } catch (error) {
      console.error('Error loading dashboard:', error);
      this.errorMessage = 'Unable to load dashboard data. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }
}
