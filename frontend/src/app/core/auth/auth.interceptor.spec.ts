import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { errorInterceptor } from '../http/error.interceptor';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('intercepteurs HTTP', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  const auth = { getToken: vi.fn(), isAuthenticated: vi.fn(), logout: vi.fn() };
  const router = { navigate: vi.fn() };

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('ajoute le jeton Bearer aux appels /api uniquement', () => {
    auth.getToken.mockReturnValue('jwt');
    http.get('/api/tournaments').subscribe();
    http.get('https://autre-site.test/data').subscribe();

    expect(controller.expectOne('/api/tournaments').request.headers.get('Authorization')).toBe('Bearer jwt');
    expect(controller.expectOne('https://autre-site.test/data').request.headers.has('Authorization')).toBe(false);
  });

  it('déconnecte et redirige sur un 401 d’une route protégée', () => {
    auth.getToken.mockReturnValue('jwt');
    auth.isAuthenticated.mockReturnValue(true);
    http.get('/api/tournaments/mine').subscribe({ error: () => undefined });
    controller.expectOne('/api/tournaments/mine').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(auth.logout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('ne déconnecte pas sur un 401 lors de la connexion', () => {
    auth.isAuthenticated.mockReturnValue(false);
    http.post('/api/auth/login', {}).subscribe({ error: () => undefined });
    controller.expectOne('/api/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(auth.logout).not.toHaveBeenCalled();
  });
});
