/**
 * Plazoletas Service
 * 
 * Servicio centralizado para obtener plazoletas desde Supabase
 * con cache de 24 horas (datos cambian raramente)
 * 
 * @module shared/data/Plazoletas/service
 */

// ========== CONSTANTES ==========

const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 horas
const CACHE_KEY = 'plazoletas_cache';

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
    console.error('Error leyendo cache de plazoletas:', error);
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
    console.error('Error guardando cache de plazoletas:', error);
  }
};

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene todas las plazoletas activas con cache de 24 horas
 * @returns {Promise<Array>} Array de plazoletas mapeadas al formato del frontend
 */
export const getAllPlazoletas = async () => {
  // ✅ Intentar cache primero
  const cachedData = getFromCache();
  if (cachedData) {
    return cachedData;
  }
  
  // Cache miss - consultar API
  try {
    const response = await fetch('/api/plazoletas/get-all?include_images=true&only_active=true');
    
    if (!response.ok) {
      throw new Error('Error al obtener plazoletas');
    }
    
    const result = await response.json();
    
    if (!result.success || !result.data) {
      throw new Error(result.message || 'Respuesta inválida de la API');
    }
    
    // ✅ Mapear datos del backend al formato del frontend
    const plazoletas = result.data.map(plazoleta => ({
      id: plazoleta.id,
      name: plazoleta.nombre,
      description: plazoleta.descripcion || '',
      slug: plazoleta.slug,
      iconoPlaza: plazoleta.url_imagen || '/assets/IconsButtonsHome/default.avif',
      imagenFondo: plazoleta.backgroundImage || '/assets/fondocards/default.avif',
      productsBackgroundImage: plazoleta.productsBackgroundImage || ''
    }));
    
    // ✅ Guardar en cache por 24 horas
    saveToCache(plazoletas);
    
    return plazoletas;
  } catch (error) {
    console.error('Error al obtener plazoletas:', error);
    return [];
  }
};

/**
 * Limpia el cache de plazoletas (útil tras actualizar datos)
 */
export const clearPlazoletasCache = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CACHE_KEY);
};
