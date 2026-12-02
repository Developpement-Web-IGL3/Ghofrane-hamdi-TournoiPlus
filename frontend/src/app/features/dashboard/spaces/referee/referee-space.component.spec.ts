import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { RefereeSpace } from './referee-space.component';

describe('RefereeSpace', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefereeSpace],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('charge et affiche les matchs désignés', async () => {
    const fixture = TestBed.createComponent(RefereeSpace);
    fixture.detectChanges();
    http.expectOne('/api/matches/assigned').flush([{
      id: 1, tournamentId: 1, tournamentName: 'Coupe régionale', homeTeamId: 1, homeTeamName: 'Les Aigles',
      awayTeamId: 2, awayTeamName: 'Les Lions', startAt: '2026-12-10T09:00:00', endAt: '2026-12-10T10:00:00',
      location: 'Terrain 1',
    }]);
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Coupe régionale');
    expect(text).toContain('Les Aigles');
    expect(text).toContain('Les Lions');
  });

  it('affiche l’erreur de l’API', async () => {
    const fixture = TestBed.createComponent(RefereeSpace);
    fixture.detectChanges();
    http.expectOne('/api/matches/assigned').flush({ message: 'Accès refusé' }, { status: 403, statusText: 'Forbidden' });
    await fixture.whenStable();

    expect(fixture.componentInstance.error()).toBe('Accès refusé');
  });
});
