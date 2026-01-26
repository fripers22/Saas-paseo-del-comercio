import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Validar autenticación
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    const { tiendaId } = req.query;
    
    if (!tiendaId) {
      return res.status(400).json({ error: 'tiendaId es requerido' });
    }

    // Verificar que la tienda pertenece al usuario
    const { data: usuario, error: errorUsuario } = await supabaseAdmin
      .from('usuario')
      .select('id')
      .eq('clerk_user_id', clerkId)
      .maybeSingle();

    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const { data: tienda, error: errorTienda } = await supabaseAdmin
      .from('tienda')
      .select('id')
      .eq('id', tiendaId)
      .eq('id_propietario', usuario.id)
      .single();

    if (!tienda) {
      return res.status(403).json({ error: 'No tienes permiso para ver esta tienda' });
    }

    // Obtener KPIs usando RPC function
    
    // Calcular fechas para el periodo (por defecto 30 días)
    const fechaFin = new Date().toISOString().split('T')[0];
    const fechaInicio = new Date();
    fechaInicio.setDate(fechaInicio.getDate() - 30);
    const fechaInicioStr = fechaInicio.toISOString().split('T')[0];
    
    const { data, error } = await supabaseAdmin.rpc('obtener_kpis_tienda', {
      p_tienda_id: parseInt(tiendaId),
      p_fecha_inicio: fechaInicioStr,
      p_fecha_fin: fechaFin
    });

    if (error) {
      console.error('❌ Error al obtener KPIs:', error);
      return res.status(500).json({ error: 'Error al obtener KPIs', details: error.message });
    }

    // Si no hay datos en estadisticas_diarias, obtener de tabla producto
    if (!data || (data.visualizaciones === 0 && data.clicks_whatsapp === 0 && data.compartidos === 0)) {
      const { data: productos, error: errorProductos } = await supabaseAdmin
        .from('producto')
        .select('total_visualizaciones, total_clicks_whatsapp, total_compartidos, total_clicks_instagram, total_clicks_facebook')
        .eq('tienda_id', tiendaId);

      if (errorProductos) {
        console.error('❌ Error al obtener productos:', errorProductos);
        return res.status(500).json({ error: 'Error al obtener productos', details: errorProductos.message });
      }

      const totales = (productos || []).reduce((acc, prod) => ({
        visualizaciones: acc.visualizaciones + (prod.total_visualizaciones || 0),
        clicks_whatsapp: acc.clicks_whatsapp + (prod.total_clicks_whatsapp || 0),
        compartidos: acc.compartidos + (prod.total_compartidos || 0),
        clicks_instagram: acc.clicks_instagram + (prod.total_clicks_instagram || 0),
        clicks_facebook: acc.clicks_facebook + (prod.total_clicks_facebook || 0)
      }), { 
        visualizaciones: 0, 
        clicks_whatsapp: 0, 
        compartidos: 0,
        clicks_instagram: 0,
        clicks_facebook: 0
      });

      const tasa_contacto = totales.visualizaciones > 0 
        ? ((totales.clicks_whatsapp / totales.visualizaciones) * 100).toFixed(2)
        : 0;

      return res.status(200).json({
        success: true,
        data: { ...totales, tasa_contacto: parseFloat(tasa_contacto) },
        fuente: 'productos'
      });
    }

    return res.status(200).json({
      success: true,
      data: data || {
        visualizaciones: 0,
        clicks_whatsapp: 0,
        compartidos: 0,
        tasa_contacto: 0
      },
      fuente: 'estadisticas_diarias'
    });

  } catch (error) {
    console.error('❌ Error en /api/estadisticas/kpis:', error);
    return res.status(500).json({ error: 'Error interno', details: error.message });
  }
}
