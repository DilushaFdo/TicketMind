import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';

import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import { TicketService } from '../../../core/services/ticket.service';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-create-ticket',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './create-ticket.html',
  styleUrl: './create-ticket.scss',
})
export class CreateTicket {
  ticketForm: FormGroup;

  // Reactive UI states
  isSubmitting = signal(false);
  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private ticketService: TicketService,
  ) {
    this.ticketForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],

      description: [
        '',
        [Validators.required, Validators.minLength(10), Validators.maxLength(1000)],
      ],

      priority: ['MEDIUM', Validators.required],
    });
  }

  onSubmit(): void {
    if (this.isSubmitting()) return;

    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.ticketService.createTicket(this.ticketForm.value).subscribe({
      next: (response) => {
        console.log('Ticket created successfully:', response);

        this.isSubmitting.set(false);
        this.router.navigate(['/tickets']);
      },

      error: (error) => {
        console.error('Error creating ticket:', error);

        this.errorMessage.set('Unable to create ticket. Please try again.');

        this.isSubmitting.set(false);
      },
    });
  }

  cancel(): void {
    if (this.isSubmitting()) return;

    this.router.navigate(['/tickets']);
  }
}
