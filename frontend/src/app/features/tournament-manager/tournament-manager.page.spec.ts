import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TournamentManagerPage } from './tournament-manager.page';

describe('TournamentManagerPage', () => {
  let http: HttpTestingController;
  const tournament = {
    id: 1, ownerEmail: 'o@x.io', name: 'Coupe', sport: 'Football', startDate: '2026-12-10',
    endDate: '2026-12-12', location: 'Tunis', format: 'ELIMINATION', status: 'OPEN', maxTeams: 8,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TournamentManagerPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('charge mes tournois puis les équipes du premier tournoi', async () => {
    const fixture = TestBed.createComponent(TournamentManagerPage);
    fixture.detectChanges();
    http.expectOne('/api/tournaments/mine').flush([tournament]);
    http.expectOne('/api/tournaments/1/teams').flush([
      { id: 5, tournamentId: 1, ownerEmail: 'o@x.io', name: 'Aigles', capacity: 8, memberEmails: [] },
    ]);
    await fixture.whenStable();

    expect(fixture.componentInstance.selectedTournament()?.id).toBe('1');
    expect(fixture.componentInstance.teams().map((team) => team.name)).toEqual(['Aigles']);
  });

  it('affiche l’erreur de l’API quand le chargement échoue', async () => {
    const fixture = TestBed.createComponent(TournamentManagerPage);
    fixture.detectChanges();
    http.expectOne('/api/tournaments/mine').flush(null, { status: 0, statusText: 'Unknown Error' });
    await fixture.whenStable();

    expect(fixture.componentInstance.error()).toContain('Impossible de joindre le serveur');
  });
});
