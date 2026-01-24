/**
 * Hook para escuchar cambios en tiempo real de productos
 * Usa Supabase Realtime para recibir notificaciones de INSERT, UPDATE, DELETE
 */

import { useEffect, useRef } from 'react';
import { supabase } from '../../../lib/supabaseClient';

/**
 * Hook que escucha cambios en la tabla producto para una tienda específica
 * 
 * @param {number} storeId - ID de la tienda
 * @param {Function} onProductChange - Callback cuando hay cambios (type, payload)
 * @returns {Object} Estado de conexión
 */
export const useProductsRealtime = (storeId, onProductChange) => {
  const channelRef = useRef(null);

  useEffect(() => {
    if (!storeId || !onProductChange) {
      return;
    }

    console.log(`[Realtime] 🔌 Suscribiéndose a cambios de productos de tienda ${storeId}`);

    // Crear canal de Supabase Realtime
    const channel = supabase
      .channel(`products-store-${storeId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'producto',
          filter: `tienda_id=eq.${storeId}`
        },
        (payload) => {
          console.log('[Realtime] ➕ Producto creado:', payload.new);
          onProductChange('INSERT', payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'producto',
          filter: `tienda_id=eq.${storeId}`
        },
        (payload) => {
          console.log('[Realtime] 🔄 Producto actualizado:', payload.new);
          onProductChange('UPDATE', payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'producto',
          filter: `tienda_id=eq.${storeId}`
        },
        (payload) => {
          console.log('[Realtime] 🗑️ Producto eliminado:', payload.old);
          onProductChange('DELETE', payload.old);
        }
      )
      .subscribe((status) => {
        console.log(`[Realtime] Estado de suscripción: ${status}`);
      });

    channelRef.current = channel;

    // Cleanup al desmontar
    return () => {
      console.log('[Realtime] 🔌 Desuscribiéndose de cambios de productos');
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [storeId, onProductChange]);

  return {
    isConnected: !!channelRef.current
  };
};

export default useProductsRealtime;
