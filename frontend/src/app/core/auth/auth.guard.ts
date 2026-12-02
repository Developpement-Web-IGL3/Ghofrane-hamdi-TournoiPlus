import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { UserRole } from '../../shared/models';
import { AuthService } from './auth.service';

/** Autorise uniquement les utilisateurs connectés. */
export const authGuard: CanActivateFn = () => {
  return inject(AuthService).isAuthenticated() ? true : inject(Router).createUrlTree(['/login']);
};

/** Autorise uniquement les utilisateurs ayant l'un des rôles donnés. */
export const roleGuard = (...roles: UserRole[]): CanActivateFn => () => {
  const role = inject(AuthService).getCurrentUser()?.role;
  return role && roles.includes(role) ? true : inject(Router).createUrlTree(['/gestion']);
};

export const organizerGuard: CanActivateFn = roleGuard('organisateur');
