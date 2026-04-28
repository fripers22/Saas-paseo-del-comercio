import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  const requestId = `top-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inicio = Date.now();
  const log = (nivel, mensaje, extra = {}) => {
    const payload = { requestId, method: req.method, url: req.url, ...extra };
    if (nivel === 'error') return console.error(`âŒ [API/estadisticas/productos/top] ${mensaje}`, payload);
    if (nivel === 'warn') return console.warn(`âš ï¸ [API/estadisticas/productos/top] ${mensaje}`, payload);
    return console.log(`â„¹ï¸ [API/estadisticas/productos/top] ${mensaje}`, payload);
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

    log('info', 'Inicio request top productos', {
      clerkId: clerkId || null,
      tiendaId: req.query?.tiendaId || null,
      metrica: req.query?.metrica || 'visualizaciones',
      limit: req.query?.limit || 5,
      hasCookieHeader: cookieHeader.length > 0
    });
    
    if (!clerkId) {
      log('warn', 'Request sin sesiÃ³n de Clerk');
      return res.status(401).json({ error: 'No autenticado' });
    }

    const { tiendaId, metrica = 'visualizaciones', limit = 5 } = req.query;
    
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

    // Validar mÃ©trica
    const metricasValidas = ['visualizaciones', 'clicks_whatsapp', 'compartidos'];
    if (!metricasValidas.includes(metrica)) {
      log('warn', 'MÃ©trica invÃ¡lida recibida', { metrica, metricasValidas });
      return res.status(400).json({ error: 'MÃ©trica invÃ¡lida' });
    }

    // Obtener top productos usando RPC function
    
    // Calcular fechas para el periodo (por defecto 30 dÃ­as)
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
      log('error', 'Error ejecutando RPC obtener_productos_top', {
        tiendaId,
        metrica,
        limit,
        error: error.message,
        code: error.code
      });
      return res.status(500).json({ error: 'Error al obtener top productos', details: error.message });
    }

    // Si no hay datos en estadisticas_diarias, obtener directamente de tabla producto
    if (!data || data.length === 0) {
      log('info', 'RPC sin datos, activando fallback tabla producto', {
        tiendaId,
        metrica,
        limit
      });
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
        log('error', 'Error en fallback tabla producto', {
          tiendaId,
          metrica,
          error: errorProductos.message,
          code: errorProductos.code
        });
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

