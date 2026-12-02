import { getMatchStatus } from './match-status';

describe('getMatchStatus', () => {
  const base = { homeScore: null, awayScore: null, startAt: '2026-12-10T09:00', endAt: '2026-12-10T10:00' };
  const at = (value: string) => new Date(value).getTime();

  it('retourne le bon statut selon l’heure et le score', () => {
    expect(getMatchStatus(base, at('2026-12-10T08:00'))).toBe('À venir');
    expect(getMatchStatus(base, at('2026-12-10T09:30'))).toBe('En cours');
    expect(getMatchStatus(base, at('2026-12-10T11:00'))).toBe('Score à saisir');
    expect(getMatchStatus({ ...base, homeScore: 2, awayScore: 1 }, at('2026-12-10T11:00'))).toBe('Terminé');
  });
});
