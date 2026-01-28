# Dockerfile - VERSIÓN PARA DOCKPLOY
FROM node:20-alpine AS builder
WORKDIR /app

# Copiar y construir
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Etapa final
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000  # 👈 3000, no 3010
ENV HOSTNAME=0.0.0.0

# Copiar standalone output
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Script de inicio simple
CMD ["node", "server.js"]

EXPOSE 3000
