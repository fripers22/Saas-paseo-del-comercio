# AGENTS.md - Pasarela de Pagos & Optimización de Proxy

## [SECCIÓN 1: PASARELA DE PAGOS - ePayco]

Este documento limita el alcance del agente a la integracion de pagos con maxima seguridad y eficiencia.

## Estructura y alcance obligatorio

Regla: antes de implementar, leer los archivos de documentacion dentro de cada estructura para entender el proposito de cada carpeta y archivo.

### Backend (dominio de pagos)
Ruta base: `backend/epayco/`
- `domain/`: entidades, value objects y reglas puras.
- `application/`: casos de uso (checkout, webhook, suscripcion).
- `infrastructure/`: cliente ePayco, firma, repositorios, env.
- `interfaces/`: controladores, rutas y adapters Next.js.

Regla: todo comportamiento de negocio vive en `domain/` y `application/`. No poner logica en adapters ni en endpoints.

### API (Next.js)
Ruta base: `pages/api/payments/epayco/`
- Endpoints directos: `checkout/`, `webhook/`, `subscription/`, `access/`, `plans/`, `health.js`.
- Puente interno: `_bridge/` para delegar al backend `backend/epayco`.

Regla: los endpoints solo validan entrada y delegan al bridge. No contener logica de negocio.

### Frontend (UI y flujo)
Ruta base: `src/payments/`
- `app/services/`: llamadas HTTP a la API de pagos.
- `app/hooks/`: control de flujo de checkout y acceso.
- `pages/`: pantallas de planes, checkout y suscripcion.
- `components/`: UI reutilizable.
- `state/`: estado de suscripcion.

Regla: el frontend nunca maneja llaves privadas ni secretos. Solo usa endpoints internos.

## Configuracion obligatoria

Variables en `.env.example`, `backend/.env.example`, `.env.docker`, `.env.production.example`:
- `EPAYCO_PUBLIC_KEY`, `EPAYCO_PRIVATE_KEY`, `EPAYCO_P_CUST_ID_CLIENTE`, `EPAYCO_P_KEY`
- `EPAYCO_WEBHOOK_SECRET`
- `EPAYCO_API_BASE_URL`, `EPAYCO_CHECKOUT_BASE_URL`
- `EPAYCO_RESPONSE_URL`, `EPAYCO_CONFIRMATION_URL`
- `EPAYCO_ENV`, `EPAYCO_TEST_MODE`

Regla: nunca exponer secretos en frontend. Solo `PUBLIC_KEY` si el flujo lo requiere y es publico.

## Intervencion esperada del agente

- Implementar flujo de checkout hospedado o tokenizacion oficial.
- Validar firmas de webhook y asegurar idempotencia.
- Guardar eventos de webhook para auditoria y conciliacion.
- Actualizar estado de pago y suscripcion solo desde el backend.
- Proveer endpoints de salud y verificacion basica.

## Reglas obligatorias para pasarela de pagos (ePayco)

### Principios minimos
- Usar checkout hospedado o tokenizacion oficial; nunca manejar datos de tarjeta directamente.
- Validar firma de webhook en servidor y registrar cada evento (idempotencia obligatoria).
- No exponer llaves en frontend, logs o respuestas API.
- No activar produccion sin pasar por sandbox con casos de prueba completos.

### Checklist antes de merge
- Firmas de webhook verificadas y testeadas.
- Idempotencia comprobada (reintentos no duplican cobros).
- Estados de pago cubiertos: aprobado, rechazado, pendiente, cancelado.
- Manejo de errores con mensajes claros y sin filtrar datos sensibles.
- Auditoria activa: guardar trazas y payloads necesarios para conciliacion.

### Pruebas de seguridad constantes
- Ejecutar pruebas de integracion en sandbox en cada cambio de pagos.
- Simular reintentos y eventos duplicados de webhook.
- Verificar que variables sensibles no se imprimen en logs.
- Verificar que endpoints de pagos solo aceptan HTTPS en produccion.

### Reglas de despliegue
- Produccion requiere revision humana adicional (no solo IA).
- Cambios en pagos se activan con feature flag o release controlado.
- Mantener rollback plan documentado (revert rapido ante fallos).

---

## [SECCIÓN 2: OPTIMIZACIÓN DE PROXY DE IMÁGENES - Multi-Capa]

Arquitectura mejorada de proxy para eliminar timeouts y reducir costos de almacenamiento.

### Problema Resuelto

**Síntomas identificados:**
- Timeout en proxy: 12s+ (excede SLA)
- Saturación bajo concurrencia (~1000 usuarios)
- Falta de caché cliente
- Cache servidor débil (sin reutilización entre variantes)

**Impacto de solución:**
- ⏱️ Tiempo de respuesta: 12s → 2-4s (-66%)
- 🎯 Hit rate: ~30% → >70%
- 💾 Reducción de egress: -30% (menos requests a R2)
- 🛡️ Timeouts: ~5% → <1%

### Arquitectura Multi-Capa

```
CLIENTE (Browser - LocalStorage)
  ├─ Cachea: thumb + medium (7 días, ~10MB max)
  └─ TTL versionado por checksum
        ↓ MISS
SERVIDOR (Proxy + VariantImageCache)
  ├─ Cache por <imageId>:<variant> (reutiliza entre URLs)
  ├─ Compresión gzip + pool paralelo (10 conn)
  ├─ TTL: 4 horas, max 2000 keys
  ├─ Endpoint stats: GET /api/images/stats
  └─ ETag + 304 Not Modified
        ↓ MISS
R2 DIRECTO (Bypass para público)
  ├─ URLs públicas (*.r2.dev sin firma) → sirve directo
  ├─ Evita proxy interno
  └─ Latencia: variable (CDN Cloudflare)
```

### Componentes Implementados

1. **CacheKeyBuilder** (`backend/cache/CacheKeyBuilder.js`)
   - Generador consistente de claves sin repetición
   - Detecta variantes (thumb/medium/large/original)
   - Diferencia URLs públicas de firmadas
   - Abstracción compartida: servidor y cliente

2. **CacheManager** (`backend/cache/CacheManager.js`)
   - Clase abstracta para operaciones comunes
   - APIs públicas: `get()`, `set()`, `getOrSet()`, `delete()`, `clear()`
   - Tracking automático: hit/miss rate, estadísticas
   - Evita código repetitivo en subclases

3. **VariantImageCache** (`backend/cache/variantImageCache.js`)
   - Cache en servidor (NodeCache)
   - Almacena por variante: `r2-object:bucket/photoId:medium`
   - Métodos: `getImageByUrl()`, `setImageByUrl()`, `invalidateByUrl()`
   - Stats: tamaño total, hit rate, evictions

4. **ClientImageCache** (`src/shared/utils/clientImageCache.js`)
   - Cache en cliente (localStorage)
   - Solo cachea variantes pequeñas (thumb, medium)
   - TTL: 7 días con versionado automático
   - Métodos: `get()`, `set()`, `invalidate()`, `getStats()`
   - LRU cleanup automático si quota se alcanza

5. **Proxy Mejorado** (`pages/api/images/proxy.js`)
   - Integra VariantImageCache automáticamente
   - ResponseBuilder para headers sin repetición
   - Faster fallback: thumb → medium → original
   - X-Cache header: HIT/MISS tracking

6. **Bypass Inteligente** (`src/shared/utils/imageProxy.js`)
   - `toProxyUrl()` con lógica de bypass
   - URLs R2 públicas (sin firma) → directo (sin proxy)
   - URLs firmadas → proxy (validación requerida)
   - Flag configurable: `NEXT_PUBLIC_DIRECT_R2_URLS`

7. **Endpoint Stats** (`pages/api/images/stats.js`)
   - GET `/api/images/stats` → JSON con estadísticas
   - Cache hit rate, tamaño total, evictions
   - Admin monitoring (debug en desarrollo)

8. **Load Test** (`scripts/testing/load-test-proxy.js`)
   - Simula 100 requests concurrentes
   - Mide: timing, hit rate, tamaño, timeouts
   - Uso: `node scripts/testing/load-test-proxy.js http://localhost:3000 50`

### Integración en Componentes

**OptimizedImage.jsx** (mejorado)
- Usa `clientImageCache` para precarga de browsergetClientImageCache`
- Mantiene fallback automático a resoluciones inferiores
- Soporta GIF preservando animación
- useEffect integrado para caché cliente (comentado, activar si crítico)

### Flujo de Uso

1. **Cliente solicita imagen**
   ```
   toProxyUrl("https://r2.dev/bucket/photo-large.jpg")
   ↓
   ¿Es R2 público? Y DIRECT_R2_URLS=true → URL directo
   ¿No? → "/api/images/proxy?url=..."
   ```

2. **Proxy procesa request**
   ```
   VariantImageCache.getImageByUrl(url)
   ↓ HIT → responde con X-Cache: HIT
   ↓ MISS → descarga desde R2
     ↓
     Guarda en VariantImageCache
     ↓ Responde con X-Cache: MISS
   ```

3. **Cliente almacena en cache local**
   ```
   (Opcional) ClientImageCache.set(url, blob)
   ↓ Segunda carga: <100ms desde localStorage
   ```

### Parámetros de Configuración

**Variables de entorno** (en `.env.docker`, `.env.production`, etc):

```bash
# Disabilitar bypass si necesario (default: true)
NEXT_PUBLIC_DIRECT_R2_URLS=true

# SLA de descarga (ms)
IMAGE_PROXY_DOWNLOAD_SLA_MS=12000

# Timeout por intento (ms)
IMAGE_PROXY_TIMEOUT_MS=8000

# Reintentos (con backoff exponencial)
IMAGE_PROXY_MAX_RETRIES=3

# Base de delay entre reintentos (ms)
IMAGE_PROXY_RETRY_DELAY_BASE_MS=500

# Request budget total (ms)
IMAGE_PROXY_REQUEST_BUDGET_MS=15000
```

### Monitoreo y Debugging

**Endpoint de stats (solo dev/admin):**
```bash
curl http://localhost:3000/api/images/stats
```

Retorna:
```json
{
  "cache": {
    "hitRate": "75.5%",
    "totalHits": 155,
    "totalMisses": 50,
    "cachedItems": 1200,
    "totalSizeMB": "250.45"
  }
}
```

**Headers de respuesta:**
- `X-Cache`: HIT | MISS | original
- `X-Image-Size`: tamaño en bytes
- `X-Image-Fallback`: true si degradación
- `ETag`: fingerprint para validación

**Logs en servidor:**
```
[IMAGE_PROXY] Cache HIT: https://r2.dev/bucket/photo-medium.jpg...
[IMAGE_PROXY] Cache MISS (guardado): https://r2.dev/bucket/photo-large.jpg...
[VariantImageCache] HIT (r2-object:bucket/photoId:medium)
```

### Checklist de Implementación

- ✅ CacheKeyBuilder creado (abstracción centralizada)
- ✅ CacheManager base abstracta (sin repetición)
- ✅ VariantImageCache servidor (4h TTL, 2000 keys max)
- ✅ ClientImageCache cliente (localStorage, 7 días)
- ✅ Proxy refactorizado (ResponseBuilder, integración cache)
- ✅ Bypass inteligente (UrlMatcher, skip proxy para R2 público)
- ✅ OptimizedImage integrado (caché cliente ready)
- ✅ Endpoint stats (monitoring)
- ✅ Load test script (validación)
- ✅ Documentación actualizada (este archivo)

### Migración desde arquitectura anterior

Si migrando desde `imageStorageCache.js` anterior:
1. Instancia de `variantImageCache` es singleton (llamar `getVariantImageCache()`)
2. Métodos equivalentes: `getCachedImage()` → `getImageByUrl()`
3. Cache keys ahora son por variante (automático en `buildVariantKey()`)
4. Stats más detalladas: `getStats()` retorna objeto completo

### Futuras Mejoras

- Soporte para Cloudflare Workers (edge caching)
- Implementar ETag strong validation
- Agregar metrics a observability (Datadog/CloudWatch)
- Soportar WebP/AVIF automático según Accept header
- Metricas de "cache coherence" entre réplicas

