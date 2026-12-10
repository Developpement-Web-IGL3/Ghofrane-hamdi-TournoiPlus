# Tournoi Plus

Tournoi Plus est une application de gestion de tournois sportifs. Elle permet aux organisateurs de gérer leurs compétitions, aux joueurs de rejoindre des équipes, aux arbitres de suivre leurs matchs et aux spectateurs de suivre les résultats.

## Architecture

```text
tournoi-plus/
├── backend/       API Spring Boot et accès PostgreSQL
├── frontend/      Application Angular
├── compose.yaml   PostgreSQL et backend Docker
└── SKILLS_USED.md Skills Codex utilisés pendant le développement
```

## Technologies

- **Frontend** : Angular 21, TypeScript, RxJS, Vitest
- **Backend** : Spring Boot 4.2, Java 17+, Spring Data JPA, Spring Security
- **Base de données** : PostgreSQL 16
- **Authentification** : JWT

## Prérequis

- Node.js et npm
- Java 17 ou une version compatible
- Docker Desktop, recommandé pour PostgreSQL

## Démarrage avec Docker

Depuis la racine du projet :

```powershell
docker compose up --build
```

Les services sont alors disponibles sur :

- Frontend : `http://localhost:4200` si lancé avec Angular CLI
- API : `http://localhost:8080`
- PostgreSQL : `localhost:5433`

## Démarrage du backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Vérification de santé :

```text
GET http://localhost:8080/api/health
```

## Démarrage du frontend

```powershell
cd frontend
npm install
npm start
```

Le frontend utilise le proxy Angular défini dans [frontend/proxy.conf.json](frontend/proxy.conf.json) pour communiquer avec l’API locale.

## Tests et build

Frontend :

```powershell
cd frontend
npm.cmd run build
npm.cmd test -- --watch=false
```

Backend :

```powershell
cd backend
.\mvnw.cmd test
```

## Fonctionnalités principales

- inscription et connexion avec rôles : organisateur, joueur, spectateur et arbitre ;
- création et gestion de tournois ;
- création d’équipes et gestion des membres ;
- demandes de rejoindre une équipe ;
- validation ou refus des demandes par l’organisateur ;
- planification des matchs et saisie des scores ;
- suivi des tournois et des résultats publics.

Le contrat détaillé des endpoints est disponible dans [frontend/API_CONTRACT.md](frontend/API_CONTRACT.md).

## Correction importante

Les demandes d’adhésion renseignent maintenant le tournoi associé dans l’entité `JoinRequest`. Cela respecte la contrainte `tournament_id` de PostgreSQL et évite l’erreur `500 Internal Server Error` lors d’une demande pour rejoindre une équipe.

## Documentation complémentaire

- [Skills utilisés](SKILLS_USED.md)
- [Documentation frontend](frontend/README.md)
- [Documentation backend](backend/HELP.md)
