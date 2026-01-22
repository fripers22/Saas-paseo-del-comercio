/**
 * =========================================
 * API: Incrementar visualización de producto
 * =========================================
 * 
 * Endpoint silencioso que registra cuando un usuario visualiza un producto.
 * Se ejecuta en background sin afectar la experiencia del usuario.
 * 
 * @route POST /api/products/increment-view
 * @access Public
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

    // Incrementar usando función segura de PostgreSQL
    const { error } = await supabaseAdmin.rpc(
      'incrementar_visualizacion_producto',
      { producto_id_param: productId }
    );

    if (error) {
      console.error('❌ Error al incrementar visualización:', error);
      // Respuesta exitosa aunque falle (tracking silencioso)
      return res.status(200).json({
        success: true,
        tracked: false
      });
    }

    // Respuesta exitosa silenciosa
    return res.status(200).json({
      success: true,
      tracked: true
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
