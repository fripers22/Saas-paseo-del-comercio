import { supabaseBrowserClient } from '@/backend/supabase/config/supabase.browser.client';

/**
 * Suscribe cambios realtime de productos para una tienda.
 * @param {number|string} storeId
 * @param {(type: 'INSERT'|'UPDATE'|'DELETE', payload: any) => void} onProductChange
 * @param {(status: string) => void} [onStatusChange]
 * @returns {{ channel: any, unsubscribe: () => void }}
 */
export const subscribeToProductsRealtime = (storeId, onProductChange, onStatusChange) => {
  const channel = supabaseBrowserClient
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
        onProductChange('DELETE', payload.old);
      }
    )
    .subscribe((status) => {
      if (onStatusChange) {
        onStatusChange(status);
      }
    });

  const unsubscribe = () => {
    supabaseBrowserClient.removeChannel(channel);
  };

  return { channel, unsubscribe };
};
