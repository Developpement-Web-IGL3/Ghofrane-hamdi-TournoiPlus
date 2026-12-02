import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TournamentInput } from '../../shared/models';
import { TournamentsApi } from './tournaments.api';

describe('TournamentsApi', () => {
  let api: TournamentsApi;
  let http: HttpTestingController;

  const input: TournamentInput = {
    name: 'Coupe régionale', sport: 'Football', startDate: '2026-12-10', endDate: '2026-12-12',
    location: 'Stade municipal', description: '', rules: '', format: 'elimination', status: 'open', maxTeams: 8,
  };
  const dto = { id: 1, ownerEmail: 'o@x.io', ...input, format: 'ELIMINATION', status: 'OPEN' };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(TournamentsApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('liste mes tournois (tableau JSON Spring)', () => {
    let result: unknown;
    api.getMine().subscribe((value) => (result = value));
    http.expectOne('/api/tournaments/mine').flush([dto]);
    expect(result).toEqual([{ ...input, id: '1', ownerEmail: 'o@x.io' }]);
  });

  it('crée un tournoi avec des enums en majuscules', () => {
    api.create(input).subscribe();
    const request = http.expectOne('/api/tournaments');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toMatchObject({ format: 'ELIMINATION', status: 'OPEN' });
    request.flush(dto);
  });

  it('modifie et supprime un tournoi', () => {
    api.update('1', input).subscribe();
    const update = http.expectOne('/api/tournaments/1');
    expect(update.request.method).toBe('PUT');
    update.flush(dto);

    api.delete('1').subscribe();
    const remove = http.expectOne('/api/tournaments/1');
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });
});
