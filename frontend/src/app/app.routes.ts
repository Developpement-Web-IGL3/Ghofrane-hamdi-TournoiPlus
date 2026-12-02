import { Routes } from '@angular/router';

import { authGuard, organizerGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/auth.page').then((m) => m.AuthPage),
  },
  {
    path: 'gestion',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage),
      },
      {
        path: 'tournois-api',
        canActivate: [organizerGuard],
        loadComponent: () => import('./features/tournament-manager/tournament-manager.page')
          .then((m) => m.TournamentManagerPage),
      },
      {
        path: 'tournois-api/:tournamentId',
        canActivate: [organizerGuard],
        loadComponent: () => import('./features/tournament-manager/tournament-manager.page')
          .then((m) => m.TournamentManagerPage),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
