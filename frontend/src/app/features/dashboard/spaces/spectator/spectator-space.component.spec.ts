import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { SpectatorSpace } from './spectator-space.component';

describe('SpectatorSpace', () => {
  let http: HttpTestingController;
  const tournament = (id: number, name: string, sport: string, location: string) => ({
    id, ownerEmail: 'o@x.io', name, sport, startDate: '2026-12-10', endDate: '2026-12-12', location,
    format: 'ELIMINATION', status: 'OPEN', maxTeams: 8,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpectatorSpace],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const load = async () => {
    const fixture = TestBed.createComponent(SpectatorSpace);
    fixture.detectChanges();
    http.expectOne('/api/tournaments').flush([
      tournament(1, 'Coupe régionale', 'Football', 'Tunis'),
      tournament(2, 'Open de basket', 'Basketball', 'Gabès'),
    ]);
    http.expectOne('/api/matches').flush([]);
    http.expectOne('/api/follows').flush([2]);
    await fixture.whenStable();
    return fixture.componentInstance;
  };

  it('charge les tournois publics et les tournois suivis', async () => {
    const component = await load();
    expect(component.tournaments().length).toBe(2);
    expect(component.isFollowing('2')).toBe(true);
    expect(component.isFollowing('1')).toBe(false);
  });

  it('filtre par sport', async () => {
    const component = await load();
    component.sportFilter.set('Basketball');
    expect(component.filteredTournaments().map((item) => item.name)).toEqual(['Open de basket']);
  });

  it('suit puis ne suit plus un tournoi via l’API', async () => {
    const component = await load();
    const [first] = component.tournaments();

    component.toggleFollow(first);
    const follow = http.expectOne('/api/follows/1');
    expect(follow.request.method).toBe('PUT');
    follow.flush(null);
    expect(component.isFollowing('1')).toBe(true);

    component.toggleFollow(first);
    const unfollow = http.expectOne('/api/follows/1');
    expect(unfollow.request.method).toBe('DELETE');
    unfollow.flush(null);
    expect(component.isFollowing('1')).toBe(false);
  });
});
