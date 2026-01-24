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
   * Actualiza SOLO la URL (sin navegar)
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

      // Guardar URL original antes de cambiarla
      const currentPath = router.asPath;
      setOriginalUrl(currentPath);

      setSelectedProduct(product);
      setIsModalOpen(true);

      // Actualizar SOLO la URL sin navegar (usando History API)
      const productId = typeof product === "object" ? product.id : product;
      console.log("[useProductModal] Product ID to use in URL:", productId);
      if (productId) {
        router.push(`/producto/${productId}`, undefined, { shallow: true });
      }
    },
    [router],
  );

  /**
   * Cierra el modal y limpia el estado después de la animación
   * Restaura la URL original
   */
  const closeProductModal = useCallback(() => {
    console.log("[useProductModal] closeProductModal called");
    setIsModalOpen(false);

    // Restaurar URL original sin navegar
    if (originalUrl) {
      console.log("[useProductModal] Restoring original URL:", originalUrl);
      router.push(originalUrl, undefined, { shallow: true });
    }

    // Delay para permitir que la animación de cierre se complete
    setTimeout(() => {
      setSelectedProduct(null);
    }, 300);
  }, [originalUrl, router]);

  return {
    selectedProduct,
    isModalOpen,
    openProductModal,
    closeProductModal,
  };
}

export default useProductModal;
