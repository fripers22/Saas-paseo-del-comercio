/**
 * =========================================
 * NODE-CACHE: PLAZOLETAS Y ORGANIZACIONES
 * =========================================
 * 
 * Cache en memoria para datos de plazoletas y organizaciones
 * con TTL de 1 hora e invalidación manual desde endpoints API.
 * 
 * @module backend/node-cache/dataCache
 */

import NodeCache from 'node-cache';

// Configuración del cache: 1 hora TTL, verificar cada 10 min
const dataCache = new NodeCache({
  stdTTL: 3600,        // 1 hora de vida
  checkperiod: 600,    // Verificar cada 10 minutos
  useClones: false,    // No clonar objetos (mejor performance)
  maxKeys: 500,        // Aumentado para tiendas, productos, etc.
});

// =========================================
// CONSTANTES
// =========================================
const CACHE_KEYS = {
  PLAZOLETAS: 'plazoletas_all',
  ORGANIZACIONES: (filters) => `organizaciones_${JSON.stringify(filters || {})}`,
  TIENDA: (storeId) => `tienda_${storeId}`,
  PRODUCTOS: (filters) => `productos_${JSON.stringify(filters)}`,
};

// Colores ANSI para logs
const COLORS = {
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  RESET: '\x1b[0m',
};

// =========================================
// FUNCIONES DE CACHE PARA PLAZOLETAS
// =========================================

/**
 * Obtener plazoletas del cache o ejecutar función de fetch
 * @param {Function} fetchFunction - Función async que obtiene datos de BD
 * @returns {Promise<{data: Array, cacheStatus: 'HIT'|'MISS'}>}
 */
export async function getCachedPlazoletas(fetchFunction) {
  const cacheKey = CACHE_KEYS.PLAZOLETAS;
  
  // Verificar si existe en cache
  const cached = dataCache.get(cacheKey);
  
  if (cached) {
    console.log(
      `${COLORS.GREEN}[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT${COLORS.RESET}`
    );
    return { data: cached, cacheStatus: 'HIT' };
  }
  
  // Cache MISS - obtener de BD
  console.log(
    `${COLORS.RED}[DATA_CACHE_TEST] primera carga desde BD - PLAZOLETAS - MISS${COLORS.RESET}`
  );
  
  try {
    const data = await fetchFunction();
    
    // Guardar en cache
    dataCache.set(cacheKey, data);
    
    return { data, cacheStatus: 'MISS' };
  } catch (error) {
    console.error(`${COLORS.RED}[DATA_CACHE_ERROR] Error al cachear plazoletas:${COLORS.RESET}`, error);
    throw error;
  }
}

/**
 * Invalidar cache de plazoletas
 * @returns {boolean} true si se invalidó correctamente
 */
export function invalidatePlazoletasCache() {
  const deleted = dataCache.del(CACHE_KEYS.PLAZOLETAS);
  if (deleted > 0) {
    console.log(
      `${COLORS.YELLOW}[DATA_CACHE_INVALIDATE] Cache de PLAZOLETAS invalidado${COLORS.RESET}`
    );
  }
  return deleted > 0;
}

// =========================================
// FUNCIONES DE CACHE PARA ORGANIZACIONES
// =========================================

/**
 * Obtener organizaciones del cache o ejecutar función de fetch
 * @param {Function} fetchFunction - Función async que obtiene datos de BD
 * @param {Object} filters - Filtros aplicados (tipo, limit, anfitrion_id, etc.)
 * @returns {Promise<{data: Array, cacheStatus: 'HIT'|'MISS'}>}
 */
export async function getCachedOrganizaciones(fetchFunction, filters = {}) {
  const cacheKey = CACHE_KEYS.ORGANIZACIONES(filters);
  
  // Verificar si existe en cache
  const cached = dataCache.get(cacheKey);
  
  if (cached) {
    console.log(
      `${COLORS.GREEN}[DATA_CACHE_TEST] segunda carga desde cache - ORGANIZACIONES - HIT${COLORS.RESET}`
    );
    return { data: cached, cacheStatus: 'HIT' };
  }
  
  // Cache MISS - obtener de BD
  console.log(
    `${COLORS.RED}[DATA_CACHE_TEST] primera carga desde BD - ORGANIZACIONES - MISS${COLORS.RESET}`
  );
  
  try {
    const data = await fetchFunction();
    
    // Guardar en cache
    dataCache.set(cacheKey, data);
    
    return { data, cacheStatus: 'MISS' };
  } catch (error) {
    console.error(`${COLORS.RED}[DATA_CACHE_ERROR] Error al cachear organizaciones:${COLORS.RESET}`, error);
    throw error;
  }
}

/**
 * Invalidar cache de organizaciones
 * @param {Object} filters - Filtros específicos a invalidar (opcional, si no se pasa invalida todas)
 * @returns {number} Cantidad de claves invalidadas
 */
export function invalidateOrganizacionesCache(filters = null) {
  let deleted = 0;
  
  if (filters) {
    // Invalidar solo la clave específica con esos filtros
    const cacheKey = CACHE_KEYS.ORGANIZACIONES(filters);
    deleted = dataCache.del(cacheKey);
  } else {
    // Invalidar TODAS las claves de organizaciones
    const allKeys = dataCache.keys();
    const orgKeys = allKeys.filter(key => key.startsWith('organizaciones_'));
    deleted = dataCache.del(orgKeys);
  }
  
  if (deleted > 0) {
    console.log(
      `${COLORS.YELLOW}[DATA_CACHE_INVALIDATE] ${deleted} clave(s) de ORGANIZACIONES invalidada(s)${COLORS.RESET}`
    );
  }
  return deleted;
}

// =========================================
// FUNCIONES DE CACHE PARA TIENDAS
// =========================================

/**
 * Obtener tienda del cache o ejecutar función de fetch
 * @param {number} storeId - ID de la tienda
 * @param {Function} fetchFunction - Función async que obtiene datos de BD
 * @returns {Promise<{data: Object, cacheStatus: 'HIT'|'MISS'}>}
 */
export async function getCachedStore(storeId, fetchFunction) {
  const cacheKey = CACHE_KEYS.TIENDA(storeId);
  
  // Verificar si existe en cache
  const cached = dataCache.get(cacheKey);
  
  if (cached) {
    console.log(
      `${COLORS.GREEN}[DATA_CACHE] TIENDA #${storeId} - HIT${COLORS.RESET}`
    );
    return { data: cached, cacheStatus: 'HIT' };
  }
  
  // Cache MISS - obtener de BD
  console.log(
    `${COLORS.RED}[DATA_CACHE] TIENDA #${storeId} - MISS (obteniendo de BD)${COLORS.RESET}`
  );
  
  try {
    const data = await fetchFunction();
    
    // Guardar en cache solo si se encontró la tienda
    if (data) {
      dataCache.set(cacheKey, data);
    }
    
    return { data, cacheStatus: 'MISS' };
  } catch (error) {
    console.error(`${COLORS.RED}[DATA_CACHE_ERROR] Error al cachear tienda #${storeId}:${COLORS.RESET}`, error);
    throw error;
  }
}

/**
 * Invalidar cache de una tienda específica
 * @param {number} storeId - ID de la tienda a invalidar
 * @returns {boolean} true si se invalidó correctamente
 */
export function invalidateStoreCache(storeId) {
  const cacheKey = CACHE_KEYS.TIENDA(storeId);
  const deleted = dataCache.del(cacheKey);
  if (deleted > 0) {
    console.log(
      `${COLORS.YELLOW}[DATA_CACHE_INVALIDATE] Cache de TIENDA #${storeId} invalidado${COLORS.RESET}`
    );
  }
  return deleted > 0;
}

// =========================================
// FUNCIONES DE CACHE PARA PRODUCTOS
// =========================================

/**
 * Obtener productos del cache o ejecutar función de fetch
 * @param {Object} filters - Filtros de búsqueda (category, storeId, status, etc.)
 * @param {Function} fetchFunction - Función async que obtiene datos de BD
 * @returns {Promise<{data: Array, cacheStatus: 'HIT'|'MISS'}>}
 */
export async function getCachedProducts(filters, fetchFunction) {
  const cacheKey = CACHE_KEYS.PRODUCTOS(filters);
  
  // Verificar si existe en cache
  const cached = dataCache.get(cacheKey);
  
  if (cached) {
    console.log(
      `${COLORS.GREEN}[DATA_CACHE] PRODUCTOS (${Object.keys(filters).length} filtros) - HIT${COLORS.RESET}`
    );
    return { data: cached, cacheStatus: 'HIT' };
  }
  
  // Cache MISS - obtener de BD
  console.log(
    `${COLORS.RED}[DATA_CACHE] PRODUCTOS (${Object.keys(filters).length} filtros) - MISS (obteniendo de BD)${COLORS.RESET}`
  );
  
  try {
    const data = await fetchFunction();
    
    // Guardar en cache
    dataCache.set(cacheKey, data);
    
    return { data, cacheStatus: 'MISS' };
  } catch (error) {
    console.error(`${COLORS.RED}[DATA_CACHE_ERROR] Error al cachear productos:${COLORS.RESET}`, error);
    throw error;
  }
}

/**
 * Invalidar cache de productos por tienda
 * @param {number} storeId - ID de la tienda
 * @returns {number} Cantidad de entradas invalidadas
 */
export function invalidateStoreProductsCache(storeId) {
  let deleted = 0;
  
  // Buscar todas las claves que contengan este storeId
  dataCache.keys().forEach(key => {
    if (key.includes(`"storeId":${storeId}`) || key.includes(`"storeId":"${storeId}"`)) {
      const removed = dataCache.del(key);
      if (removed > 0) deleted += removed;
    }
  });
  
  if (deleted > 0) {
    console.log(
      `${COLORS.YELLOW}[DATA_CACHE_INVALIDATE] Cache de PRODUCTOS de tienda #${storeId} invalidado (${deleted} entradas)${COLORS.RESET}`
    );
  }
  
  return deleted;
}

/**
 * Invalidar todo el cache de productos
 * @returns {number} Cantidad de entradas invalidadas
 */
export function invalidateAllProductsCache() {
  let deleted = 0;
  
  // Buscar todas las claves que contengan "productos_"
  dataCache.keys().forEach(key => {
    if (key.startsWith('productos_')) {
      const removed = dataCache.del(key);
      if (removed > 0) deleted += removed;
    }
  });
  
  if (deleted > 0) {
    console.log(
      `${COLORS.YELLOW}[DATA_CACHE_INVALIDATE] TODO el cache de PRODUCTOS invalidado (${deleted} entradas)${COLORS.RESET}`
    );
  }
  
  return deleted;
}

// =========================================
// FUNCIONES GENERALES
// =========================================

/**
 * Invalidar todo el cache de datos
 * @returns {void}
 */
export function invalidateAllDataCache() {
  dataCache.flushAll();
  console.log(
    `${COLORS.YELLOW}[DATA_CACHE_INVALIDATE] TODO el cache de datos invalidado${COLORS.RESET}`
  );
}

/**
 * Obtener estadísticas del cache
 * @returns {Object} Estadísticas del cache
 */
export function getDataCacheStats() {
  return dataCache.getStats();
}

/**
 * Obtener instancia del cache (para debugging)
 * @returns {NodeCache} Instancia del cache
 */
export function getDataCacheInstance() {
  return dataCache;
}

// =========================================
// EXPORTS
// =========================================
export default {
  getCachedPlazoletas,
  getCachedOrganizaciones,
  getCachedStore,
  getCachedProducts,
  invalidatePlazoletasCache,
  invalidateOrganizacionesCache,
  invalidateStoreCache,
  invalidateStoreProductsCache,
  invalidateAllProductsCache,
  invalidateAllDataCache,
  getDataCacheStats,
  getDataCacheInstance,
};
