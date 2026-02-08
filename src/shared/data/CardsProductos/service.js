/**
 * Productos Service
 * 
 * Servicio centralizado para obtener productos desde Supabase
 * con cache de 15 minutos
 * 
 * @module shared/data/CardsProductos/service
 */

// ========== CONSTANTES ==========

/**
 * Tiempo de cache en localStorage (15 minutos)
 * Productos cambian con frecuencia moderada
 */
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutos

// ========== HELPERS DE CACHE ==========

/**
 * Genera una clave única para el cache basada en filtros
 */
const getCacheKey = (filters) => {
  return `products_cache_${JSON.stringify(filters)}`;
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
    console.error('Error leyendo cache de productos:', error);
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
    console.error('Error guardando cache de productos:', error);
  }
};

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene todos los productos desde Supabase con cache de 15 minutos
 * @param {Object} filters - Filtros opcionales (category, storeId, status, limit, offset)
 * @returns {Promise<Array>} Array de productos
 */
export const getAllProducts = async (filters = {}) => {
  // ✅ Intentar obtener del cache primero
  const cacheKey = getCacheKey(filters);
  const cachedData = getFromCache(cacheKey);
  
  if (cachedData) {
    return cachedData;
  }
  
  // Si no hay cache válido, hacer la petición
  try {
    const response = await fetch('/api/cardsproductos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(filters),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Error en API:', errorData);
      throw new Error(errorData.error || 'Error al obtener productos');
    }
    
    const data = await response.json();
    const products = data.products || [];
    
    // ✅ Guardar en cache
    saveToCache(cacheKey, products);

    // ✅ WARMUP: Precalentar cache de imágenes en paralelo (sin bloquear el return)
    const imageUrlsToWarmup = products
      .map(p => p.image)
      .filter(url => url && url.includes('contabostorage.com'));
    
    if (imageUrlsToWarmup.length > 0) {
      // No esperar, hacerlo en paralelo sin bloquear
      imageUrlsToWarmup.forEach(imageUrl => {
        const encoded = encodeURIComponent(imageUrl);
        fetch(`/api/images/proxy?url=${encoded}`).catch(() => {});
      });
      
      // ✅ LOG RESUMEN (sin ruido)
      console.log(`📦 [PRODUCTOS] ${products.length} productos cargados | 🔥 ${imageUrlsToWarmup.length} imágenes en warmup`);
    }
    
    return products;
  } catch (error) {
    console.error('Error en getAllProducts:', error);
    return [];
  }
};

/**
 * Obtiene un producto por su ID con cache de 15 minutos
 * @param {number|string} productId - ID del producto
 * @returns {Promise<Object|null>} Producto encontrado o null
 */
export const getProductById = async (productId) => {
  // ✅ Intentar obtener del cache primero
  const cacheKey = `product_detail_${productId}`;
  const cachedData = getFromCache(cacheKey);
  
  if (cachedData) {
    return cachedData;
  }
  
  try {
    const response = await fetch(`/api/products/${productId}`);
    
    if (!response.ok) {
      throw new Error('Producto no encontrado');
    }
    
    const data = await response.json();
    const product = data.product || null;
    
    // ✅ Guardar en cache
    if (product) {
      saveToCache(cacheKey, product);
    }
    
    return product;
  } catch (error) {
    console.error(`Error al obtener producto ${productId}:`, error);
    return null;
  }
};

/**
 * Limpia el cache de productos (útil tras actualizar datos)
 */
export const clearProductsCache = () => {
  if (typeof window === 'undefined') return;
  
  try {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('products_cache_') || key.startsWith('product_detail_')) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Error limpiando cache de productos:', error);
  }
};
