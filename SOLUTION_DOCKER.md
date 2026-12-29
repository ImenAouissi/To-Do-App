# Corrigé Docker pour Élan

## Comment trouver les versions
1. **Node** : ouvrez https://nodejs.org/en/about/previous-releases et choisissez une version marquée LTS (support long). Ici la 24 ; une LTS plus récente peut exister.
2. Sur https://hub.docker.com/_/node, onglet **Tags**, vérifiez que `24-alpine` existe.
3. Même méthode pour https://hub.docker.com/_/postgres (`18-alpine`) et https://hub.docker.com/_/nginx (`stable-alpine`).

Lecture d’un tag : `node:24-alpine` = image `node`, version 24, sur Alpine Linux (petite image). Évitez `latest`, qui change sans prévenir.

## `backend/Dockerfile`
```dockerfile
# Image de départ : Node 24
FROM node:24-alpine
# Dossier de travail (créé s'il n'existe pas)
WORKDIR /app
# Les dépendances d'abord, pour profiter du cache
COPY package*.json ./
RUN npm install --omit=dev
# Puis le code
COPY src ./src
# Utilisateur non root fourni par l'image Node
USER node
# Documente le port de l'API
EXPOSE 3000
# Commande lancée au démarrage du conteneur
CMD ["node", "src/index.js"]
```

## `frontend/Dockerfile`
```dockerfile
# Phase 1 : construire React
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Phase 2 : servir les fichiers avec Nginx
FROM nginx:stable-alpine
# Vite produit le dossier dist
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

## `frontend/nginx.conf`
```nginx
server {
  listen 80;

  location / {
    root /usr/share/nginx/html;
    try_files $uri $uri/ /index.html;
  }

  # "backend" est le nom du service dans Compose
  location /api {
    proxy_pass http://backend:3000;
  }
}
```

## `.dockerignore` (dans `backend/` et dans `frontend/`)
```
node_modules
dist
.env
```

## `.env` (à la racine)
```
POSTGRES_PASSWORD=changez_moi_123
```
Utilisez des lettres, chiffres et `_` : certains symboles cassent l’URL de connexion.

## `docker-compose.yml` (à la racine)
```yaml
services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_USER: todo
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: todo
    volumes:
      # Chemin valable à partir de PostgreSQL 18
      - db_data:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U todo -d todo"]
      interval: 5s
      timeout: 3s
      retries: 10

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://todo:${POSTGRES_PASSWORD}@db:5432/todo
    depends_on:
      db:
        condition: service_healthy

  frontend:
    build: ./frontend
    ports:
      # port de votre machine : port du conteneur
      - "8080:80"
    depends_on:
      - backend

volumes:
  db_data:
```

## Lancer
À la racine : `docker compose up --build`, puis ouvrez http://localhost:8080
