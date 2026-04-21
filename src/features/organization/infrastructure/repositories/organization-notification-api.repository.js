import {
  crearNotificacionAbandonoMiembro,
  crearNotificacionExpulsionMiembro,
  crearNotificacionInvitacion,
  crearNotificacionesEliminacionOrganizacion,
  eliminarNotificacionesPorReferencia
} from '../../../../../backend/supabase/models/notificacion/Notificacion.model.js';

export async function createOrganizationInvitationNotification(payload) {
  return crearNotificacionInvitacion(payload);
}

export async function createOrganizationDeletionNotifications(payload) {
  return crearNotificacionesEliminacionOrganizacion(payload);
}

export async function createOrganizationMemberExpulsionNotification(payload) {
  return crearNotificacionExpulsionMiembro(payload);
}

export async function createOrganizationMemberAbandonNotification(payload) {
  return crearNotificacionAbandonoMiembro(payload);
}

export async function removeNotificationsByMemberReference(memberId) {
  return eliminarNotificacionesPorReferencia(memberId);
}
