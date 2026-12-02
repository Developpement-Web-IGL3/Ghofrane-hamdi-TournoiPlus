import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { API_URL } from '../config/api-url.token';
import { AuthService } from '../auth/auth.service';

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register'];

/**
 * Déconnecte l'utilisateur et le renvoie vers /login lorsque l'API répond 401
 * (jeton expiré ou invalide) sur une route protégée.
 */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const apiUrl = inject(API_URL);
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      const isApiCall = request.url.startsWith(apiUrl);
      const isAuthAttempt = PUBLIC_AUTH_PATHS.some((path) => request.url === `${apiUrl}${path}`);
      if (
        error instanceof HttpErrorResponse
        && error.status === 401
        && isApiCall
        && !isAuthAttempt
        && auth.isAuthenticated()
      ) {
        auth.logout();
        void router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
