import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { API_URL } from '../config/api-url.token';
import { unwrapList } from './api.mappers';

@Injectable({ providedIn: 'root' })
export class FollowsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_URL)}/follows`;

  /** Identifiants des tournois suivis par le spectateur connecté. */
  getFollowedTournamentIds(): Observable<string[]> {
    return this.http.get<Array<string | number>>(this.baseUrl)
      .pipe(map((body) => unwrapList(body).map(String)));
  }

  follow(tournamentId: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${tournamentId}`, {});
  }

  unfollow(tournamentId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${tournamentId}`);
  }
}
