import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { AuthSession, AuthUser, UserRole } from '../../shared/models';
import { API_URL } from '../config/api-url.token';
import { AuthResponseDto, toApiEnum, toSession, toUser, UserDto } from './api.mappers';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_URL)}/auth`;

  login(email: string, password: string): Observable<AuthSession> {
    return this.http.post<AuthResponseDto>(`${this.baseUrl}/login`, { email, password })
      .pipe(map(toSession));
  }

  register(name: string, email: string, password: string, role: UserRole): Observable<AuthSession> {
    return this.http.post<AuthResponseDto>(`${this.baseUrl}/register`, {
      name,
      email,
      password,
      role: toApiEnum(role),
    }).pipe(map(toSession));
  }

  /** Profil de l'utilisateur authentifié (valide aussi le jeton). */
  me(): Observable<AuthUser> {
    return this.http.get<UserDto>(`${this.baseUrl}/me`).pipe(map(toUser));
  }
}
