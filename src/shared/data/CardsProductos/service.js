/**
 * Productos Service
 * 
 * Servicio centralizado para obtener productos desde Supabase.
 * El cache es manejado EXCLUSIVAMENTE por el servidor mediante Node-Cache (1 hora TTL).
 * NO se usa cache en cliente (localStorage/sessionStorage).
 * 
 * Invalidación:
 * - Automática: TTL de 1 hora
 * - Manual: POST /api/cardsproductos?invalidate=true (todos)
 *          POST /api/cardsproductos?invalidateStore={id} (una tienda)
 * 
 * @module shared/data/CardsProductos/service
 */

// ========== FUNCIONES DE CONSULTA ==========
const DEBUG_LOGS = process.env.NEXT_PUBLIC_DEBUG_LOGS === 'true';

/**
 * Obtiene todos los productos desde Supabase con cache de 15 minutos
 * @param {Object} filters - Filtros opcionales (category, storeId, status, limit, offset)
 * @returns {Promise<Array>} Array de productos
 */
export const getAllProducts = async (filters = {}) => {
  try {
    // NO agregar _cacheBust - interfiere con la invalidación del servidor
    if (DEBUG_LOGS) {
      console.log('🔍 [CardsProductos Service] Fetching products with filters:', {
        storeId: filters.storeId,
        status: filters.status,
        limit: filters.limit
      });
    }
    
    const response = await fetch('/api/cardsproductos', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      },
      cache: 'no-store', // Evitar cache del navegador
      body: JSON.stringify(filters),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Error en API:', errorData);
      throw new Error(errorData.error || 'Error al obtener productos');
    }
    
    const data = await response.json();
    const products = data.products || [];
    
    if (DEBUG_LOGS) {
      console.log(`✅ [CardsProductos Service] ${products.length} productos obtenidos (cacheStatus: ${data._cacheStatus || 'unknown'})`);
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
  try {
    const response = await fetch(`/api/products/${productId}`);
    
    if (!response.ok) {
      throw new Error('Producto no encontrado');
    }
    
    const data = await response.json();
    const product = data.product || null;
    
    return product;
  } catch (error) {
    console.error(`Error al obtener producto ${productId}:`, error);
    return null;
  }
};


