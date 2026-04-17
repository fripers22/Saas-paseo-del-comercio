/**
 * useProductTracking - Hook de viewmodel para tracking de productos
 * 
 * Responsabilidades:
 * - Fire-and-forget tracking de vistas de productos
 * - Tracking de compartidos (ya delegado a useTracking)
 * - NO bloquea renderizado ni espera respuesta
 * 
 * NO hace:
 * - Lógica de negocio
 * - Acceso directo a Supabase
 * - Almacenamiento local
 * 
 * @created Activity #11 Lote 3 - TAREA-02 Sprint 2
 */

import { useCallback } from 'react';

export function useProductTracking() {
  /**
   * Incrementa el contador de vistas de un producto
   * Fire-and-forget: no espera respuesta ni maneja errores
   */
  const trackView = useCallback((productId) => {
    if (!productId) return;

    try {
      fetch("/api/products/increment-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      }).catch(() => {}); // Ignorar errores silenciosamente
    } catch (error) {
      // Tracking no debe interrumpir la experiencia del usuario
    }
  }, []);

  return {
    trackView
  };
}
