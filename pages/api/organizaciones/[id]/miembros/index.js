/**
 * =========================================
 * API ROUTE: MIEMBROS DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para gestionar miembros de una organización específica
 *
 * @route GET/POST /api/organizaciones/[id]/miembros
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import { getAuth } from '@clerk/nextjs/server';
import miembroService from '../../../../../backend/supabase/services/organizacion/miembro.service.js';
import { getOrganizacionById } from '../../../../../backend/supabase/models/organizacion/Organizacion.model.js';
import { crearNotificacionInvitacion } from '../../../../../backend/supabase/models/notificacion/Notificacion.model.js';
import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

/**
 * Límite máximo de miembros por organización
 */
const MAX_MEMBERS = miembroService.MAX_MEMBERS;
const { ESTADO_MIEMBRO, ROL_MIEMBRO } = miembroService;

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  const { id: organizacionId } = req.query;

  // Validar que venga el ID de organización
  if (!organizacionId) {
    return res.status(400).json({
      success: false,
      error: 'ID de organización requerido',
      message: 'Debe proporcionar el ID de la organización'
    });
  }

  // Autenticación con Clerk
  const { userId: clerkUserId } = getAuth(req);
  if (!clerkUserId) {
    return res.status(401).json({
      success: false,
      error: 'No autorizado',
      message: 'Debe iniciar sesión para acceder a este recurso'
    });
  }

  // Enrutar según el método HTTP
  switch (req.method) {
    case 'GET':
      return handleGet(req, res, organizacionId, clerkUserId);
    case 'POST':
      return handlePost(req, res, organizacionId, clerkUserId);
    default:
      return res.status(405).json({
        success: false,
        error: 'Método no permitido',
        message: 'Solo se permiten GET y POST'
      });
  }
}

/**
 * GET - Obtener todos los miembros de una organización
 */
async function handleGet(req, res, organizacionId, clerkUserId) {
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

    // Obtener miembros
    const miembros = await miembroService.obtenerMiembrosOrganizacion(organizacionId);

    return res.status(200).json({
      success: true,
      count: miembros.length,
      data: miembros,
      message: 'Miembros obtenidos exitosamente',
      metadata: {
        organizacion_id: organizacionId,
        organizacion_nombre: organizacion.nombre,
        total_miembros: miembros.length,
        max_miembros: MAX_MEMBERS,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al obtener miembros',
      message: 'No fue posible consultar los miembros de la organización',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * POST - Invitar nuevo miembro a la organización
 */
async function handlePost(req, res, organizacionId, clerkUserId) {
  try {
    const { usuario_id, email, nombre, rol_id, invitado_por } = req.body;

    // Verificar que la organización exista y obtener el propietario
    const organizacion = await getOrganizacionById(organizacionId);
    if (!organizacion) {
      return res.status(404).json({
        success: false,
        error: 'Organización no encontrada',
        message: `No existe una organización con ID ${organizacionId}`
      });
    }

    // Obtener el usuario de la BD usando el Clerk ID
    const { data: usuarioAutenticado, error: authError } = await supabaseAdmin
      .from('usuario')
      .select('id, clerk_user_id')
      .eq('clerk_user_id', clerkUserId)
      .single();

    if (authError || !usuarioAutenticado) {
      return res.status(403).json({
        success: false,
        error: 'Usuario no encontrado',
        message: 'No se pudo verificar tu identidad'
      });
    }

    // Verificar que el usuario autenticado sea el propietario de la organización
    if (organizacion.anfitrion_id !== usuarioAutenticado.id) {
      return res.status(403).json({
        success: false,
        error: 'Permisos insuficientes',
        message: 'Solo el propietario de la organización puede invitar miembros'
      });
    }

    // Validaciones básicas
    if (!email || !nombre || !usuario_id) {
      return res.status(400).json({
        success: false,
        error: 'Datos incompletos',
        message: 'Los campos usuario_id, email y nombre son obligatorios'
      });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Email inválido',
        message: 'El formato del email no es válido'
      });
    }

    // Verificar que el usuario sea emprendedor (roles_id = 5)
    const { data: usuario, error: usuarioError } = await supabaseAdmin
      .from('usuario')
      .select('id, roles_id, nombre_completo')
      .eq('id', usuario_id)
      .single();

    if (usuarioError || !usuario) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado',
        message: 'El usuario especificado no existe'
      });
    }

    if (usuario.roles_id !== 5) {
      return res.status(403).json({
        success: false,
        error: 'Usuario no es emprendedor',
        message: 'Solo se pueden invitar usuarios con rol de emprendedor'
      });
    }

    // Verificar que el usuario tenga una tienda creada
    const { data: tiendas, error: tiendaError } = await supabaseAdmin
      .from('tienda')
      .select('id, nombre_tienda')
      .eq('id_propietario', usuario_id)
      .limit(1);

    if (tiendaError) {
      return res.status(500).json({
        success: false,
        error: 'Error al verificar tienda',
        message: 'Ocurrió un error al verificar las tiendas del usuario'
      });
    }

    if (!tiendas || tiendas.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'Usuario sin tienda',
        errorType: 'NO_STORE',
        message: 'Este usuario no tiene una tienda creada',
        data: {
          usuario_id,
          nombre: usuario.nombre_completo,
          email
        }
      });
    }

    // Verificar límite de miembros
    const countMiembros = await miembroService.contarMiembrosActivos(organizacionId);
    
    if (countMiembros >= MAX_MEMBERS) {
      return res.status(409).json({
        success: false,
        error: 'Límite alcanzado',
        message: `Esta organización ya alcanzó el límite máximo de ${MAX_MEMBERS} miembros`,
        data: {
          current_members: countMiembros,
          max_members: MAX_MEMBERS
        }
      });
    }

    // Verificar que el email no esté ya invitado o activo
    const miembroExistente = await supabaseAdmin
      .from('miembros_organizacion')
      .select('id, estado')
      .eq('organizacion_id', organizacionId)
      .eq('email', email)
      .single();

    // Si el miembro existe y fue rechazado, actualizamos en lugar de crear
    if (miembroExistente.data && miembroExistente.data.estado === 'Rechazado') {
      const { data: miembroActualizado, error: updateError } = await supabaseAdmin
        .from('miembros_organizacion')
        .update({
          estado: 'Pendiente',
          fecha_invitacion: new Date().toISOString(),
          fecha_aceptacion: null,
          invitado_por: invitado_por || null
        })
        .eq('id', miembroExistente.data.id)
        .select()
        .single();

      if (updateError) {
        throw updateError;
      }

      // 🔧 CREAR NOTIFICACIÓN AL REENVIAR (IGUAL QUE EL ENDPOINT DE REENVIAR)
      try {
        await crearNotificacionInvitacion({
          remitenteId: usuarioAutenticado.id,
          destinatarioId: usuario_id,
          organizacionNombre: organizacion.nombre,
          organizacionId: organizacionId,
          miembroId: miembroExistente.data.id
        });
        console.log('✅ [REENVÍO] Notificación creada exitosamente');
      } catch (notifError) {
        console.error('⚠️ [REENVÍO] Error al crear notificación (no crítico):', notifError);
        // No fallar el reenvío si falla la notificación
      }

      return res.status(200).json({
        success: true,
        message: 'Invitación reenviada exitosamente',
        data: miembroActualizado
      });
    }

    // Si el miembro existe y NO fue rechazado, es un error
    if (miembroExistente.data) {
      return res.status(409).json({
        success: false,
        error: 'Email duplicado',
        message: 'Este email ya pertenece a la organización',
        data: {
          email: email
        }
      });
    }

    // Validar rol_id
    const validRoles = [ROL_MIEMBRO.CLIENTE, ROL_MIEMBRO.EMPRENDEDOR];
    const rolIdToUse = rol_id && validRoles.includes(Number(rol_id)) 
      ? Number(rol_id) 
      : ROL_MIEMBRO.CLIENTE;

    // Crear miembro (invitación)
    const nuevoMiembro = await miembroService.invitarMiembro({
      organizacion_id: organizacionId,
      usuario_id: usuario_id, // ID del usuario a invitar
      email: email,
      nombre: nombre,
      rol_id: rolIdToUse,
      invitado_por: invitado_por || null
    });

    // Obtener ID del usuario remitente (quien invita) - ya tenemos clerkUserId del parámetro
    let remitenteId = null;

    if (clerkUserId) {
      const { data: remitenteData } = await supabaseAdmin
        .from('usuario')
        .select('id')
        .eq('clerk_user_id', clerkUserId)
        .single();
      
      remitenteId = remitenteData?.id;
    }

    // Crear notificación
    try {
      await crearNotificacionInvitacion({
        remitenteId: remitenteId,
        destinatarioId: usuario_id,
        organizacionNombre: organizacion.nombre,
        organizacionId: organizacionId,
        miembroId: nuevoMiembro.id
      });
    } catch (notifError) {
      // No fallar la invitación si falla la notificación
    }

    return res.status(201).json({
      success: true,
      data: nuevoMiembro,
      message: 'Invitación enviada exitosamente',
      metadata: {
        miembro_id: nuevoMiembro.id,
        organizacion_id: organizacionId,
        estado: nuevoMiembro.estado,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al invitar miembro',
      message: 'No fue posible enviar la invitación',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
