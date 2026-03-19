/**
 * =========================================
 * TRACKING BATCH - Sistema de Acumulación de Interacciones
 * =========================================
 * 
 * Clase Singleton que acumula interacciones de usuarios y las envía
 * en lotes al API para reducir llamadas a la base de datos (98% menos).
 * 
 * Estrategia:
 * - Acumula hasta 50 interacciones en memoria
 * - Envía automáticamente al llegar a 50
 * - Envía automáticamente al cerrar la ventana
 * - Permite envío manual con flush()
 * 
 * @module shared/utils/tracking/TrackingBatch
 * @author Comercio en Santander
 * @created 2026-01-25
 */

class TrackingBatch {
  constructor() {
    // Singleton: solo una instancia global
    if (TrackingBatch.instance) {
      return TrackingBatch.instance;
    }

    // Inicializar propiedades
    this.batch = []; // Array de interacciones acumuladas
    this.threshold = 50; // Número de interacciones antes de auto-envío
    this.sessionId = this.generateSessionId(); // ID único de sesión
    this.deviceType = this.detectDeviceType(); // mobile o desktop
    this.isSending = false; // Flag para evitar envíos concurrentes
    this.debugLogs = process.env.NEXT_PUBLIC_DEBUG_LOGS === 'true';

    // Registrar evento de cierre de ventana
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => this.flush());
      
      // También enviar al cambiar de página (Next.js)
      window.addEventListener('pagehide', () => this.flush());
    }

    TrackingBatch.instance = this;
  }

  /**
   * Genera un ID único de sesión
   * @returns {string} UUID v4 simplificado
   */
  generateSessionId() {
    // Verificar si ya existe en sessionStorage
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const existingId = sessionStorage.getItem('tracking_session_id');
      if (existingId) {
        return existingId;
      }
    }

    // Generar nuevo UUID v4 simplificado
    const id = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });

    // Guardar en sessionStorage para mantenerlo durante la sesión
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.setItem('tracking_session_id', id);
    }

    return id;
  }

  /**
   * Detecta el tipo de dispositivo
   * @returns {string} 'mobile' o 'desktop'
   */
  detectDeviceType() {
    if (typeof window === 'undefined') {
      return 'desktop';
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
      userAgent
    );

    return isMobile ? 'mobile' : 'desktop';
  }

  /**
   * Agrega una interacción al lote
   * @param {string} tipo - Tipo de interacción (visualizacion, click_whatsapp, compartido, etc.)
   * @param {Object} datos - Datos de la interacción { producto_id, tienda_id }
   */
  track(tipo, datos) {
    // Validar parámetros básicos
    if (!tipo || !datos) {
      console.warn('[TrackingBatch] track() requiere tipo y datos');
      return;
    }

    // Validar que tenga al menos producto_id o tienda_id
    if (!datos.producto_id && !datos.tienda_id) {
      console.warn('[TrackingBatch] track() requiere producto_id o tienda_id');
      return;
    }

    // Crear objeto de interacción
    const interaccion = {
      tipo_interaccion: tipo,
      producto_id: datos.producto_id || null,
      tienda_id: datos.tienda_id || null,
      sesion_id: this.sessionId,
      dispositivo: this.deviceType,
      timestamp: new Date().toISOString(), // Para debugging, no se envía al servidor
    };

    // Agregar al batch
    this.batch.push(interaccion);

    // Log en desarrollo
    if (process.env.NODE_ENV === 'development' && this.debugLogs) {
      console.log(
        `[TrackingBatch] +1 interacción (${this.batch.length}/${this.threshold})`,
        interaccion
      );
    }

    // Auto-envío si llegamos al threshold
    if (this.batch.length >= this.threshold) {
      this.flush();
    }
  }

  /**
   * Envía el lote acumulado al API
   * @param {boolean} force - Forzar envío incluso si el lote está vacío
   * @returns {Promise<boolean>} true si se envió correctamente
   */
  async flush(force = false) {
    // Si no hay datos y no es forzado, no hacer nada
    if (this.batch.length === 0 && !force) {
      return true;
    }

    // Evitar envíos concurrentes
    if (this.isSending) {
      if (process.env.NODE_ENV === 'development' && this.debugLogs) {
        console.warn('[TrackingBatch] Ya hay un envío en progreso, esperando...');
      }
      return false;
    }

    // Marcar como enviando
    this.isSending = true;

    // Clonar el batch actual y limpiar el original
    const batchToSend = [...this.batch];
    this.batch = [];

    try {
      // Log en desarrollo
      if (process.env.NODE_ENV === 'development' && this.debugLogs) {
        console.log(`[TrackingBatch] Enviando ${batchToSend.length} interacciones...`);
      }

      // Enviar al API usando fetch con keepalive (funciona en beforeunload)
      const response = await fetch('/api/estadisticas/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interacciones: batchToSend.map(({ timestamp, ...rest }) => rest), // Remover timestamp
        }),
        keepalive: true, // Importante: permite que la petición se complete incluso si la página se cierra
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      // Log en desarrollo
      if (process.env.NODE_ENV === 'development' && this.debugLogs) {
        console.log('[TrackingBatch] ✅ Lote enviado correctamente:', result);
      }

      return true;
    } catch (error) {
      console.error('[TrackingBatch] ❌ Error al enviar lote:', error);

      // En caso de error, restaurar el lote (solo en desarrollo)
      if (process.env.NODE_ENV === 'development' && this.debugLogs) {
        console.warn('[TrackingBatch] Restaurando lote fallido...');
        this.batch = [...batchToSend, ...this.batch];
      }

      return false;
    } finally {
      // Liberar flag
      this.isSending = false;
    }
  }

  /**
   * Obtiene el tamaño actual del lote
   * @returns {number} Número de interacciones acumuladas
   */
  size() {
    return this.batch.length;
  }

  /**
   * Limpia el lote sin enviar
   * PRECAUCIÓN: Esto descarta todas las interacciones acumuladas
   */
  clear() {
    if (process.env.NODE_ENV === 'development' && this.debugLogs) {
      console.warn('[TrackingBatch] Limpiando lote sin enviar:', this.batch.length);
    }
    this.batch = [];
  }

  /**
   * Obtiene información de estado del batch
   * @returns {Object} Estado actual
   */
  getStatus() {
    return {
      size: this.batch.length,
      threshold: this.threshold,
      sessionId: this.sessionId,
      deviceType: this.deviceType,
      isSending: this.isSending,
      percentageFull: ((this.batch.length / this.threshold) * 100).toFixed(1) + '%',
    };
  }
}

// Crear instancia global única (Singleton)
const trackingBatch = new TrackingBatch();

// Exportar la instancia
export default trackingBatch;

/**
 * Tipos de interacción válidos:
 * 
 * - 'visualizacion' → Usuario ve un producto
 * - 'click_whatsapp' → Usuario hace click en botón de WhatsApp
 * - 'compartido' → Usuario comparte el producto
 * - 'click_instagram' → Usuario hace click en Instagram
 * - 'click_facebook' → Usuario hace click en Facebook
 * - 'visita_tienda' → Usuario entra a una página de tienda
 * 
 * Ejemplo de uso:
 * 
 * import trackingBatch from '@/shared/utils/tracking/TrackingBatch';
 * 
 * // Trackear visualización de producto
 * trackingBatch.track('visualizacion', {
 *   producto_id: 123,
 *   tienda_id: 45
 * });
 * 
 * // Trackear click en WhatsApp
 * trackingBatch.track('click_whatsapp', {
 *   producto_id: 123,
 *   tienda_id: 45
 * });
 * 
 * // Forzar envío inmediato (opcional)
 * trackingBatch.flush();
 * 
 * // Ver estado actual
 * console.log(trackingBatch.getStatus());
 */
