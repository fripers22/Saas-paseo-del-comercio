/**
 * Modal Productos Service
 * 
 * Servicio centralizado para manejar la conexión entre el modal de productos
 * y la base de datos Supabase. Incluye cache para optimizar consultas.
 * 
 * Funcionalidades:
 * - Obtener detalles completos de un producto por ID
 * - Obtener productos relacionados por categoría
 * - Cache de 15 minutos para reducir consultas
 * 
 * @module shared/data/ModalProductos
 */

// ========== CONSTANTES ==========

/**
 * Tiempo de cache en localStorage (15 minutos)
 */
const CACHE_DURATION = 15 * 60 * 1000;

// ========== HELPERS DE CACHE ==========

/**
 * Genera una clave única para el cache
 */
const getCacheKey = (type, id) => {
  return `modal_${type}_${id}`;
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
    console.error('Error leyendo cache:', error);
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
    console.error('Error guardando cache:', error);
  }
};

// ========== FUNCIONES DE CONSULTA ==========

/**
 * Obtiene los detalles completos de un producto por su ID
 * Incluye todos los campos necesarios para el modal (descripción, stock, etc.)
 * 
 * @param {number|string} productId - ID del producto
 * @returns {Promise<Object|null>} Producto con todos sus detalles o null
 */
export const getProductDetails = async (productId) => {
  // Validar que el ID sea válido
  if (!productId || productId === 'undefined' || productId === 'null') {
    console.error('[getProductDetails] ID de producto inválido:', productId);
    return null;
  }
  
  // ✅ Intentar obtener del cache primero
  const cacheKey = getCacheKey('product', productId);
  const cachedData = getFromCache(cacheKey);
  
  if (cachedData) {
    return cachedData;
  }
  
  // Si no hay cache válido, hacer la petición
  try {
    const url = `/api/products/${productId}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('[getProductDetails] Error en respuesta:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText
      });
      // No lanzar error, retornar null para manejo controlado
      return null;
    }
    
    const data = await response.json();
    
    const product = data.product || null;
    
    if (!product) {
      console.error('[getProductDetails] La respuesta no contiene un producto válido');
      return null;
    }
    
    // ✅ Guardar en cache
    saveToCache(cacheKey, product);
    
    return product;
  } catch (error) {
    console.error(`[getProductDetails] Error al obtener detalles del producto ${productId}:`, error);
    return null;
  }
};

/**
 * Obtiene productos relacionados de la misma categoría
 * Útil para la sección "Productos similares" del modal
 * 
 * @param {number} categoriaId - ID de la categoría
 * @param {number} excludeProductId - ID del producto actual (para excluirlo)
 * @param {number} limit - Cantidad de productos a obtener (default: 4)
 * @returns {Promise<Array>} Array de productos relacionados
 */
export const getRelatedProducts = async (categoriaId, excludeProductId, limit = 4) => {
  // ✅ Intentar obtener del cache primero
  const cacheKey = getCacheKey('related', `${categoriaId}_${excludeProductId}`);
  const cachedData = getFromCache(cacheKey);
  
  if (cachedData) {
    return cachedData;
  }
  
  try {
    const response = await fetch('/api/cardsproductos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: categoriaId,
        status: 'publicado',
        limit: limit + 1 // +1 para compensar el producto excluido
      })
    });
    
    if (!response.ok) {
      throw new Error('Error al obtener productos relacionados');
    }
    
    const data = await response.json();
    const products = data.products || [];
    
    // Filtrar el producto actual y limitar resultados
    const relatedProducts = products
      .filter(p => p.id !== excludeProductId)
      .slice(0, limit);
    
    // ✅ Guardar en cache
    saveToCache(cacheKey, relatedProducts);
    
    return relatedProducts;
  } catch (error) {
    console.error('Error al obtener productos relacionados:', error);
    return [];
  }
};

/**
 * Limpia el cache de un producto específico
 * Útil cuando se actualiza un producto y queremos forzar recarga
 * 
 * @param {number|string} productId - ID del producto
 */
export const clearProductCache = (productId) => {
  if (typeof window === 'undefined') return;
  
  const cacheKey = getCacheKey('product', productId);
  localStorage.removeItem(cacheKey);
};

/**
 * Limpia todo el cache de productos del modal
 */
export const clearAllModalCache = () => {
  if (typeof window === 'undefined') return;
  
  try {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('modal_')) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Error limpiando cache del modal:', error);
  }
};

// ========== FALLBACK DATA ==========
// Re-exportar datos estáticos para productos sugeridos (temporal)
export { modalProducts } from './fallbackData';
