# 🚀 Node-Cache System - Guía Rápida

**Consolidación de Cache completada el 10/02/2026**

---

## ¿Qué cambió?

✅ **ANTES**: Múltiples métodos de cache (localStorage, in-memory, ad-hoc)  
✅ **AHORA**: Un único método: **Node-Cache en el servidor**

---

## Cómo Funciona (Simplifado)

```
Cliente                Server                  Cache
  ↓                      ↓                        ↓
[Solicita             [Revisa                [1 hora TTL]
 tienda #5]            cache]
                          ├─ HIT → retorna datos cacheados
                          └─ MISS → consulta BD → cachea resultado
```

---

## Uso en Endpoints

### GET `/api/tiendas/[id]` - CON CACHE
```javascript
// Automáticamente cacheado por 1 hora
const response = await fetch('/api/tiendas/5');
const { store, _cacheStatus } = await response.json(); // HIT o MISS
```

### POST `/api/cardsproductos` - CON CACHE
```javascript
const response = await fetch('/api/cardsproductos', {
  method: 'POST',
  body: JSON.stringify({ storeId: 5, status: 'publicado' })
});
const { products, _cacheStatus } = await response.json(); // HIT o MISS
```

---

## Invalidación Manual

**Cuando actualizar una tienda:**
```javascript
// Automático en el endpoint, pero manualmente:
await fetch('/api/cache/invalidate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ tipo: 'tiendas', id: 5 })
});
```

**Cuando crear/actualizar productos:**
```javascript
// Automático en el endpoint, pero manualmente:
await fetch('/api/cache/invalidate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ tipo: 'productos', id: 5 }) // id de tienda
});
```

---

## Debug & Monitoreo

### Ver estado del cache
```bash
curl http://localhost:3000/api/cache/stats
```

**Respuesta**:
```json
{
  "cache": {
    "keys": 12,           // 12 entradas cacheadas
    "hits": 1420,          // 1420 veces retornado del cache
    "misses": 185,         // 185 veces consultado a BD
    "hitRate": "88.50%",   // Tasa de efectividad
    "ksize": "~2.3MB"      // Tamaño en memoria
  }
}
```

### Ver logs en consola
El servidor muestra automáticamente:
```
[DATA_CACHE] TIENDA #5 - HIT
[DATA_CACHE] TIENDA #7 - MISS (obteniendo de BD)
[DATA_CACHE_INVALIDATE] Cache de TIENDA #5 invalidado
```

---

## Configuración

**TTL (Tiempo de vida)**: 1 hora  
**Ubicación**: `backend/node-cache/dataCache.js` línea 15

Para cambiar a 30 minutos:
```javascript
const dataCache = new NodeCache({
  stdTTL: 1800,  // ← Cambiar a 1800 segundos (30 min)
  // ... resto igual
});
```

---

## Checklist de Verificación

- [x] Tiendas cacheadas en `/api/tiendas/[id]`
- [x] Productos cacheados en `/api/cardsproductos`
- [x] Invalidación automática en actualizaciones
- [x] Invalidación automática en eliminaciones
- [x] Invalidación manual via API
- [x] Logs de HIT/MISS en consola
- [x] Stats disponibles en `/api/cache/stats`
- [x] Documentación completa en `CACHE_ARCHITECTURE.md`

---

## Problemas Comunes

### "El cache no se invalida después de actualizar"
✅ Verificar que el endpoint de actualización llame a:
```javascript
invalidateStoreCache(storeId);
// o
invalidateStoreProductsCache(storeId);
```

### "El sitio está muy lento, queremos reducir TTL"
✅ Cambiar `stdTTL` en `dataCache.js`:
```javascript
stdTTL: 600,  // Reducir a 10 minutos
```

### "Queremos cachear más datos"
✅ Agregar nuevas funciones en `dataCache.js`:
```javascript
export async function getCachedCategory(categoryId, fetchFunction) {
  const cacheKey = `categoria_${categoryId}`;
  // ... mismo patrón
}
```

---

## Archivo Referencia

📖 **Documentación completa**: `backend/node-cache/CACHE_ARCHITECTURE.md`

