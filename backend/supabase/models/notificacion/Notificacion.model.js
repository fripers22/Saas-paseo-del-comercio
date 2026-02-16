/**
 * =========================================
 * MODELO DE DATOS: NOTIFICACIÓN
 * =========================================
 *
 * Define la estructura y operaciones para la entidad Notificación
 * en la base de datos PostgreSQL vía Supabase.
 *
 * @module backend/models/Notificacion.model
 * @description Modelo de datos para notificaciones de usuarios
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

/**
 * Nombre de la tabla en la base de datos
 */
export const TABLE_NAME = 'notificacion';

/**
 * Estructura de columnas de la tabla notificacion
 */
export const NOTIFICACION_COLUMNS = {
  ID: 'id',
  CREATED_AT: 'created_at',
  REMITENTE_ID: 'remitente_id',
  DESTINATARIO_ID: 'destinatario_id',
  TIPO: 'tipo',
  ASUNTO: 'asunto',
  MENSAJE: 'mensaje',
  LEIDA: 'leida',
  FECHA_LEIDA: 'fecha_leida',
  ACCION_URL: 'accion_url',
  METADATA: 'metadata',
  REFERENCIA_ID: 'referencia_id',
  REFERENCIA_TIPO: 'referencia_tipo'
};

/**
 * Tipos de notificaciones
 */
export const TIPOS_NOTIFICACION = {
  INVITACION_ORGANIZACION: 'invitacion_organizacion',
  ACEPTACION_INVITACION: 'aceptacion_invitacion',
  RECHAZO_INVITACION: 'rechazo_invitacion',
  ORGANIZACION_ELIMINADA: 'organizacion_eliminada',
  MIEMBRO_EXPULSADO: 'miembro_expulsado',
  MIEMBRO_ABANDONO: 'miembro_abandono',
  MENSAJE_SISTEMA: 'mensaje_sistema',
  ALERTA: 'alerta'
};

/**
 * Tipos de referencia
 */
export const TIPOS_REFERENCIA = {
  MIEMBRO_ORGANIZACION: 'miembro_organizacion',
  ORGANIZACION: 'organizacion',
  TIENDA: 'tienda',
  PRODUCTO: 'producto'
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Crear nueva notificación
 * @param {Object} notificacionData - Datos de la notificación
 * @returns {Promise<Object>} Notificación creada
 */
export async function crearNotificacion(notificacionData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(notificacionData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear notificación:', error);
    throw error;
  }
}

/**
 * Obtener notificaciones de un usuario
 * @param {number} usuarioId - ID del usuario
 * @param {Object} opciones - Opciones de filtrado
 * @returns {Promise<Array>} Lista de notificaciones
 */
export async function obtenerNotificacionesUsuario(usuarioId, opciones = {}) {
  try {
    let query = supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(NOTIFICACION_COLUMNS.DESTINATARIO_ID, usuarioId);

    // Filtrar por leídas/no leídas
    if (opciones.leida !== undefined) {
      query = query.eq(NOTIFICACION_COLUMNS.LEIDA, opciones.leida);
    }

    // Filtrar por tipo
    if (opciones.tipo) {
      query = query.eq(NOTIFICACION_COLUMNS.TIPO, opciones.tipo);
    }

    // Ordenar por fecha (más recientes primero)
    query = query.order(NOTIFICACION_COLUMNS.CREATED_AT, { ascending: false });

    // Limitar resultados
    if (opciones.limit) {
      query = query.limit(opciones.limit);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener notificaciones:', error);
    throw error;
  }
}

/**
 * Marcar notificación como leída
 * @param {number} notificacionId - ID de la notificación
 * @returns {Promise<Object>} Notificación actualizada
 */
export async function marcarComoLeida(notificacionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update({
        [NOTIFICACION_COLUMNS.LEIDA]: true,
        [NOTIFICACION_COLUMNS.FECHA_LEIDA]: new Date().toISOString()
      })
      .eq(NOTIFICACION_COLUMNS.ID, notificacionId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al marcar notificación como leída:', error);
    throw error;
  }
}

/**
 * Marcar todas las notificaciones como leídas
 * @param {number} usuarioId - ID del usuario
 * @returns {Promise<boolean>} True si fue exitoso
 */
export async function marcarTodasComoLeidas(usuarioId) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update({
        [NOTIFICACION_COLUMNS.LEIDA]: true,
        [NOTIFICACION_COLUMNS.FECHA_LEIDA]: new Date().toISOString()
      })
      .eq(NOTIFICACION_COLUMNS.DESTINATARIO_ID, usuarioId)
      .eq(NOTIFICACION_COLUMNS.LEIDA, false);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al marcar todas como leídas:', error);
    throw error;
  }
}

/**
 * Obtener notificación por ID
 * @param {number} notificacionId - ID de la notificación
 * @returns {Promise<Object>} Notificación
 */
export async function obtenerNotificacionPorId(notificacionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(NOTIFICACION_COLUMNS.ID, notificacionId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener notificación:', error);
    throw error;
  }
}

/**
 * Eliminar notificación
 * @param {number} notificacionId - ID de la notificación
 * @returns {Promise<boolean>} True si fue exitoso
 */
export async function eliminarNotificacion(notificacionId) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(NOTIFICACION_COLUMNS.ID, notificacionId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar notificación:', error);
    throw error;
  }
}

/**
 * Eliminar notificaciones de invitación relacionadas a un miembro
 * @param {number} miembroId - ID del miembro
 * @returns {Promise<boolean>} True si fue exitoso
 */
export async function eliminarNotificacionesPorReferencia(miembroId) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(NOTIFICACION_COLUMNS.REFERENCIA_ID, miembroId)
      .eq(NOTIFICACION_COLUMNS.TIPO, TIPOS_NOTIFICACION.INVITACION_ORGANIZACION);

    if (error) throw error;
    console.log('✅ [NOTIFICACIÓN] Notificaciones de invitación eliminadas para miembro:', miembroId);
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar notificaciones por referencia:', error);
    throw error;
  }
}

/**
 * Contar notificaciones no leídas
 * @param {number} usuarioId - ID del usuario
 * @returns {Promise<number>} Cantidad de notificaciones no leídas
 */
export async function contarNoLeidas(usuarioId) {
  try {
    const { count, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*', { count: 'exact', head: true })
      .eq(NOTIFICACION_COLUMNS.DESTINATARIO_ID, usuarioId)
      .eq(NOTIFICACION_COLUMNS.LEIDA, false);

    if (error) throw error;
    return count || 0;
  } catch (error) {
    console.error('❌ Error al contar notificaciones no leídas:', error);
    throw error;
  }
}

// =========================================
// FUNCIONES ESPECÍFICAS PARA INVITACIONES
// =========================================

/**
 * Crear notificación de invitación a organización
 * @param {Object} params - Parámetros
 * @returns {Promise<Object>} Notificación creada
 */
export async function crearNotificacionInvitacion({
  remitenteId,
  destinatarioId,
  organizacionNombre,
  organizacionId,
  miembroId
}) {
  console.log('📬 [NOTIFICACIÓN] Preparando notificación de invitación:', {
    remitente_id: remitenteId,
    destinatario_id: destinatarioId,
    organizacion: organizacionNombre,
    miembro_id: miembroId
  });
  
  const notificacion = {
    [NOTIFICACION_COLUMNS.REMITENTE_ID]: remitenteId,
    [NOTIFICACION_COLUMNS.DESTINATARIO_ID]: destinatarioId,
    [NOTIFICACION_COLUMNS.TIPO]: TIPOS_NOTIFICACION.INVITACION_ORGANIZACION,
    [NOTIFICACION_COLUMNS.ASUNTO]: `Invitación a ${organizacionNombre}`,
    [NOTIFICACION_COLUMNS.MENSAJE]: `Has sido invitado a unirte a la organización "${organizacionNombre}". Acepta o rechaza la invitación.`,
    [NOTIFICACION_COLUMNS.REFERENCIA_ID]: miembroId,
    [NOTIFICACION_COLUMNS.REFERENCIA_TIPO]: TIPOS_REFERENCIA.MIEMBRO_ORGANIZACION,
    [NOTIFICACION_COLUMNS.METADATA]: JSON.stringify({
      organizacion_id: organizacionId,
      miembro_id: miembroId,
      organizacion_nombre: organizacionNombre
    })
  };

  const notificacionCreada = await crearNotificacion(notificacion);
  
  console.log('✅ [NOTIFICACIÓN] Notificación creada en DB:', {
    notificacion_id: notificacionCreada.id,
    destinatario_id: notificacionCreada.destinatario_id,
    tipo: notificacionCreada.tipo,
    created_at: notificacionCreada.created_at
  });
  
  return notificacionCreada;
}

/**
 * Crear notificaciones de eliminación de organización para todos los miembros
 * @param {Object} params - Parámetros
 * @returns {Promise<Array>} Notificaciones creadas
 */
export async function crearNotificacionesEliminacionOrganizacion({
  anfitrionId,
  anfitrionNombre,
  organizacionId,
  organizacionNombre,
  miembrosActivos
}) {
  console.log('🗑️ [NOTIFICACIÓN] Preparando notificaciones de eliminación:', {
    anfitrion_id: anfitrionId,
    organizacion: organizacionNombre,
    miembros_count: miembrosActivos.length
  });

  const notificacionesCreadas = [];

  // Crear una notificación para cada miembro activo
  for (const miembro of miembrosActivos) {
    // No notificar al anfitrión (él eliminó la organización)
    if (miembro.usuario_id === anfitrionId) {
      console.log('⏭️ [NOTIFICACIÓN] Saltando notificación para anfitrión:', miembro.usuario_id);
      continue;
    }

    try {
      const notificacion = {
        [NOTIFICACION_COLUMNS.REMITENTE_ID]: anfitrionId,
        [NOTIFICACION_COLUMNS.DESTINATARIO_ID]: miembro.usuario_id,
        [NOTIFICACION_COLUMNS.TIPO]: TIPOS_NOTIFICACION.ORGANIZACION_ELIMINADA,
        [NOTIFICACION_COLUMNS.ASUNTO]: `Organización "${organizacionNombre}" eliminada`,
        [NOTIFICACION_COLUMNS.MENSAJE]: `La organización "${organizacionNombre}" ha sido eliminada del sistema por ${anfitrionNombre}.`,
        [NOTIFICACION_COLUMNS.REFERENCIA_ID]: organizacionId,
        [NOTIFICACION_COLUMNS.REFERENCIA_TIPO]: TIPOS_REFERENCIA.ORGANIZACION,
        [NOTIFICACION_COLUMNS.METADATA]: JSON.stringify({
          organizacion_id: organizacionId,
          organizacion_nombre: organizacionNombre,
          anfitrion_id: anfitrionId,
          anfitrion_nombre: anfitrionNombre,
          fecha_eliminacion: new Date().toISOString()
        })
      };

      const notificacionCreada = await crearNotificacion(notificacion);
      notificacionesCreadas.push(notificacionCreada);
      
      console.log('✅ [NOTIFICACIÓN] Notificación enviada a:', {
        destinatario_id: miembro.usuario_id,
        destinatario_nombre: miembro.nombre,
        notificacion_id: notificacionCreada.id
      });
    } catch (error) {
      console.error('❌ [NOTIFICACIÓN] Error al crear notificación para miembro:', miembro.usuario_id, error);
      // Continuar con los demás miembros aunque falle uno
    }
  }

  console.log(`✅ [NOTIFICACIÓN] ${notificacionesCreadas.length} notificaciones creadas exitosamente`);
  return notificacionesCreadas;
}

/**
 * Crear notificación de expulsión de miembro
 * @param {Object} params - Parámetros
 * @returns {Promise<Object>} Notificación creada
 */
export async function crearNotificacionExpulsionMiembro({
  anfitrionId,
  usuarioIdExpulsado,
  organizacionId,
  organizacionNombre
}) {
  console.log('🚪 [NOTIFICACIÓN] Creando notificación de expulsión:', {
    anfitrion_id: anfitrionId,
    usuario_expulsado: usuarioIdExpulsado,
    organizacion: organizacionNombre
  });

  const notificacion = {
    [NOTIFICACION_COLUMNS.REMITENTE_ID]: anfitrionId,
    [NOTIFICACION_COLUMNS.DESTINATARIO_ID]: usuarioIdExpulsado,
    [NOTIFICACION_COLUMNS.TIPO]: TIPOS_NOTIFICACION.MIEMBRO_EXPULSADO,
    [NOTIFICACION_COLUMNS.ASUNTO]: `Has sido removido de "${organizacionNombre}"`,
    [NOTIFICACION_COLUMNS.MENSAJE]: `El administrador de la organización "${organizacionNombre}" te ha expulsado de la organización.`,
    [NOTIFICACION_COLUMNS.REFERENCIA_ID]: organizacionId,
    [NOTIFICACION_COLUMNS.REFERENCIA_TIPO]: TIPOS_REFERENCIA.ORGANIZACION,
    [NOTIFICACION_COLUMNS.METADATA]: JSON.stringify({
      organizacion_id: organizacionId,
      organizacion_nombre: organizacionNombre,
      anfitrion_id: anfitrionId,
      fecha_expulsion: new Date().toISOString()
    })
  };

  const notificacionCreada = await crearNotificacion(notificacion);
  
  console.log('✅ [NOTIFICACIÓN] Notificación de expulsión creada:', {
    notificacion_id: notificacionCreada.id,
    destinatario_id: notificacionCreada.destinatario_id,
    tipo: notificacionCreada.tipo
  });
  
  return notificacionCreada;
}

/**
 * Crear notificación de abandono voluntario de miembro
 * Notifica al anfitrión que un miembro abandonó la organización por su cuenta
 * @param {Object} params - Parámetros
 * @returns {Promise<Object>} Notificación creada
 */
export async function crearNotificacionAbandonoMiembro({
  anfitrionId,
  usuarioIdQueAbandona,
  nombreMiembro,
  emailMiembro,
  organizacionId,
  organizacionNombre
}) {
  console.log('👋 [NOTIFICACIÓN] Creando notificación de abandono voluntario:', {
    anfitrion_id: anfitrionId,
    usuario_abandona: usuarioIdQueAbandona,
    nombre_miembro: nombreMiembro,
    organizacion: organizacionNombre
  });

  const notificacion = {
    [NOTIFICACION_COLUMNS.REMITENTE_ID]: usuarioIdQueAbandona,
    [NOTIFICACION_COLUMNS.DESTINATARIO_ID]: anfitrionId,
    [NOTIFICACION_COLUMNS.TIPO]: TIPOS_NOTIFICACION.MIEMBRO_ABANDONO,
    [NOTIFICACION_COLUMNS.ASUNTO]: `${nombreMiembro} abandonó "${organizacionNombre}"`,
    [NOTIFICACION_COLUMNS.MENSAJE]: `${nombreMiembro} (${emailMiembro}) ha decidido abandonar la organización voluntariamente.`,
    [NOTIFICACION_COLUMNS.REFERENCIA_ID]: organizacionId,
    [NOTIFICACION_COLUMNS.REFERENCIA_TIPO]: TIPOS_REFERENCIA.ORGANIZACION,
    [NOTIFICACION_COLUMNS.METADATA]: JSON.stringify({
      organizacion_id: organizacionId,
      organizacion_nombre: organizacionNombre,
      usuario_abandono_id: usuarioIdQueAbandona,
      nombre_miembro: nombreMiembro,
      email_miembro: emailMiembro,
      tipo_accion: 'abandono_voluntario',
      fecha_abandono: new Date().toISOString()
    })
  };

  const notificacionCreada = await crearNotificacion(notificacion);
  
  console.log('✅ [NOTIFICACIÓN] Notificación de abandono creada:', {
    notificacion_id: notificacionCreada.id,
    destinatario_id: notificacionCreada.destinatario_id,
    tipo: notificacionCreada.tipo
  });
  
  return notificacionCreada;
}

// Exportar objeto con todos los métodos
export default {
  crearNotificacion,
  obtenerNotificacionesUsuario,
  marcarComoLeida,
  marcarTodasComoLeidas,
  obtenerNotificacionPorId,
  eliminarNotificacion,
  eliminarNotificacionesPorReferencia,
  contarNoLeidas,
  crearNotificacionInvitacion,
  crearNotificacionesEliminacionOrganizacion,
  crearNotificacionExpulsionMiembro,
  crearNotificacionAbandonoMiembro,
  
  // Constantes
  TIPOS_NOTIFICACION,
  TIPOS_REFERENCIA,
  TABLE_NAME,
  NOTIFICACION_COLUMNS
};
