import { inject } from '@angular/core';
import { CanActivateFn, Router, RedirectCommand } from '@angular/router';

import { AuthStateService } from '../services/auth-state.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  if (authState.isAuthenticated()) {
    return true;
  }

  return new RedirectCommand(
    router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url },
    }),
    { replaceUrl: true },
  );
};
