# Étape 1 : Build
FROM node:20.17 AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .
RUN npm run build

# Étape 2 : Serveur Nginx
FROM nginx:stable-alpine

# Copie le build dans le dossier public de Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Remplace la config Nginx par défaut
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
