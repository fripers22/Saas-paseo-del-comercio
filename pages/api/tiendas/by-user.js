/**
 * =========================================
 * API ROUTE: /api/tiendas/by-user
 * =========================================
 * 
 * Obtiene las tiendas de un usuario por su Clerk ID
 * 
 * @method GET
 * @query clerkUserId|firebaseUserId|authUserId - ID de autenticación del usuario
 */

import { getUsuarioByAuthId } from '../lib/getUsuarioByClerkId.js';
import { createClient } from '@supabase/supabase-js';

// Crear cliente admin localmente
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

export default async function handler(req, res) {
  const requestId = `by-user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inicio = Date.now();

  const log = (nivel, mensaje, extra = {}) => {
    const payload = {
      requestId,
      method: req.method,
      url: req.url,
      ...extra
    };

    if (nivel === 'error') {
      console.error(`❌ [API/tiendas/by-user] ${mensaje}`, payload);
      return;
    }

    if (nivel === 'warn') {
      console.warn(`⚠️ [API/tiendas/by-user] ${mensaje}`, payload);
      return;
    }

    console.log(`ℹ️ [API/tiendas/by-user] ${mensaje}`, payload);
  };

  res.setHeader('X-Debug-Request-Id', requestId);

  if (req.method !== 'GET') {
    log('warn', 'Método no permitido', { allowed: ['GET'] });
    return res.status(405).json({ 
      success: false,
      error: 'Método no permitido' 
    });
  }

  try {
    const { clerkUserId, firebaseUserId, authUserId, authProvider } = req.query;
    const cookieHeader = req.headers?.cookie || '';

    log('info', 'Inicio de búsqueda de tiendas por usuario', {
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider,
      hasCookieHeader: cookieHeader.length > 0,
      cookieNames: cookieHeader
        ? cookieHeader.split(';').map((c) => c.trim().split('=')[0]).slice(0, 8)
        : []
    });

    if (!clerkUserId && !firebaseUserId && !authUserId) {
      log('warn', 'Falta identificador de autenticación en query string');
      return res.status(400).json({
        success: false,
        error: 'Se requiere clerkUserId, firebaseUserId o authUserId'
      });
    }

    // Paso 1: Obtener usuario por identificador de autenticación
    log('info', 'Paso 1: consultando usuario por autenticación');
    let usuario;
    try {
      usuario = await getUsuarioByAuthId({
        clerkUserId,
        firebaseUserId,
        authUserId,
        authProvider,
      });
      log('info', 'Resultado consulta usuario', {
        usuarioEncontrado: Boolean(usuario),
        usuarioId: usuario?.id || null
      });
    } catch (userError) {
      log('error', 'Error al obtener usuario por identificador de autenticación', {
        error: userError.message,
        code: userError.code,
        details: userError.details
      });
      throw new Error(`Error al obtener usuario: ${userError.message}`);
    }

    if (!usuario) {
      log('warn', 'Usuario no encontrado en tabla usuario para el identificador recibido');
      return res.status(200).json({
        success: true,
        data: [],
        count: 0,
        message: 'Usuario no encontrado en base de datos'
      });
    }

    // Paso 2: Obtener tiendas del usuario
    log('info', 'Paso 2: consultando tiendas por id_propietario', {
      usuarioId: usuario.id
    });
    let tiendas, error;
    try {
      const result = await supabaseAdmin
        .from('tienda')
        .select('*')
        .eq('id_propietario', usuario.id)
        .order('fecha_creacion', { ascending: false });
      
      tiendas = result.data;
      error = result.error;
      
      if (error) {
        log('error', 'Error en query de tiendas', {
          error: error.message,
          code: error.code,
          details: error.details
        });
        throw error;
      }

      const tiendasResumen = (tiendas || []).slice(0, 5).map((tienda) => ({
        id: tienda.id,
        id_propietario: tienda.id_propietario,
        nombre: tienda.nombre || tienda.nombre_tienda || null
      }));

      log('info', 'Resultado consulta tiendas', {
        count: tiendas?.length || 0,
        muestra: tiendasResumen
      });
    } catch (queryError) {
      log('error', 'Error al consultar tiendas por propietario', {
        error: queryError.message,
        code: queryError.code,
        details: queryError.details
      });
      throw new Error(`Error al consultar tiendas: ${queryError.message}`);
    }
    
    // Agregar headers para prevenir cache del navegador
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    return res.status(200).json({
      success: true,
      data: tiendas || [],
      count: tiendas?.length || 0
    });

  } catch (error) {
    log('error', 'Error general del endpoint', {
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({
      success: false,
      error: 'Error al obtener tiendas del usuario',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  } finally {
    log('info', 'Fin de request', {
      duracionMs: Date.now() - inicio
    });
  }
}
