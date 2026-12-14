import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environments/environment';

import { LoginRequest } from '../models/auth/login-request.model';
import { LoginResponse } from '../models/auth/login-response.model';
import { RegisterRequest } from '../models/auth/register-request.model';
import { RegisterResponse } from '../models/auth/register-response.model';
import { AuthStateService } from './auth-state.service';
import { RefreshResponse } from '../models/auth/refresh-response.model';
import { catchError, map, Observable, of } from 'rxjs';
import { finalize } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly authState = inject(AuthStateService);

  register(request: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, request);
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request, {
      withCredentials: true,
    });
  }

  setAccessToken(token: string): void {
    this.authState.setAccessToken(token);
  }

  refreshToken(): Observable<RefreshResponse> {
    return this.http.post<RefreshResponse>(`${this.apiUrl}/refresh`, {}, { withCredentials: true });
  }

  initializeSession(): Observable<boolean> {
    return this.refreshToken().pipe(
      map((response) => {
        this.setAccessToken(response.accessToken);
        return true;
      }),
      catchError(() => {
        this.authState.clearAccessToken();
        return of(false);
      }),
    );
  }

  logout(): Observable<string> {
    const accessToken = this.authState.getAccessToken();

    const headers = accessToken
      ? new HttpHeaders({
          Authorization: `Bearer ${accessToken}`,
        })
      : undefined;

    return this.http
      .post<string>(
        `${this.apiUrl}/logout`,
        {},
        {
          withCredentials: true,
          headers,
        },
      )
      .pipe(
        finalize(() => {
          this.authState.clearAccessToken();
        }),
      );
  }
}
