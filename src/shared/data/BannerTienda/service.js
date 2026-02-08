/**
 * Tiendas Service
 * 
 * Servicio centralizado para obtener tiendas desde Supabase
 * con cache de 15 minutos
 * 
 * @module shared/data/BannerTienda/service
 */

// ========== CONSTANTES ==========

/**
 * Tiempo de cache en localStorage (15 minutos)
 * Tiendas cambian con frecuencia moderada
 */
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutos

// ========== HELPERS DE CACHE ==========

/**
 * Genera una clave única para el cache basada en parámetros
 */
const getCacheKey = (type, param) => {
  return param ? `stores_${type}_${param}` : `stores_${type}`;
};

/**
 * Obtiene datos del cache si son válidos
 */
const getFromCache = (cacheKey) => {
  if (typeof window === 'undefined') return null;
  
  try {
    const cached = localStorage.getItem(cacheKey);
    if (!cached) return null;
    
    const { data, timestamp } = JSON.parse(cached);
    const now = Date.now();
    
    // Verificar si el cache expiró
    if (now - timestamp > CACHE_DURATION) {
      localStorage.removeItem(cacheKey);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error leyendo cache de tiendas:', error);
    return null;
  }
};

/**
 * Guarda datos en el cache
 */
const saveToCache = (cacheKey, data) => {
  if (typeof window === 'undefined') return;
  
  try {
    const cacheData = {
      data,
      timestamp: Date.now()
    };
    localStorage.setItem(cacheKey, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error guardando cache de tiendas:', error);
  }
};

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene todas las tiendas activas con cache de 15 minutos
 * @returns {Promise<Array>} Array de tiendas
 */
export const getAllStores = async () => {
  const cacheKey = getCacheKey('all');
  const cachedData = getFromCache(cacheKey);
  
  if (cachedData) {
    return cachedData;
  }
  
  try {
    const response = await fetch('/api/tiendas');
    
    if (!response.ok) {
      throw new Error('Error al obtener tiendas');
    }
    
    const data = await response.json();
    const stores = data.stores || [];
    
    // ✅ Guardar en cache
    saveToCache(cacheKey, stores);
    
    return stores;
  } catch (error) {
    console.error('Error en getAllStores:', error);
    return [];
  }
};

/**
 * Obtiene tiendas por categoría con cache de 15 minutos
 * @param {string} categoryId - ID de la categoría
 * @returns {Promise<Array>} Array de tiendas
 */
export const getStoresByCategory = async (categoryId) => {
  const cacheKey = getCacheKey('category', categoryId);
  const cachedData = getFromCache(cacheKey);
  
  if (cachedData) {
    return cachedData;
  }
  
  try {
    const response = await fetch(`/api/tiendas?categoria=${categoryId}`);
    
    if (!response.ok) {
      throw new Error('Error al obtener tiendas por categoría');
    }
    
    const data = await response.json();
    const stores = data.stores || [];
    
    // ✅ Guardar en cache
    saveToCache(cacheKey, stores);

    // ✅ WARMUP: Precalentar cache de imágenes en paralelo (sin bloquear el return)
    const imageUrlsToWarmup = stores
      .map(s => s.image || s.logo)
      .filter(url => url && url.includes('contabostorage.com'));
    
    if (imageUrlsToWarmup.length > 0) {
      // No esperar, hacerlo en paralelo sin bloquear
      imageUrlsToWarmup.forEach(imageUrl => {
        const encoded = encodeURIComponent(imageUrl);
        fetch(`/api/images/proxy?url=${encoded}`).catch(() => {});
      });
      
      // ✅ LOG RESUMEN (sin ruido)
      console.log(`📦 [TIENDAS] ${stores.length} tiendas cargadas | 🔥 ${imageUrlsToWarmup.length} logos en warmup`);
    }
    
    return stores;
  } catch (error) {
    console.error('Error en getStoresByCategory:', error);
    return [];
  }
};

/**
 * Obtiene una tienda por ID con cache de 15 minutos
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<Object|null>} Tienda o null
 */
export const getStoreById = async (storeId) => {
  const cacheKey = getCacheKey('id', storeId);
  const cachedData = getFromCache(cacheKey);
  
  if (cachedData) {
    return cachedData;
  }
  
  try {
    const response = await fetch(`/api/tiendas/${storeId}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error('Error al obtener tienda');
    }
    
    const data = await response.json();
    const store = data.store || null;
    
    // ✅ Guardar en cache
    if (store) {
      saveToCache(cacheKey, store);
    }
    
    return store;
  } catch (error) {
    console.error('Error en getStoreById:', error);
    return null;
  }
};

/**
 * Limpia el cache de tiendas (útil tras actualizar datos)
 */
export const clearStoresCache = () => {
  if (typeof window === 'undefined') return;
  
  try {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('stores_')) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Error limpiando cache de tiendas:', error);
  }
};
