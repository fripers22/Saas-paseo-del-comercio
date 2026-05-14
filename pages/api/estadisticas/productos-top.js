/**
 * =========================================
 * API: Productos Top por Métrica
 * =========================================
 * 
 * Endpoint para obtener productos ordenados por métrica específica
 * (más vistos, más contactados, más compartidos)
 * 
 * @route GET /api/estadisticas/productos-top
 * @param {number} tiendaId - ID de la tienda
 * @param {string} metrica - visualizaciones | clicks_whatsapp | compartidos
 * @param {number} limit - Número máximo de productos (default: 5)
 * @returns {Object} { success, data: Array, error?: string }
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  // Solo GET
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Método no permitido' });
  }

  try {
    const { tiendaId, metrica = 'total_visualizaciones', limit = 5 } = req.query;

    // Validar parámetros
    if (!tiendaId) {
      return res.status(400).json({ success: false, error: 'tiendaId es requerido' });
    }

    // Mapeo de métricas a campos
    const metricaMap = {
      'visualizaciones': 'total_visualizaciones',
      'clicks_whatsapp': 'total_clicks_whatsapp',
      'compartidos': 'total_compartidos'
    };

    const campoOrdenamiento = metricaMap[metrica] || 'total_visualizaciones';

    console.log(`📊 [API productos-top] Consultando tienda ${tiendaId}, métrica: ${metrica}`);

    // Consultar con supabaseAdmin (tiene permisos sin RLS)
    const { data, error } = await supabaseAdmin
      .from('producto')
      .select('id, nombre, total_visualizaciones, total_clicks_whatsapp, total_compartidos')
      .eq('tienda_id', parseInt(tiendaId))
      .eq('estado_producto', 'publicado')
      .order(campoOrdenamiento, { ascending: false })
      .limit(parseInt(limit));

    if (error) {
      console.error('❌ [API productos-top] Error Supabase:', error);
      return res.status(500).json({ 
        success: false, 
        error: error.message || 'Error al consultar productos'
      });
    }

    // Mapear respuesta al formato esperado
    const resultado = (data || []).map(p => {
      const mapped = {
        id: p.id,
        nombre: p.nombre
      };

      // Agregar la métrica correspondiente
      if (metrica === 'visualizaciones') {
        mapped.total_visualizaciones = p.total_visualizaciones || 0;
      } else if (metrica === 'clicks_whatsapp') {
        mapped.total_clicks_whatsapp = p.total_clicks_whatsapp || 0;
      } else if (metrica === 'compartidos') {
        mapped.total_compartidos = p.total_compartidos || 0;
      }

      return mapped;
    });

    console.log(`✅ [API productos-top] ${resultado.length} productos retornados`);

    return res.status(200).json({
      success: true,
      data: resultado
    });
  } catch (error) {
    console.error('❌ [API productos-top] Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Error interno del servidor'
    });
  }
}
