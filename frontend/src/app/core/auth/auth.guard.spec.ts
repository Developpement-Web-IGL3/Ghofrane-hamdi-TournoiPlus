import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import { authGuard, organizerGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('guards', () => {
  const auth = { isAuthenticated: vi.fn(), getCurrentUser: vi.fn() };
  const run = (guard: typeof authGuard) =>
    TestBed.runInInjectionContext(() => guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({ providers: [{ provide: AuthService, useValue: auth }] });
  });

  it('redirige vers /login si non connecté', () => {
    auth.isAuthenticated.mockReturnValue(false);
    const result = run(authGuard) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/login');
  });

  it('autorise un utilisateur connecté', () => {
    auth.isAuthenticated.mockReturnValue(true);
    expect(run(authGuard)).toBe(true);
  });

  it('réserve l’espace de gestion aux organisateurs', () => {
    auth.getCurrentUser.mockReturnValue({ role: 'joueur' });
    expect(TestBed.inject(Router).serializeUrl(run(organizerGuard) as UrlTree)).toBe('/gestion');

    auth.getCurrentUser.mockReturnValue({ role: 'organisateur' });
    expect(run(organizerGuard)).toBe(true);
  });
});
