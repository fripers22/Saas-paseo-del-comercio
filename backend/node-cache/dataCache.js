/**
 * =========================================
 * NODE-CACHE: PLAZOLETAS Y ORGANIZACIONES
 * =========================================
 * 
 * Cache en memoria para datos de plazoletas y organizaciones
 * con TTL de 1 hora e invalidación automática vía triggers SQL.
 * 
 * @module backend/node-cache/dataCache
 */

import NodeCache from 'node-cache';

// Configuración del cache: 1 hora TTL, verificar cada 10 min
const dataCache = new NodeCache({
  stdTTL: 3600,        // 1 hora de vida
  checkperiod: 600,    // Verificar cada 10 minutos
  useClones: false,    // No clonar objetos (mejor performance)
  maxKeys: 50,         // Máximo 50 claves en cache
});

// =========================================
// CONSTANTES
// =========================================
const CACHE_KEYS = {
  PLAZOLETAS: 'plazoletas_all',
  ORGANIZACIONES: 'organizaciones_all',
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
 * @returns {Promise<{data: Array, cacheStatus: 'HIT'|'MISS'}>}
 */
export async function getCachedOrganizaciones(fetchFunction) {
  const cacheKey = CACHE_KEYS.ORGANIZACIONES;
  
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
 * @returns {boolean} true si se invalidó correctamente
 */
export function invalidateOrganizacionesCache() {
  const deleted = dataCache.del(CACHE_KEYS.ORGANIZACIONES);
  if (deleted > 0) {
    console.log(
      `${COLORS.YELLOW}[DATA_CACHE_INVALIDATE] Cache de ORGANIZACIONES invalidado${COLORS.RESET}`
    );
  }
  return deleted > 0;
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
  invalidatePlazoletasCache,
  invalidateOrganizacionesCache,
  invalidateAllDataCache,
  getDataCacheStats,
  getDataCacheInstance,
};
