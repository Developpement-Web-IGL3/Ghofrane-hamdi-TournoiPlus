import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { ROLE_LABELS, UserRole } from '../../shared/models';
import { OrganizerSpace } from './spaces/organizer/organizer-space.component';
import { PlayerSpace } from './spaces/player/player-space.component';
import { RefereeSpace } from './spaces/referee/referee-space.component';
import { SpectatorSpace } from './spaces/spectator/spectator-space.component';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [OrganizerSpace, PlayerSpace, RefereeSpace, SpectatorSpace, RouterLink],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly currentUser = this.auth.getCurrentUser();
  readonly todayLabel = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  readonly currentYear = new Date().getFullYear();

  get firstName(): string {
    return this.currentUser?.name.trim().split(/\s+/)[0] || 'sportif';
  }

  get userInitials(): string {
    return this.currentUser?.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'TP';
  }

  roleLabel(role: UserRole): string {
    return ROLE_LABELS[role];
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
