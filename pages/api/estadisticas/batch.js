/**
 * =========================================
 * API: ESTADÍSTICAS - BATCH DE INTERACCIONES
 * =========================================
 * 
 * Recibe lotes de interacciones del frontend (tracking)
 * y las procesa para actualizar los contadores en la tabla producto.
 * 
 * Flujo:
 * 1. Recibe array de interacciones (visualizaciones, compartidos, clicks WhatsApp, etc.)
 * 2. Agrupa por tipo de interacción
 * 3. Para cada tipo, incrementa el contador correspondiente en tabla producto
 * 4. Registra en tabla de histórico (interaccion) para auditoría
 * 
 * @route POST /api/estadisticas/batch
 * @access Public (tracking silencioso)
 * @param {Object} body
 * @param {Array} body.interacciones - Array de interacciones
 * @param {string} body.interacciones[].tipo_interaccion - Tipo: visualizacion, click_whatsapp, compartido, etc.
 * @param {number} body.interacciones[].producto_id - ID del producto (opcional)
 * @param {number} body.interacciones[].tienda_id - ID de la tienda
 * @param {string} body.interacciones[].sesion_id - ID de sesión para deduplicación
 * @param {string} body.interacciones[].dispositivo - mobile o desktop
 * 
 * @returns {Object} { success: true, procesadas: N, guardadas: N }
 */

import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

// Mapeo de tipos de interacción a campos en tabla producto
const TIPO_A_CAMPO = {
  'visualizacion': 'total_visualizaciones',
  'click_whatsapp': 'total_clicks_whatsapp',
  'compartido': 'total_compartidos',
  'click_instagram': 'total_clicks_instagram',
  'click_facebook': 'total_clicks_facebook',
  'visita_tienda': null, // No crea contadores a nivel producto
};

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Método no permitido' 
    });
  }

  try {
    const { interacciones } = req.body;

    // Validación básica
    if (!Array.isArray(interacciones) || interacciones.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere array no vacío de interacciones'
      });
    }

    // Limitar a 100 interacciones por lote (seguridad)
    if (interacciones.length > 100) {
      return res.status(413).json({
        success: false,
        message: 'Máximo 100 interacciones por lote'
      });
    }

    let procesadas = 0;
    let guardadas = 0;
    const errores = [];

    // Procesar cada interacción
    for (const interaccion of interacciones) {
      try {
        procesadas++;

        const {
          tipo_interaccion,
          producto_id,
          tienda_id,
          sesion_id,
          dispositivo
        } = interaccion;

        // Validar tipo de interacción
        if (!TIPO_A_CAMPO.hasOwnProperty(tipo_interaccion)) {
          console.warn(`[BATCH] Tipo de interacción desconocido: ${tipo_interaccion}`);
          continue;
        }

        // ===== GUARDAR EN TABLA INTERACCION (Y TRIGGER ACTUALIZA PRODUCTO AUTOMÁTICAMENTE) =====
        // 
        // IMPORTANTE: El INSERT en interaccion ACTIVA el trigger PostgreSQL
        // 'actualizar_contadores_producto' que automáticamente:
        // 1. Mapea el tipo_interaccion al campo correspondiente
        // 2. Incrementa el contador en la tabla producto
        // 3. Actualiza fecha_ultima_interaccion
        //
        // NO necesitamos actualizar producto manualmente aquí.
        //
        const { error: insertError } = await supabaseAdmin
          .from('interaccion')
          .insert([{
            tipo_interaccion,
            producto_id: producto_id || null,
            tienda_id: tienda_id || null,
            sesion_id: sesion_id || null,
            dispositivo: dispositivo || 'desktop',
            ip_cliente: req.headers['x-forwarded-for'] || req.socket.remoteAddress || null,
            // fecha_creacion se asigna automáticamente en la BD con DEFAULT CURRENT_TIMESTAMP
          }]);

        if (insertError) {
          console.error(`[BATCH] Error guardando interacción:`, insertError.message);
          console.error('[BATCH] Detalles:', insertError);
          errores.push(`Interacción ${tipo_interaccion}: ${insertError.message}`);
        } else {
          guardadas++;
          // Log de éxito solo en desarrollo
          if (process.env.NODE_ENV === 'development') {
            console.log(`[BATCH] ✅ Interacción guardada: ${tipo_interaccion} (producto: ${producto_id || 'N/A'})`);
          }
        }

      } catch (error) {
        console.error('[BATCH] Error procesando interacción:', error);
        errores.push(`Error: ${error.message}`);
      }
    }

    // Retornar resumen
    console.log(`[BATCH] ✅ Procesadas: ${procesadas}, Guardadas: ${guardadas}, Errores: ${errores.length}`);
    
    return res.status(200).json({
      success: true,
      procesadas,
      guardadas,
      errores: errores.length > 0 ? errores.slice(0, 5) : null // Retornar primeros 5 errores
    });

  } catch (error) {
    console.error('[BATCH] Error general:', error);
    
    // Respuesta exitosa aunque falle (tracking es silencioso)
    return res.status(200).json({
      success: true,
      procesadas: 0,
      guardadas: 0,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
