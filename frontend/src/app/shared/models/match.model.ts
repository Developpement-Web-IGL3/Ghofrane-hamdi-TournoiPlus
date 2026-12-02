export interface TournamentMatch {
  id: string;
  tournamentId: string;
  tournamentName: string;
  ownerEmail: string;
  refereeEmail?: string;
  homeTeamId: string;
  homeTeamName: string;
  awayTeamId: string;
  awayTeamName: string;
  startAt: string;
  endAt: string;
  location: string;
  homeScore: number | null;
  awayScore: number | null;
  /** Points marqués par joueur (clé : e-mail du joueur). */
  playerPoints: Record<string, number>;
}

export interface MatchInput {
  refereeEmail: string;
  homeTeamId: string;
  awayTeamId: string;
  startAt: string;
  endAt: string;
  location: string;
}

export type MatchStatusLabel = 'Terminé' | 'En cours' | 'Score à saisir' | 'À venir';
