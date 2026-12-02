# Contrat d'API attendu par le front (Spring Boot)

Toutes les URL sont préfixées par `/api`. Le front envoie `Authorization: Bearer <jwt>` sur chaque appel
(sauf `/auth/login` et `/auth/register` qui doivent être publics). Les corps sont en JSON.

Toute adaptation de format (casse des enums, ids numériques, enveloppes de pagination) se fait dans
**`src/app/core/api/api.mappers.ts`**, sans toucher aux composants.

## Conventions

| Sujet | Convention |
|---|---|
| Identifiants | `Long` ou `String` acceptés (convertis en `string` côté front) |
| Enums | envoyés en MAJUSCULES (`IN_PROGRESS`, `ORGANISATEUR`) ; reçus dans n'importe quelle casse, `ROLE_` toléré |
| Dates | tournoi : `LocalDate` (`2026-12-10`) ; match : `LocalDateTime` (`2026-12-10T09:00:00`) |
| Listes | tableau JSON, ou `Page` Spring Data (`{ "content": [...] }`) |
| Erreurs | `{ "message": "..." }`, `{ "detail": "..." }` (ProblemDetail) ou `{ "errors": [{ "defaultMessage": "..." }] }` |
| 401 | jeton absent/expiré : le front déconnecte et renvoie vers `/login` |

Rôles : `ORGANISATEUR`, `JOUEUR`, `SPECTATEUR`, `ARBITRE`.
Statuts de tournoi : `DRAFT`, `OPEN`, `IN_PROGRESS`, `COMPLETED`. Formats : `ELIMINATION`, `LEAGUE`, `GROUPS`.

## Endpoints

### Authentification
| Méthode | URL | Corps | Réponse |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `{ token, user: { name, email, role } }` (ou à plat : `{ token, name, email, role }`) |
| POST | `/auth/register` | `{ name, email, password, role }` | idem login |
| GET | `/auth/me` | — | `{ name, email, role }` |
| GET | `/users/referees` | — | `[{ name, email }]` (arbitres) |

### Tournois (organisateur)
| Méthode | URL | Corps / Réponse |
|---|---|---|
| GET | `/tournaments` | tournois publics (hors `DRAFT`) → `Tournament[]` |
| GET | `/tournaments/mine` | tournois de l'organisateur connecté |
| POST | `/tournaments` | `TournamentInput` → `Tournament` |
| PUT | `/tournaments/{id}` | `TournamentInput` → `Tournament` |
| DELETE | `/tournaments/{id}` | 204 (supprime équipes, demandes et matchs) |

`Tournament` : `{ id, ownerEmail, name, sport, startDate, endDate, location, description, rules, format, status, maxTeams }`

### Équipes
| Méthode | URL | Corps / Réponse |
|---|---|---|
| GET | `/tournaments/{id}/teams` | `Team[]` |
| POST | `/tournaments/{id}/teams` | `{ name, capacity }` → `Team` |
| PUT | `/teams/{teamId}` | `{ name, capacity }` → `Team` |
| DELETE | `/teams/{teamId}` | 204 (409 si l'équipe a des matchs) |
| DELETE | `/teams/{teamId}/members?email=` | 204 |
| GET | `/teams/mine` | équipes du joueur connecté |
| GET | `/teams/available` | `[{ team, tournament }]` équipes ouvertes, non complètes, que le joueur peut rejoindre |

`Team` : `{ id, tournamentId, ownerEmail, name, capacity, memberEmails: string[] }`

### Demandes d'inscription
| Méthode | URL | Corps / Réponse |
|---|---|---|
| POST | `/teams/{teamId}/join-requests` | `{}` → `JoinRequest` |
| GET | `/join-requests/mine` | demandes du joueur |
| GET | `/tournaments/{id}/join-requests` | demandes reçues (organisateur) |
| PATCH | `/join-requests/{id}` | `{ status: "APPROVED" \| "REJECTED", reason }` → `JoinRequest` |

`JoinRequest` : `{ id, teamId, teamName, playerEmail, status, reason }`

### Matchs
| Méthode | URL | Corps / Réponse |
|---|---|---|
| GET | `/tournaments/{id}/matches` | matchs du tournoi (organisateur) |
| POST | `/tournaments/{id}/matches` | `MatchInput` → `Match` (409 en cas de conflit équipe/terrain/horaire) |
| PUT | `/matches/{id}` | `MatchInput` → `Match` |
| DELETE | `/matches/{id}` | 204 |
| PATCH | `/matches/{id}/score` | `{ homeScore: int\|null, awayScore: int\|null }` → `Match` |
| PATCH | `/matches/{id}/player-points` | `{ playerEmail, points: int\|null }` → `Match` |
| GET | `/matches` | matchs publics |
| GET | `/matches/mine` | matchs du joueur (`playerPoints` ne contient que ses propres points) |
| GET | `/matches/assigned` | matchs désignés à l'arbitre connecté |

`MatchInput` : `{ homeTeamId, awayTeamId, startAt, endAt, location, refereeEmail }` (`refereeEmail` peut être `null`)  
`Match` : `{ id, tournamentId, tournamentName, ownerEmail, refereeEmail, homeTeamId, homeTeamName, awayTeamId, awayTeamName, startAt, endAt, location, homeScore, awayScore, playerPoints: { [email]: int } }`

> Les noms (`tournamentName`, `homeTeamName`, `awayTeamName`, `teamName`) sont renvoyés dans le DTO
> pour éviter des appels supplémentaires.

### Suivi (spectateur)
| Méthode | URL | Réponse |
|---|---|---|
| GET | `/follows` | ids des tournois suivis : `[1, 4]` |
| PUT | `/follows/{tournamentId}` | 204 |
| DELETE | `/follows/{tournamentId}` | 204 |

## Côté Spring Boot

Autorisations conseillées (`@PreAuthorize` ou `requestMatchers`) :
`/auth/**` public ; écriture sur tournois/équipes/matchs/demandes (PATCH) → `ORGANISATEUR` ;
`/teams/available|mine`, `POST /teams/*/join-requests`, `/join-requests/mine`, `/matches/mine` → `JOUEUR` ;
`/matches/assigned` → `ARBITRE` ; `/follows/**` → `SPECTATEUR`.

**CORS** — inutile avec le proxy (`ng serve` en local, Nginx en Docker). Si le front appelle directement
Spring (`apiUrl` absolu dans `environment.ts`) :

```java
@Bean
CorsConfigurationSource corsConfigurationSource() {
  var config = new CorsConfiguration();
  config.setAllowedOrigins(List.of("http://localhost:4200"));
  config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
  config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
  var source = new UrlBasedCorsConfigurationSource();
  source.registerCorsConfiguration("/api/**", config);
  return source;
}
```
Puis `http.cors(Customizer.withDefaults())` dans la `SecurityFilterChain`.
