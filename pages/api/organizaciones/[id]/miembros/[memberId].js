/**
 * =========================================
 * API ROUTE: MIEMBRO ESPECÍFICO DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para gestionar un miembro específico de una organización
 *
 * @route GET/PUT/DELETE /api/organizaciones/[id]/miembros/[memberId]
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import miembroService from '../../../../../backend/supabase/services/organizacion/miembro.service.js';
import { getOrganizacionById } from '../../../../../backend/supabase/models/organizacion/Organizacion.model.js';
import { 
  eliminarNotificacionesPorReferencia, 
  crearNotificacionExpulsionMiembro,
  crearNotificacionAbandonoMiembro 
} from '../../../../../backend/supabase/models/notificacion/Notificacion.model.js';

const { ESTADO_MIEMBRO, ROL_MIEMBRO } = miembroService;

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  const { id: organizacionId, memberId } = req.query;

  // Validar que vengan los IDs
  if (!organizacionId || !memberId) {
    return res.status(400).json({
      success: false,
      error: 'IDs requeridos',
      message: 'Debe proporcionar el ID de la organización y del miembro'
    });
  }

  // Enrutar según el método HTTP
  switch (req.method) {
    case 'GET':
      return handleGet(req, res, organizacionId, memberId);
    case 'PUT':
      return handlePut(req, res, organizacionId, memberId);
    case 'DELETE':
      return handleDelete(req, res, organizacionId, memberId);
    default:
      return res.status(405).json({
        success: false,
        error: 'Método no permitido',
        message: 'Solo se permiten GET, PUT y DELETE'
      });
  }
}

/**
 * GET - Obtener un miembro específico
 */
async function handleGet(req, res, organizacionId, memberId) {
  try {
    // Verificar que la organización exista
    const organizacion = await getOrganizacionById(organizacionId);
    if (!organizacion) {
      return res.status(404).json({
        success: false,
        error: 'Organización no encontrada',
        message: `No existe una organización con ID ${organizacionId}`
      });
    }

    // Obtener miembro
    const miembro = await miembroService.obtenerMiembro(memberId);
    if (!miembro) {
      return res.status(404).json({
        success: false,
        error: 'Miembro no encontrado',
        message: `No existe un miembro con ID ${memberId}`
      });
    }

    // Verificar que el miembro pertenezca a la organización
    if (miembro.organizacion_id !== organizacionId) {
      return res.status(403).json({
        success: false,
        error: 'Miembro no pertenece a esta organización',
        message: 'El miembro no pertenece a la organización especificada'
      });
    }

    return res.status(200).json({
      success: true,
      data: miembro,
      message: 'Miembro obtenido exitosamente'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener miembro',
      message: 'No fue posible consultar el miembro',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * PUT - Actualizar un miembro (cambiar rol o estado)
 */
async function handlePut(req, res, organizacionId, memberId) {
  try {
    const { rol_id, estado, nombre } = req.body;

    // Verificar que la organización exista
    const organizacion = await getOrganizacionById(organizacionId);
    if (!organizacion) {
      return res.status(404).json({
        success: false,
        error: 'Organización no encontrada',
        message: `No existe una organización con ID ${organizacionId}`
      });
    }

    // Obtener miembro actual
    const miembroActual = await miembroService.obtenerMiembro(memberId);
    if (!miembroActual) {
      return res.status(404).json({
        success: false,
        error: 'Miembro no encontrado',
        message: `No existe un miembro con ID ${memberId}`
      });
    }

    // Verificar que el miembro pertenezca a la organización
    if (miembroActual.organizacion_id !== organizacionId) {
      return res.status(403).json({
        success: false,
        error: 'Miembro no pertenece a esta organización',
        message: 'El miembro no pertenece a la organización especificada'
      });
    }

    // No permitir modificar al anfitrión
    if (miembroActual.email === organizacion.email_anfitrion) {
      return res.status(403).json({
        success: false,
        error: 'No se puede modificar al anfitrión',
        message: 'El anfitrión de la organización no puede ser modificado'
      });
    }

    // Preparar actualizaciones
    const updates = {};
    
    if (rol_id !== undefined) {
      const validRoles = [ROL_MIEMBRO.CLIENTE, ROL_MIEMBRO.EMPRENDEDOR];
      if (!validRoles.includes(Number(rol_id))) {
        return res.status(400).json({
          success: false,
          error: 'Rol inválido',
          message: 'El rol debe ser 1 (Cliente) o 5 (Emprendedor)'
        });
      }
      updates.rol_id = Number(rol_id);
    }

    if (estado !== undefined) {
      const validEstados = Object.values(ESTADO_MIEMBRO);
      if (!validEstados.includes(estado)) {
        return res.status(400).json({
          success: false,
          error: 'Estado inválido',
          message: `El estado debe ser uno de: ${validEstados.join(', ')}`
        });
      }
      updates.estado = estado;
      
      // Si se acepta, agregar fecha de aceptación
      if (estado === ESTADO_MIEMBRO.ACTIVO && !miembroActual.fecha_aceptacion) {
        updates.fecha_aceptacion = new Date().toISOString();
      }
    }

    if (nombre !== undefined && nombre.trim()) {
      updates.nombre = nombre.trim();
    }

    // Verificar que haya algo que actualizar
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Sin cambios',
        message: 'No se proporcionaron campos para actualizar'
      });
    }

    // Actualizar miembro
    const miembroActualizado = await miembroService.actualizarMiembro(memberId, updates);

    return res.status(200).json({
      success: true,
      data: miembroActualizado,
      message: 'Miembro actualizado exitosamente',
      metadata: {
        campos_actualizados: Object.keys(updates),
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al actualizar miembro',
      message: 'No fue posible actualizar el miembro',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * DELETE - Expulsar/eliminar un miembro de la organización
 */
async function handleDelete(req, res, organizacionId, memberId) {
  try {
    const { voluntary } = req.query; // Detectar si es salida voluntaria
    
    // Verificar que la organización exista
    const organizacion = await getOrganizacionById(organizacionId);
    if (!organizacion) {
      return res.status(404).json({
        success: false,
        error: 'Organización no encontrada',
        message: `No existe una organización con ID ${organizacionId}`
      });
    }

    // Obtener miembro actual
    const miembro = await miembroService.obtenerMiembro(memberId);
    if (!miembro) {
      return res.status(404).json({
        success: false,
        error: 'Miembro no encontrado',
        message: `No existe un miembro con ID ${memberId}`
      });
    }

    // Verificar que el miembro pertenezca a la organización (comparación flexible)
    if (String(miembro.organizacion_id) !== String(organizacionId)) {
      return res.status(403).json({
        success: false,
        error: 'Miembro no pertenece a esta organización',
        message: 'El miembro no pertenece a la organización especificada'
      });
    }

    // No permitir eliminar al anfitrión
    if (miembro.email === organizacion.email_anfitrion) {
      return res.status(403).json({
        success: false,
        error: 'No se puede eliminar al anfitrión',
        message: 'El anfitrión de la organización no puede ser eliminado'
      });
    }

    // Enviar notificación de expulsión SOLO si NO es voluntario
    if (miembro.usuario_id && voluntary !== 'true') {
      try {
        // Obtener anfitrion_id de la organización
        const anfitrionId = organizacion.anfitrion_id || organizacion.metadata?.anfitrionId;
        
        if (!anfitrionId) {
          console.warn('⚠️ No se encontró anfitrion_id para enviar notificación');
        } else {
          await crearNotificacionExpulsionMiembro({
            anfitrionId: anfitrionId,
            usuarioIdExpulsado: miembro.usuario_id,
            organizacionId: organizacionId,
            organizacionNombre: organizacion.nombre || organizacion.name
          });
          console.log('✅ Notificación de expulsión enviada al miembro:', miembro.usuario_id);
        }
      } catch (notifError) {
        console.error('❌ Error al enviar notificación de expulsión:', notifError);
        // Continuamos aunque falle la notificación
      }
    } else if (voluntary === 'true') {
      console.log('ℹ️ Salida voluntaria - No se envía notificación de expulsión');
      
      // Notificar al anfitrión que el miembro abandonó
      try {
        const anfitrionId = organizacion.anfitrion_id || organizacion.metadata?.anfitrionId;
        
        if (!anfitrionId) {
          console.warn('⚠️ No se encontró anfitrion_id para notificar abandono');
        } else if (miembro.usuario_id) {
          await crearNotificacionAbandonoMiembro({
            anfitrionId: anfitrionId,
            usuarioIdQueAbandona: miembro.usuario_id,
            nombreMiembro: miembro.nombre,
            emailMiembro: miembro.email,
            organizacionId: organizacionId,
            organizacionNombre: organizacion.nombre || organizacion.name
          });
          console.log('✅ Notificación de abandono enviada al anfitrión:', anfitrionId);
        }
      } catch (notifError) {
        console.error('❌ Error al enviar notificación de abandono:', notifError);
        // Continuamos aunque falle la notificación
      }
    }

    // Eliminar notificaciones de invitación asociadas al miembro
    try {
      await eliminarNotificacionesPorReferencia(memberId);
    } catch (notifError) {
      // Continuamos aunque falle la eliminación de notificaciones
    }

    // Eliminar miembro
    await miembroService.eliminarMiembro(memberId);

    return res.status(200).json({
      success: true,
      data: {
        id: memberId,
        email: miembro.email,
        nombre: miembro.nombre
      },
      message: `${miembro.nombre} ha sido removido de la organización`,
      metadata: {
        organizacion_id: organizacionId,
        miembro_eliminado: memberId,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al eliminar miembro',
      message: 'No fue posible eliminar el miembro',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
