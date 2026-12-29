# Apprendre à dockeriser Élan

Aucune solution toute faite : pour chaque ligne, vous comprenez, cherchez, puis écrivez.

## Étape 0 : les notions et les sources
- Une **image** est un modèle, un **conteneur** est une image en cours d’exécution.
- Installer : https://docs.docker.com/get-started/
- Trouver les images : https://hub.docker.com (préférez le badge *Docker Official Image*, lisez la section *Supported tags*).
- Comprendre chaque instruction : https://docs.docker.com/reference/dockerfile/

## Étape 1 : Dockerfile du frontend (`frontend/Dockerfile`)
En production, React devient des fichiers statiques. Il faut donc **deux phases** : construire avec Node, servir avec Nginx (cherchez « multi-stage build »).

**Phase de construction**
1. `FROM` : l’image de départ. Cherchez `node` sur Docker Hub, choisissez une version LTS en variante `alpine`. Donnez un nom à la phase avec `AS`.
2. `WORKDIR` : le dossier de travail dans l’image.
3. `COPY` : copiez **d’abord** les fichiers `package*.json`. Pourquoi ? Cherchez « Docker layer cache ».
4. `RUN` : la commande qui installe les dépendances (la même qu’en local).
5. `COPY` : le reste du code.
6. `RUN` : la commande de build, visible dans `package.json`.

**Phase de service**

7. `FROM` : cherchez l’image `nginx`.
8. `COPY --from=...` : récupérez le résultat du build. Quel dossier Vite produit-il ? Où Nginx lit-il ses pages (voir sa page Docker Hub) ?
9. `COPY` d’un fichier `nginx.conf` à écrire : il sert le site et renvoie `/api` vers le backend. Cherchez `location` et `proxy_pass`. Le proxy de `vite.config.js` n’existe plus en production.
10. `EXPOSE` : le port de Nginx. Cette ligne documente, elle ne publie rien.

## Étape 2 : Dockerfile du backend (`backend/Dockerfile`)
1. `FROM` : même recherche que pour Node ci-dessus.
2. `WORKDIR`
3. `COPY` des `package*.json`
4. `RUN` : installation **sans** les dépendances de développement (cherchez l’option de `npm install`).
5. `COPY` du dossier `src`
6. `USER` : ne pas exécuter en root. Quel utilisateur l’image Node fournit-elle ?
7. `EXPOSE` : lisez `.env.example`.
8. `CMD` : la commande de démarrage, au format tableau JSON.

Créez aussi un `.dockerignore` dans chaque dossier. Que ne faut-il jamais copier ?

## Étape 3 : `docker-compose.yml` (à la racine)
Référence : https://docs.docker.com/reference/compose-file/

Déclarez sous `services` trois services :

1. **db** : `image` (cherchez `postgres`), `environment` (quelles variables `POSTGRES_...` la page Docker Hub demande-t-elle ?), `volumes` pour garder les données (le chemin change selon la version : lisez la section `PGDATA`), `healthcheck` (cherchez `pg_isready`).
2. **backend** : `build`, `environment` avec `DATABASE_URL`, `depends_on` avec la condition « service sain ».
3. **frontend** : `build`, `ports` au format `"hôte:conteneur"`, `depends_on`.

Enfin, déclarez le volume nommé en bas du fichier.

Indice clé : dans un conteneur, `localhost` désigne ce conteneur lui-même. Quel nom le backend doit-il utiliser pour joindre la base ?

## Étape 4 : tester et déboguer
- `docker compose up --build` : construire et démarrer
- `docker compose ps` : état des services
- `docker compose logs -f backend` : lire les erreurs
- `docker compose down` : arrêter (ajouter `-v` **efface les données**)

## Défis de validation
- [ ] Le site s’ouvre et une tâche s’ajoute.
- [ ] La tâche survit à `down` puis `up`.
- [ ] Modifier le code ne relance pas l’installation npm.
- [ ] Le mot de passe est dans un fichier `.env` non versionné.

Bloqué ? Envoyez-moi votre fichier et l’erreur : je vous donnerai des indices.
