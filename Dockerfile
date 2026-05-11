# Dockerfile (el mismo que antes)
FROM node:20-alpine AS builder
WORKDIR /app

# Instalar dependencias para sharp en Alpine
RUN apk add --no-cache libc6-compat python3 make g++

ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ARG CLERK_SECRET_KEY

ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=${NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
ENV CLERK_SECRET_KEY=${CLERK_SECRET_KEY}

COPY package.json package-lock.json ./
# Instalar todas las dependencias (incluyendo sharp)
RUN npm ci --legacy-peer-deps
COPY . .

# Ahora sí, build en modo producción
ENV NODE_ENV=production
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

# Instalar dependencias para sharp en Alpine
RUN apk add --no-cache libc6-compat

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
	CMD node -e "const http=require('http');const port=process.env.PORT||3000;const req=http.request({host:'127.0.0.1',port,path:'/'},res=>{process.exit(res.statusCode && res.statusCode < 500 ? 0 : 1)});req.on('error',()=>process.exit(1));req.end();"
CMD ["node", "server.js"]
