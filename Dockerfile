# Dockerfile para aplicación Next.js

# Etapa 1: Dependencias
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copiar archivos de dependencias
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Etapa 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app

# 1. DECLARAR LOS ARGUMENTOS que vienen de docker-compose
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ARG CLERK_SECRET_KEY
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG SUPABASE_SERVICE_ROLE_KEY

# 2. CONVERTIRLOS EN VARIABLES DE ENTORNO para el build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
ENV CLERK_SECRET_KEY=${CLERK_SECRET_KEY}
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
ENV SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}

# Copiar node_modules y código
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 3. Verificar que las variables están disponibles (opcional pero útil)
RUN echo "🔍 Verificando variables de entorno para build..." && \
    echo "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: ${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:0:10}..." && \
    echo "CLERK_SECRET_KEY: ${CLERK_SECRET_KEY:0:10}..." && \
    if [ -z "$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" ]; then \
      echo "❌ ERROR: NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY no está definida"; \
      exit 1; \
    fi && \
    if [ -z "$CLERK_SECRET_KEY" ]; then \
      echo "❌ ERROR: CLERK_SECRET_KEY no está definida"; \
      exit 1; \
    fi

# Construir la aplicación
RUN npm run build

# Etapa 3: Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copiar archivos necesarios desde builder
COPY --from=builder /app/public ./public

# Configurar standalone output
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3010

ENV PORT=3010
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js", "-p", "3010"]
