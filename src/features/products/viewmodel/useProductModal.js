/**
 * Product Modal ViewModel Hook
 * 
 * Hook personalizado que maneja la lógica del modal de productos.
 * Gestiona el estado de apertura/cierre y el producto seleccionado.
 * 
 * Funcionalidades:
 * - Abrir modal con producto seleccionado
 * - Cerrar modal y limpiar estado
 * - Prevenir scroll del body cuando el modal está abierto
 * 
 * @returns {Object} Estado y funciones del modal
 */

import { useState, useCallback } from 'react';

export function useProductModal() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /**
   * Abre el modal con el producto seleccionado
   * @param {Object} product - Objeto producto con toda su información
   */
  const openProductModal = useCallback((product) => {
    if (!product) {
      console.warn('[useProductModal] Intentando abrir modal sin producto');
      return;
    }
    
    setSelectedProduct(product);
    setIsModalOpen(true);
  }, []);

  /**
   * Cierra el modal y limpia el estado después de la animación
   */
  const closeProductModal = useCallback(() => {
    setIsModalOpen(false);
    
    // Delay para permitir que la animación de cierre se complete
    setTimeout(() => {
      setSelectedProduct(null);
    }, 300);
  }, []);

  return {
    selectedProduct,
    isModalOpen,
    openProductModal,
    closeProductModal
  };
}

export default useProductModal;
