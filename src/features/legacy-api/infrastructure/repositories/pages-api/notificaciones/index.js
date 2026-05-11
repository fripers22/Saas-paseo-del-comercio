/**
 * API Endpoint: GestiÃ³n de notificaciones
 * GET /api/notificaciones - Obtener notificaciones del usuario
 * PUT /api/notificaciones - Marcar todas como leÃ­das
 */

import { getAuth } from '@clerk/nextjs/server';
import { 
  obtenerNotificacionesUsuario,
  marcarComoLeida,
  marcarTodasComoLeidas,
  contarNoLeidas
} from '@/backend/supabase/models/notificacion/Notificacion.model.js';
import { resolveAuthUserUseCase } from '@/features/legacy-api/application/use-cases/resolve-auth-user.use-case.js';

export default async function handler(req, res) {
  // Verificar autenticaciÃ³n
  const { userId: clerkUserId } = getAuth(req);
  if (!clerkUserId) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  // Obtener usuario desde la base de datos
  const usuarioData = await resolveAuthUserUseCase({
    authProvider: 'clerk',
    clerkUserId,
  });

  if (!usuarioData) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  const usuarioId = usuarioData.id;

  if (req.method === 'GET') {
    return await obtenerNotificaciones(req, res, usuarioId);
  }

  if (req.method === 'PUT') {
    return await marcarTodasLeidas(req, res, usuarioId);
  }

  return res.status(405).json({ error: 'MÃ©todo no permitido' });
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
 * PUT - Marcar todas las notificaciones como leÃ­das
 */
async function marcarTodasLeidas(req, res, usuarioId) {
  try {
    await marcarTodasComoLeidas(usuarioId);

    return res.status(200).json({
      mensaje: 'Todas las notificaciones fueron marcadas como leÃ­das'
    });

  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

