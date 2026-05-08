/**
 * =========================================
 * DEBUG: ESTADO DE TRACKING
 * =========================================
 * 
 * Este endpoint permite ver:
 * - Últimas interacciones guardadas
 * - Contadores actuales de un producto
 * - Errores o anomalías
 * 
 * @route GET /api/debug/tracking-status?producto_id=123
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }
  if (!ensureDebugAccess(req, res)) return;

  try {
    const { producto_id } = req.query;

    // 1. Últimas interacciones (últimos 20)
    const { data: interacciones, error: errorInteracciones } = await supabaseAdmin
      .from('interaccion')
      .select('*')
      .order('fecha_creacion', { ascending: false })
      .limit(20);

    // 2. Si se pasó producto_id, ver sus contadores
    let producto = null;
    let error = null;
    if (producto_id) {
      const { data, error: errorProducto } = await supabaseAdmin
        .from('producto')
        .select('id, nombre, total_visualizaciones, total_compartidos, total_clicks_whatsapp, total_clicks_instagram, total_clicks_facebook, fecha_ultima_interaccion')
        .eq('id', producto_id)
        .single();
      
      producto = data;
      error = errorProducto;
    }

    // 3. Contar interacciones por tipo
    const { data: countByType, error: errorCount } = await supabaseAdmin
      .from('interaccion')
      .select('tipo_interaccion', { count: 'exact' })
      .then(result => {
        if (result.error) return { data: null, error: result.error };
        
        // Agrupar manualmente por tipo (Supabase no soporta GROUP BY en cliente)
        const grouped = {};
        if (result.data) {
          result.data.forEach(item => {
            grouped[item.tipo_interaccion] = (grouped[item.tipo_interaccion] || 0) + 1;
          });
        }
        return { data: grouped, error: null };
      });

    return res.status(200).json({
      success: true,
      debug: {
        ultimasInteracciones: interacciones || [],
        totalInteracciones: interacciones?.length || 0,
        porTipo: countByType || {},
        producto: producto ? {
          id: producto.id,
          nombre: producto.nombre,
          total_visualizaciones: producto.total_visualizaciones,
          total_compartidos: producto.total_compartidos,
          total_clicks_whatsapp: producto.total_clicks_whatsapp,
          total_clicks_instagram: producto.total_clicks_instagram,
          total_clicks_facebook: producto.total_clicks_facebook,
          fecha_ultima_interaccion: producto.fecha_ultima_interaccion,
        } : null,
        errores: {
          interacciones: errorInteracciones?.message,
          producto: error?.message,
          conteos: errorCount?.message,
        }
      }
    });

  } catch (error) {
    console.error('[DEBUG] Error:', error);
    return res.status(200).json({
      success: false,
      error: error.message
    });
  }
}
