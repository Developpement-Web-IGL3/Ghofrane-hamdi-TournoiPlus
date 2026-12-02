export type TournamentStatus = 'draft' | 'open' | 'in_progress' | 'completed';
export type TournamentFormat = 'elimination' | 'league' | 'groups';

export const TOURNAMENT_SPORTS = ['Basketball', 'Football', 'Volleyball', 'Handball'] as const;

export const TOURNAMENT_STATUS_LABELS: Record<TournamentStatus, string> = {
  draft: 'Brouillon',
  open: 'Inscriptions ouvertes',
  in_progress: 'En cours',
  completed: 'Terminé',
};

export const TOURNAMENT_FORMAT_LABELS: Record<TournamentFormat, string> = {
  elimination: 'Élimination directe',
  league: 'Championnat',
  groups: 'Phases de groupes',
};

export interface Tournament {
  id: string;
  ownerEmail: string;
  name: string;
  sport: string;
  startDate: string;
  endDate: string;
  location: string;
  description: string;
  rules: string;
  format: TournamentFormat;
  status: TournamentStatus;
  maxTeams: number;
}

export type TournamentInput = Omit<Tournament, 'id' | 'ownerEmail'>;
