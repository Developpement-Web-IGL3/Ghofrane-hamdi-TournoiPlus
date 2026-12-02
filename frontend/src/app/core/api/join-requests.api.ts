import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { TeamJoinRequest } from '../../shared/models';
import { API_URL } from '../config/api-url.token';
import { JoinRequestDto, toJoinRequest, unwrapList } from './api.mappers';

@Injectable({ providedIn: 'root' })
export class JoinRequestsApi {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  /** Demandes envoyées par le joueur connecté. */
  getMine(): Observable<TeamJoinRequest[]> {
    return this.http.get<JoinRequestDto[]>(`${this.apiUrl}/join-requests/mine`)
      .pipe(map((body) => unwrapList(body).map(toJoinRequest)));
  }

  /** Demandes reçues pour un tournoi de l'organisateur. */
  getByTournament(tournamentId: string): Observable<TeamJoinRequest[]> {
    return this.http.get<JoinRequestDto[]>(`${this.apiUrl}/tournaments/${tournamentId}/join-requests`)
      .pipe(map((body) => unwrapList(body).map(toJoinRequest)));
  }

  create(teamId: string): Observable<TeamJoinRequest> {
    return this.http.post<JoinRequestDto>(`${this.apiUrl}/teams/${teamId}/join-requests`, {})
      .pipe(map(toJoinRequest));
  }

  review(requestId: string, approved: boolean, reason = ''): Observable<TeamJoinRequest> {
    return this.http.patch<JoinRequestDto>(`${this.apiUrl}/join-requests/${requestId}`, {
      status: approved ? 'APPROVED' : 'REJECTED',
      reason: reason.trim(),
    }).pipe(map(toJoinRequest));
  }
}
