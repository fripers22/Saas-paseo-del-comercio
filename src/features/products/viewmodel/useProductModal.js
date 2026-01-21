/**
 * Product Modal ViewModel Hook
 * 
 * Hook personalizado que maneja la lógica del modal de productos.
 * Gestiona el estado de apertura/cierre y el producto seleccionado.
 * 
 * Funcionalidades:
 * - Abrir modal con producto seleccionado
 * - Cerrar modal y limpiar estado
 * - Actualizar URL para compartir producto (sin navegar)
 * - Prevenir scroll del body cuando el modal está abierto
 * 
 * @returns {Object} Estado y funciones del modal
 */

import { useState, useCallback } from 'react';

export function useProductModal() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [originalUrl, setOriginalUrl] = useState('');

  /**
   * Abre el modal con el producto seleccionado
   * Actualiza SOLO la URL (sin navegar)
   * @param {Object|number} product - Objeto producto o ID del producto
   */
  const openProductModal = useCallback((product) => {
    if (!product) {
      console.warn('[useProductModal] Intentando abrir modal sin producto');
      return;
    }
    
    // Guardar URL original antes de cambiarla
    setOriginalUrl(window.location.pathname);
    
    setSelectedProduct(product);
    setIsModalOpen(true);
    
    // Actualizar SOLO la URL sin navegar (usando History API)
    const productId = typeof product === 'object' ? product.id : product;
    if (productId) {
      window.history.pushState(null, '', `/producto/${productId}`);
    }
  }, []);

  /**
   * Cierra el modal y limpia el estado después de la animación
   * Restaura la URL original
   */
  const closeProductModal = useCallback(() => {
    setIsModalOpen(false);
    
    // Restaurar URL original sin navegar
    if (originalUrl) {
      window.history.pushState(null, '', originalUrl);
    }
    
    // Delay para permitir que la animación de cierre se complete
    setTimeout(() => {
      setSelectedProduct(null);
    }, 300);
  }, [originalUrl]);

  return {
    selectedProduct,
    isModalOpen,
    openProductModal,
    closeProductModal
  };
}

export default useProductModal;
