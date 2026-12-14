import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpBackend,
  HttpClient,
  HttpContextToken,
} from '@angular/common/http';

import { inject } from '@angular/core';
import { Router } from '@angular/router';

import {
  catchError,
  finalize,
  map,
  Observable,
  shareReplay,
  switchMap,
  tap,
  throwError,
} from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthStateService } from '../services/auth-state.service';
import { RefreshResponse } from '../models/auth/refresh-response.model';

// Shared between all requests using this interceptor.
let refreshInProgress$: Observable<string> | null = null;

const AUTH_RETRY = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);
  const backend = inject(HttpBackend);

  const apiUrl = environment.apiUrl.replace(/\/$/, '');
  const authUrl = `${apiUrl}/auth`;

  // Only intercept requests going to our backend.
  const isBackendRequest = req.url.startsWith(`${apiUrl}/`);

  // Never attach access tokens to authentication endpoints.
  const isAuthRequest = req.url.startsWith(`${authUrl}/`);

  if (!isBackendRequest || isAuthRequest) {
    return next(req);
  }

  const accessToken = authState.getAccessToken();

  // Attach the access token if available.
  const authReq = accessToken
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Only handle unauthorized requests.
      if (error.status !== 401 || !accessToken || req.context.get(AUTH_RETRY)) {
        return throwError(() => error);
      }

      // Start a refresh request only if one isn't already running.
      if (!refreshInProgress$) {
        const rawHttp = new HttpClient(backend);

        refreshInProgress$ = rawHttp
          .post<RefreshResponse>(`${authUrl}/refresh`, {}, { withCredentials: true })
          .pipe(
            map((response) => response.accessToken),

            tap((newAccessToken) => {
              authState.setAccessToken(newAccessToken);
            }),

            catchError((refreshError) => {
              authState.clearAccessToken();
              router.navigateByUrl('/login');

              return throwError(() => refreshError);
            }),

            finalize(() => {
              refreshInProgress$ = null;
            }),

            shareReplay({
              bufferSize: 1,
              refCount: false,
            }),
          );
      }

      // All failed requests share the same refresh request.
      return refreshInProgress$.pipe(
        switchMap((newAccessToken) => {
          // Retry the original request with the new access token.
          const retryRequest = req.clone({
            setHeaders: {
              Authorization: `Bearer ${newAccessToken}`,
            },
            context: req.context.set(AUTH_RETRY, true),
          });

          return next(retryRequest);
        }),
      );
    }),
  );
};
