/**
 * =========================================
 * useTracking - Hook de React para Tracking
 * =========================================
 * 
 * Hook personalizado que facilita el tracking de interacciones
 * desde componentes React sin tener que importar múltiples funciones.
 * 
 * Proporciona una API limpia y consistente para trackear:
 * - Visualizaciones de productos
 * - Clicks en botones de contacto (WhatsApp, Instagram, Facebook)
 * - Compartidos
 * - Visitas a tiendas
 * 
 * @module shared/hooks/useTracking
 * @author Comercio en Santander
 * @created 2026-01-25
 */

import { useCallback, useEffect } from 'react';
import {
  trackVisualizacion,
  trackClickWhatsApp,
  trackCompartir,
  trackClickInstagram,
  trackClickFacebook,
  trackVisitaTienda,
  flushTracking,
  getTrackingStatus,
} from '../data/tracking/trackingService';

/**
 * Hook useTracking
 * 
 * @returns {Object} Funciones de tracking memoizadas
 */
export function useTracking() {
  /**
   * Trackear visualización de producto
   * Memoizado para evitar recreaciones innecesarias
   */
  const trackView = useCallback((productoId, tiendaId) => {
    trackVisualizacion(productoId, tiendaId);
  }, []);

  /**
   * Trackear click en botón de WhatsApp
   * Memoizado para evitar recreaciones innecesarias
   */
  const trackContact = useCallback((productoId, tiendaId) => {
    trackClickWhatsApp(productoId, tiendaId);
  }, []);

  /**
   * Trackear producto compartido
   * Memoizado para evitar recreaciones innecesarias
   */
  const trackShare = useCallback((productoId, tiendaId) => {
    trackCompartir(productoId, tiendaId);
  }, []);

  /**
   * Trackear click en Instagram
   * Memoizado para evitar recreaciones innecesarias
   */
  const trackInstagram = useCallback((productoId, tiendaId) => {
    trackClickInstagram(productoId, tiendaId);
  }, []);

  /**
   * Trackear click en Facebook
   * Memoizado para evitar recreaciones innecesarias
   */
  const trackFacebook = useCallback((productoId, tiendaId) => {
    trackClickFacebook(productoId, tiendaId);
  }, []);

  /**
   * Trackear visita a tienda
   * Memoizado para evitar recreaciones innecesarias
   */
  const trackStoreVisit = useCallback((tiendaId) => {
    trackVisitaTienda(tiendaId);
  }, []);

  /**
   * Forzar envío inmediato del batch
   * Memoizado para evitar recreaciones innecesarias
   */
  const flush = useCallback(async () => {
    return await flushTracking();
  }, []);

  /**
   * Obtener estado actual del tracking
   * Memoizado para evitar recreaciones innecesarias
   */
  const getStatus = useCallback(() => {
    return getTrackingStatus();
  }, []);

  // Opcional: Enviar batch al desmontar el componente (uso avanzado)
  useEffect(() => {
    return () => {
      // No hacer flush automático al desmontar porque puede causar muchos envíos
      // El batch ya tiene su propio sistema de auto-envío
    };
  }, []);

  return {
    trackView,
    trackContact,
    trackShare,
    trackInstagram,
    trackFacebook,
    trackStoreVisit,
    flush,
    getStatus,
  };
}

export default useTracking;

/**
 * =========================================
 * EJEMPLOS DE USO
 * =========================================
 * 
 * // Ejemplo 1: ProductModal con tracking automático
 * import { useTracking } from '@/shared/hooks/useTracking';
 * 
 * export default function ProductModal({ product, store, isOpen, onClose }) {
 *   const { trackView, trackContact, trackShare } = useTracking();
 * 
 *   // Trackear visualización al abrir
 *   useEffect(() => {
 *     if (isOpen && product?.id && store?.id) {
 *       trackView(product.id, store.id);
 *     }
 *   }, [isOpen, product?.id, store?.id, trackView]);
 * 
 *   // Trackear contacto por WhatsApp
 *   const handleContact = () => {
 *     trackContact(product.id, store.id);
 *     // ... código de WhatsApp
 *   };
 * 
 *   // Trackear compartir
 *   const handleShare = () => {
 *     trackShare(product.id, store.id);
 *     // ... código de compartir
 *   };
 * 
 *   return (
 *     // ... JSX
 *   );
 * }
 * 
 * // Ejemplo 2: StorePage con tracking de visita
 * import { useTracking } from '@/shared/hooks/useTracking';
 * 
 * export default function StorePage({ storeId }) {
 *   const { trackStoreVisit } = useTracking();
 * 
 *   useEffect(() => {
 *     if (storeId) {
 *       trackStoreVisit(storeId);
 *     }
 *   }, [storeId, trackStoreVisit]);
 * 
 *   return (
 *     // ... JSX
 *   );
 * }
 * 
 * // Ejemplo 3: Debugging con getStatus
 * import { useTracking } from '@/shared/hooks/useTracking';
 * 
 * export default function DebugPanel() {
 *   const { getStatus } = useTracking();
 * 
 *   const handleCheckStatus = () => {
 *     const status = getStatus();
 *     console.log('Tracking Status:', status);
 *     // { size: 23, threshold: 50, percentageFull: "46.0%", ... }
 *   };
 * 
 *   return (
 *     <button onClick={handleCheckStatus}>
 *       Ver Estado del Tracking
 *     </button>
 *   );
 * }
 * 
 * // Ejemplo 4: Forzar envío antes de navegación crítica
 * import { useTracking } from '@/shared/hooks/useTracking';
 * import { useRouter } from 'next/router';
 * 
 * export default function CheckoutPage() {
 *   const { flush } = useTracking();
 *   const router = useRouter();
 * 
 *   const handleGoToPayment = async () => {
 *     // Asegurar que se envíen las estadísticas antes de ir a pago
 *     await flush();
 *     router.push('/payment');
 *   };
 * 
 *   return (
 *     <button onClick={handleGoToPayment}>
 *       Proceder al Pago
 *     </button>
 *   );
 * }
 */
