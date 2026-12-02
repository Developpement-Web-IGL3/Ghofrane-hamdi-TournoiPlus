import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { AuthPage } from './auth.page';

describe('AuthPage', () => {
  let fixture: ComponentFixture<AuthPage>;
  let component: AuthPage;
  const auth = {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    isAuthenticated: vi.fn(() => false),
    getCurrentUser: vi.fn(() => null),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [AuthPage],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();
    fixture = TestBed.createComponent(AuthPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('n’appelle pas l’API quand le formulaire est invalide', async () => {
    await component.login();
    expect(auth.login).not.toHaveBeenCalled();
    expect(component.loginForm.touched).toBe(true);
  });

  it('redirige vers /gestion après une connexion réussie', async () => {
    auth.login.mockResolvedValue(true);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.loginForm.setValue({ email: 'sam@x.io', password: 'motdepasse' });

    await component.login();

    expect(auth.login).toHaveBeenCalledWith('sam@x.io', 'motdepasse');
    expect(navigate).toHaveBeenCalledWith(['/gestion']);
  });

  it('affiche une erreur quand les identifiants sont refusés', async () => {
    auth.login.mockResolvedValue(false);
    component.loginForm.setValue({ email: 'sam@x.io', password: 'motdepasse' });

    await component.login();

    expect(component.errorMessage()).toContain('incorrect');
  });

  it('affiche le message d’erreur de l’API lors de l’inscription', async () => {
    auth.register.mockResolvedValue({ success: false, message: 'E-mail déjà utilisé' });
    component.registerForm.setValue({ name: 'Sam', email: 'sam@x.io', password: 'motdepasse', role: 'joueur' });

    await component.register();

    expect(auth.register).toHaveBeenCalledWith('Sam', 'sam@x.io', 'motdepasse', 'joueur');
    expect(component.errorMessage()).toBe('E-mail déjà utilisé');
  });
});
