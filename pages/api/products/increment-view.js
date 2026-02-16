/**
 * =========================================
 * API: Incrementar visualización de producto
 * =========================================
 * 
 * Endpoint silencioso que registra cuando un usuario visualiza un producto.
 * Se ejecuta en background sin afectar la experiencia del usuario.
 * 
 * Flujo:
 * 1. Recibe producto_id
 * 2. Intenta usar tabla interaccion (si existe)
 * 3. Si no existe, actualiza directamente el contador en tabla producto
 * 4. Retorna 200 OK en cualquier caso (tracking silencioso)
 * 
 * @route POST /api/products/increment-view
 * @access Public
 * @param {Object} body
 * @param {number} body.productId - ID del producto
 * @returns {Object} { success: true, tracked: boolean }
 */

import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Método no permitido' 
    });
  }

  try {
    const { productId } = req.body;

    // Validación básica
    if (!productId || typeof productId !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'ID de producto inválido'
      });
    }

    let tracked = false;

    // ===== OPCIÓN 1: Guardar en tabla interaccion (si existe) =====
    try {
      const { error: insertError } = await supabaseAdmin
        .from('interaccion')
        .insert([{
          tipo_interaccion: 'visualizacion',
          producto_id: productId,
          dispositivo: 'desktop',
          fecha_creacion: new Date().toISOString()
        }]);

      if (!insertError) {
        // Éxito: La tabla interaccion existe y el trigger actualizará el contador
        tracked = true;
        console.log(`✅ Visualización registrada en tabla interaccion (producto ${productId})`);
      } else {
        // No existe tabla interaccion, intentar actualización directa
        console.warn(`⚠️ Tabla interaccion no disponible, actualizando directamente...`);
      }
    } catch (error) {
      console.warn(`⚠️ Error insertando en interaccion:`, error.message);
    }

    // ===== OPCIÓN 2: Actualizar directamente tabla producto (fallback) =====
    if (!tracked) {
      try {
        const { error: updateError } = await supabaseAdmin
          .from('producto')
          .update({
            total_visualizaciones: supabaseAdmin.raw('total_visualizaciones + 1'),
            fecha_ultima_interaccion: new Date().toISOString()
          })
          .eq('id', productId);

        if (!updateError) {
          tracked = true;
          console.log(`✅ Visualización actualizada directamente (producto ${productId})`);
        } else {
          console.error(`❌ Error actualizando visualización:`, updateError.message);
        }
      } catch (error) {
        console.error(`❌ Error en actualización directa:`, error.message);
      }
    }

    // Respuesta exitosa silenciosa (no afectar UX)
    return res.status(200).json({
      success: true,
      tracked: tracked
    });

  } catch (error) {
    console.error('❌ Error en tracking:', error);
    // No fallar nunca para no afectar UX
    return res.status(200).json({
      success: true,
      tracked: false
    });
  }
}
