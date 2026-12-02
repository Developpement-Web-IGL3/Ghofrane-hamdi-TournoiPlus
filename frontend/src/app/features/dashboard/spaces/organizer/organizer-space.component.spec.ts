import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { OrganizerSpace } from './organizer-space.component';

describe('OrganizerSpace', () => {
  let http: HttpTestingController;
  const tournament = {
    id: 1, ownerEmail: 'o@x.io', name: 'Coupe', sport: 'Football', startDate: '2026-12-10',
    endDate: '2026-12-12', location: 'Tunis', format: 'ELIMINATION', status: 'OPEN', maxTeams: 8,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganizerSpace],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const loadWithTournament = async () => {
    const fixture = TestBed.createComponent(OrganizerSpace);
    fixture.detectChanges();
    http.expectOne('/api/tournaments/mine').flush([tournament]);
    http.expectOne('/api/users/referees').flush([{ name: 'Ref', email: 'REF@x.io' }]);
    http.expectOne('/api/tournaments/1/teams').flush([
      { id: 5, tournamentId: 1, ownerEmail: 'o@x.io', name: 'Aigles', capacity: 8, memberEmails: ['a@x.io', 'b@x.io'] },
    ]);
    http.expectOne('/api/tournaments/1/join-requests').flush([
      { id: 3, teamId: 5, teamName: 'Aigles', playerEmail: 'c@x.io', status: 'PENDING' },
    ]);
    http.expectOne('/api/tournaments/1/matches').flush([
      { id: 8, tournamentId: 1, homeTeamId: 5, awayTeamId: 6, startAt: '2026-12-10T09:00:00', endAt: '2026-12-10T10:00:00', homeScore: 2, awayScore: 1 },
    ]);
    await fixture.whenStable();
    return fixture.componentInstance;
  };

  it('agrège équipes, joueurs, demandes et matchs de tous les tournois', async () => {
    const component = await loadWithTournament();

    expect(component.teamCount()).toBe(1);
    expect(component.registeredPlayers()).toBe(2);
    expect(component.pendingRegistrations()).toBe(1);
    expect(component.playedMatches()).toBe(1);
    expect(component.referees()).toEqual([{ name: 'Ref', email: 'ref@x.io' }]);
  });

  it('accepte une inscription via l’API puis recharge les données', async () => {
    const component = await loadWithTournament();

    component.reviewRegistration(component.getJoinRequests('1')[0], true);
    const review = http.expectOne('/api/join-requests/3');
    expect(review.request.method).toBe('PATCH');
    expect(review.request.body).toEqual({ status: 'APPROVED', reason: '' });
    review.flush({ id: 3, teamId: 5, playerEmail: 'c@x.io', status: 'APPROVED' });
    http.expectOne('/api/tournaments/mine').flush([]);

    expect(component.message()).toBe('Inscription acceptée.');
  });

  it('affiche le message d’erreur renvoyé par l’API (conflit de calendrier)', async () => {
    const component = await loadWithTournament();

    component.deleteMatch(component.getMatches('1')[0]);
    http.expectOne('/api/matches/8').flush({ message: 'Match verrouillé' }, { status: 409, statusText: 'Conflict' });

    expect(component.error()).toBe('Match verrouillé');
  });
});
