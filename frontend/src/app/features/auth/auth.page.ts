import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { getApiErrorMessage } from '../../core/http/api-error';
import { ACCOUNT_ROLES, AuthUser, ROLE_LABELS, UserRole } from '../../shared/models';

type AuthMode = 'login' | 'register';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './auth.page.html',
  styleUrl: './auth.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  readonly registerForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    role: this.formBuilder.nonNullable.control<UserRole>('spectateur'),
  });

  readonly signupRoles = ACCOUNT_ROLES.map((value) => ({ value, label: ROLE_LABELS[value] }));

  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly mode = signal<AuthMode>('login');
  readonly showPassword = signal(false);
  readonly submitting = signal(false);

  get isAuthenticated(): boolean {
    return this.auth.isAuthenticated();
  }

  get currentUser(): AuthUser | null {
    return this.auth.getCurrentUser();
  }

  roleLabel(role: UserRole): string {
    return ROLE_LABELS[role];
  }

  togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  setMode(mode: AuthMode): void {
    this.mode.set(mode);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  async login(): Promise<void> {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.getRawValue();
    this.submitting.set(true);
    try {
      if (await this.auth.login(email, password)) {
        await this.router.navigate(['/gestion']);
        return;
      }
      this.errorMessage.set('Adresse e-mail ou mot de passe incorrect.');
    } catch (error) {
      this.errorMessage.set(getApiErrorMessage(error, 'Une erreur est survenue pendant la connexion.'));
    } finally {
      this.submitting.set(false);
    }
  }

  async register(): Promise<void> {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, email, password, role } = this.registerForm.getRawValue();
    this.submitting.set(true);
    try {
      const result = await this.auth.register(name, email, password, role);
      if (result.success) {
        await this.router.navigate(['/gestion']);
        return;
      }
      this.errorMessage.set(result.message);
    } catch (error) {
      this.errorMessage.set(getApiErrorMessage(error, 'Une erreur est survenue pendant la création du compte.'));
    } finally {
      this.submitting.set(false);
    }
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
