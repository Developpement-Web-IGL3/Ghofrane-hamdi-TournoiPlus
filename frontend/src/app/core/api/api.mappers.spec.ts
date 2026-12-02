import { toJoinRequest, toMatch, toRole, toSession, toTournament, toTournamentPayload, unwrapList } from './api.mappers';

describe('api.mappers', () => {
  it('normalise les rôles Spring (ROLE_, majuscules, anglais)', () => {
    expect(toRole('ROLE_ORGANISATEUR')).toBe('organisateur');
    expect(toRole('JOUEUR')).toBe('joueur');
    expect(toRole('REFEREE')).toBe('arbitre');
    expect(toRole(undefined)).toBe('spectateur');
  });

  it('accepte une réponse d’authentification imbriquée ou à plat', () => {
    const nested = toSession({ token: 'a.b.c', user: { name: 'Sam', email: 's@x.io', role: 'ARBITRE' } });
    const flat = toSession({ accessToken: 'jwt', name: 'Sam', email: 's@x.io', roles: ['ROLE_JOUEUR'] });
    expect(nested).toEqual({ token: 'a.b.c', user: { name: 'Sam', email: 's@x.io', role: 'arbitre' } });
    expect(flat.user.role).toBe('joueur');
    expect(() => toSession({ name: 'Sam' })).toThrow();
  });

  it('convertit un tournoi (id numérique, enums en majuscules)', () => {
    const tournament = toTournament({
      id: 7, ownerEmail: 'o@x.io', name: 'Coupe', sport: 'Football', startDate: '2026-12-10',
      endDate: '2026-12-12', format: 'LEAGUE', status: 'IN_PROGRESS', maxTeams: 8,
    });
    expect(tournament).toMatchObject({ id: '7', format: 'league', status: 'in_progress', location: '' });
  });

  it('envoie les enums en majuscules', () => {
    const payload = toTournamentPayload({
      name: 'Coupe', sport: 'Football', startDate: '2026-12-10', endDate: '2026-12-12', location: 'Stade',
      description: '', rules: '', format: 'groups', status: 'open', maxTeams: 8,
    });
    expect(payload).toMatchObject({ format: 'GROUPS', status: 'OPEN' });
  });

  it('convertit matchs et demandes', () => {
    const match = toMatch({
      id: 1, tournamentId: 2, homeTeamId: 3, awayTeamId: 4, startAt: '2026-12-10T09:00:00', endAt: '2026-12-10T10:00:00',
      homeScore: null, playerPoints: null,
    });
    expect(match).toMatchObject({ id: '1', tournamentId: '2', homeScore: null, awayScore: null, playerPoints: {} });
    expect(toJoinRequest({ id: 9, teamId: 3, playerEmail: 'p@x.io', status: 'PENDING' }))
      .toMatchObject({ id: '9', status: 'pending', reason: '' });
  });

  it('déballe les pages Spring Data', () => {
    expect(unwrapList([1, 2])).toEqual([1, 2]);
    expect(unwrapList({ content: [3] })).toEqual([3]);
    expect(unwrapList(null)).toEqual([]);
  });
});
