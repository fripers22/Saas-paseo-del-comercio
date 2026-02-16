# Sistema de Cache con Node-Cache

## Visión General

El proyecto utiliza **Node-Cache** como método único y exclusivo de caching en el servidor. Este sistema proporciona:

- 🚀 **Mejor performance**: Cache en memoria (RAM) del servidor
- 🔄 **Invalidación automática**: TTL de 1 hora con auto-invalidación
- 🎯 **Invalidación manual**: Endpoints API para invalidar cache a demanda
- 📊 **Estadísticas**: Monitoreo de hits/misses
- 🎪 **Centralizador**: Todas las funciones de cache en un único módulo (`dataCache.js`)

---

## Arquitectura

### Configuración Global

**Archivo**: `backend/node-cache/dataCache.js`

```javascript
const dataCache = new NodeCache({
  stdTTL: 3600,        // TTL: 1 hora
  checkperiod: 600,    // Verificar expiración cada 10 min
  useClones: false,    // No clonar para mejor performance
  maxKeys: 500,        // 500 claves máximo en cache
});
```

---

## Tipos de Datos Cacheados

### 1. Plazoletas
- **Clave**: `plazoletas_all`
- **TTL**: 1 hora
- **Invalidación**: Manual via endpoint `/api/cache/invalidate`

### 2. Organizaciones
- **Clave**: `organizaciones_all`
- **TTL**: 1 hora
- **Invalidación**: Manual via endpoint `/api/cache/invalidate`

### 3. Tiendas (NEW)
- **Clave**: `tienda_{storeId}` (ej: `tienda_42`)
- **TTL**: 1 hora
- **Endpoints**: 
  - GET `/api/tiendas/[id]` ✅ Con cache
  - POST `/api/tiendas/[id]?invalidate=true` - Invalidar manualmente
- **Cambios**: Se invalida automáticamente cuando se edita la tienda

### 4. Productos (NEW)
- **Clave**: `productos_{filters}` (ej: `productos_{"storeId":5,"status":"publicado"}`)
- **TTL**: 1 hora
- **Endpoints**:
  - POST `/api/cardsproductos` ✅ Con cache
  - POST `/api/cardsproductos?invalidate=true` - Invalidar todos
  - POST `/api/cardsproductos?invalidateStore={id}` - Invalidar una tienda
- **Cambios**: Se invalida cuando se crean/editan/eliminan productos

### 5. Imágenes (Existente)
- **Archivo**: `backend/node-cache/imageCache.js`
- **Clave**: Ruta relativa de la imagen
- **TTL**: 1 hora
- **Máximo**: 1,500 imágenes en caché
- **Uso**: `/api/images/proxy` las sirve desde cache

---

## Flujo de Datos

### Solicitud Normal (Con Cache)

```
Cliente (Navigator/React)
    ↓
Frontend Service (src/shared/data/*)
    ↓
API Endpoint (/api/*)
    ↓
Node-Cache [HIT] → Returna datos cacheados ✅
    ↓
Si MISS → Consulta Supabase → Guarda en cache → Retorna
    ↓
Cliente recibe respuesta
```

### Invalidación de Cache

```
Usuario edita producto en Backend
    ↓
Backend ejecuta PUT/DELETE
    ↓
Backend llama invalidateStoreProductsCache(storeId)
    ↓
Node-Cache elimina todas las claves del store
    ↓
Siguiente request obtendrá datos frescos de Supabase
```

---

## API de Funciones

### Solo-Lectura (AUTO-CACHE)

Todas estas funciones **automáticamente** cachean los resultados:

```javascript
// Tiendas
const { data: store, cacheStatus } = await getCachedStore(
  storeId,
  () => fetchStoreFromDatabase(id)
);

// Productos
const { data: products, cacheStatus } = await getCachedProducts(
  filters,
  () => fetchProductsFromDatabase(filters)
);
```

**Retorna**: `{ data, cacheStatus: 'HIT' | 'MISS' }`

### Invalidación (MANUAL)

```javascript
// Invalidar tienda específica
invalidateStoreCache(5);

// Invalidar productos de una tienda
invalidateStoreProductsCache(5);

// Invalidar TODOS los productos
invalidateAllProductsCache();

// Invalidar TODO el cache
invalidateAllDataCache();
```

---

## Endpoints para Invalidación

### POST `/api/cache/invalidate`

Invalida cache manualmente.

**Ejemplos**:

```bash
# Invalidar tienda específica
curl -X POST http://localhost:3000/api/cache/invalidate \
  -H "Content-Type: application/json" \
  -d '{"tipo": "tiendas", "id": 5}'

# Invalidar productos de una tienda
curl -X POST http://localhost:3000/api/cache/invalidate \
  -H "Content-Type: application/json" \
  -d '{"tipo": "productos", "id": 5}'

# Invalidar TODOS los productos
curl -X POST http://localhost:3000/api/cache/invalidate \
  -H "Content-Type: application/json" \
  -d '{"tipo": "productos"}'

# Invalidar TODO
curl -X POST http://localhost:3000/api/cache/invalidate \
  -H "Content-Type: application/json" \
  -d '{"tipo": "all"}'
```

---

## Endpoints Directos con Query Params

### Tiendas
```bash
# Invalidar tienda #5
POST /api/tiendas/5?invalidate=true
```

### Productos
```bash
# Invalidar TODOS los productos
POST /api/cardsproductos?invalidate=true

# Invalidar productos de tienda #5
POST /api/cardsproductos?invalidateStore=5
```

---

## Monitoreo

### GET `/api/cache/stats`

Obtiene estadísticas de cache:

```bash
curl http://localhost:3000/api/cache/stats
```

**Respuesta**:
```json
{
  "success": true,
  "cache": {
    "keys": 42,
    "hits": 1240,
    "misses": 185,
    "hitRate": "87.03%",
    "ksize": "~4.2MB"
  }
}
```

---

## Migración Completada ✅

### ❌ Eliminado
- localStorage cache (cliente)
- Custom in-memory cache (ad-hoc)
- Arrays cacheados en React (useMemo para derivaciones, no cache)

### ✅ Implementado
- Node-Cache centralizado para **Tiendas**
- Node-Cache centralizado para **Productos**
- Invalidación manual via API
- Logs de HIT/MISS para debugging

### 📊 Beneficios
- **Reducción de complejidad**: Un solo método de cache
- **Mejor performance**: Cache en RAM del servidor
- **Consistencia**: Todos los datos usan el mismo sistema
- **Mantenibilidad**: Código más limpio y predecible
- **Escalabilidad**: Fácil agregar nuevos tipos de datos

---

## Ejemplos de Uso en Endpoints

### Lectura CON Cache

```javascript
// En /api/tiendas/[id].js
import { getCachedStore } from '../../../backend/node-cache/dataCache.js';

async function fetchStoreFromDatabase(id) {
  // Lógica de fetch desde Supabase...
}

export default async function handler(req, res) {
  const { data: store, cacheStatus } = await getCachedStore(
    parseInt(id),
    () => fetchStoreFromDatabase(id)
  );
  
  console.log(`Tienda cargada (${cacheStatus})`);  // HIT o MISS
  res.json({ success: true, store, _cacheStatus: cacheStatus });
}
```

### Invalidación en Actualizaciones

```javascript
// En un endpoint que actualiza productos
import { invalidateStoreProductsCache } from '../../../backend/node-cache/dataCache.js';

export default async function handler(req, res) {
  // ... actualizar en Supabase ...
  
  // Invalidar cache de productos de esta tienda
  invalidateStoreProductsCache(storeId);
  
  // Siguiente request obtendrá datos frescos
  res.json({ success: true });
}
```

---

## Debugging

### Ver Cache Stats en Consola

```javascript
import { getDataCacheInstance } from '../../../backend/node-cache/dataCache.js';

const cache = getDataCacheInstance();
console.log(cache.keys()); // Todas las claves
console.log(cache.getStats()); // Estadísticas detalladas
```

### Logs Automáticos

Cada request muestra el estado del cache:

```
[DATA_CACHE] TIENDA #5 - HIT
[DATA_CACHE] PRODUCTOS (2 filtros) - MISS (obteniendo de BD)
[DATA_CACHE_INVALIDATE] Cache de TIENDA #5 invalidado
```

---

## Consideraciones de Producción

- **Memory**: ~5-10MB por 500 claves con datos medianos
- **TTL**: 1 hora es estándar, ajustable en `dataCache.js`
- **maxKeys**: 500 es suficiente para la mayoría de usos
- **Escala**: Para múltiples servidores, considerar Redis o Memcached

---

## Roadmap Futuro

- [ ] Implementar cache para más endpoints (ej: usuarios, categorías)
- [ ] Agregar cache warming (pre-cargar datos más usados)
- [ ] Implementar Redis para ambiente de múltiples servidores
- [ ] Agregar métricas de cache en dashboard administrativa

