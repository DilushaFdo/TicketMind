import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStateService, UserRole } from '../services/auth-state.service';

export const roleGuard: CanActivateFn = (route) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  const allowedRoles = route.data['roles'] as UserRole[];
  const currentRole = authState.userRole();

  if (allowedRoles.includes(currentRole as UserRole)) {
    return true;
  }

  return router.createUrlTree(['/dashboard']);
};