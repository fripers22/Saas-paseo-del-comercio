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
    
    const { data: rpcData, error } = await supabaseAdmin.rpc('obtener_kpis_tienda', {
      p_tienda_id: parseInt(tiendaId),
      p_fecha_inicio: fechaInicioStr,
      p_fecha_fin: fechaFin
    });

    if (error) {
      console.error('❌ Error al obtener KPIs:', error);
      // No retornar aquí, intentar fallback
    }

    // Procesar respuesta de RPC
    // Puede ser un array o un objeto directo
    let data = rpcData;
    if (Array.isArray(rpcData) && rpcData.length > 0) {
      data = rpcData[0];
    }

    console.log(`[KPIs] Datos de RPC:`, { data, esArray: Array.isArray(rpcData) });

    // Si no hay datos en estadisticas_diarias, obtener de tabla producto
    // Comparar con nombres correctos (total_* o sin prefix, depende de la RPC function)
    if (!data || (
      (data.total_visualizaciones === 0 || data.visualizaciones === 0) && 
      (data.total_clicks_whatsapp === 0 || data.clicks_whatsapp === 0) && 
      (data.total_compartidos === 0 || data.compartidos === 0)
    )) {
      console.log(`[KPIs] RPC retorna ceros - usando fallback de productos + interacciones para tienda ${tiendaId}`);
      
      const { data: productos, error: errorProductos } = await supabaseAdmin
        .from('producto')
        .select('total_visualizaciones, total_clicks_whatsapp, total_compartidos, total_clicks_instagram, total_clicks_facebook')
        .eq('tienda_id', parseInt(tiendaId));

      if (errorProductos) {
        console.error('❌ Error al obtener productos:', errorProductos);
        return res.status(500).json({ error: 'Error al obtener productos', details: errorProductos.message });
      }

      console.log(`[KPIs] Productos encontrados: ${productos?.length || 0}`);

      let totales = (productos || []).reduce((acc, prod) => ({
        total_visualizaciones: acc.total_visualizaciones + (prod.total_visualizaciones || 0),
        total_clicks_whatsapp: acc.total_clicks_whatsapp + (prod.total_clicks_whatsapp || 0),
        total_compartidos: acc.total_compartidos + (prod.total_compartidos || 0),
        total_clicks_instagram: acc.total_clicks_instagram + (prod.total_clicks_instagram || 0),
        total_clicks_facebook: acc.total_clicks_facebook + (prod.total_clicks_facebook || 0)
      }), { 
        total_visualizaciones: 0, 
        total_clicks_whatsapp: 0, 
        total_compartidos: 0,
        total_clicks_instagram: 0,
        total_clicks_facebook: 0
      });

      // También obtener interacciones a nivel de tienda que no estén en productos
      // (por ej: click_whatsapp directo desde la tienda, no desde un producto)
      const { data: productosIds, error: errorProductosIds } = await supabaseAdmin
        .from('producto')
        .select('id')
        .eq('tienda_id', parseInt(tiendaId));

      if (!errorProductosIds && productosIds && productosIds.length > 0) {
        // Obtener interacciones adicionales que tengan tienda_id pero no producto_id
        const { data: interaccionesExtra, error: errorInter } = await supabaseAdmin
          .from('interaccion')
          .select('tipo_interaccion')
          .eq('tienda_id', parseInt(tiendaId))
          .is('producto_id', null);

        if (!errorInter && interaccionesExtra) {
          console.log(`[KPIs] Interacciones adicionales desde tienda: ${interaccionesExtra.length}`);
          
          // Sumar interacciones a nivel de tienda
          interaccionesExtra.forEach(inter => {
            const tipo = inter.tipo_interaccion?.toLowerCase();
            if (tipo === 'click_whatsapp') totales.total_clicks_whatsapp++;
            else if (tipo === 'visualizacion') totales.total_visualizaciones++;
            else if (tipo === 'compartido') totales.total_compartidos++;
            else if (tipo === 'click_instagram') totales.total_clicks_instagram++;
            else if (tipo === 'click_facebook') totales.total_clicks_facebook++;
          });
        }
      }

      const tasa_contacto = totales.total_visualizaciones > 0 
        ? ((totales.total_clicks_whatsapp / totales.total_visualizaciones) * 100).toFixed(2)
        : 0;

      console.log(`[KPIs] Respondiendo con datos finales:`, { ...totales, tasa_contacto: parseFloat(tasa_contacto) });

      return res.status(200).json({
        success: true,
        data: { ...totales, tasa_contacto: parseFloat(tasa_contacto) },
        fuente: 'productos'
      });
    }

    return res.status(200).json({
      success: true,
      data: data || {
        total_visualizaciones: 0,
        total_clicks_whatsapp: 0,
        total_compartidos: 0,
        tasa_contacto: 0
      },
      fuente: 'estadisticas_diarias'
    });

  } catch (error) {
    console.error('❌ Error en /api/estadisticas/kpis:', error);
    return res.status(500).json({ error: 'Error interno', details: error.message });
  }
}
