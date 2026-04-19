import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  const requestId = `kpis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inicio = Date.now();
  const log = (nivel, mensaje, extra = {}) => {
    const payload = { requestId, method: req.method, url: req.url, ...extra };
    if (nivel === 'error') return console.error(`âŒ [API/estadisticas/kpis] ${mensaje}`, payload);
    if (nivel === 'warn') return console.warn(`âš ï¸ [API/estadisticas/kpis] ${mensaje}`, payload);
    return console.log(`â„¹ï¸ [API/estadisticas/kpis] ${mensaje}`, payload);
  };

  res.setHeader('X-Debug-Request-Id', requestId);

  if (req.method !== 'GET') {
    log('warn', 'MÃ©todo no permitido');
    return res.status(405).json({ error: 'MÃ©todo no permitido' });
  }

  try {
    // Validar autenticaciÃ³n
    const { userId: clerkId } = getAuth(req);
    const cookieHeader = req.headers?.cookie || '';

    log('info', 'Inicio request KPIs', {
      clerkId: clerkId || null,
      tiendaId: req.query?.tiendaId || null,
      hasCookieHeader: cookieHeader.length > 0
    });
    
    if (!clerkId) {
      log('warn', 'Request sin sesiÃ³n de Clerk');
      return res.status(401).json({ error: 'No autenticado' });
    }

    const { tiendaId } = req.query;
    
    if (!tiendaId) {
      log('warn', 'Falta tiendaId en query');
      return res.status(400).json({ error: 'tiendaId es requerido' });
    }

    // Verificar que la tienda pertenece al usuario
    const { data: usuario, error: errorUsuario } = await supabaseAdmin
      .from('usuario')
      .select('id')
      .eq('clerk_user_id', clerkId)
      .maybeSingle();

    if (errorUsuario) {
      log('error', 'Error consultando usuario por clerk_user_id', {
        error: errorUsuario.message,
        code: errorUsuario.code,
        details: errorUsuario.details
      });
    }

    if (!usuario) {
      log('warn', 'No existe usuario para clerk_user_id', { clerkId });
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const { data: tienda, error: errorTienda } = await supabaseAdmin
      .from('tienda')
      .select('id')
      .eq('id', tiendaId)
      .eq('id_propietario', usuario.id)
      .single();

    if (errorTienda) {
      log('error', 'Error validando pertenencia de tienda', {
        tiendaId,
        usuarioId: usuario.id,
        error: errorTienda.message,
        code: errorTienda.code
      });
    }

    if (!tienda) {
      log('warn', 'Tienda no pertenece al usuario autenticado', {
        tiendaId,
        usuarioId: usuario.id
      });
      return res.status(403).json({ error: 'No tienes permiso para ver esta tienda' });
    }

    // Obtener KPIs usando RPC function
    
    // Calcular fechas para el periodo (por defecto 30 dÃ­as)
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
      console.error('âŒ Error al obtener KPIs:', error);
      // No retornar aquÃ­, intentar fallback
    }

    // Procesar respuesta de RPC
    // Puede ser un array o un objeto directo
    let data = rpcData;
    if (Array.isArray(rpcData) && rpcData.length > 0) {
      data = rpcData[0];
    }

    log('info', 'RPC KPIs ejecutada', {
      tiendaId,
      esArray: Array.isArray(rpcData),
      tieneData: Boolean(data)
    });

    // Si no hay datos en estadisticas_diarias, obtener de tabla producto
    // Comparar con nombres correctos (total_* o sin prefix, depende de la RPC function)
    if (!data || (
      (data.total_visualizaciones === 0 || data.visualizaciones === 0) && 
      (data.total_clicks_whatsapp === 0 || data.clicks_whatsapp === 0) && 
      (data.total_compartidos === 0 || data.compartidos === 0)
    )) {
      log('info', 'RPC sin datos Ãºtiles, activando fallback de productos/interacciones', { tiendaId });
      
      const { data: productos, error: errorProductos } = await supabaseAdmin
        .from('producto')
        .select('total_visualizaciones, total_clicks_whatsapp, total_compartidos, total_clicks_instagram, total_clicks_facebook')
        .eq('tienda_id', parseInt(tiendaId));

      if (errorProductos) {
        console.error('âŒ Error al obtener productos:', errorProductos);
        return res.status(500).json({ error: 'Error al obtener productos', details: errorProductos.message });
      }

      log('info', 'Productos obtenidos para fallback KPIs', {
        tiendaId,
        cantidadProductos: productos?.length || 0
      });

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

      // TambiÃ©n obtener interacciones a nivel de tienda que no estÃ©n en productos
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
          log('info', 'Interacciones adicionales de tienda sin producto', {
            tiendaId,
            cantidad: interaccionesExtra.length
          });
          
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

      log('info', 'Respuesta KPIs fallback lista', {
        tiendaId,
        visualizaciones: totales.total_visualizaciones,
        clicksWhatsapp: totales.total_clicks_whatsapp,
        compartidos: totales.total_compartidos
      });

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
    log('error', 'Error interno no controlado', {
      error: error.message,
      details: undefined
    });
    return res.status(500).json({ error: 'Error interno', details: error.message });
  } finally {
    log('info', 'Fin de request', {
      duracionMs: Date.now() - inicio
    });
  }
}

