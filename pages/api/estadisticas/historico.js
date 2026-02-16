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

    // Si no hay datos en estadisticas_diarias, obtener de tabla interaccion
    if (!data || data.length === 0) {
      console.log(`[Histórico] RPC vacía, usando fallback de interacciones para tienda ${tiendaId}`);

      // Primero obtener los IDs de productos de esta tienda
      const { data: productos, error: errorProductos } = await supabaseAdmin
        .from('producto')
        .select('id')
        .eq('tienda_id', parseInt(tiendaId));

      if (errorProductos) {
        console.error('❌ Error al obtener productos:', errorProductos);
        return res.status(500).json({ error: 'Error al obtener productos', details: errorProductos.message });
      }

      const productosIds = (productos || []).map(p => p.id);
      console.log(`[Histórico] Productos de tienda ${tiendaId}: ${productosIds.length}`);

      // Obtener interacciones de la tienda DONDE tienda_id = tiendaId O producto_id está en la lista
      const { data: interacciones, error: errorInteracciones } = await supabaseAdmin
        .from('interaccion')
        .select('fecha_creacion, tipo_interaccion')
        .gte('fecha_creacion', `${inicio}T00:00:00`)
        .lte('fecha_creacion', `${fin}T23:59:59`)
        .or(`tienda_id.eq.${parseInt(tiendaId)},producto_id.in.(${productosIds.join(',')})`)
        .order('fecha_creacion', { ascending: true });

      if (errorInteracciones) {
        console.error('❌ Error al obtener interacciones:', errorInteracciones);
        return res.status(500).json({ error: 'Error al obtener interacciones', details: errorInteracciones.message });
      }

      console.log(`[Histórico] Interacciones encontradas (tienda + productos): ${interacciones?.length || 0}`);

      // Agrupar por fecha
      const datosAgrupados = {};
      (interacciones || []).forEach(inter => {
        const fecha = inter.fecha_creacion?.split('T')[0];
        if (!fecha) return;
        
        if (!datosAgrupados[fecha]) {
          datosAgrupados[fecha] = {
            fecha,
            visualizaciones: 0,
            clicks_whatsapp: 0,
            compartidos: 0,
            clicks_instagram: 0,
            clicks_facebook: 0
          };
        }
        
        // Mapear tipo_interaccion a nuestras categorías
        const tipo = inter.tipo_interaccion?.toLowerCase();
        if (tipo === 'visualizacion') {
          datosAgrupados[fecha].visualizaciones++;
        } else if (tipo === 'click_whatsapp') {
          datosAgrupados[fecha].clicks_whatsapp++;
        } else if (tipo === 'compartido') {
          datosAgrupados[fecha].compartidos++;
        } else if (tipo === 'click_instagram') {
          datosAgrupados[fecha].clicks_instagram++;
        } else if (tipo === 'click_facebook') {
          datosAgrupados[fecha].clicks_facebook++;
        }
      });

      // Generar array con TODOS los días del rango, aunque sean ceros
      const datosArray = [];
      const fechaActual = new Date(inicio);
      const fechaFinal = new Date(fin);
      
      while (fechaActual <= fechaFinal) {
        const fechaStr = fechaActual.toISOString().split('T')[0];
        datosArray.push(datosAgrupados[fechaStr] || {
          fecha: fechaStr,
          visualizaciones: 0,
          clicks_whatsapp: 0,
          compartidos: 0,
          clicks_instagram: 0,
          clicks_facebook: 0
        });
        fechaActual.setDate(fechaActual.getDate() + 1);
      }

      console.log(`[Histórico] Datos procesados: ${datosArray.length} días, primer día: ${datosArray[0]?.fecha}, último día: ${datosArray[datosArray.length - 1]?.fecha}`);

      return res.status(200).json({
        success: true,
        data: datosArray,
        periodo: { inicio, fin },
        fuente: 'interacciones'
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
