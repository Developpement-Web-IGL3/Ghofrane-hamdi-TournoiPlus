import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '../../../../core/auth/auth.service';
import { PlayerSpace } from './player-space.component';

describe('PlayerSpace', () => {
  let http: HttpTestingController;
  const team = { id: 5, tournamentId: 1, ownerEmail: 'o@x.io', name: 'Les Aigles', capacity: 8, memberEmails: [] };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlayerSpace],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { getCurrentUser: () => ({ name: 'Joe', email: 'joe@x.io', role: 'joueur' }) } },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const flushAll = () => {
    http.expectOne('/api/teams/available').flush([{
      team,
      tournament: {
        id: 1, ownerEmail: 'o@x.io', name: 'Coupe', sport: 'Football', startDate: '2026-12-10',
        endDate: '2026-12-12', location: 'Tunis', format: 'ELIMINATION', status: 'OPEN', maxTeams: 8,
      },
    }]);
    http.expectOne('/api/teams/mine').flush([]);
    http.expectOne('/api/join-requests/mine').flush([]);
    http.expectOne('/api/matches/mine').flush([{
      id: 1, tournamentId: 1, homeTeamId: 5, awayTeamId: 6, startAt: '2026-12-10T09:00:00',
      endAt: '2026-12-10T10:00:00', playerPoints: { 'joe@x.io': 12 },
    }, {
      id: 2, tournamentId: 1, homeTeamId: 5, awayTeamId: 7, startAt: '2026-12-11T09:00:00',
      endAt: '2026-12-11T10:00:00', playerPoints: { 'joe@x.io': 8 },
    }]);
  };

  it('charge l’espace et additionne les points du joueur', async () => {
    const fixture = TestBed.createComponent(PlayerSpace);
    fixture.detectChanges();
    flushAll();
    await fixture.whenStable();

    expect(fixture.componentInstance.directory().length).toBe(1);
    expect(fixture.componentInstance.pointsTotal()).toBe(20);
  });

  it('envoie une demande pour rejoindre une équipe puis recharge', async () => {
    const fixture = TestBed.createComponent(PlayerSpace);
    fixture.detectChanges();
    flushAll();
    await fixture.whenStable();

    fixture.componentInstance.requestToJoin({ ...team, id: '5', tournamentId: '1' });
    const request = http.expectOne('/api/teams/5/join-requests');
    expect(request.request.method).toBe('POST');
    request.flush({ id: 9, teamId: 5, teamName: 'Les Aigles', playerEmail: 'joe@x.io', status: 'PENDING' });
    flushAll();

    expect(fixture.componentInstance.message()).toContain('Les Aigles');
  });
});
