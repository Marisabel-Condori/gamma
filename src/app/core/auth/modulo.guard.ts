import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Modulo } from './accesos.model';
import { AuthService } from './auth.service';

export function moduloGuard(modulo: Modulo): CanActivateFn {
  return () => (inject(AuthService).puede(modulo) ? true : inject(Router).createUrlTree(['/inicio']));
}
