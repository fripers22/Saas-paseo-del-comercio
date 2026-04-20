---
name: security-implementation
description: >
  Guía práctica con ejemplos de código para implementar medidas de seguridad:
  Content Security Policy (CSP), rate limiting, validación de input centralizada,
  hardening de Docker, y sanitización de logging. Incluye código listo para usar
  y comandos de validación.
argument-hint: "[tipo: csp|rate-limit|validation|docker|logging]"
---

# Security Implementation

## Propósito

Proveer implementaciones quirúrgicas y probadas para las vulnerabilidades de configuración e infraestructura (V-SEC-01 a V-SEC-07), con código listo para copiar/pegar y comandos de validación.

---

## V-SEC-01: Eliminar archivos .env con secretos reales

### Problema
Archivos `.env`, `.env.local`, `backend/.env.local` pueden contener credenciales reales y estar versionados en Git.

### Solución paso a paso

#### 1. Verificar archivos .env existentes
```powershell
# Listar todos los archivos .env (excepto .example)
Get-ChildItem -Path . -Filter ".env*" -File -Recurse | Where-Object { $_.Name -notmatch "example|docker" }
```

#### 2. Verificar .gitignore
```bash
# Debe contener estas líneas:
.env
.env.local
.env.*.local
.env.production
backend/.env.local

# NO debe ignorar:
.env.example
.env.docker
```

#### 3. Actualizar .gitignore si es necesario
```gitignore
# Environment variables (real credentials)
.env
.env.local
.env.*.local
.env.production
backend/.env.local

# Keep example files
!.env.example
!.env.docker
!backend/.env.example
```

#### 4. Eliminar archivos del workspace
```powershell
# PRECAUCIÓN: Hacer backup primero
Remove-Item .env -ErrorAction SilentlyContinue
Remove-Item .env.local -ErrorAction SilentlyContinue
Remove-Item backend\.env.local -ErrorAction SilentlyContinue
```

#### 5. Verificar que no están en Git history
```bash
# Buscar .env en el historial
git log --all --full-history -- .env

# Si aparece, limpiar con git filter-branch o BFG Repo-Cleaner
```

#### 6. Documentar en README.md
```markdown
## Configuración de entorno

1. Copiar `.env.example` a `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Editar `.env.local` con tus credenciales reales.

3. NUNCA versionar archivos `.env` reales en Git.
```

### Validación
```powershell
# Debe retornar 0 archivos
Get-ChildItem -Path . -Filter ".env" -File -Recurse | Where-Object { $_.Name -notmatch "example|docker" } | Measure-Object | Select-Object -ExpandProperty Count
```

---

## V-SEC-02: Implementar Content Security Policy (CSP)

### Problema
Ausencia de CSP global permite ataques XSS.

### Solución

#### 1. Configurar CSP en next.config.js
```javascript
// next.config.js

const nextConfig = {
  // ... otras configuraciones

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Content Security Policy
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://clerk.com https://*.clerk.accounts.dev",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https: blob:",
              "font-src 'self' data:",
              "connect-src 'self' https://*.supabase.co https://clerk.com wss://*.supabase.co",
              "frame-src 'self' https://checkout.epayco.co",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
              "upgrade-insecure-requests"
            ].join("; ")
          },
          // Headers de seguridad existentes
          {
            key: "X-DNS-Prefetch-Control",
            value: "on"
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload"
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN"
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff"
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block"
          },
          {
            key: "Referrer-Policy",
            value: "origin-when-cross-origin"
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()"
          }
        ]
      }
    ];
  }
};

export default nextConfig;
```

#### 2. Validar en modo desarrollo
```bash
npm run dev
```

Abrir DevTools → Network → seleccionar cualquier página → Headers → verificar que `Content-Security-Policy` aparece.

#### 3. Ajustar CSP si hay errores
Si ves errores CSP en consola:
```
Refused to load script from 'https://example.com' because it violates CSP...
```

Agregar ese dominio a la directiva correspondiente:
```javascript
"script-src 'self' 'unsafe-inline' https://example.com",
```

### Validación
```bash
# Verificar que CSP está en next.config.js
grep -i "Content-Security-Policy" next.config.js

# Debe retornar al menos 1 coincidencia
```

---

## V-SEC-03: Implementar rate limiting

### Problema
Sin rate limiting, los endpoints API son vulnerables a DoS y brute force.

### Solución A: express-rate-limit (gratuito, in-memory)

#### 1. Instalar dependencia
```bash
npm install express-rate-limit
```

#### 2. Crear middleware de rate limiting
```javascript
// pages/api/_middleware/rate-limiter.js

import rateLimit from 'express-rate-limit';

// Rate limiter para autenticación (más estricto)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 intentos por ventana
  message: 'Demasiados intentos de inicio de sesión, intenta más tarde',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Demasiados intentos, intenta más tarde',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000)
    });
  }
});

// Rate limiter general para API (más permisivo)
export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 100, // 100 requests por minuto
  message: 'Demasiadas solicitudes, intenta más tarde',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Has excedido el límite de solicitudes',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000)
    });
  }
});

// Rate limiter para búsquedas
export const searchLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 30, // 30 búsquedas por minuto
  message: 'Demasiadas búsquedas, intenta más tarde',
  standardHeaders: true,
  legacyHeaders: false
});
```

#### 3. Aplicar a endpoints críticos

**Ejemplo: endpoint de login**
```javascript
// pages/api/auth/login.js

import { authLimiter } from '../_middleware/rate-limiter.js';

export default async function handler(req, res) {
  // Aplicar rate limiting
  await new Promise((resolve, reject) => {
    authLimiter(req, res, (result) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });

  // Si pasa el rate limit, procesar normalmente
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  // Tu lógica de autenticación aquí...
}
```

**Ejemplo: endpoint de búsqueda**
```javascript
// pages/api/search/index.js

import { searchLimiter } from '../_middleware/rate-limiter.js';
import { searchApiUseCase } from '../../../src/features/filtro/application/use-cases/search-api.use-case.js';

export default async function handler(req, res) {
  // Aplicar rate limiting
  await new Promise((resolve, reject) => {
    searchLimiter(req, res, (result) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { query, searchType = 'all', limit = 50, offset = 0 } = req.body || {};
  
  try {
    const result = await searchApiUseCase({ query, searchType, limit, offset });
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error('Error en /api/search', { error: error.message });
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
```

#### 4. Endpoints que deben tener rate limiting
```javascript
// Críticos (authLimiter - 5 req/15min):
// - pages/api/auth/login.js
// - pages/api/usuarios/sync.js (registro)

// Búsqueda (searchLimiter - 30 req/min):
// - pages/api/search/index.js

// Upload (apiLimiter - 100 req/min):
// - pages/api/upload/imagen.js
// - pages/api/upload/producto-imagen.js

// General (apiLimiter - 100 req/min):
// - Todos los demás endpoints públicos
```

### Validación
```bash
# Verificar instalación
npm list express-rate-limit

# Probar endpoint con curl (hacer más de 5 requests en 15 min)
for i in {1..10}; do curl -X POST http://localhost:3000/api/auth/login; done

# Debe retornar 429 después del límite
```

---

## V-SEC-04: Sanitizar logging en producción

### Problema
100+ usos de `console.log` pueden exponer datos sensibles en logs de producción.

### Solución

#### 1. Crear logger centralizado
```javascript
// lib/logger.js

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

const CURRENT_LEVEL = process.env.NODE_ENV === 'production' 
  ? LOG_LEVELS.warn 
  : LOG_LEVELS.debug;

// Patrones de datos sensibles a filtrar
const SENSITIVE_PATTERNS = [
  /password/i,
  /token/i,
  /secret/i,
  /key/i,
  /authorization/i,
  /cookie/i,
  /session/i
];

function sanitize(data) {
  if (typeof data === 'string') {
    return data;
  }

  if (typeof data === 'object' && data !== null) {
    const sanitized = Array.isArray(data) ? [] : {};
    
    for (const [key, value] of Object.entries(data)) {
      // Si la clave coincide con patrón sensible, ocultar valor
      if (SENSITIVE_PATTERNS.some(pattern => pattern.test(key))) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = sanitize(value);
      } else {
        sanitized[key] = value;
      }
    }
    
    return sanitized;
  }

  return data;
}

export const logger = {
  error: (message, meta = {}) => {
    if (CURRENT_LEVEL >= LOG_LEVELS.error) {
      console.error(`[ERROR] ${message}`, sanitize(meta));
    }
  },

  warn: (message, meta = {}) => {
    if (CURRENT_LEVEL >= LOG_LEVELS.warn) {
      console.warn(`[WARN] ${message}`, sanitize(meta));
    }
  },

  info: (message, meta = {}) => {
    if (CURRENT_LEVEL >= LOG_LEVELS.info) {
      console.info(`[INFO] ${message}`, sanitize(meta));
    }
  },

  debug: (message, meta = {}) => {
    if (CURRENT_LEVEL >= LOG_LEVELS.debug) {
      console.log(`[DEBUG] ${message}`, sanitize(meta));
    }
  }
};
```

#### 2. Reemplazar console.log en archivos críticos
```javascript
// Antes (inseguro):
console.log('Usuario autenticado:', { user, token, password });

// Después (seguro):
import { logger } from '../../../lib/logger.js';
logger.info('Usuario autenticado', { userId: user.id }); // password y token se omiten
```

#### 3. next.config.js ya elimina console.log en producción
```javascript
// next.config.js (ya existe parcialmente)
compiler: {
  removeConsole: process.env.NODE_ENV === "production"
    ? { exclude: ["error", "warn"] }
    : false
}
```

### Validación
```bash
# Buscar console.log con datos sensibles
grep -r "console.log.*password\|console.log.*token\|console.log.*secret" src/ backend/

# Debe retornar 0 coincidencias
```

---

## V-SEC-05: Eliminar eval() en documentación

### Problema
2 coincidencias de `eval()` en `docs/frontend/debug/**`.

### Solución

#### 1. Identificar archivos
```bash
grep -r "eval(" docs/
```

#### 2. Reemplazar con alternativa segura

**Antes (inseguro):**
```javascript
// docs/frontend/debug/DROPDOWN-DEBUG-GUIDE.md
fetch('/debug-script.js')
  .then(res => res.text())
  .then(code => eval(code))  // ❌ Peligroso
```

**Después (seguro):**
```javascript
// Opción 1: Cargar como módulo
import('/debug-script.js')
  .then(module => module.default())

// Opción 2: Si realmente necesitas ejecutar código dinámico (solo en dev):
if (process.env.NODE_ENV === 'development') {
  fetch('/debug-script.js')
    .then(res => res.text())
    .then(code => {
      const script = document.createElement('script');
      script.textContent = code;
      document.body.appendChild(script);
    });
}

// Opción 3: Documentar sin código ejecutable
```markdown
Para debugging, abre la consola del navegador y ejecuta:
```javascript
// Tu código de debugging aquí
console.log(document.querySelector('.dropdown'));
```
```

#### 3. Actualizar documentación
Reemplazar secciones con `eval()` por snippets de código para copiar/pegar manualmente en DevTools.

### Validación
```bash
# Debe retornar 0 coincidencias
grep -r "eval(" docs/
```

---

## V-SEC-06: Hardening de Docker

### Problema
Dockerfile sin configuraciones de seguridad avanzadas.

### Solución

#### 1. Actualizar Dockerfile con hardening
```dockerfile
# Dockerfile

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
RUN npm ci --legacy-peer-deps
COPY . .

ENV NODE_ENV=production
RUN npm run build

# ==========================================
# Runner stage con hardening
# ==========================================
FROM node:20-alpine AS runner
WORKDIR /app

# Instalar dependencias para sharp + dumb-init (para señales)
RUN apk add --no-cache libc6-compat dumb-init

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Crear usuario no privilegiado
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copiar archivos con ownership correcto
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Cambiar a usuario no privilegiado
USER nextjs

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Usar dumb-init para manejo correcto de señales
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# Ejecutar con capabilities reducidas (agregar en docker-compose.yml)
CMD ["node", "server.js"]
```

#### 2. Actualizar docker-compose.yml con capabilities
```yaml
# docker-compose.yml o docker-compose.prod.yml

version: '3.8'

services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    # Hardening de seguridad
    cap_drop:
      - ALL
    cap_add:
      - NET_BIND_SERVICE  # Solo si necesita puerto < 1024
    security_opt:
      - no-new-privileges:true
    read_only: true  # Filesystem de solo lectura
    tmpfs:
      - /tmp
      - /app/.next/cache
    healthcheck:
      test: ["CMD", "node", "-e", "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 5s
```

#### 3. Crear endpoint de health check
```javascript
// pages/api/health.js

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  // Validaciones básicas de salud
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  };

  return res.status(200).json(health);
}
```

### Validación
```bash
# Verificar que HEALTHCHECK existe en Dockerfile
grep "HEALTHCHECK" Dockerfile

# Verificar que USER nextjs existe
grep "USER nextjs" Dockerfile

# Probar health check
curl http://localhost:3000/api/health
# Debe retornar {"status":"ok",...}
```

---

## V-SEC-07: Validación de input centralizada

### Problema
Validación de input inconsistente en API routes.

### Solución

#### 1. Instalar Zod para validación
```bash
npm install zod
```

#### 2. Crear esquemas de validación centralizados
```javascript
// lib/validation/schemas.js

import { z } from 'zod';

// Esquema para crear tienda
export const createStoreSchema = z.object({
  nombre: z.string().min(3, 'El nombre debe tener al menos 3 caracteres').max(100),
  descripcion: z.string().max(500).optional(),
  categoria: z.string().min(1, 'La categoría es obligatoria'),
  id_propietario: z.string().uuid('ID de propietario inválido')
});

// Esquema para crear producto
export const createProductSchema = z.object({
  nombre: z.string().min(3).max(200),
  descripcion: z.string().max(1000).optional(),
  precio: z.number().positive('El precio debe ser positivo'),
  id_tienda: z.string().uuid('ID de tienda inválido'),
  categoria: z.string().optional(),
  stock: z.number().int().nonnegative().optional()
});

// Esquema para búsqueda
export const searchSchema = z.object({
  query: z.string().min(2, 'La búsqueda debe tener al menos 2 caracteres').max(100),
  searchType: z.enum(['all', 'products', 'stores']).default('all'),
  limit: z.number().int().positive().max(100).default(50),
  offset: z.number().int().nonnegative().default(0)
});

// Esquema para parámetros de ID
export const idParamSchema = z.object({
  id: z.string().uuid('ID inválido')
});
```

#### 3. Crear middleware de validación
```javascript
// lib/validation/middleware.js

import { logger } from '../logger.js';

export function validateBody(schema) {
  return async (req, res, next) => {
    try {
      const validated = schema.parse(req.body);
      req.validatedBody = validated;
      
      if (next) {
        return next();
      }
    } catch (error) {
      if (error.name === 'ZodError') {
        logger.warn('Validación fallida', { errors: error.errors, path: req.url });
        
        return res.status(400).json({
          error: 'Datos de entrada inválidos',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      throw error;
    }
  };
}

export function validateQuery(schema) {
  return async (req, res, next) => {
    try {
      const validated = schema.parse(req.query);
      req.validatedQuery = validated;
      
      if (next) {
        return next();
      }
    } catch (error) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          error: 'Parámetros de consulta inválidos',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      throw error;
    }
  };
}
```

#### 4. Aplicar validación en endpoints

**Ejemplo: endpoint de búsqueda**
```javascript
// pages/api/search/index.js

import { searchSchema } from '../../../lib/validation/schemas.js';
import { searchApiUseCase } from '../../../src/features/filtro/application/use-cases/search-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  // Validar input
  try {
    const validatedData = searchSchema.parse(req.body);
    
    // Ejecutar use-case con datos validados
    const result = await searchApiUseCase(validatedData);
    
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Datos de entrada inválidos',
        details: error.errors
      });
    }
    
    console.error('Error en /api/search', { error: error.message });
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
```

**Ejemplo: endpoint de creación de tienda**
```javascript
// pages/api/tiendas/crear.js

import { createStoreSchema } from '../../../lib/validation/schemas.js';
import { createStoreUseCase } from '../../../src/features/store/application/use-cases/create-store.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Validar datos de entrada
    const validatedData = createStoreSchema.parse(req.body);
    
    // Ejecutar use-case
    const result = await createStoreUseCase(validatedData);
    
    return res.status(201).json(result);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Datos inválidos',
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    
    console.error('Error creando tienda', { error: error.message });
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
```

### Validación
```bash
# Verificar instalación de Zod
npm list zod

# Verificar que esquemas existen
ls lib/validation/schemas.js

# Probar endpoint con datos inválidos (debe retornar 400)
curl -X POST http://localhost:3000/api/search/index \
  -H "Content-Type: application/json" \
  -d '{"query": "a"}'

# Debe retornar 400 con mensaje: "La búsqueda debe tener al menos 2 caracteres"
```

---

## Checklist final de implementación

### V-SEC-01: Archivos .env
- [ ] `.gitignore` actualizado con patrones correctos
- [ ] Archivos `.env` reales eliminados del workspace
- [ ] README.md documenta cómo crear `.env.local`
- [ ] Verificado que no están en Git history

### V-SEC-02: Content Security Policy
- [ ] CSP configurada en `next.config.js`
- [ ] Headers visibles en DevTools
- [ ] Sin errores CSP en consola del navegador
- [ ] Dominios necesarios (Clerk, Supabase) en allowlist

### V-SEC-03: Rate limiting
- [ ] `express-rate-limit` instalado
- [ ] Middleware de rate limiting creado
- [ ] Aplicado a al menos 4 endpoints críticos
- [ ] Responde con 429 cuando se excede límite

### V-SEC-04: Logging sanitizado
- [ ] Logger centralizado creado en `lib/logger.js`
- [ ] Reemplazados console.log en archivos críticos
- [ ] Datos sensibles filtrados automáticamente
- [ ] `next.config.js` elimina console.log en producción

### V-SEC-05: Sin eval()
- [ ] Eliminadas 2 coincidencias de `eval()` en docs
- [ ] Documentación actualizada con alternativas
- [ ] Verificado con grep: 0 coincidencias

### V-SEC-06: Docker hardening
- [ ] HEALTHCHECK agregado a Dockerfile
- [ ] USER nextjs configurado
- [ ] Capabilities reducidas en docker-compose.yml
- [ ] Endpoint `/api/health` funcionando

### V-SEC-07: Validación de input
- [ ] Zod instalado
- [ ] Esquemas de validación creados en `lib/validation/schemas.js`
- [ ] Aplicado a al menos 5 endpoints críticos
- [ ] Responde con 400 + detalles cuando input es inválido

---

## Comandos de validación rápida

```bash
# V-SEC-01: Verificar .env limpio
Get-ChildItem -Filter ".env*" -File -Recurse | Where-Object { $_.Name -notmatch "example|docker" } | Measure-Object

# V-SEC-02: Verificar CSP
grep -i "Content-Security-Policy" next.config.js

# V-SEC-03: Verificar rate limiting
npm list express-rate-limit

# V-SEC-04: Verificar logger
ls lib/logger.js

# V-SEC-05: Verificar sin eval
grep -r "eval(" docs/ | wc -l

# V-SEC-06: Verificar Docker hardening
grep "HEALTHCHECK\|USER nextjs" Dockerfile

# V-SEC-07: Verificar validación
npm list zod && ls lib/validation/schemas.js
```
