import { Tournament } from './tournament.model';

export interface TournamentTeam {
  id: string;
  tournamentId: string;
  ownerEmail: string;
  name: string;
  capacity: number;
  memberEmails: string[];
}

export type TeamInput = Pick<TournamentTeam, 'name' | 'capacity'>;

/** Équipe qu'un joueur peut rejoindre, avec son tournoi. */
export interface AvailableTeam {
  team: TournamentTeam;
  tournament: Tournament;
}
