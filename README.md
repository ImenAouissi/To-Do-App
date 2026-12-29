# Élan, une application To-Do

Ajoutez, cochez, filtrez et supprimez vos tâches, avec une barre de progression.

## Technologies
| Couche | Outil | Rôle |
|---|---|---|
| Frontend | React 18 + Vite | Interface et serveur de développement |
| Backend | Node.js + Express 5 | API REST |
| Base de données | PostgreSQL | Stockage des tâches (bibliothèque `pg`) |

## Lancer en local
Prérequis : Node.js 22 ou plus récent, et PostgreSQL.

1. Dans `psql` (compte administrateur) :
   `CREATE USER todo WITH PASSWORD 'todo';` puis `CREATE DATABASE todo OWNER todo;`
2. Backend : `cd backend`, copier `.env.example` en `.env`, puis `npm install` et `npm run dev`
3. Frontend (autre terminal) : `cd frontend`, `npm install`, `npm run dev`
4. Ouvrir http://localhost:5173

La table est créée au démarrage de l’API. Le mot de passe `todo` sert uniquement au développement.

## API
| Méthode | Route | Action |
|---|---|---|
| GET | /api/health | Vérifier l’API et la base |
| GET | /api/todos | Lister |
| POST | /api/todos | Créer (`{"title":"..."}`) |
| PATCH | /api/todos/:id | Cocher / décocher |
| DELETE | /api/todos/:id | Supprimer |

Pour Docker : voir `GUIDE_DOCKER.md`.
