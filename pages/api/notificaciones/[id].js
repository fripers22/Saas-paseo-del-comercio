/**
 * API Endpoint: Marcar notificación individual como leída o eliminar
 * PUT /api/notificaciones/[id] - Marcar como leída
 * DELETE /api/notificaciones/[id] - Eliminar notificación
 */

import { getAuth } from '@clerk/nextjs/server';
import { 
  obtenerNotificacionPorId,
  marcarComoLeida,
  eliminarNotificacion
} from '../../../backend/supabase/models/notificacion/Notificacion.model.js';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';

export default async function handler(req, res) {
  if (req.method === 'PUT') {
    return handlePut(req, res);
  } else if (req.method === 'DELETE') {
    return handleDelete(req, res);
  } else {
    return res.status(405).json({ error: 'Método no permitido' });
  }
}

async function handlePut(req, res) {

  try {
    const { id: notificacionId } = req.query;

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

    // Obtener la notificación
    const notificacion = await obtenerNotificacionPorId(notificacionId);
    if (!notificacion) {
      return res.status(404).json({ error: 'Notificación no encontrada' });
    }

    // Verificar que la notificación pertenece al usuario
    if (notificacion.destinatario_id !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permisos para esta notificación' });
    }

    // Marcar como leída
    const notificacionActualizada = await marcarComoLeida(notificacionId);

    return res.status(200).json({
      success: true,
      mensaje: 'Notificación marcada como leída',
      notificacion: notificacionActualizada
    });

  } catch (error) {
    console.error('Error en handlePut:', error);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}

async function handleDelete(req, res) {
  try {
    const { id: notificacionId } = req.query;

    // Verificar autenticación
    const { userId: clerkUserId } = getAuth(req);
    if (!clerkUserId) {
      return res.status(401).json({ success: false, error: 'No autenticado' });
    }

    // Obtener usuario desde la base de datos
    const { data: usuarioData, error: usuarioError } = await supabaseAdmin
      .from('usuario')
      .select('id')
      .eq('clerk_user_id', clerkUserId)
      .single();

    if (usuarioError || !usuarioData) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }

    const usuarioId = usuarioData.id;

    // Obtener la notificación
    const notificacion = await obtenerNotificacionPorId(notificacionId);
    if (!notificacion) {
      return res.status(404).json({ success: false, error: 'Notificación no encontrada' });
    }

    // Verificar que la notificación pertenece al usuario
    if (notificacion.destinatario_id !== usuarioId) {
      return res.status(403).json({ success: false, error: 'No tienes permisos para esta notificación' });
    }

    // Eliminar notificación
    await eliminarNotificacion(notificacionId);

    return res.status(200).json({
      success: true,
      mensaje: 'Notificación eliminada correctamente'
    });

  } catch (error) {
    console.error('Error en handleDelete:', error);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}
