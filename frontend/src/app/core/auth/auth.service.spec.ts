import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService, getTokenExpiry } from './auth.service';

const jwt = (exp: number) => `x.${btoa(JSON.stringify({ exp }))}.y`;

describe('AuthService', () => {
  let http: HttpTestingController;

  const create = () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  };

  beforeEach(() => sessionStorage.clear());
  afterEach(() => http.verify());

  it('connecte l’utilisateur et conserve le jeton', async () => {
    const auth = create();
    const result = auth.login(' Sam@X.io ', 'motdepasse');
    const request = http.expectOne('/api/auth/login');
    expect(request.request.body).toEqual({ email: 'sam@x.io', password: 'motdepasse' });
    request.flush({ token: 'jwt', user: { name: 'Sam', email: 'sam@x.io', role: 'ORGANISATEUR' } });

    expect(await result).toBe(true);
    expect(auth.getToken()).toBe('jwt');
    expect(auth.getCurrentUser()?.role).toBe('organisateur');
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('retourne false si les identifiants sont refusés', async () => {
    const auth = create();
    const result = auth.login('sam@x.io', 'mauvais-mdp');
    http.expectOne('/api/auth/login').flush({ message: 'Bad credentials' }, { status: 401, statusText: 'Unauthorized' });

    expect(await result).toBe(false);
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('renvoie le message de l’API quand l’inscription échoue', async () => {
    const auth = create();
    const result = auth.register('Sam', 'sam@x.io', 'motdepasse', 'joueur');
    const request = http.expectOne('/api/auth/register');
    expect(request.request.body.role).toBe('JOUEUR');
    request.flush({ message: 'E-mail déjà utilisé' }, { status: 409, statusText: 'Conflict' });

    expect(await result).toEqual({ success: false, message: 'E-mail déjà utilisé' });
  });

  it('déconnecte lorsque le JWT est expiré', () => {
    sessionStorage.setItem('gestion-tournoi-token', jwt(Math.floor(Date.now() / 1000) - 60));
    sessionStorage.setItem('gestion-tournoi-session', JSON.stringify({ name: 'Sam', email: 'sam@x.io', role: 'joueur' }));
    const auth = create();

    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.getToken()).toBeNull();
  });

  it('lit l’expiration d’un JWT et ignore les autres jetons', () => {
    expect(getTokenExpiry(jwt(100))).toBe(100_000);
    expect(getTokenExpiry('opaque-token')).toBeNull();
  });
});
