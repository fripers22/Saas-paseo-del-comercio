/**
 * =========================================
 * API: ACEPTAR INVITACIÓN A ORGANIZACIÓN
 * =========================================
 * 
 * @route PUT /api/organizaciones/[id]/miembros/[memberId]/aceptar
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
    // Aceptar invitación (cambiar estado a Activo)
    const miembroActualizado = await miembroService.aceptarInvitacionMiembro(memberId);

    // Eliminar notificaciones de invitación relacionadas
    await NotificacionModel.eliminarNotificacionesPorReferencia(parseInt(memberId));

    return res.status(200).json({
      success: true,
      data: miembroActualizado,
      message: 'Invitación aceptada exitosamente'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al aceptar invitación',
      message: 'No se pudo aceptar la invitación'
    });
  }
}
