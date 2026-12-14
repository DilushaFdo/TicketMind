import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthStateService {
  private readonly accessToken = signal<string | null>(null);

  readonly isAuthenticated = signal(false);

  setAccessToken(token: string): void {
    this.accessToken.set(token);
    this.isAuthenticated.set(true);
  }

  getAccessToken(): string | null {
    return this.accessToken();
  }

  clearAccessToken(): void {
    this.accessToken.set(null);
    this.isAuthenticated.set(false);
  }
}
