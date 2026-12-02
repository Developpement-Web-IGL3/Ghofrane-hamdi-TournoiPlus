import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { MatchInput, TournamentMatch } from '../../shared/models';
import { API_URL } from '../config/api-url.token';
import { MatchDto, toMatch, toMatchPayload, unwrapList } from './api.mappers';

@Injectable({ providedIn: 'root' })
export class MatchesApi {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  getByTournament(tournamentId: string): Observable<TournamentMatch[]> {
    return this.list(`${this.apiUrl}/tournaments/${tournamentId}/matches`);
  }

  /** Matchs publics (tournois non brouillon). */
  getPublic(): Observable<TournamentMatch[]> {
    return this.list(`${this.apiUrl}/matches`);
  }

  /** Matchs des équipes du joueur connecté. */
  getMine(): Observable<TournamentMatch[]> {
    return this.list(`${this.apiUrl}/matches/mine`);
  }

  /** Matchs désignés à l'arbitre connecté. */
  getAssigned(): Observable<TournamentMatch[]> {
    return this.list(`${this.apiUrl}/matches/assigned`);
  }

  create(tournamentId: string, input: MatchInput): Observable<TournamentMatch> {
    return this.http.post<MatchDto>(`${this.apiUrl}/tournaments/${tournamentId}/matches`, toMatchPayload(input))
      .pipe(map(toMatch));
  }

  update(matchId: string, input: MatchInput): Observable<TournamentMatch> {
    return this.http.put<MatchDto>(`${this.apiUrl}/matches/${matchId}`, toMatchPayload(input))
      .pipe(map(toMatch));
  }

  delete(matchId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/matches/${matchId}`);
  }

  setScore(matchId: string, homeScore: number | null, awayScore: number | null): Observable<TournamentMatch> {
    return this.http.patch<MatchDto>(`${this.apiUrl}/matches/${matchId}/score`, { homeScore, awayScore })
      .pipe(map(toMatch));
  }

  setPlayerPoints(matchId: string, playerEmail: string, points: number | null): Observable<TournamentMatch> {
    return this.http.patch<MatchDto>(`${this.apiUrl}/matches/${matchId}/player-points`, { playerEmail, points })
      .pipe(map(toMatch));
  }

  private list(url: string): Observable<TournamentMatch[]> {
    return this.http.get<MatchDto[]>(url).pipe(map((body) => unwrapList(body).map(toMatch)));
  }
}
