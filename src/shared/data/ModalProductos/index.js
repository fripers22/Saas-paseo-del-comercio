/**
 * Modal Productos Service
 * 
 * Servicio centralizado para manejar la conexión entre el modal de productos
 * y la base de datos Supabase. El cache es manejado por el servidor (Node-Cache).
 * 
 * Funcionalidades:
 * - Obtener detalles completos de un producto por ID
 * - Obtener productos relacionados por categoría
 * 
 * @module shared/data/ModalProductos
 */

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
  
  // Si no hay cache válido, hacer la petición
  try {
    const url = `/api/products/${productId}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.warn(`API /api/products/${productId} respondió con error:`, response.status, errorText);
      
      // No lanzar error, simplemente retornar null para que use fallback
      return null;
    }
    
    const data = await response.json();
    
    const product = data.product || null;
    
    if (!product) {
      console.error('[getProductDetails] La respuesta no contiene un producto válido');
      return null;
    }
    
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
    
    return relatedProducts;
  } catch (error) {
    console.error('Error al obtener productos relacionados:', error);
    return [];
  }
};

// ========== FALLBACK DATA ==========
// Re-exportar datos estáticos para productos sugeridos (temporal)
export { modalProducts } from './fallbackData';
