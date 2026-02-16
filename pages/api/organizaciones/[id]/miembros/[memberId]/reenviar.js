/**
 * =========================================
 * API ROUTE: /api/organizaciones/[id]/miembros/[memberId]/reenviar
 * =========================================
 * 
 * Reenvía una invitación a un miembro que la rechazó
 * 
 * @method POST
 * @param {string} id - ID de la organización
 * @param {string} memberId - ID del miembro
 * @returns {Object} Resultado del reenvío
 */

import { supabaseAdmin } from '../../../../../../backend/supabase/config/supabase.client.config.js';
import { getAuth } from '@clerk/nextjs/server';
import { crearNotificacionInvitacion } from '../../../../../../backend/supabase/models/notificacion/Notificacion.model.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Método no permitido' 
    });
  }

  try {
    console.log('🔄 [REENVIAR] Iniciando reenvío de invitación');
    
    // 1. Verificar autenticación
    const { userId: clerkUserId } = getAuth(req);
    console.log('👤 [REENVIAR] Clerk User ID:', clerkUserId);
    
    if (!clerkUserId) {
      return res.status(401).json({
        success: false,
        error: 'No autenticado'
      });
    }

    const { id: organizacionId, memberId } = req.query;
    console.log('📋 [REENVIAR] Params:', { organizacionId, memberId });

    if (!organizacionId || !memberId) {
      return res.status(400).json({
        success: false,
        error: 'Parámetros incompletos'
      });
    }

    // 2. Obtener usuario autenticado
    const { data: usuarioAutenticado, error: errorUsuario } = await supabaseAdmin
      .from('usuario')
      .select('id')
      .eq('clerk_user_id', clerkUserId)
      .single();

    console.log('🔍 [REENVIAR] Usuario autenticado:', usuarioAutenticado);
    if (errorUsuario) console.error('❌ [REENVIAR] Error usuario:', errorUsuario);

    if (errorUsuario || !usuarioAutenticado) {
      return res.status(401).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    // 3. Verificar que el usuario es el anfitrión de la organización
    const { data: organizacion, error: errorOrg } = await supabaseAdmin
      .from('organizacion')
      .select('anfitrion_id, nombre')
      .eq('id', organizacionId)
      .single();

    console.log('🏢 [REENVIAR] Organización:', organizacion);
    if (errorOrg) console.error('❌ [REENVIAR] Error organización:', errorOrg);

    if (errorOrg || !organizacion) {
      return res.status(404).json({
        success: false,
        error: 'Organización no encontrada'
      });
    }

    console.log('🔐 [REENVIAR] Verificando permisos:', {
      anfitrion: organizacion.anfitrion_id,
      usuario: usuarioAutenticado.id,
      match: organizacion.anfitrion_id === usuarioAutenticado.id
    });

    if (organizacion.anfitrion_id !== usuarioAutenticado.id) {
      return res.status(403).json({
        success: false,
        error: 'No tienes permisos para reenviar invitaciones en esta organización'
      });
    }

    // 4. Obtener información del miembro
    const { data: miembro, error: errorMiembro } = await supabaseAdmin
      .from('miembros_organizacion')
      .select('*')
      .eq('id', memberId)
      .eq('organizacion_id', organizacionId)
      .single();

    console.log('👥 [REENVIAR] Miembro:', miembro);
    if (errorMiembro) console.error('❌ [REENVIAR] Error miembro:', errorMiembro);

    if (errorMiembro || !miembro) {
      return res.status(404).json({
        success: false,
        error: 'Miembro no encontrado'
      });
    }

    // 5. Verificar que el miembro esté en estado rechazado
    console.log('📊 [REENVIAR] Estado actual del miembro:', miembro.estado);
    if (miembro.estado !== 'Rechazado') {
      return res.status(400).json({
        success: false,
        error: `No se puede reenviar la invitación. Estado actual: ${miembro.estado}`
      });
    }

    // 6. Actualizar el estado a pendiente y la fecha de invitación
    console.log('💾 [REENVIAR] Actualizando miembro a Pendiente...');
    const { data: miembroActualizado, error: errorUpdate } = await supabaseAdmin
      .from('miembros_organizacion')
      .update({
        estado: 'Pendiente',
        fecha_invitacion: new Date().toISOString(),
        fecha_aceptacion: null
      })
      .eq('id', memberId)
      .select()
      .single();

    console.log('✅ [REENVIAR] Miembro actualizado:', miembroActualizado);
    if (errorUpdate) {
      console.error('❌ [REENVIAR] Error al actualizar:', errorUpdate);
      throw errorUpdate;
    }

    // 7. Crear notificación de reenvío
    console.log('📬 [REENVIAR] Creando notificación de reenvío...');
    try {
      await crearNotificacionInvitacion({
        remitenteId: usuarioAutenticado.id,
        destinatarioId: miembro.usuario_id,
        organizacionNombre: organizacion.nombre,
        organizacionId: organizacionId,
        miembroId: miembro.id
      });
      console.log('✅ [REENVIAR] Notificación creada exitosamente');
    } catch (notifError) {
      // No fallar el reenvío si falla la notificación
      console.error('⚠️ [REENVIAR] Error al crear notificación (no crítico):', notifError);
    }

    console.log('🎉 [REENVIAR] Proceso completado exitosamente');
    return res.status(200).json({
      success: true,
      message: 'Invitación reenviada exitosamente',
      data: miembroActualizado
    });

  } catch (error) {
    console.error('💥 [REENVIAR] ERROR FATAL:', error);
    console.error('💥 [REENVIAR] Stack:', error.stack);
    return res.status(500).json({
      success: false,
      error: 'Error al reenviar la invitación',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
