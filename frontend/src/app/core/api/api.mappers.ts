/**
 * Conversion entre les DTO JSON de Spring Boot et les modèles du front.
 *
 * Toute adaptation au contrat de l'API (casse des enums, ids numériques,
 * enveloppes de pagination…) se fait ICI, à un seul endroit.
 */
import {
  ACCOUNT_ROLES,
  AuthSession,
  AuthUser,
  JoinRequestStatus,
  MatchInput,
  RefereeSummary,
  TeamJoinRequest,
  Tournament,
  TournamentFormat,
  TournamentInput,
  TournamentMatch,
  TournamentStatus,
  TournamentTeam,
  UserRole,
} from '../../shared/models';

type Id = string | number;

export interface UserDto { name: string; email: string; role?: string; roles?: string[] }
export interface AuthResponseDto extends Partial<UserDto> {
  token?: string;
  accessToken?: string;
  user?: UserDto;
}
export interface TournamentDto {
  id: Id; ownerEmail: string; name: string; sport: string; startDate: string; endDate: string;
  location?: string; description?: string; rules?: string; format?: string; status?: string; maxTeams: number;
}
export interface TeamDto {
  id: Id; tournamentId: Id; ownerEmail: string; name: string; capacity: number; memberEmails?: string[];
}
export interface JoinRequestDto {
  id: Id; teamId: Id; teamName?: string; playerEmail: string; status: string; reason?: string | null;
}
export interface MatchDto {
  id: Id; tournamentId: Id; tournamentName?: string; ownerEmail?: string; refereeEmail?: string | null;
  homeTeamId: Id; homeTeamName?: string; awayTeamId: Id; awayTeamName?: string;
  startAt: string; endAt: string; location?: string;
  homeScore?: number | null; awayScore?: number | null; playerPoints?: Record<string, number> | null;
}
export interface AvailableTeamDto { team: TeamDto; tournament: TournamentDto }

/** Accepte un tableau, ou une page Spring Data (`{ content: [...] }`). */
export function unwrapList<T>(body: T[] | { content: T[] } | null | undefined): T[] {
  if (Array.isArray(body)) {
    return body;
  }
  return body && Array.isArray(body.content) ? body.content : [];
}

/** Les enums Java sont envoyés en MAJUSCULES (ex. IN_PROGRESS). */
export const toApiEnum = (value: string): string => value.toUpperCase();

const normalizeEnum = (value: string | undefined | null): string =>
  (value ?? '').replace(/^ROLE_/i, '').trim().toLowerCase();

const ROLE_ALIASES: Record<string, UserRole> = {
  organizer: 'organisateur',
  player: 'joueur',
  spectator: 'spectateur',
  referee: 'arbitre',
};

export function toRole(raw: string | undefined): UserRole {
  const value = normalizeEnum(raw);
  const role = ACCOUNT_ROLES.find((known) => known === value) ?? ROLE_ALIASES[value];
  return role ?? 'spectateur';
}

export function toUser(dto: UserDto): AuthUser {
  return { name: dto.name, email: dto.email, role: toRole(dto.role ?? dto.roles?.[0]) };
}

export function toSession(dto: AuthResponseDto): AuthSession {
  const token = dto.token ?? dto.accessToken;
  const userDto = dto.user ?? (dto.email ? (dto as UserDto) : null);
  if (!token || !userDto) {
    throw new Error('Réponse d’authentification invalide.');
  }
  return { token, user: toUser(userDto) };
}

export function toReferee(dto: UserDto): RefereeSummary {
  return { name: dto.name, email: dto.email.trim().toLowerCase() };
}

export function toTournament(dto: TournamentDto): Tournament {
  return {
    id: String(dto.id),
    ownerEmail: dto.ownerEmail,
    name: dto.name,
    sport: dto.sport,
    startDate: dto.startDate,
    endDate: dto.endDate,
    location: dto.location ?? '',
    description: dto.description ?? '',
    rules: dto.rules ?? '',
    format: (normalizeEnum(dto.format) || 'elimination') as TournamentFormat,
    status: (normalizeEnum(dto.status) || 'open') as TournamentStatus,
    maxTeams: dto.maxTeams,
  };
}

export function toTournamentPayload(input: TournamentInput): Record<string, unknown> {
  return { ...input, format: toApiEnum(input.format), status: toApiEnum(input.status) };
}

export function toTeam(dto: TeamDto): TournamentTeam {
  return {
    id: String(dto.id),
    tournamentId: String(dto.tournamentId),
    ownerEmail: dto.ownerEmail,
    name: dto.name,
    capacity: dto.capacity,
    memberEmails: dto.memberEmails ?? [],
  };
}

export function toJoinRequest(dto: JoinRequestDto): TeamJoinRequest {
  return {
    id: String(dto.id),
    teamId: String(dto.teamId),
    teamName: dto.teamName ?? '',
    playerEmail: dto.playerEmail,
    status: (normalizeEnum(dto.status) || 'pending') as JoinRequestStatus,
    reason: dto.reason ?? '',
  };
}

export function toMatch(dto: MatchDto): TournamentMatch {
  return {
    id: String(dto.id),
    tournamentId: String(dto.tournamentId),
    tournamentName: dto.tournamentName ?? '',
    ownerEmail: dto.ownerEmail ?? '',
    refereeEmail: dto.refereeEmail ?? undefined,
    homeTeamId: String(dto.homeTeamId),
    homeTeamName: dto.homeTeamName ?? 'Équipe',
    awayTeamId: String(dto.awayTeamId),
    awayTeamName: dto.awayTeamName ?? 'Équipe',
    startAt: dto.startAt,
    endAt: dto.endAt,
    location: dto.location ?? '',
    homeScore: dto.homeScore ?? null,
    awayScore: dto.awayScore ?? null,
    playerPoints: dto.playerPoints ?? {},
  };
}

export function toMatchPayload(input: MatchInput): Record<string, unknown> {
  return { ...input, refereeEmail: input.refereeEmail || null };
}
