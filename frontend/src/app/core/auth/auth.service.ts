import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AuthSession, AuthUser, UserRole } from '../../shared/models';
import { AuthApi } from '../api/auth.api';
import { getApiErrorMessage } from '../http/api-error';

const USER_KEY = 'gestion-tournoi-session';
const TOKEN_KEY = 'gestion-tournoi-token';

/** Lit la date d'expiration (`exp`) d'un JWT ; `null` si le jeton n'est pas un JWT lisible. */
export function getTokenExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) {
      return null;
    }
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const exp = (JSON.parse(json) as { exp?: unknown }).exp;
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(AuthApi);
  private readonly userState = signal<AuthUser | null>(null);

  readonly currentUser = this.userState.asReadonly();
  readonly authenticated = computed(() => this.userState() !== null);

  constructor() {
    this.restoreSession();
  }

  /** @returns `false` si les identifiants sont refusés (401) ; relance les autres erreurs. */
  async login(email: string, password: string): Promise<boolean> {
    try {
      const session = await firstValueFrom(this.api.login(email.trim().toLowerCase(), password));
      this.saveSession(session);
      return true;
    } catch (error) {
      if (error instanceof HttpErrorResponse && (error.status === 401 || error.status === 403)) {
        return false;
      }
      throw error;
    }
  }

  async register(
    name: string,
    email: string,
    password: string,
    role: UserRole = 'spectateur',
  ): Promise<{ success: boolean; message: string }> {
    try {
      const session = await firstValueFrom(
        this.api.register(name.trim(), email.trim().toLowerCase(), password, role),
      );
      this.saveSession(session);
      return { success: true, message: 'Compte créé avec succès.' };
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        return {
          success: false,
          message: getApiErrorMessage(error, 'Impossible de créer le compte.'),
        };
      }
      throw error;
    }
  }

  logout(): void {
    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    this.userState.set(null);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token || this.userState() === null) {
      return false;
    }
    const expiry = getTokenExpiry(token);
    if (expiry !== null && expiry <= Date.now()) {
      this.logout();
      return false;
    }
    return true;
  }

  getCurrentUser(): AuthUser | null {
    return this.userState();
  }

  getToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  private saveSession(session: AuthSession): void {
    sessionStorage.setItem(USER_KEY, JSON.stringify(session.user));
    sessionStorage.setItem(TOKEN_KEY, session.token);
    this.userState.set(session.user);
  }

  private restoreSession(): void {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const savedUser = sessionStorage.getItem(USER_KEY);
    if (!token || !savedUser) {
      this.logout();
      return;
    }

    try {
      this.userState.set(JSON.parse(savedUser) as AuthUser);
    } catch {
      this.logout();
      return;
    }
    this.isAuthenticated();
  }
}
