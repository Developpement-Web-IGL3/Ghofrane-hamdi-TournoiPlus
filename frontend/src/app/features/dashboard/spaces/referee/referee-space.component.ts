import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';

import { MatchesApi } from '../../../../core/api/matches.api';
import { getApiErrorMessage } from '../../../../core/http/api-error';
import { TournamentMatch } from '../../../../shared/models';
import { formatDateTime } from '../../../../shared/utils/date-format';
import { getMatchStatus } from '../../../../shared/utils/match-status';

@Component({
  selector: 'app-referee-space',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './referee-space.component.html',
})
export class RefereeSpace implements OnInit {
  private readonly matchesApi = inject(MatchesApi);

  readonly matches = signal<TournamentMatch[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading.set(true);
    this.error.set('');
    this.matchesApi.getAssigned().subscribe({
      next: (matches) => {
        this.matches.set([...matches].sort((first, second) => first.startAt.localeCompare(second.startAt)));
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(getApiErrorMessage(error));
      },
    });
  }

  getMatchStatus(match: TournamentMatch): string {
    return getMatchStatus(match);
  }

  getScore(match: TournamentMatch): string {
    return match.homeScore === null || match.awayScore === null
      ? '—'
      : `${match.homeScore} – ${match.awayScore}`;
  }

  formatDateTime(date: string): string {
    return formatDateTime(date);
  }
}
