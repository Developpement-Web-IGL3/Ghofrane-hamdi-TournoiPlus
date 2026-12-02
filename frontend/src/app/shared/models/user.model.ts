export const ACCOUNT_ROLES = ['organisateur', 'joueur', 'spectateur', 'arbitre'] as const;
export type UserRole = (typeof ACCOUNT_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  organisateur: 'Organisateur',
  joueur: 'Joueur',
  spectateur: 'Spectateur',
  arbitre: 'Arbitre',
};

export interface AuthUser {
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}

export type RefereeSummary = Pick<AuthUser, 'name' | 'email'>;
