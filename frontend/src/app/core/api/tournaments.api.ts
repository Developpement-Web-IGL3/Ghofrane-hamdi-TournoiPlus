import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { Tournament, TournamentInput } from '../../shared/models';
import { API_URL } from '../config/api-url.token';
import { toTournament, toTournamentPayload, TournamentDto, unwrapList } from './api.mappers';

@Injectable({ providedIn: 'root' })
export class TournamentsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_URL)}/tournaments`;

  /** Tournois publics (hors brouillons). */
  getPublic(): Observable<Tournament[]> {
    return this.http.get<TournamentDto[]>(this.baseUrl)
      .pipe(map((body) => unwrapList(body).map(toTournament)));
  }

  /** Tournois de l'organisateur connecté. */
  getMine(): Observable<Tournament[]> {
    return this.http.get<TournamentDto[]>(`${this.baseUrl}/mine`)
      .pipe(map((body) => unwrapList(body).map(toTournament)));
  }

  create(input: TournamentInput): Observable<Tournament> {
    return this.http.post<TournamentDto>(this.baseUrl, toTournamentPayload(input)).pipe(map(toTournament));
  }

  update(id: string, input: TournamentInput): Observable<Tournament> {
    return this.http.put<TournamentDto>(`${this.baseUrl}/${id}`, toTournamentPayload(input)).pipe(map(toTournament));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
