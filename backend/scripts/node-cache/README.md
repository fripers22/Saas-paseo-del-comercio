# Scripts de Verificación del Cache de Node

Scripts para verificar, diagnosticar y medir el rendimiento del sistema de cache de imágenes.

## 📁 Contenido

### `verify-cache-functionality.js`
**Propósito:** Verifica que el cache de imágenes funciona correctamente con el proxy.

**Qué hace:**
- Valida que imágenes se almacenan en cache después de primera descarga
- Verifica que cache hits aumentan en descargas subsecuentes
- Prueba múltiples imágenes para confirmar almacenamiento consistente
- Reporta estadísticas de keys, hits, misses y hit rate

**Uso:**
```bash
node backend/scripts/node-cache/verify-cache-functionality.js
```

**Resultado esperado:**
```
✅ CACHE FUNCIONANDO CORRECTAMENTE
→ Las imágenes se están almacenando y sirviendo desde cache
```

---

### `measure-cache-performance.js`
**Propósito:** Mide la mejora de performance que proporciona el cache.

**Qué hace:**
- Mide tiempo de primera descarga (sin cache)
- Mide tiempo de descargas subsecuentes (con cache)
- Calcula el factor de aceleración (speedup)
- Analiza promedio de mejora en múltiples imágenes

**Uso:**
```bash
node backend/scripts/node-cache/measure-cache-performance.js
```

**Resultado esperado:**
```
📊 Promedio primera descarga: 850ms
📊 Promedio con cache: 65ms
📊 Aceleración promedio: 13.08x más rápido

✅ CACHE FUNCIONANDO PERFECTAMENTE
```

---

### `diagnose-cache-system.js`
**Propósito:** Diagnóstico exhaustivo de todo el sistema de cache.

**Qué hace:**
- Valida conectividad a storage S3-compatible
- Verifica URLs de imágenes en base de datos
- Prueba endpoints principales (plazoletas, tiendas, productos, organizaciones)
- Analiza flujo de cache en el adaptador de storage
- Verifica cobertura de cache en todas las vistas
- Detecta automáticamente problemas del sistema

**Uso:**
```bash
node backend/scripts/node-cache/diagnose-cache-system.js
```

**Resultado esperado:**
```
✓ Storage accesible
✓ Imágenes activas en BD: 37
✓ Cache activo con 25 imágenes cacheadas
✓ No se detectaron problemas críticos
```

---

### `bulk-download-cache-verification.js`
**Propósito:** Descarga masiva de todas las imágenes de BD y verifica cache.

**Qué hace:**
- Recolecta todas las URLs de imágenes desde BD
- Descarga imágenes con concurrencia configurable
- Verifica que cada imagen se almacene en cache
- Detecta URLs rotas o imágenes faltantes
- Reporta tasa de éxito/fallo

**Uso:**
```bash
# Descargar todas las imágenes
node backend/scripts/node-cache/bulk-download-cache-verification.js

# Limitar a 10 imágenes para prueba rápida
node backend/scripts/node-cache/bulk-download-cache-verification.js --limit=10

# Aumentar concurrencia a 8 descargas simultáneas
node backend/scripts/node-cache/bulk-download-cache-verification.js --concurrency=8
```

**Resultado esperado:**
```
✅ Cacheadas correctamente: 35
❌ Descargas fallidas: 2
Tasa de éxito: 94.6%
✅ ACEPTABLE: La mayoría de imágenes se cachearon correctamente
```

---

## 🔧 Requisitos

### Scripts que requieren servidor corriendo:
- ✅ `verify-cache-functionality.js` - Usa el proxy (requiere npm run dev)
- ✅ `measure-cache-performance.js` - Usa el proxy (requiere npm run dev)
- ✅ `diagnose-cache-system.js` - Prueba endpoints locales (requiere npm run dev)

### Scripts que NO requieren servidor:
- ❌ `bulk-download-cache-verification.js` - Descarga directamente desde storage remoto

**Todos requieren:**
- Base de datos con imágenes activas en tablas imagen_*
- Configuración de storage S3-compatible en `.env.local`

---

## 🎯 Cuándo Usar Cada Script

### `verify-cache-functionality.js` - Usar cuando:
- ✅ Después de modificar código del cache
- ✅ Después de cambios en el adaptador de storage
- ✅ Para verificar que invalidateImages() funciona
- ✅ Debugging de problemas de cache

### `measure-cache-performance.js` - Usar cuando:
- ✅ Necesitas métricas de performance
- ✅ Quieres validar mejoras de velocidad
- ✅ Reportes de optimización
- ✅ Comparar antes/después de cambios

### `diagnose-cache-system.js` - Usar cuando:
- ✅ Problemas generales del sistema
- ✅ Debugging completo after deploy
- ✅ Verificar toda la arquitectura
- ✅ Detección automática de problemas

### `bulk-download-cache-verification.js` - Usar cuando:
- ✅ Pre-calentar cache después de deploy
- ✅ Verificar accesibilidad de todas las imágenes
- ✅ Detectar URLs rotas en BD
- ✅ Testing de carga del cache

---

1. **Servidor corriendo:** `npm run dev`
2. **Base de datos con imágenes activas** en tabla `imagen_plazoleta`
3. **Configuración de storage S3-compatible** en `.env.local`

---

## 🎯 Cuándo Usar Cada Script

### `verify-cache-functionality.js` - Usar cuando:
- ✅ Después de modificar código del cache
- ✅ Después de cambios en ContaboAdapter
- ✅ Para verificar que invalidateImages() funciona
- ✅ Debugging de problemas de cache

### `measure-cache-performance.js` - Usar cuando:
- ✅ Necesitas métricas de performance
- ✅ Quieres validar mejoras de velocidad
- ✅ Reportes de optimización
- ✅ Comparar antes/después de cambios

---

## 📊 Interpretación de Resultados

### Cache Funcionando Correctamente
```
Keys: 5+ (imágenes almacenadas)
Hits: >0 (cache sirviendo imágenes)
Hit Rate: >0% (porcentaje de requests desde cache)
Speedup: >1.5x (mejora de velocidad)
```

### Cache NO Funcionando
```
Keys: 0 (no se almacenan imágenes)
Hits: 0 (no se sirve desde cache)
Hit Rate: 0% (todo viene del storage remoto)
Speedup: <1.0x (sin mejora)
```

---

## 🚨 Solución de Problemas

### Error: "Servidor NO está corriendo"
```bash
npm run dev
```

### Error: "No se encontraron imágenes en BD"
Verifica que existen registros en `imagen_plazoleta` con `activa = true`

### Cache no funciona después de cambios en código
Reinicia el servidor para aplicar cambios en ContaboAdapter o contaboImageCache

---

## 📝 Notas Técnicas

- **URL base sin parámetros:** El cache usa la URL base (sin X-Amz-*) como key para evitar duplicados de signed URLs
- **TTL del cache:** 4 horas por defecto (configurable en contaboImageCache.js)
- **Límite de cache:** 2000 imágenes máximo (FIFO eviction)
- **Logs del servidor:** Ver logs en tiempo real para confirmar `[CONTABO_IMAGE_CACHE] HIT`

---

## 🔗 Archivos Relacionados

- `backend/cache/contaboImageCache.js` - Implementación del cache
- `lib/storage/adapters/ContaboAdapter.js` - Descarga con cache integrado
- `pages/api/images/proxy.js` - Endpoint del proxy que usa el cache
