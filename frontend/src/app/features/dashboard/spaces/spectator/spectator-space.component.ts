import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { FollowsApi } from '../../../../core/api/follows.api';
import { MatchesApi } from '../../../../core/api/matches.api';
import { TournamentsApi } from '../../../../core/api/tournaments.api';
import { getApiErrorMessage } from '../../../../core/http/api-error';
import {
  TOURNAMENT_SPORTS,
  TOURNAMENT_STATUS_LABELS,
  Tournament,
  TournamentMatch,
} from '../../../../shared/models';
import { formatDate, formatDateTime } from '../../../../shared/utils/date-format';
import { getMatchStatus } from '../../../../shared/utils/match-status';

@Component({
  selector: 'app-spectator-space',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './spectator-space.component.html',
})
export class SpectatorSpace implements OnInit {
  private readonly tournamentsApi = inject(TournamentsApi);
  private readonly matchesApi = inject(MatchesApi);
  private readonly followsApi = inject(FollowsApi);

  readonly tournaments = signal<Tournament[]>([]);
  readonly matches = signal<TournamentMatch[]>([]);
  readonly followedTournamentIds = signal<string[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly searchTerm = signal('');
  readonly cityFilter = signal('');
  readonly dateFilter = signal('');
  readonly sportFilter = signal('');
  readonly sports: readonly string[] = TOURNAMENT_SPORTS;
  readonly filteredTournaments = computed(() => {
    const searchTerm = this.searchTerm().trim().toLocaleLowerCase('fr');
    const cityFilter = this.cityFilter().trim().toLocaleLowerCase('fr');
    const dateFilter = this.dateFilter();
    const sportFilter = this.sportFilter().toLocaleLowerCase('fr');

    return this.tournaments().filter((tournament) => {
      const searchableText = `${tournament.name} ${tournament.location} ${tournament.sport}`
        .toLocaleLowerCase('fr');
      const matchesSearch = !searchTerm || searchableText.includes(searchTerm);
      const matchesCity = !cityFilter || tournament.location.toLocaleLowerCase('fr').includes(cityFilter);
      const matchesDate = !dateFilter || (
        tournament.startDate <= dateFilter && tournament.endDate >= dateFilter
      );
      const matchesSport = !sportFilter || tournament.sport.toLocaleLowerCase('fr') === sportFilter;

      return matchesSearch && matchesCity && matchesDate && matchesSport;
    });
  });
  readonly liveMatches = computed(() =>
    this.matches().filter((match) => getMatchStatus(match) === 'En cours').length,
  );
  readonly followedMatches = computed(() =>
    this.matches().filter((match) => this.followedTournamentIds().includes(match.tournamentId)),
  );

  ngOnInit(): void {
    this.refreshSpace();
  }

  toggleFollow(tournament: Tournament): void {
    const following = this.isFollowing(tournament.id);
    const request = following
      ? this.followsApi.unfollow(tournament.id)
      : this.followsApi.follow(tournament.id);
    request.subscribe({
      next: () => this.followedTournamentIds.update((ids) => following
        ? ids.filter((id) => id !== tournament.id)
        : [...ids, tournament.id]),
      error: (error: unknown) => this.error.set(getApiErrorMessage(error)),
    });
  }

  refreshSpace(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      tournaments: this.tournamentsApi.getPublic(),
      matches: this.matchesApi.getPublic(),
      followed: this.followsApi.getFollowedTournamentIds(),
    }).subscribe({
      next: (data) => {
        this.tournaments.set(data.tournaments);
        this.matches.set(data.matches);
        this.followedTournamentIds.set(data.followed);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(getApiErrorMessage(error));
      },
    });
  }

  updateSearchTerm(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  updateCityFilter(event: Event): void {
    this.cityFilter.set((event.target as HTMLInputElement).value);
  }

  updateDateFilter(event: Event): void {
    this.dateFilter.set((event.target as HTMLInputElement).value);
  }

  updateSportFilter(event: Event): void {
    this.sportFilter.set((event.target as HTMLSelectElement).value);
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.cityFilter.set('');
    this.dateFilter.set('');
    this.sportFilter.set('');
  }

  isFollowing(tournamentId: string): boolean {
    return this.followedTournamentIds().includes(tournamentId);
  }

  getMatchesForTournament(tournamentId: string): TournamentMatch[] {
    return this.matches().filter((match) => match.tournamentId === tournamentId);
  }

  getMatchStatus(match: TournamentMatch): string {
    return getMatchStatus(match);
  }

  getScore(match: TournamentMatch): string {
    return match.homeScore === null || match.awayScore === null
      ? '—'
      : `${match.homeScore} – ${match.awayScore}`;
  }

  formatDate(date: string): string {
    return formatDate(date);
  }

  formatDateTime(date: string): string {
    return formatDateTime(date);
  }

  formatStatus(status: Tournament['status']): string {
    return TOURNAMENT_STATUS_LABELS[status];
  }
}
