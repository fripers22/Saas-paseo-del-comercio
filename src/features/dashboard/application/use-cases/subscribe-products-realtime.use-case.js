/**
 * Use Case: Suscribirse a cambios en tiempo real de productos
 * 
 * Capa de aplicación que orquesta la suscripción a eventos realtime de Supabase.
 */

import { subscribeToProductsRealtime } from '../../infrastructure/repositories/products-realtime.repository';

/**
 * Suscribirse a cambios en tiempo real de productos de una tienda
 * 
 * @param {number} storeId - ID de la tienda
 * @param {Function} onProductChange - Callback (type, payload)
 * @returns {Function} Función para desuscribirse
 */
export function subscribeProductsRealtimeUseCase(storeId, onProductChange, onStatusChange) {
  if (!storeId || !onProductChange) {
    console.warn('[UseCase] subscribeProductsRealtime requiere storeId y callback');
    return () => {};
  }

  return subscribeToProductsRealtime(storeId, onProductChange, onStatusChange);
}
