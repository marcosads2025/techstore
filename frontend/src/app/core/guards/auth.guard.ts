import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Exige login; guarda a rota de destino para voltar depois do login. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.logado()) return true;
  return router.createUrlTree(['/login'], { queryParams: { voltarPara: state.url } });
};

/** Exige perfil ADMIN. */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.ehAdmin()) return true;
  return router.createUrlTree(['/']);
};
