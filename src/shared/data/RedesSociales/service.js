/**
 * Redes Sociales Service
 * 
 * Servicio centralizado para obtener redes sociales desde Supabase
 * con cache de 7 días (datos cambian muy raramente)
 * 
 * @module shared/data/RedesSociales/service
 */

// ========== CONSTANTES ==========

const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 días
const CACHE_KEY = 'redes_sociales_cache';

// ========== HELPERS DE CACHE ==========

const getFromCache = () => {
  if (typeof window === 'undefined') return null;
  
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    
    const { data, timestamp } = JSON.parse(cached);
    const now = Date.now();
    
    if (now - timestamp > CACHE_DURATION) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error leyendo cache de redes sociales:', error);
    return null;
  }
};

const saveToCache = (data) => {
  if (typeof window === 'undefined') return;
  
  try {
    const cacheData = {
      data,
      timestamp: Date.now()
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error guardando cache de redes sociales:', error);
  }
};

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene todas las redes sociales con cache de 7 días
 * @returns {Promise<Array>} Array de redes sociales
 */
export const getAllRedesSociales = async () => {
  // ✅ Intentar cache primero
  const cachedData = getFromCache();
  if (cachedData) {
    return cachedData;
  }
  
  // Cache miss - consultar API
  try {
    const response = await fetch('/api/redes-sociales/get-all');
    
    if (!response.ok) {
      throw new Error('Error al obtener redes sociales');
    }
    
    const result = await response.json();
    const redesSociales = result.data || [];
    
    // ✅ Guardar en cache por 7 días
    saveToCache(redesSociales);
    
    return redesSociales;
  } catch (error) {
    console.error('Error al obtener redes sociales:', error);
    return [];
  }
};

/**
 * Limpia el cache de redes sociales (útil tras actualizar datos)
 */
export const clearRedesSocialesCache = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CACHE_KEY);
};
