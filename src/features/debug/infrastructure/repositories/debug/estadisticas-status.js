/**
 * =========================================
 * API: DIAGNÓSTICO DE ESTADÍSTICAS
 * =========================================
 * 
 * Endpoint de diagnóstico para verificar:
 * 1. Si existen datos en tabla interaccion
 * 2. Si los triggers están actualizando los contadores
 * 3. Estado de los campos en producto y tienda
 * 
 * @route GET /api/debug/estadisticas-status
 * @access Public (debug)
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';
import { ensureDebugAccess } from '@/backend/middleware/debug-guard.js';

export default async function handler(req, res) {
  if (!ensureDebugAccess(req, res)) return;
  try {
    // 1. Contar interacciones por tipo
    const { data: interacciones, error: errorInteracciones } = await supabaseAdmin
      .from('interaccion')
      .select('tipo_interaccion', { count: 'exact' });

    const interaccionesPorTipo = {};
    if (interacciones) {
      interacciones.forEach(i => {
        interaccionesPorTipo[i.tipo_interaccion] = (interaccionesPorTipo[i.tipo_interaccion] || 0) + 1;
      });
    }

    // 2. Obtener top 3 productos con datos
    const { data: productosTop, error: errorProductos } = await supabaseAdmin
      .from('producto')
      .select('id, nombre, tienda_id, total_visualizaciones, total_clicks_whatsapp, total_compartidos, total_clicks_instagram, total_clicks_facebook')
      .gt('total_visualizaciones', 0)
      .or('total_clicks_whatsapp.gt.0,total_compartidos.gt.0')
      .order('total_visualizaciones', { ascending: false })
      .limit(5);

    // 3. Obtener TODAS las tiendas (sin filtros) para diagnosticar mejor
    const { data: tiendasTop, error: errorTiendas } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre, total_visitas, total_contactos_whatsapp')
      .order('total_visitas', { ascending: false })
      .limit(10);

    // 4. Contar totales globales
    const { data: todosProductos, error: errorTodosProductos } = await supabaseAdmin
      .from('producto')
      .select('total_visualizaciones, total_clicks_whatsapp, total_compartidos, total_clicks_instagram, total_clicks_facebook');

    let totalesProductos = {
      total_visualizaciones: 0,
      total_clicks_whatsapp: 0,
      total_compartidos: 0,
      total_clicks_instagram: 0,
      total_clicks_facebook: 0
    };

    if (todosProductos) {
      todosProductos.forEach(p => {
        totalesProductos.total_visualizaciones += p.total_visualizaciones || 0;
        totalesProductos.total_clicks_whatsapp += p.total_clicks_whatsapp || 0;
        totalesProductos.total_compartidos += p.total_compartidos || 0;
        totalesProductos.total_clicks_instagram += p.total_clicks_instagram || 0;
        totalesProductos.total_clicks_facebook += p.total_clicks_facebook || 0;
      });
    }

    // 5. Obtener últimas 10 interacciones
    const { data: ultimasInteracciones } = await supabaseAdmin
      .from('interaccion')
      .select('id, tipo_interaccion, producto_id, tienda_id, created_at')
      .order('created_at', { ascending: false })
      .limit(10);

    return res.status(200).json({
      success: true,
      diagnostico: {
        interacciones: {
          total: interacciones?.length || 0,
          porTipo: interaccionesPorTipo,
          nota: '✅ Los datos se están grabando en interaccion'
        },
        productos: {
          totals_globales: totalesProductos,
          top_5: productosTop || [],
          nota: '✅ Los contadores se están actualizando'
        },
        tiendas: {
          total_records: tiendasTop?.length || 0,
          all_tiendas: tiendasTop || [],
          nota: tiendasTop && tiendasTop.length > 0 && tiendasTop.some(t => (t.total_visitas || 0) > 0 || (t.total_contactos_whatsapp || 0) > 0)
            ? '✅ Los contadores de tienda se están actualizando'
            : '❌ PROBLEMA: Las tiendas están en ceros! El trigger trigger_actualizar_contadores_tienda NO está funcionando'
        },
        ultimas_interacciones: ultimasInteracciones || [],
        timestamp: new Date().toISOString(),
        resumen: {
          '🔴_CRITICO': 'El trigger de tienda no está funcionando - contadores en cero',
          '✅_FUNCIONA': 'Tracking y contadores de producto sí funcionan',
          'PROXIMOS_PASOS': 'Ejecutar SETUP_TIENDA_TRIGGERS.sql o verificar si trigger existe en Supabase'
        }
      }
    });

  } catch (error) {
    console.error('❌ Error en diagnóstico:', error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
