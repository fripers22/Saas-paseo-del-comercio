# CACHE_PLAN.md - Estrategia de Optimización de Recursos

## 📋 Resumen Ejecutivo

Este documento presenta una estrategia integral para migrar el sistema Paseo del Comercio hacia un uso recurrente de cache y optimización de recursos. El objetivo es reducir las consultas a la base de datos en un **70-80%**, mejorar los tiempos de respuesta y escalar el sistema eficientemente.

## 🎯 Objetivos

1. **Reducir consultas a Supabase** en un 70-80%
2. **Mejorar tiempos de carga** de páginas en un 50%
3. **Implementar cache multi-nivel** (cliente, servidor, CDN)
4. **Optimizar uso de memoria** y recursos del servidor
5. **Establecer métricas** de rendimiento y monitoreo

## 📊 Análisis del Estado Actual

### **Datos Críticos Identificados:**

#### **1. Estructura de Cache Existente:**
- **Cache básico en localStorage**: Implementado en algunos servicios (`Plazoletas`, `CardsProductos`)
- **Duración fija**: 24h para plazoletas, 15min para productos
- **Sin invalidación inteligente**: Cache expira por tiempo, no por eventos
- **Falta de consistencia**: Algunos servicios no implementan cache

#### **2. Puntos Críticos de Consultas:**
- **247 llamadas fetch/axios** identificadas en el código
- **59 endpoints API** en producción
- **48 efectos React** que hacen fetch de datos
- **Servicios sin cache**: Contactos, Redes Sociales, BannerTienda

#### **3. Patrones Problemáticos:**
- **Fetch en múltiples componentes**: Mismos datos solicitados repetidamente
- **Sin reutilización de cache**: Cada componente gestiona su propio estado
- **Falta de estrategia de invalidación**: Cache no se actualiza con cambios
- **No hay cache en servidor**: Todas las consultas van a Supabase

## 🏗️ Arquitectura Propuesta - Cache Multi-Nivel

### **Nivel 1: Cache de Cliente (Frontend)**

#### **1.1 React Query / SWR Integration**
```javascript
// Propuesta: Reemplazar useState/useEffect por React Query
const { data: products, isLoading } = useQuery({
  queryKey: ['products', filters],
  queryFn: () => fetchProducts(filters),
  staleTime: 5 * 60 * 1000, // 5 minutos
  cacheTime: 15 * 60 * 1000, // 15 minutos
});
```

#### **1.2 Cache Service Unificado**
```javascript
// src/shared/services/cacheService.js
class CacheService {
  constructor() {
    this.memoryCache = new Map();
    this.localStoragePrefix = 'paseo_cache_';
  }
  
  async get(key, fetcher, options = {}) {
    // 1. Verificar memoria
    // 2. Verificar localStorage
    // 3. Ejecutar fetcher si necesario
    // 4. Guardar en ambos niveles
  }
}
```

#### **1.3 Cache por Tipo de Datos:**
| Tipo de Datos | Duración Cache | Estrategia Invalidación |
|---------------|----------------|-------------------------|
| Plazoletas | 24h | Manual/Eventos |
| Categorías | 12h | Manual |
| Productos | 15min | Stale-While-Revalidate |
| Tiendas | 30min | Eventos de actualización |
| Usuario | Sesión | Logout/Refresh |
| Configuración | 1h | Manual |

### **Nivel 2: Cache de Servidor (API Middleware)**

#### **2.1 Redis Integration**
```javascript
// pages/api/_middleware/cache.js
import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL
});

export async function cacheMiddleware(handler, options = {}) {
  return async (req, res) => {
    const cacheKey = generateCacheKey(req);
    const cached = await redisClient.get(cacheKey);
    
    if (cached) {
      return res.json(JSON.parse(cached));
    }
    
    // Ejecutar handler original
    const result = await handler(req, res);
    
    // Guardar en cache
    await redisClient.setex(
      cacheKey,
      options.ttl || 300, // 5 minutos por defecto
      JSON.stringify(result)
    );
    
    return result;
  };
}
```

#### **2.2 Cache por Endpoint:**
| Endpoint | TTL | Estrategia |
|----------|-----|------------|
| GET /api/plazoletas | 3600s | Cache agresivo |
| GET /api/categorias | 1800s | Cache moderado |
| GET /api/productos | 300s | Cache con revalidación |
| GET /api/tiendas | 600s | Cache por tienda |
| POST/PUT/DELETE | 0s | Invalidar cache |

### **Nivel 3: Cache de Base de Datos (Supabase)**

#### **3.1 Materialized Views**
```sql
-- Crear vistas materializadas para datos frecuentes
CREATE MATERIALIZED VIEW mv_popular_products AS
SELECT p.*, COUNT(pr.id) as view_count
FROM productos p
LEFT JOIN product_views pr ON p.id = pr.product_id
WHERE p.status = 'publicado'
GROUP BY p.id
ORDER BY view_count DESC
LIMIT 100;

-- Actualizar periódicamente
REFRESH MATERIALIZED VIEW mv_popular_products;
```

#### **3.2 Query Optimization**
- **Índices optimizados** para consultas frecuentes
- **Batch queries** para reducir round-trips
- **Connection pooling** configurado

### **Nivel 4: CDN & Edge Cache**

#### **4.1 Vercel Edge Config**
```javascript
// next.config.js
module.exports = {
  headers: async () => [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=60' },
        { key: 'CDN-Cache-Control', value: 'public, max-age=3600' }
      ]
    }
  ]
};
```

#### **4.2 Image Optimization**
- **Next.js Image Component** con cache automático
- **Cloudflare Images** para almacenamiento optimizado
- **Lazy loading** estratégico

## 🔄 Estrategias de Invalidación

### **1. Invalidación por Tiempo (TTL)**
```javascript
// Cache con expiración automática
const CACHE_STRATEGIES = {
  SHORT: 5 * 60 * 1000,    // 5 minutos
  MEDIUM: 30 * 60 * 1000,  // 30 minutos
  LONG: 24 * 60 * 60 * 1000 // 24 horas
};
```

### **2. Invalidación por Eventos**
```javascript
// Sistema de eventos para invalidación
class CacheInvalidator {
  static events = {
    PRODUCT_UPDATED: 'product:updated',
    STORE_UPDATED: 'store:updated',
    CATEGORY_UPDATED: 'category:updated'
  };
  
  static invalidate(event, data) {
    // Invalidar cache relacionado
    EventBus.emit('cache:invalidate', { event, data });
  }
}
```

### **3. Stale-While-Revalidate**
```javascript
// Patrón SWR para mejor UX
async function getWithSWR(key, fetcher) {
  const cached = getFromCache(key);
  
  // Devolver datos stale inmediatamente
  if (cached) {
    // Revalidar en segundo plano
    setTimeout(() => fetcher().then(updateCache), 0);
    return cached;
  }
  
  return await fetcher();
}
```

## 📈 Plan de Implementación

### **Fase 1: Análisis y Baseline (Semanas 1-2)**
1. **Auditoría completa** de consultas actuales
2. **Establecer métricas baseline** (consultas/segundo, tiempos de respuesta)
3. **Identificar endpoints críticos** para optimización prioritaria
4. **Configurar monitoreo** (Prometheus/Grafana)

### **Fase 2: Cache de Cliente (Semanas 3-4)**
1. **Implementar React Query** en componentes críticos
2. **Crear CacheService unificado**
3. **Migrar servicios existentes** al nuevo sistema
4. **Implementar invalidación por eventos**

### **Fase 3: Cache de Servidor (Semanas 5-6)**
1. **Configurar Redis** (Upstash/Redis Cloud)
2. **Implementar middleware de cache** en API
3. **Optimizar queries de Supabase**
4. **Configurar materialized views**

### **Fase 4: Optimización Avanzada (Semanas 7-8)**
1. **Implementar CDN cache** (Vercel/Cloudflare)
2. **Optimizar imágenes** y assets estáticos
3. **Configurar compression** y minificación
4. **Implementar lazy loading** estratégico

### **Fase 5: Monitoreo y Ajustes (Semanas 9-10)**
1. **Monitorear métricas** de rendimiento
2. **Ajustar TTLs** basado en uso real
3. **Optimizar memory usage**
4. **Documentar procedimientos** de mantenimiento

## 🛠️ Stack Tecnológico Propuesto

### **Cache Layers:**
- **Cliente**: React Query + localStorage
- **Servidor**: Redis (Upstash) + API middleware
- **Base de datos**: Materialized Views + Query optimization
- **CDN**: Vercel Edge Cache + Cloudflare

### **Monitoreo:**
- **Métricas**: Prometheus + Grafana
- **Logs**: Winston + Logtail
- **APM**: Sentry + Vercel Analytics
- **Alertas**: PagerDuty/Telegram bots

### **Herramientas de Desarrollo:**
- **Testing**: Vitest + MSW (Mock Service Worker)
- **Profiling**: Chrome DevTools + React DevTools
- **Bundle Analysis**: Webpack Bundle Analyzer

## 📊 Métricas de Éxito

### **KPIs Principales:**
1. **Reducción de consultas a Supabase**: 70-80%
2. **Tiempo de carga de página**: -50%
3. **Cache hit ratio**: >80%
4. **Uso de memoria**: -30%
5. **Costo de infraestructura**: -40%

### **Métricas Técnicas:**
- **Query latency**: <100ms para datos cacheados
- **Cache hit rate**: Por endpoint y tipo de datos
- **Memory usage**: Por servicio y componente
- **Error rate**: <1% para operaciones de cache

## ⚠️ Consideraciones y Riesgos

### **Riesgos Identificados:**
1. **Cache inconsistency**: Datos desactualizados
2. **Memory leaks**: Cache que no se limpia
3. **Race conditions**: Concurrent updates
4. **Cold starts**: Cache vacío después de deploy

### **Mitigaciones:**
1. **TTLs conservadores** inicialmente
2. **Invalidación agresiva** para datos críticos
3. **Circuit breakers** para fallos de cache
4. **Fallback strategies** cuando cache falla

## 🔍 Pruebas y Validación

### **Test Suite:**
1. **Unit tests**: Funciones de cache individuales
2. **Integration tests**: Flujos completos con cache
3. **Load tests**: Simular alta concurrencia
4. **Chaos tests**: Fallos de Redis/Supabase

### **Validación:**
1. **A/B testing**: Comparar con/sin cache
2. **Canary deployments**: Rollout gradual
3. **Feature flags**: Controlar activación
4. **Rollback plan**: Revertir cambios rápidamente

## 📚 Documentación y Capacitación

### **Documentación a Crear:**
1. **Guía de implementación** de cache
2. **Patrones de invalidación** comunes
3. **Troubleshooting guide** para problemas de cache
4. **Performance monitoring** dashboard

### **Capacitación:**
1. **Workshops** para equipo de desarrollo
2. **Code reviews** enfocados en cache
3. **Pair programming** para implementaciones críticas
4. **Knowledge base** de mejores prácticas

## 🎯 Conclusión

La implementación de un sistema de cache multi-nivel reducirá significativamente la carga en Supabase, mejorará la experiencia de usuario y permitirá escalar el sistema de manera eficiente. La estrategia propuesta sigue un enfoque incremental con métricas claras y planes de mitigación de riesgos.

**Beneficios esperados:**
- ✅ **70-80% menos consultas** a base de datos
- ✅ **50% mejor tiempo** de carga
- ✅ **Escalabilidad mejorada** para crecimiento
- ✅ **Reducción de costos** de infraestructura
- ✅ **Mejor experiencia** de usuario

---

*Documento creado: 2026-01-25*  
*Última actualización: 2026-01-25*  
*Responsable: Equipo de Optimización - Paseo del Comercio*