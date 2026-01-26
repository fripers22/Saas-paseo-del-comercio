import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '../../../../backend/supabase/config/supabase.client.config.js';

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

    const { tiendaId, metrica = 'visualizaciones', limit = 5 } = req.query;
    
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

    // Validar métrica
    const metricasValidas = ['visualizaciones', 'clicks_whatsapp', 'compartidos'];
    if (!metricasValidas.includes(metrica)) {
      return res.status(400).json({ error: 'Métrica inválida' });
    }

    // Obtener top productos usando RPC function
    
    // Calcular fechas para el periodo (por defecto 30 días)
    const fechaFin = new Date().toISOString().split('T')[0];
    const fechaInicio = new Date();
    fechaInicio.setDate(fechaInicio.getDate() - 30);
    const fechaInicioStr = fechaInicio.toISOString().split('T')[0];
    
    const { data, error } = await supabaseAdmin.rpc('obtener_productos_top', {
      p_tienda_id: parseInt(tiendaId),
      p_metrica: metrica,
      p_limite: parseInt(limit),
      p_fecha_inicio: fechaInicioStr,
      p_fecha_fin: fechaFin
    });

    if (error) {
      console.error('❌ Error al obtener top productos:', error);
      return res.status(500).json({ error: 'Error al obtener top productos', details: error.message });
    }

    // Si no hay datos en estadisticas_diarias, obtener directamente de tabla producto
    if (!data || data.length === 0) {
      const { data: productos, error: errorProductos } = await supabaseAdmin
        .from('producto')
        .select(`
          id,
          nombre,
          total_${metrica}
        `)
        .eq('tienda_id', tiendaId)
        .order(`total_${metrica}`, { ascending: false })
        .limit(parseInt(limit));

      if (errorProductos) {
        console.error('❌ Error al obtener productos:', errorProductos);
        return res.status(500).json({ error: 'Error al obtener productos', details: errorProductos.message });
      }

      const productosFormateados = (productos || []).map(p => ({
        producto_id: p.id,
        producto_nombre: p.nombre,
        valor_metrica: p[`total_${metrica}`] || 0
      }));

      return res.status(200).json({
        success: true,
        data: productosFormateados,
        metrica,
        fuente: 'productos'
      });
    }

    return res.status(200).json({
      success: true,
      data: data || [],
      metrica,
      fuente: 'estadisticas_diarias'
    });

  } catch (error) {
    console.error('❌ Error en /api/estadisticas/productos/top:', error);
    return res.status(500).json({ error: 'Error interno', details: error.message });
  }
}
