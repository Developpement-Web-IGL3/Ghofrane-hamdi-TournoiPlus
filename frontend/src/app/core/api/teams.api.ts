import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { AvailableTeam, TeamInput, TournamentTeam } from '../../shared/models';
import { API_URL } from '../config/api-url.token';
import {
  AvailableTeamDto, TeamDto, toTeam, toTournament, unwrapList,
} from './api.mappers';

@Injectable({ providedIn: 'root' })
export class TeamsApi {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  getByTournament(tournamentId: string): Observable<TournamentTeam[]> {
    return this.http.get<TeamDto[]>(`${this.apiUrl}/tournaments/${tournamentId}/teams`)
      .pipe(map((body) => unwrapList(body).map(toTeam)));
  }

  create(tournamentId: string, input: TeamInput): Observable<TournamentTeam> {
    return this.http.post<TeamDto>(`${this.apiUrl}/tournaments/${tournamentId}/teams`, input).pipe(map(toTeam));
  }

  update(teamId: string, input: TeamInput): Observable<TournamentTeam> {
    return this.http.put<TeamDto>(`${this.apiUrl}/teams/${teamId}`, input).pipe(map(toTeam));
  }

  delete(teamId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/teams/${teamId}`);
  }

  removeMember(teamId: string, playerEmail: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/teams/${teamId}/members`, {
      params: new HttpParams().set('email', playerEmail),
    });
  }

  /** Équipes d'un joueur connecté. */
  getMine(): Observable<TournamentTeam[]> {
    return this.http.get<TeamDto[]>(`${this.apiUrl}/teams/mine`)
      .pipe(map((body) => unwrapList(body).map(toTeam)));
  }

  /** Équipes ouvertes aux inscriptions que le joueur peut encore rejoindre. */
  getAvailable(): Observable<AvailableTeam[]> {
    return this.http.get<AvailableTeamDto[]>(`${this.apiUrl}/teams/available`).pipe(
      map((body) => unwrapList(body).map((entry) => ({
        team: toTeam(entry.team),
        tournament: toTournament(entry.tournament),
      }))),
    );
  }
}
