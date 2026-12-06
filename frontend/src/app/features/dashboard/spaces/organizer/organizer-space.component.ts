import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, catchError, forkJoin, map, of, switchMap } from 'rxjs';

import { JoinRequestsApi } from '../../../../core/api/join-requests.api';
import { MatchesApi } from '../../../../core/api/matches.api';
import { TeamsApi } from '../../../../core/api/teams.api';
import { TournamentsApi } from '../../../../core/api/tournaments.api';
import { UsersApi } from '../../../../core/api/users.api';
import { getApiErrorMessage } from '../../../../core/http/api-error';
import {
  MatchInput,
  RefereeSummary,
  TOURNAMENT_FORMAT_LABELS,
  TOURNAMENT_SPORTS,
  TOURNAMENT_STATUS_LABELS,
  TeamJoinRequest,
  Tournament,
  TournamentFormat,
  TournamentMatch,
  TournamentStatus,
  TournamentTeam,
} from '../../../../shared/models';
import { formatDate, formatDateTime, localDate } from '../../../../shared/utils/date-format';
import { getMatchStatus, isScored } from '../../../../shared/utils/match-status';

type ByTournament<T> = Record<string, T[]>;

@Component({
  selector: 'app-organizer-space',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './organizer-space.component.html',
})
export class OrganizerSpace implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly tournamentsApi = inject(TournamentsApi);
  private readonly teamsApi = inject(TeamsApi);
  private readonly joinRequestsApi = inject(JoinRequestsApi);
  private readonly matchesApi = inject(MatchesApi);
  private readonly usersApi = inject(UsersApi);

  readonly tournamentForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    sport: ['', [Validators.required, Validators.maxLength(50)]],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    location: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', Validators.maxLength(1000)],
    rules: ['', Validators.maxLength(2000)],
    format: this.formBuilder.nonNullable.control<TournamentFormat>('elimination'),
    status: this.formBuilder.nonNullable.control<TournamentStatus>('open'),
    maxTeams: [16, [Validators.required, Validators.min(2), Validators.max(100)]],
  });

  readonly sports: readonly string[] = TOURNAMENT_SPORTS;

  readonly teamForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(60)]],
    capacity: [8, [Validators.required, Validators.min(2), Validators.max(100)]],
  });

  readonly matchForm = this.formBuilder.nonNullable.group({
    homeTeamId: ['', Validators.required],
    awayTeamId: ['', Validators.required],
    startAt: ['', Validators.required],
    endAt: ['', Validators.required],
    location: ['', [Validators.required, Validators.maxLength(100)]],
    refereeEmail: [''],
  });

  readonly referees = signal<RefereeSummary[]>([]);
  readonly tournaments = signal<Tournament[]>([]);
  private readonly teamsByTournament = signal<ByTournament<TournamentTeam>>({});
  private readonly requestsByTournament = signal<ByTournament<TeamJoinRequest>>({});
  private readonly matchesByTournament = signal<ByTournament<TournamentMatch>>({});

  readonly loading = signal(false);
  readonly showTournamentForm = signal(false);
  readonly editingTournamentId = signal<string | null>(null);
  readonly showTeamFormFor = signal<string | null>(null);
  readonly showMatchFormFor = signal<string | null>(null);
  readonly editingMatchId = signal<string | null>(null);
  readonly message = signal('');
  readonly error = signal('');

  private readonly allTeams = computed(() => Object.values(this.teamsByTournament()).flat());
  private readonly allRequests = computed(() => Object.values(this.requestsByTournament()).flat());
  private readonly allMatches = computed(() => Object.values(this.matchesByTournament()).flat());

  readonly activeTournaments = computed(() =>
    this.tournaments().filter((tournament) => this.getTournamentPhase(tournament) === 'En cours').length,
  );

  readonly upcomingTournaments = computed(() =>
    this.tournaments().filter((tournament) => this.getTournamentPhase(tournament) === 'À venir').length,
  );

  readonly completedTournaments = computed(() =>
    this.tournaments().filter((tournament) => this.getTournamentPhase(tournament) === 'Terminé').length,
  );

  readonly draftTournaments = computed(() =>
    this.tournaments().filter((tournament) => tournament.status === 'draft').length,
  );

  readonly registeredPlayers = computed(() =>
    this.allTeams().reduce((total, team) => total + team.memberEmails.length, 0),
  );

  readonly teamCount = computed(() => this.allTeams().length);
  readonly playedMatches = computed(() => this.allMatches().filter(isScored).length);
  readonly simulatedRevenue = 0;

  readonly matchProgress = computed(() => this.tournaments().map((tournament) => {
    const matches = this.matchesByTournament()[tournament.id] ?? [];
    const played = matches.filter(isScored).length;

    return {
      id: tournament.id,
      name: tournament.name,
      played,
      total: matches.length,
      percentage: matches.length === 0 ? 0 : Math.round((played / matches.length) * 100),
    };
  }));

  readonly pendingRegistrations = computed(() =>
    this.allRequests().filter((request) => request.status === 'pending').length,
  );

  readonly matchesToday = computed(() => {
    const today = localDate();
    return this.allMatches().filter((match) => match.startAt.slice(0, 10) === today).length;
  });

  readonly matchesWithoutScore = computed(() =>
    this.allMatches().filter((match) => !isScored(match)).length,
  );

  ngOnInit(): void {
    this.refresh();

    this.usersApi.getReferees().pipe(
      catchError(() => of([] as RefereeSummary[])),
    ).subscribe({
      next: (referees) => this.referees.set(referees),
    });
  }

  openCreateTournament(): void {
    this.editingTournamentId.set(null);
    this.tournamentForm.reset({
      name: '',
      sport: '',
      startDate: '',
      endDate: '',
      location: '',
      description: '',
      rules: '',
      format: 'elimination',
      status: 'open',
      maxTeams: 16,
    });
    this.message.set('');
    this.error.set('');
    this.showTournamentForm.set(true);
  }

  editTournament(tournament: Tournament): void {
    this.editingTournamentId.set(tournament.id);
    this.tournamentForm.reset({
      name: tournament.name,
      sport: tournament.sport,
      startDate: tournament.startDate,
      endDate: tournament.endDate,
      location: tournament.location,
      description: tournament.description,
      rules: tournament.rules,
      format: tournament.format,
      status: tournament.status,
      maxTeams: tournament.maxTeams,
    });
    this.message.set('');
    this.error.set('');
    this.showTournamentForm.set(true);
  }

  closeTournamentForm(): void {
    this.showTournamentForm.set(false);
    this.editingTournamentId.set(null);
    this.tournamentForm.reset();
    this.error.set('');
  }

  saveTournament(): void {
    this.message.set('');
    this.error.set('');

    this.trimRequired(
      this.tournamentForm.controls.name,
      this.tournamentForm.controls.sport,
      this.tournamentForm.controls.location,
    );

    if (this.tournamentForm.invalid) {
      this.tournamentForm.markAllAsTouched();
      return;
    }

    const values = this.tournamentForm.getRawValue();

    if (values.endDate < values.startDate) {
      this.error.set('La date de fin doit être égale ou postérieure à la date de début.');
      return;
    }

    const input = {
      ...values,
      name: values.name.trim(),
      sport: values.sport.trim(),
      location: values.location.trim(),
      description: values.description.trim(),
      rules: values.rules.trim(),
    };

    const editingId = this.editingTournamentId();
    const request = editingId
      ? this.tournamentsApi.update(editingId, input)
      : this.tournamentsApi.create(input);

    this.run(
      request,
      editingId ? 'Tournoi modifié.' : 'Tournoi créé.',
      () => this.closeTournamentForm(),
    );
  }

  deleteTournament(id: string): void {
    this.message.set('');
    this.error.set('');

    this.run(
      this.tournamentsApi.delete(id),
      'Tournoi supprimé avec ses équipes, demandes et matchs.',
    );
  }

  getTeams(tournamentId: string): TournamentTeam[] {
    return this.teamsByTournament()[tournamentId] ?? [];
  }

  getJoinRequests(tournamentId: string): TeamJoinRequest[] {
    return this.requestsByTournament()[tournamentId] ?? [];
  }

  getMatches(tournamentId: string): TournamentMatch[] {
    return this.matchesByTournament()[tournamentId] ?? [];
  }

  getPlayerPoints(match: TournamentMatch, playerEmail: string): number | null {
    return Object.hasOwn(match.playerPoints, playerEmail)
      ? match.playerPoints[playerEmail]
      : null;
  }

  openTeamForm(tournamentId: string): void {
    this.teamForm.reset({ name: '', capacity: 8 });
    this.showTeamFormFor.set(tournamentId);
  }

  createTeam(tournamentId: string): void {
    this.trimRequired(this.teamForm.controls.name);

    if (this.teamForm.invalid) {
      this.teamForm.markAllAsTouched();
      return;
    }

    const { name, capacity } = this.teamForm.getRawValue();

    this.run(
      this.teamsApi.create(tournamentId, { name: name.trim(), capacity }),
      'Équipe créée.',
      () => this.showTeamFormFor.set(null),
    );
  }

  deleteTeam(team: TournamentTeam): void {
    this.run(this.teamsApi.delete(team.id), 'Équipe supprimée.');
  }

  removePlayer(team: TournamentTeam, playerEmail: string): void {
    this.run(
      this.teamsApi.removeMember(team.id, playerEmail),
      `${playerEmail} a été retiré de ${team.name}.`,
    );
  }

  reviewRegistration(request: TeamJoinRequest, approved: boolean): void {
    this.run(
      this.joinRequestsApi.review(request.id, approved),
      approved ? 'Inscription acceptée.' : 'Inscription refusée.',
    );
  }

  openMatchForm(tournamentId: string): void {
    this.editingMatchId.set(null);
    this.matchForm.reset({
      homeTeamId: '',
      awayTeamId: '',
      startAt: '',
      endAt: '',
      location: '',
      refereeEmail: '',
    });
    this.showMatchFormFor.set(tournamentId);
  }

  editMatch(match: TournamentMatch): void {
    this.editingMatchId.set(match.id);
    this.matchForm.reset({
      homeTeamId: match.homeTeamId,
      awayTeamId: match.awayTeamId,
      startAt: match.startAt,
      endAt: match.endAt,
      location: match.location,
      refereeEmail: match.refereeEmail ?? '',
    });
    this.showMatchFormFor.set(match.tournamentId);
  }

  saveMatch(tournamentId: string): void {
    this.error.set('');
    this.trimRequired(this.matchForm.controls.location);

    if (this.matchForm.invalid) {
      this.matchForm.markAllAsTouched();
      return;
    }

    const input: MatchInput = {
      ...this.matchForm.getRawValue(),
      location: this.matchForm.controls.location.value.trim(),
      refereeEmail: this.matchForm.controls.refereeEmail.value.trim().toLowerCase(),
    };

    const editingId = this.editingMatchId();
    const request = editingId
      ? this.matchesApi.update(editingId, input)
      : this.matchesApi.create(tournamentId, input);

    this.run(request, 'Calendrier du match enregistré.', () => {
      this.showMatchFormFor.set(null);
      this.editingMatchId.set(null);
    });
  }

  deleteMatch(match: TournamentMatch): void {
    this.run(this.matchesApi.delete(match.id), 'Match supprimé.');
  }

  updateScore(match: TournamentMatch, side: 'home' | 'away', event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const score = value === '' ? null : Number(value);

    if (score !== null && (!Number.isInteger(score) || score < 0)) {
      this.error.set('Le score doit être un nombre entier positif ou nul.');
      return;
    }

    const homeScore = side === 'home' ? score : match.homeScore;
    const awayScore = side === 'away' ? score : match.awayScore;

    this.run(
      this.matchesApi.setScore(match.id, homeScore, awayScore),
      'Score enregistré.',
    );
  }

  updatePlayerPoints(match: TournamentMatch, playerEmail: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const points = value === '' ? null : Number(value);

    if (points !== null && (!Number.isInteger(points) || points < 0)) {
      this.error.set('Les points doivent être un nombre entier positif ou nul.');
      return;
    }

    this.run(
      this.matchesApi.setPlayerPoints(match.id, playerEmail, points),
      'Points du joueur enregistrés.',
    );
  }

  getPlayersForMatch(match: TournamentMatch): string[] {
    const participatingTeamIds = [match.homeTeamId, match.awayTeamId];

    return [...new Set(this.allTeams()
      .filter((team) => participatingTeamIds.includes(team.id))
      .flatMap((team) => team.memberEmails))];
  }

  getMatchStatus(match: TournamentMatch): string {
    return getMatchStatus(match);
  }

  formatDate(date: string): string {
    return formatDate(date);
  }

  formatDateTime(date: string): string {
    return formatDateTime(date);
  }

  formatStatus(status: TournamentStatus): string {
    return TOURNAMENT_STATUS_LABELS[status];
  }

  formatFormat(format: TournamentFormat): string {
    return TOURNAMENT_FORMAT_LABELS[format];
  }

  getTournamentPhase(tournament: Tournament): string {
    const today = localDate();

    if (tournament.status === 'completed' || tournament.endDate < today) {
      return 'Terminé';
    }

    if (tournament.status === 'draft') {
      return 'Brouillon';
    }

    if (tournament.status === 'in_progress'
      || (tournament.startDate <= today && tournament.endDate >= today)) {
      return 'En cours';
    }

    return 'À venir';
  }

  /** Exécute une mutation API, puis recharge les données et affiche le résultat. */
  private run(
    request: Observable<unknown>,
    successMessage: string,
    onSuccess?: () => void,
  ): void {
    request.subscribe({
      next: () => {
        onSuccess?.();
        this.error.set('');
        this.message.set(successMessage);
        this.refresh();
      },
      error: (error: unknown) => {
        this.message.set('');
        this.error.set(getApiErrorMessage(error));
      },
    });
  }

  /** Recharge tournois, équipes, demandes et matchs de l'organisateur. */
  private refresh(): void {
    this.loading.set(true);

    this.tournamentsApi.getMine().pipe(
      switchMap((tournaments) => {
        if (tournaments.length === 0) {
          return of({
            tournaments,
            teams: {},
            requests: {},
            matches: {},
          });
        }

        return forkJoin(
          tournaments.map((tournament) =>
            forkJoin({
              teams: this.teamsApi.getByTournament(tournament.id).pipe(
                catchError(() => of([] as TournamentTeam[])),
              ),
              requests: this.joinRequestsApi.getByTournament(tournament.id).pipe(
                catchError(() => of([] as TeamJoinRequest[])),
              ),
              matches: this.matchesApi.getByTournament(tournament.id).pipe(
                catchError(() => of([] as TournamentMatch[])),
              ),
            }).pipe(
              map((data) => ({ id: tournament.id, ...data })),
            ),
          ),
        ).pipe(
          map((items) => ({
            tournaments,
            teams: Object.fromEntries(items.map((item) => [item.id, item.teams])),
            requests: Object.fromEntries(items.map((item) => [item.id, item.requests])),
            matches: Object.fromEntries(items.map((item) => [item.id, item.matches])),
          })),
        );
      }),
    ).subscribe({
      next: (data) => {
        this.tournaments.set(data.tournaments);
        this.teamsByTournament.set(data.teams);
        this.requestsByTournament.set(data.requests);
        this.matchesByTournament.set(data.matches);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(getApiErrorMessage(error));
      },
    });
  }

  private trimRequired(
    ...controls: Array<{
      value: string;
      setErrors: (errors: Record<string, boolean> | null) => void;
      markAsTouched: () => void;
    }>
  ): void {
    for (const control of controls) {
      if (!control.value.trim()) {
        control.setErrors({ required: true });
        control.markAsTouched();
      }
    }
  }
}