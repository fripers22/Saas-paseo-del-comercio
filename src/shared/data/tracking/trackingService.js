/**
 * =========================================
 * TRACKING SERVICE - Servicio de Tracking de Interacciones
 * =========================================
 * 
 * Capa de abstracción sobre TrackingBatch que proporciona funciones
 * específicas para cada tipo de interacción del usuario.
 * 
 * Este servicio facilita el tracking desde componentes React sin
 * tener que recordar los nombres exactos de los tipos de interacción.
 * 
 * @module shared/data/tracking/trackingService
 * @author Comercio en Santander
 * @created 2026-01-25
 */

import trackingBatch from '../../utils/tracking/TrackingBatch';

/**
 * Trackear visualización de producto
 * Se llama cuando un usuario abre/ve un producto
 * 
 * @param {number} productoId - ID del producto visualizado
 * @param {number} tiendaId - ID de la tienda del producto
 * @example
 * trackVisualizacion(123, 45);
 */
export function trackVisualizacion(productoId, tiendaId) {
  if (!productoId || !tiendaId) {
    console.warn('[trackingService] trackVisualizacion requiere productoId y tiendaId');
    return;
  }

  trackingBatch.track('visualizacion', {
    producto_id: productoId,
    tienda_id: tiendaId,
  });
}

/**
 * Trackear click en botón de WhatsApp
 * Se llama cuando un usuario hace click en "Contactar por WhatsApp"
 * 
 * @param {number} productoId - ID del producto (opcional si es contacto a nivel tienda)
 * @param {number} tiendaId - ID de la tienda
 * @example
 * trackClickWhatsApp(123, 45);
 */
export function trackClickWhatsApp(productoId, tiendaId) {
  if (!tiendaId) {
    console.warn('[trackingService] trackClickWhatsApp requiere al menos tiendaId');
    return;
  }

  trackingBatch.track('click_whatsapp', {
    producto_id: productoId || null,
    tienda_id: tiendaId,
  });
}

/**
 * Trackear producto compartido
 * Se llama cuando un usuario copia el enlace o comparte el producto
 * 
 * @param {number} productoId - ID del producto compartido
 * @param {number} tiendaId - ID de la tienda del producto
 * @example
 * trackCompartir(123, 45);
 */
export function trackCompartir(productoId, tiendaId) {
  if (!productoId || !tiendaId) {
    console.warn('[trackingService] trackCompartir requiere productoId y tiendaId');
    return;
  }

  trackingBatch.track('compartido', {
    producto_id: productoId,
    tienda_id: tiendaId,
  });
}

/**
 * Trackear click en botón de Instagram
 * Se llama cuando un usuario hace click en el perfil de Instagram
 * 
 * @param {number} productoId - ID del producto (opcional)
 * @param {number} tiendaId - ID de la tienda
 * @example
 * trackClickInstagram(123, 45);
 */
export function trackClickInstagram(productoId, tiendaId) {
  if (!tiendaId) {
    console.warn('[trackingService] trackClickInstagram requiere al menos tiendaId');
    return;
  }

  trackingBatch.track('click_instagram', {
    producto_id: productoId || null,
    tienda_id: tiendaId,
  });
}

/**
 * Trackear click en botón de Facebook
 * Se llama cuando un usuario hace click en la página de Facebook
 * 
 * @param {number} productoId - ID del producto (opcional)
 * @param {number} tiendaId - ID de la tienda
 * @example
 * trackClickFacebook(123, 45);
 */
export function trackClickFacebook(productoId, tiendaId) {
  if (!tiendaId) {
    console.warn('[trackingService] trackClickFacebook requiere al menos tiendaId');
    return;
  }

  trackingBatch.track('click_facebook', {
    producto_id: productoId || null,
    tienda_id: tiendaId,
  });
}

/**
 * Trackear visita a página de tienda
 * Se llama cuando un usuario entra a la página principal de una tienda
 * 
 * @param {number} tiendaId - ID de la tienda visitada
 * @example
 * trackVisitaTienda(45);
 */
export function trackVisitaTienda(tiendaId) {
  if (!tiendaId) {
    console.warn('[trackingService] trackVisitaTienda requiere tiendaId');
    return;
  }

  trackingBatch.track('visita_tienda', {
    tienda_id: tiendaId,
  });
}

/**
 * Forzar envío inmediato del lote acumulado
 * Útil para testing o antes de navegación crítica
 * 
 * @returns {Promise<boolean>} true si se envió correctamente
 * @example
 * await flushTracking();
 */
export async function flushTracking() {
  return await trackingBatch.flush();
}

/**
 * Obtener estado actual del batch de tracking
 * Útil para debugging y monitoreo
 * 
 * @returns {Object} Estado del batch
 * @example
 * const status = getTrackingStatus();
 * console.log(status); // { size: 23, threshold: 50, percentageFull: "46.0%", ... }
 */
export function getTrackingStatus() {
  return trackingBatch.getStatus();
}

/**
 * Limpiar el batch sin enviar (uso en emergencias)
 * PRECAUCIÓN: Esto descarta todas las interacciones acumuladas
 * 
 * @example
 * clearTracking();
 */
export function clearTracking() {
  trackingBatch.clear();
}

// Exportar por defecto un objeto con todas las funciones
export default {
  trackVisualizacion,
  trackClickWhatsApp,
  trackCompartir,
  trackClickInstagram,
  trackClickFacebook,
  trackVisitaTienda,
  flushTracking,
  getTrackingStatus,
  clearTracking,
};

/**
 * =========================================
 * EJEMPLOS DE USO
 * =========================================
 * 
 * // En ProductModal.jsx
 * import { trackVisualizacion, trackClickWhatsApp } from '@/shared/data/tracking/trackingService';
 * 
 * useEffect(() => {
 *   if (isOpen && product?.id && store?.id) {
 *     trackVisualizacion(product.id, store.id);
 *   }
 * }, [isOpen, product, store]);
 * 
 * const handleContact = () => {
 *   trackClickWhatsApp(product.id, store.id);
 *   // ... resto del código de WhatsApp
 * };
 * 
 * // En StorePage.jsx
 * import { trackVisitaTienda } from '@/shared/data/tracking/trackingService';
 * 
 * useEffect(() => {
 *   if (storeId) {
 *     trackVisitaTienda(storeId);
 *   }
 * }, [storeId]);
 * 
 * // Debugging
 * import { getTrackingStatus } from '@/shared/data/tracking/trackingService';
 * console.log('Estado del tracking:', getTrackingStatus());
 */
