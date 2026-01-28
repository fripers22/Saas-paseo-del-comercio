/**
 * Contactos Empresa Service
 * 
 * Servicio centralizado para obtener contactos desde Supabase
 * con cache de 7 días (datos cambian muy raramente)
 * 
 * @module shared/data/ContactoEmpresa/service
 */

// ========== CONSTANTES ==========

const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 días
const CACHE_KEY = 'contactos_cache';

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
    console.error('Error leyendo cache de contactos:', error);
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
    console.error('Error guardando cache de contactos:', error);
  }
};

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene todos los contactos de empresa con cache de 7 días
 * @returns {Promise<Array>} Array de contactos
 */
export const getAllContactos = async () => {
  // ✅ Intentar cache primero
  const cachedData = getFromCache();
  if (cachedData) {
    return cachedData;
  }
  
  // Cache miss - consultar API
  try {
    const response = await fetch('/api/contactos-empresa/get-all');
    
    if (!response.ok) {
      throw new Error('Error al obtener contactos');
    }
    
    const result = await response.json();
    const contactos = result.data || [];
    
    // ✅ Guardar en cache por 7 días
    saveToCache(contactos);
    
    return contactos;
  } catch (error) {
    console.error('Error al obtener contactos:', error);
    return [];
  }
};

/**
 * Limpia el cache de contactos (útil tras actualizar datos)
 */
export const clearContactosCache = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CACHE_KEY);
};
