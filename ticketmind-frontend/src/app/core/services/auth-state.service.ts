import { Injectable, signal } from '@angular/core';

export type UserRole = 'USER' | 'ADMIN' | 'SUPPORT_AGENT';

@Injectable({
  providedIn: 'root',
})
export class AuthStateService {
  private readonly accessToken = signal<string | null>(null);

  readonly isAuthenticated = signal(false);
  readonly userRole = signal<UserRole | null>(null);
  readonly userId = signal<number | null>(null);

  setAccessToken(token: string): void {
    this.accessToken.set(token);
    this.isAuthenticated.set(true);
    this.userRole.set(this.extractRole(token));
    this.userId.set(this.extractUserId(token));
  }

  getAccessToken(): string | null {
    return this.accessToken();
  }

  clearAccessToken(): void {
    this.accessToken.set(null);
    this.isAuthenticated.set(false);
    this.userRole.set(null);
    this.userId.set(null);
  }

  private decodePayload(token: string): any {
    try {
      const payload = token.split('.')[1];

      if (!payload) {
        return null;
      }

      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');

      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

      return JSON.parse(atob(padded));
    } catch {
      return null;
    }
  }

  private extractRole(token: string): UserRole | null {
    const payload = this.decodePayload(token);
    const role = payload?.role;

    if (role === 'USER' || role === 'ADMIN' || role === 'SUPPORT_AGENT') {
      return role;
    }

    return null;
  }

  private extractUserId(token: string): number | null {
    const payload = this.decodePayload(token);
    const id = payload?.userId;

    return Number.isInteger(id) && id > 0 ? id : null;
  }
}
