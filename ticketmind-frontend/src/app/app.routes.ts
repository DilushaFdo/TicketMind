import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/authentication/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/authentication/register/register').then((m) => m.Register),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'tickets/create',
        loadComponent: () =>
          import('./features/tickets/create-ticket/create-ticket').then((m) => m.CreateTicket),
      },
      {
        path: 'tickets',
        loadComponent: () =>
          import('./features/tickets/my-tickets/my-tickets').then((m) => m.MyTickets),
      },
      {
        path: 'tickets/all',
        canActivate: [roleGuard],
        data: {
          roles: ['ADMIN', 'SUPPORT_AGENT'],
        },
        loadComponent: () =>
          import('./features/tickets/all-tickets/all-tickets').then((m) => m.AllTickets),
      },
      {
        path: 'tickets/:id',
        loadComponent: () =>
          import('./features/tickets/ticket-details/ticket-details').then((m) => m.TicketDetails),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
