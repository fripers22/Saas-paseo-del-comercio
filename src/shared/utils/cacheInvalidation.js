/**
 * =========================================
 * CACHE INVALIDATION UTILITY
 * =========================================
 * 
 * Herramienta centralizada para invalidar caché del footer
 * (contactos y redes sociales) sin afectar otras funcionalidades.
 * 
 * @module shared/utils/cacheInvalidation
 * @description Funciones helper para limpiar caché del navegador
 * @author Comercio en Santander
 * @created 2026-02-13
 */

export const CACHE_KEYS = {
  CONTACTOS: 'contactos_cache',
  REDES_SOCIALES: 'redes_sociales_cache',
};

/**
 * Limpia el caché de contactos del navegador
 * @returns {boolean} true si se limpió exitosamente
 */
export const clearContactosCache = () => {
  try {
    if (typeof window === 'undefined') return false;
    localStorage.removeItem(CACHE_KEYS.CONTACTOS);
    console.log('✅ [CacheInvalidation] Caché de contactos limpiado');
    return true;
  } catch (error) {
    console.error('❌ [CacheInvalidation] Error limpiando caché de contactos:', error);
    return false;
  }
};

/**
 * Limpia el caché de redes sociales del navegador
 * @returns {boolean} true si se limpió exitosamente
 */
export const clearRedesSocialesCache = () => {
  try {
    if (typeof window === 'undefined') return false;
    localStorage.removeItem(CACHE_KEYS.REDES_SOCIALES);
    console.log('✅ [CacheInvalidation] Caché de redes sociales limpiado');
    return true;
  } catch (error) {
    console.error('❌ [CacheInvalidation] Error limpiando caché de redes sociales:', error);
    return false;
  }
};

/**
 * Limpia ambos cachés del footer
 * @returns {Object} {contactos: boolean, redes: boolean, success: boolean}
 */
export const clearFooterCache = () => {
  const contactos = clearContactosCache();
  const redes = clearRedesSocialesCache();
  
  return {
    contactos,
    redes,
    success: contactos && redes,
  };
};

/**
 * Llama al endpoint centralizado de invalidación (opcional, para sincronización multi-tab)
 * @param {string} cacheType - 'contactos', 'redes', o 'all'
 * @returns {Promise<Object>} Respuesta del servidor
 */
export const invalidateCacheViaAPI = async (cacheType = 'all') => {
  try {
    const response = await fetch('/api/cache/invalidate-footer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type: cacheType }),
    });

    if (!response.ok) {
      throw new Error('Error invalidando caché via API');
    }

    const data = await response.json();
    console.log('✅ [CacheInvalidation] Caché invalidado via API:', data);
    return data;
  } catch (error) {
    console.error('❌ [CacheInvalidation] Error en invalidateCacheViaAPI:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Hook wrapper para mutaciones que requieren invalidación de caché
 * Combina la mutación API + limpieza de caché automáticamente
 * 
 * @param {Function} mutationFn - Función que hace la mutación API
 * @param {string|Array<string>} cachesToInvalidate - Qué cachés limpiar ('contactos', 'redes', o 'all')
 * @returns {Promise<Object>} Resultado de la mutación
 * 
 * @example
 * // En un componente
 * const result = await mutateWithCacheInvalidation(
 *   () => fetch('/api/contactos-empresa/create', {...}),
 *   'contactos'
 * );
 */
export const mutateWithCacheInvalidation = async (mutationFn, cachesToInvalidate = 'all') => {
  try {
    // 1. Ejecutar la mutación
    const result = await mutationFn();

    // 2. Si es exitosa, limpiar caché
    if (result && result.success) {
      if (cachesToInvalidate === 'all') {
        clearFooterCache();
      } else if (cachesToInvalidate === 'contactos') {
        clearContactosCache();
      } else if (cachesToInvalidate === 'redes') {
        clearRedesSocialesCache();
      } else if (Array.isArray(cachesToInvalidate)) {
        cachesToInvalidate.forEach(cache => {
          if (cache === 'contactos') clearContactosCache();
          if (cache === 'redes') clearRedesSocialesCache();
        });
      }
    }

    return result;
  } catch (error) {
    console.error('❌ [CacheInvalidation] Error en mutateWithCacheInvalidation:', error);
    throw error;
  }
};

export default {
  CACHE_KEYS,
  clearContactosCache,
  clearRedesSocialesCache,
  clearFooterCache,
  invalidateCacheViaAPI,
  mutateWithCacheInvalidation,
};
