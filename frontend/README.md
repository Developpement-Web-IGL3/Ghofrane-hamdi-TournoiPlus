# Tournoi Plus — Frontend Angular

Application Angular 21 (composants standalone, signaux) connectée à une API **Spring Boot** (JWT).
Le contrat d'API attendu est décrit dans [`API_CONTRACT.md`](./API_CONTRACT.md).

## Démarrage

```bash
npm ci
npm start          # http://localhost:4200
```

`ng serve` proxifie `/api` vers **Spring Boot sur http://localhost:8080** (`proxy.conf.json`) :
pas de CORS à configurer en local. Démarrez donc l'API sur le port 8080, ou changez la cible du proxy.

| Commande | Rôle |
|---|---|
| `npm start` | serveur de développement + proxy `/api` |
| `npm run build` | build de production (`dist/gestion-tournoi/browser`) |
| `npm test` | tests unitaires (Vitest) |

## Configuration de l'API

`src/environments/environment*.ts` → `apiUrl` (par défaut `/api`, relatif).
- Dev : proxy Angular → `localhost:8080`.
- Docker : Nginx (`nginx.conf`) → service `api:8080`.
- URL absolue possible (`https://api.exemple.com/api`) : activer alors le CORS côté Spring.

## Architecture

```
src/
├── environments/            apiUrl dev / prod
├── styles/                  CSS global (dashboard)
└── app/
    ├── app.ts · app.config.ts · app.routes.ts   (routes en lazy-loading)
    ├── core/                services singleton, sans UI
    │   ├── config/          jeton API_URL
    │   ├── auth/            AuthService (JWT en sessionStorage), guards, intercepteur Bearer
    │   ├── http/            extraction des erreurs Spring, intercepteur 401
    │   └── api/             un client HTTP par ressource + api.mappers.ts (DTO ⇄ modèles)
    ├── shared/              réutilisable partout
    │   ├── models/          types du domaine (Tournament, Team, Match…)
    │   ├── utils/           statut de match, formats de dates
    │   ├── pipes/ · components/
    └── features/            un dossier par écran
        ├── auth/
        ├── dashboard/       + spaces/ organizer · player · referee · spectator
        └── tournament-manager/
```

Règles : `features` dépend de `core` et `shared` ; `core` ne dépend jamais de `features`.
Les composants n'appellent jamais `HttpClient` directement : ils passent par `core/api`.

## Migration depuis la version localStorage

L'ancien `TournamentService` (données et règles métier dans `localStorage`) est supprimé : toute la
persistance et les règles (capacité des équipes, conflits de calendrier, droits par rôle) sont désormais
du ressort de l'API Spring Boot. Le front affiche les messages d'erreur renvoyés par l'API.
