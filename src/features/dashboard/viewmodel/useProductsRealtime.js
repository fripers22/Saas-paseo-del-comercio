/**
 * Hook para escuchar cambios en tiempo real de productos
 * Usa Supabase Realtime para recibir notificaciones de INSERT, UPDATE, DELETE
 */

import { useEffect, useRef } from 'react';
import { subscribeProductsRealtimeUseCase } from '../application/use-cases/subscribe-products-realtime.use-case';

/**
 * Hook que escucha cambios en la tabla producto para una tienda específica
 * 
 * @param {number} storeId - ID de la tienda
 * @param {Function} onProductChange - Callback cuando hay cambios (type, payload)
 * @returns {Object} Estado de conexión
 */
export const useProductsRealtime = (storeId, onProductChange) => {
  const subscriptionRef = useRef(null);

  useEffect(() => {
    if (!storeId || !onProductChange) {
      return;
    }

    console.log(`[Realtime] 🔌 Suscribiéndose a cambios de productos de tienda ${storeId}`);

    subscriptionRef.current = subscribeProductsRealtimeUseCase(
      storeId,
      (type, payload) => {
        if (type === 'INSERT') {
          console.log('[Realtime] ➕ Producto creado:', payload);
        }
        if (type === 'UPDATE') {
          console.log('[Realtime] 🔄 Producto actualizado:', payload);
        }
        if (type === 'DELETE') {
          console.log('[Realtime] 🗑️ Producto eliminado:', payload);
        }
        onProductChange(type, payload);
      },
      (status) => {
        console.log(`[Realtime] Estado de suscripción: ${status}`);
      }
    );

    // Cleanup al desmontar
    return () => {
      console.log('[Realtime] 🔌 Desuscribiéndose de cambios de productos');
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, [storeId, onProductChange]);

  return {
    isConnected: !!subscriptionRef.current
  };
};

export default useProductsRealtime;
