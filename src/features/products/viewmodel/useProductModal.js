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

import { useState, useCallback } from "react";
import { useRouter } from "next/router";

export function useProductModal() {
  const router = useRouter();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [originalUrl, setOriginalUrl] = useState("");

  /**
   * Abre el modal con el producto seleccionado
   * NO navega, solo cambia el estado del modal
   * @param {Object|number} product - Objeto producto o ID del producto
   */
  const openProductModal = useCallback(
    (product) => {
      if (!product) {
        console.warn("[useProductModal] Intentando abrir modal sin producto");
        return;
      }

      console.log("[useProductModal] openProductModal called with:", product);
      console.log("[useProductModal] Product type:", typeof product);

      // NO navegamos, solo abrimos el modal
      setSelectedProduct(product);
      setIsModalOpen(true);

      // Opcional: Actualizar SOLO la URL en el historial del navegador (sin navegar)
      // Esto permite compartir el link pero sin causar navegación
      const productId = typeof product === "object" ? product.id : product;
      if (productId && typeof window !== 'undefined') {
        // Usar History API directamente para no causar re-render de Next.js
        const newUrl = `/producto/${productId}`;
        window.history.pushState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
        setOriginalUrl(router.asPath);
      }
    },
    [router],
  );

  /**
   * Cierra el modal y limpia el estado después de la animación
   * Restaura la URL original si fue modificada
   */
  const closeProductModal = useCallback(() => {
    console.log("[useProductModal] closeProductModal called");
    setIsModalOpen(false);

    // Restaurar URL original si fue modificada
    if (originalUrl && typeof window !== 'undefined') {
      console.log("[useProductModal] Restoring original URL:", originalUrl);
      window.history.pushState({ ...window.history.state, as: originalUrl, url: originalUrl }, '', originalUrl);
      setOriginalUrl("");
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
    closeProductModal,
  };
}

export default useProductModal;
