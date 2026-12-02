import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { RefereeSummary } from '../../shared/models';
import { API_URL } from '../config/api-url.token';
import { toReferee, unwrapList, UserDto } from './api.mappers';

@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_URL)}/users`;

  /** Arbitres disponibles pour désigner un match. */
  getReferees(): Observable<RefereeSummary[]> {
    return this.http.get<UserDto[]>(`${this.baseUrl}/referees`)
      .pipe(map((body) => unwrapList(body).map(toReferee)));
  }
}
