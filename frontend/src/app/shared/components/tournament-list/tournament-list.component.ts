import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Tournament } from '../../models';
import { TournamentStatusPipe } from '../../pipes/tournament-status.pipe';

@Component({
  selector: 'app-tournament-list',
  standalone: true,
  imports: [TournamentStatusPipe],
  templateUrl: './tournament-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TournamentList {
  readonly tournaments = input<Tournament[]>([]);
  readonly selectedId = input<string | null>(null);
  readonly selected = output<Tournament>();
  readonly edit = output<Tournament>();
  readonly remove = output<Tournament>();
}
