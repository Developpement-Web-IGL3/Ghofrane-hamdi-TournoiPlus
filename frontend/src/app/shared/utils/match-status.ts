import { MatchStatusLabel, TournamentMatch } from '../models';

export function getMatchStatus(
  match: Pick<TournamentMatch, 'homeScore' | 'awayScore' | 'startAt' | 'endAt'>,
  now = Date.now(),
): MatchStatusLabel {
  if (match.homeScore !== null && match.awayScore !== null) {
    return 'Terminé';
  }

  const start = new Date(match.startAt).getTime();
  const end = new Date(match.endAt).getTime();
  if (now >= start && now <= end) {
    return 'En cours';
  }
  return now > end ? 'Score à saisir' : 'À venir';
}

export function isScored(match: Pick<TournamentMatch, 'homeScore' | 'awayScore'>): boolean {
  return match.homeScore !== null && match.awayScore !== null;
}
