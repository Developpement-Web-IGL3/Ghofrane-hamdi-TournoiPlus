import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { JoinRequestsApi } from '../../../../core/api/join-requests.api';
import { MatchesApi } from '../../../../core/api/matches.api';
import { TeamsApi } from '../../../../core/api/teams.api';
import { AuthService } from '../../../../core/auth/auth.service';
import { getApiErrorMessage } from '../../../../core/http/api-error';
import { AvailableTeam, TeamJoinRequest, TournamentMatch, TournamentTeam } from '../../../../shared/models';
import { formatDateTime } from '../../../../shared/utils/date-format';
import { getMatchStatus } from '../../../../shared/utils/match-status';

@Component({
  selector: 'app-player-space',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './player-space.component.html',
})
export class PlayerSpace implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly teamsApi = inject(TeamsApi);
  private readonly joinRequestsApi = inject(JoinRequestsApi);
  private readonly matchesApi = inject(MatchesApi);

  readonly currentUser = this.auth.getCurrentUser();
  readonly directory = signal<AvailableTeam[]>([]);
  readonly teams = signal<TournamentTeam[]>([]);
  readonly requests = signal<TeamJoinRequest[]>([]);
  readonly matches = signal<TournamentMatch[]>([]);
  readonly loading = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly pointsTotal = computed(() => {
    const email = this.currentUser?.email ?? '';
    return this.matches().reduce((total, match) => total + (match.playerPoints[email] ?? 0), 0);
  });

  ngOnInit(): void {
    this.refresh();
  }

  requestToJoin(team: TournamentTeam): void {
    this.error.set('');
    this.joinRequestsApi.create(team.id).subscribe({
      next: () => {
        this.message.set(`Votre demande pour rejoindre ${team.name} a été envoyée.`);
        this.refresh();
      },
      error: (error: unknown) => this.error.set(getApiErrorMessage(
        error,
        'Impossible d’envoyer la demande. L’équipe est peut-être complète ou les inscriptions sont fermées.',
      )),
    });
  }

  refreshSpace(): void {
    this.refresh(() => this.message.set('Votre espace a été actualisé.'));
  }

  getRequestForTeam(teamId: string): TeamJoinRequest | undefined {
    return this.requests().find((request) => request.teamId === teamId);
  }

  getPersonalPoints(match: TournamentMatch): number | null {
    const email = this.currentUser?.email;
    return email && Object.hasOwn(match.playerPoints, email) ? match.playerPoints[email] : null;
  }

  getMatchScore(match: TournamentMatch): string {
    return match.homeScore === null || match.awayScore === null
      ? 'À venir'
      : `${match.homeScore} – ${match.awayScore}`;
  }

  getMatchStatus(match: TournamentMatch): string {
    return getMatchStatus(match);
  }

  formatDateTime(date: string): string {
    return formatDateTime(date);
  }

  private refresh(onDone?: () => void): void {
    this.loading.set(true);
    forkJoin({
      directory: this.teamsApi.getAvailable(),
      teams: this.teamsApi.getMine(),
      requests: this.joinRequestsApi.getMine(),
      matches: this.matchesApi.getMine(),
    }).subscribe({
      next: (data) => {
        this.directory.set(data.directory);
        this.teams.set(data.teams);
        this.requests.set(data.requests);
        this.matches.set(data.matches);
        this.loading.set(false);
        onDone?.();
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(getApiErrorMessage(error));
      },
    });
  }
}
