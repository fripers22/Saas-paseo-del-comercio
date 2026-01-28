import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

function parsearPeriodo(periodo) {
  const fin = new Date().toISOString().split('T')[0];
  const inicio = new Date();
  
  if (periodo === '7d') inicio.setDate(inicio.getDate() - 7);
  else if (periodo === '30d') inicio.setDate(inicio.getDate() - 30);
  else if (periodo === '90d') inicio.setDate(inicio.getDate() - 90);
  else inicio.setDate(inicio.getDate() - 30);
  
  return { inicio: inicio.toISOString().split('T')[0], fin };
}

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

    const { tiendaId, fechaInicio, fechaFin, periodo } = req.query;
    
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

    // Determinar fechas
    let inicio, fin;
    if (periodo && !fechaInicio && !fechaFin) {
      const fechas = parsearPeriodo(periodo);
      inicio = fechas.inicio;
      fin = fechas.fin;
    } else {
      inicio = fechaInicio;
      fin = fechaFin || new Date().toISOString().split('T')[0];
    }

    if (!inicio) {
      return res.status(400).json({ error: 'fechaInicio o periodo es requerido' });
    }

    // Obtener datos históricos usando RPC function
    const { data, error } = await supabaseAdmin.rpc('obtener_estadisticas_historico', {
      p_tienda_id: parseInt(tiendaId),
      p_fecha_inicio: inicio,
      p_fecha_fin: fin
    });

    if (error) {
      console.error('❌ Error al obtener históricos:', error);
      return res.status(500).json({ error: 'Error al obtener históricos', details: error.message });
    }

    // Si no hay datos en estadisticas_diarias, obtener de tabla producto
    if (!data || data.length === 0) {
      const { data: productos, error: errorProductos } = await supabaseAdmin
        .from('producto')
        .select('id, total_visualizaciones, total_clicks_whatsapp, total_compartidos, fecha_creacion')
        .eq('tienda_id', tiendaId);

      if (errorProductos) {
        console.error('❌ Error al obtener productos:', errorProductos);
        return res.status(500).json({ error: 'Error al obtener productos', details: errorProductos.message });
      }

      // Agrupar por fecha de creación
      const datosAgrupados = {};
      (productos || []).forEach(producto => {
        const fecha = producto.fecha_creacion?.split('T')[0] || new Date().toISOString().split('T')[0];
        if (!datosAgrupados[fecha]) {
          datosAgrupados[fecha] = {
            fecha,
            visualizaciones: 0,
            clicks_whatsapp: 0,
            compartidos: 0
          };
        }
        datosAgrupados[fecha].visualizaciones += producto.total_visualizaciones || 0;
        datosAgrupados[fecha].clicks_whatsapp += producto.total_clicks_whatsapp || 0;
        datosAgrupados[fecha].compartidos += producto.total_compartidos || 0;
      });

      const datosArray = Object.values(datosAgrupados).sort((a, b) => 
        new Date(a.fecha) - new Date(b.fecha)
      );

      return res.status(200).json({
        success: true,
        data: datosArray,
        periodo: { inicio, fin },
        fuente: 'productos'
      });
    }

    return res.status(200).json({
      success: true,
      data: data || [],
      periodo: { inicio, fin },
      fuente: 'estadisticas_diarias'
    });

  } catch (error) {
    console.error('❌ Error en /api/estadisticas/historico:', error);
    return res.status(500).json({ error: 'Error interno', details: error.message });
  }
}
