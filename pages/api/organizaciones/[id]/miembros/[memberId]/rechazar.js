/**
 * =========================================
 * API: RECHAZAR INVITACIÓN A ORGANIZACIÓN
 * =========================================
 * 
 * @route PUT /api/organizaciones/[id]/miembros/[memberId]/rechazar
 */

import miembroService from '../../../../../../backend/supabase/services/organizacion/miembro.service.js';
import NotificacionModel from '../../../../../../backend/supabase/models/notificacion/Notificacion.model.js';

export default async function handler(req, res) {
  const { id: organizacionId, memberId } = req.query;

  if (req.method !== 'PUT') {
    return res.status(405).json({
      success: false,
      error: 'Método no permitido'
    });
  }

  try {
    // Rechazar invitación (cambiar estado a Rechazado)
    const miembroActualizado = await miembroService.rechazarInvitacionMiembro(memberId);

    // Eliminar notificaciones de invitación relacionadas
    await NotificacionModel.eliminarNotificacionesPorReferencia(parseInt(memberId));

    return res.status(200).json({
      success: true,
      data: miembroActualizado,
      message: 'Invitación rechazada'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al rechazar invitación',
      message: 'No se pudo rechazar la invitación'
    });
  }
}
