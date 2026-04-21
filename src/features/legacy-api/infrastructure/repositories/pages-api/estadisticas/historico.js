import { getAuth } from '@clerk/nextjs/server';
import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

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
  const requestId = `historico-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inicioRequest = Date.now();
  const log = (nivel, mensaje, extra = {}) => {
    const payload = { requestId, method: req.method, url: req.url, ...extra };
    if (nivel === 'error') return console.error(`âŒ [API/estadisticas/historico] ${mensaje}`, payload);
    if (nivel === 'warn') return console.warn(`âš ï¸ [API/estadisticas/historico] ${mensaje}`, payload);
    return console.log(`â„¹ï¸ [API/estadisticas/historico] ${mensaje}`, payload);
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

    log('info', 'Inicio request histÃ³rico', {
      clerkId: clerkId || null,
      tiendaId: req.query?.tiendaId || null,
      periodo: req.query?.periodo || null,
      fechaInicio: req.query?.fechaInicio || null,
      fechaFin: req.query?.fechaFin || null,
      hasCookieHeader: cookieHeader.length > 0
    });
    
    if (!clerkId) {
      log('warn', 'Request sin sesiÃ³n de Clerk');
      return res.status(401).json({ error: 'No autenticado' });
    }

    const { tiendaId, fechaInicio, fechaFin, periodo } = req.query;
    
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
      log('warn', 'No se pudo determinar fecha de inicio');
      return res.status(400).json({ error: 'fechaInicio o periodo es requerido' });
    }

    // Obtener datos histÃ³ricos usando RPC function
    const { data, error } = await supabaseAdmin.rpc('obtener_estadisticas_historico', {
      p_tienda_id: parseInt(tiendaId),
      p_fecha_inicio: inicio,
      p_fecha_fin: fin
    });

    if (error) {
      log('error', 'Error ejecutando RPC obtener_estadisticas_historico', {
        tiendaId,
        inicio,
        fin,
        error: error.message,
        code: error.code
      });
      return res.status(500).json({ error: 'Error al obtener histÃ³ricos', details: error.message });
    }

    // Si no hay datos en estadisticas_diarias, obtener de tabla interaccion
    if (!data || data.length === 0) {
      log('info', 'RPC sin datos, activando fallback interacciones', { tiendaId, inicio, fin });

      // Primero obtener los IDs de productos de esta tienda
      const { data: productos, error: errorProductos } = await supabaseAdmin
        .from('producto')
        .select('id')
        .eq('tienda_id', parseInt(tiendaId));

      if (errorProductos) {
        log('error', 'Error obteniendo productos para fallback histÃ³rico', {
          tiendaId,
          error: errorProductos.message,
          code: errorProductos.code
        });
        return res.status(500).json({ error: 'Error al obtener productos', details: errorProductos.message });
      }

      const productosIds = (productos || []).map(p => p.id);
      log('info', 'Productos obtenidos para fallback histÃ³rico', {
        tiendaId,
        cantidadProductos: productosIds.length
      });

      // Obtener interacciones de la tienda DONDE tienda_id = tiendaId O producto_id estÃ¡ en la lista
      const { data: interacciones, error: errorInteracciones } = await supabaseAdmin
        .from('interaccion')
        .select('fecha_creacion, tipo_interaccion')
        .gte('fecha_creacion', `${inicio}T00:00:00`)
        .lte('fecha_creacion', `${fin}T23:59:59`)
        .or(`tienda_id.eq.${parseInt(tiendaId)},producto_id.in.(${productosIds.join(',')})`)
        .order('fecha_creacion', { ascending: true });

      if (errorInteracciones) {
        log('error', 'Error obteniendo interacciones para fallback histÃ³rico', {
          tiendaId,
          error: errorInteracciones.message,
          code: errorInteracciones.code
        });
        return res.status(500).json({ error: 'Error al obtener interacciones', details: errorInteracciones.message });
      }

      log('info', 'Interacciones obtenidas para fallback histÃ³rico', {
        tiendaId,
        cantidadInteracciones: interacciones?.length || 0
      });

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
        
        // Mapear tipo_interaccion a nuestras categorÃ­as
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

      // Generar array con TODOS los dÃ­as del rango, aunque sean ceros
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

      log('info', 'Respuesta histÃ³rico fallback lista', {
        tiendaId,
        dias: datosArray.length,
        primerDia: datosArray[0]?.fecha || null,
        ultimoDia: datosArray[datosArray.length - 1]?.fecha || null
      });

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
    log('error', 'Error interno no controlado', {
      error: error.message,
      details: undefined
    });
    return res.status(500).json({ error: 'Error interno', details: error.message });
  } finally {
    log('info', 'Fin de request', {
      duracionMs: Date.now() - inicioRequest
    });
  }
}

