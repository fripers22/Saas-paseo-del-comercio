/**
 * API Endpoint: Gestión de notificaciones
 * GET /api/notificaciones - Obtener notificaciones del usuario
 * PUT /api/notificaciones - Marcar todas como leídas
 */

import { getAuth } from '@clerk/nextjs/server';
import { 
  obtenerNotificacionesUsuario,
  marcarComoLeida,
  marcarTodasComoLeidas,
  contarNoLeidas
} from '../../../backend/supabase/models/notificacion/Notificacion.model.js';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  // Verificar autenticación
  const { userId: clerkUserId } = getAuth(req);
  if (!clerkUserId) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  // Obtener usuario desde la base de datos
  const { data: usuarioData, error: usuarioError } = await supabaseAdmin
    .from('usuario')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .single();

  if (usuarioError || !usuarioData) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  const usuarioId = usuarioData.id;

  if (req.method === 'GET') {
    return await obtenerNotificaciones(req, res, usuarioId);
  }

  if (req.method === 'PUT') {
    return await marcarTodasLeidas(req, res, usuarioId);
  }

  return res.status(405).json({ error: 'Método no permitido' });
}

/**
 * GET - Obtener notificaciones del usuario
 */
async function obtenerNotificaciones(req, res, usuarioId) {
  try {
    const { leida, tipo, limit } = req.query;

    const opciones = {};
    if (leida !== undefined) opciones.leida = leida === 'true';
    if (tipo) opciones.tipo = tipo;
    if (limit) opciones.limit = parseInt(limit);

    const notificaciones = await obtenerNotificacionesUsuario(usuarioId, opciones);
    const noLeidas = await contarNoLeidas(usuarioId);

    return res.status(200).json({
      notificaciones,
      total: notificaciones.length,
      no_leidas: noLeidas
    });

  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

/**
 * PUT - Marcar todas las notificaciones como leídas
 */
async function marcarTodasLeidas(req, res, usuarioId) {
  try {
    await marcarTodasComoLeidas(usuarioId);

    return res.status(200).json({
      mensaje: 'Todas las notificaciones fueron marcadas como leídas'
    });

  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
