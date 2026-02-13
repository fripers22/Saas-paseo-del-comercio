/**
 * =========================================
 * API ROUTE: ORGANIZACIÓN POR ID
 * =========================================
 *
 * Endpoint dinámico para obtener y actualizar una organización por ID
 * desde la base de datos de Supabase.
 *
 * @route GET /api/organizaciones/[id] - Obtener organización
 * @route PUT /api/organizaciones/[id] - Actualizar organización
 * @param {string} id - ID numérico de la organización
 * @returns {Object} Organización en formato frontend
 */

import { supabaseAdmin } from "../../../backend/supabase/config/supabase.client.config.js";
import organizacionService from "../../../backend/supabase/services/organizacion/organizacion.service.js";
import * as MiembroOrganizacionModel from '../../../backend/supabase/models/organizacion/MiembroOrganizacion.model.js';
import * as NotificacionModel from '../../../backend/supabase/models/notificacion/Notificacion.model.js';
import * as UsuarioModel from '../../../backend/supabase/models/usuario/Usuario.model.js';
import { invalidateOrganizacionesCache } from '../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../backend/cache/contaboImageCache.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Enrutar según el método HTTP
  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "PUT":
      return handlePut(req, res);
    case 'DELETE':
      return handleDelete(req, res);
    default:
      return res.status(405).json({
        success: false,
        error: "Método no permitido",
        message: "Solo se permiten GET, PUT y DELETE"
      });
  }
}

/**
 * GET - Obtener organización por ID
 */
async function handleGet(req, res) {
  try {
    const { id, id_propietario } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: "ID requerido",
        message: "Se requiere el ID de la organización",
      });
    }

    // Validar que sea un ID numérico
    const organizacionId = parseInt(id, 10);
    if (isNaN(organizacionId)) {
      return res.status(400).json({
        success: false,
        error: "ID inválido",
        message: "El ID debe ser un número",
      });
    }

    // 1. Obtener organización
    const { data: organizacion, error: orgError } = await supabaseAdmin
      .from("organizacion")
      .select("*")
      .eq("id", organizacionId)
      .single();

    if (orgError || !organizacion) {
      return res.status(404).json({
        success: false,
        error: "Organización no encontrada",
        message: `No se encontró la organización con ID: ${organizacionId}`,
      });
    }

    // 2. Obtener usuario anfitrión usando id_propietario de la tienda
    let nombreAnfitrion = 'No especificado';
    const usuarioId = id_propietario || organizacion.anfitrion_id;
    
    if (usuarioId) {
      const { data: usuario, error: userError } = await supabaseAdmin
        .from("usuario")
        .select("id, nombre_completo, email")
        .eq("id", usuarioId)
        .single();
      
      if (usuario) {
        nombreAnfitrion = usuario.nombre_completo || 'Usuario sin nombre';
      }
    }

    // 3. Obtener imágenes
    const { data: imagenes, error: imgError } = await supabaseAdmin
      .from("imagen_organizacion")
      .select("*")
      .eq("organizacion_id", organizacionId);

    // 4. Transformar al formato del frontend
    const organizacionTransformada = transformarParaFrontend(
      organizacion,
      imagenes || [],
      nombreAnfitrion
    );

    // 4. Respuesta exitosa
    return res.status(200).json({
      success: true,
      data: organizacionTransformada,
      message: "Organización obtenida exitosamente",
      metadata: {
        id: organizacionId,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Error interno del servidor",
      message: "Error al procesar la solicitud",
    });
  }
}

/**
 * Transforma los datos de la base de datos al formato esperado por el frontend
 * @param {Object} organizacion - Datos de la organización desde DB
 * @param {Array} imagenes - Lista de imágenes desde DB
 * @param {string} nombreAnfitrion - Nombre completo del anfitrión
 * @returns {Object} Organización en formato frontend
 */
function transformarParaFrontend(organizacion, imagenes, nombreAnfitrion = 'No especificado') {
  // Separar imágenes por tipo
  const banner = imagenes.find((img) => img.tipo_imagen === "banner");
  const logo = imagenes.find((img) => img.tipo_imagen === "logo");

  // Mapear tipo de organización
  const tipoMap = {
    fundacion: "Fundación",
    asociacion: "Asociación",
    cooperativa: "Cooperativa",
    empresa: "Empresa",
    comunidad: "Comunidad",
    otro: "Otro",
  };

  // Redes sociales mockeadas (hasta que se implemente tabla)
  const redesSociales = [
    {
      id: 1,
      name: "Facebook",
      url: "https://facebook.com",
      icon: "facebook",
      color: "#1877F2",
      handle:
        "@" +
        (organizacion.nombre?.toLowerCase().replace(/\s+/g, "") ||
          "organizacion"),
    },
    {
      id: 2,
      name: "Instagram",
      url: "https://instagram.com",
      icon: "instagram",
      color: "#E4405F",
      handle:
        "@" +
        (organizacion.nombre?.toLowerCase().replace(/\s+/g, "") ||
          "organizacion"),
    },
    {
      id: 3,
      name: "Twitter",
      url: "https://twitter.com",
      icon: "twitter",
      color: "#1DA1F2",
      handle:
        "@" +
        (organizacion.nombre?.toLowerCase().replace(/\s+/g, "") ||
          "organizacion"),
    },
  ];

  // 🆕 Preparar objeto de logo con todas las variantes
  const logoObject = logo ? {
    url_imagen: logo.url_imagen || "/assets/StoreLogos/default-logo.svg",
    url_thumb: logo.url_thumb || null,
    url_medium: logo.url_medium || null,
    url_large: logo.url_large || null,
    variantes: logo.variantes || null,
    alt: logo.alt || `Logo de ${organizacion.nombre || "organización"}`
  } : null;
  
  console.log('🏷️ [transformarParaFrontend API] logoObject:', logoObject ? {
    url_imagen: logoObject.url_imagen?.substring(0, 80),
    url_thumb: logoObject.url_thumb ? 'SÍ' : 'NO',
    url_medium: logoObject.url_medium ? 'SÍ' : 'NO',
    url_large: logoObject.url_large ? 'SÍ' : 'NO'
  } : 'NULL');

  // 🆕 Preparar objeto de banner con todas las variantes
  const bannerObject = banner ? {
    url_imagen: banner.url_imagen || "/assets/backgrounds/default-banner.jpg",
    url_thumb: banner.url_thumb || null,
    url_medium: banner.url_medium || null,
    url_large: banner.url_large || null,
    variantes: banner.variantes || null,
    alt: banner.alt || `Banner de ${organizacion.nombre || "organización"}`
  } : null;

  const resultado = {
    id: organizacion.id.toString(),
    nombre: organizacion.nombre || "Organización sin nombre",
    name: organizacion.nombre || "Organización sin nombre",
    descripcion: organizacion.descripcion || "Descripción no disponible",
    description: organizacion.descripcion || "Descripción no disponible",
    tipo: tipoMap[organizacion.tipo] || organizacion.tipo || "Otro",
    type: tipoMap[organizacion.tipo] || organizacion.tipo || "Otro",
    tipo_original: organizacion.tipo, // Valor original de la BD para edición
    // 🆕 URLs simples para compatibilidad (fallback a la URL principal)
    banner: bannerObject?.url_imagen || "/assets/backgrounds/default-banner.jpg",
    logo: logoObject?.url_imagen || "/assets/StoreLogos/default-logo.svg",
    // 🆕 Objetos completos con variantes para optimización
    bannerData: bannerObject,
    logoData: logoObject,
    socialMedia: redesSociales,
    nombre_anfitrion: nombreAnfitrion,
    email_anfitrion: organizacion.email_anfitrion || "contacto@organizacion.com",
    email: organizacion.email_anfitrion || "contacto@organizacion.com",
    hostId: organizacion.anfitrion_id || "1",
    createdAt: organizacion.created_at,
    updatedAt: organizacion.created_at,
    // Campos adicionales para compatibilidad
    bannerAlt:
      banner?.alt || `Banner de ${organizacion.nombre || "organización"}`,
    logoAlt: logo?.alt || `Logo de ${organizacion.nombre || "organización"}`,
    slug:
      organizacion.nombre?.toLowerCase().replace(/\s+/g, "-") ||
      `organizacion-${organizacion.id}`,
    isActive: true,
    stats: {
      stores: 0, // Se calculará en otro endpoint
      followers: 0,
      rating: 4.5,
    },
  };
  
  console.log('✅ [GET /api/organizaciones/:id] Respuesta transformada:', {
    id: resultado.id,
    nombre: resultado.nombre,
    tieneLogoData: !!resultado.logoData,
    logoData: resultado.logoData ? {
      url_imagen: resultado.logoData.url_imagen?.substring(0, 80),
      url_thumb: resultado.logoData.url_thumb ? 'SÍ' : 'NO',
      url_medium: resultado.logoData.url_medium ? 'SÍ' : 'NO',
      url_large: resultado.logoData.url_large ? 'SÍ' : 'NO'
    } : 'NULL'
  });
  
  return resultado;
}

/**
 * PUT - Actualizar organización
 */
async function handlePut(req, res) {
  try {
    const { id } = req.query;
    const { nombre, tipo, descripcion, email_anfitrion } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: "ID requerido",
        message: "Se requiere el ID de la organización",
      });
    }

    // Validar que sea un ID numérico
    const organizacionId = parseInt(id, 10);
    if (isNaN(organizacionId)) {
      return res.status(400).json({
        success: false,
        error: "ID inválido",
        message: "El ID debe ser un número",
      });
    }

    // Validaciones de campos
    const updates = {};

    if (nombre !== undefined) {
      if (!nombre || nombre.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: "Nombre inválido",
          message: "El nombre no puede estar vacío",
        });
      }
      if (nombre.length > 100) {
        return res.status(400).json({
          success: false,
          error: "Nombre muy largo",
          message: "El nombre no puede exceder 100 caracteres",
        });
      }
      updates.nombre = nombre.trim();
    }

    if (tipo !== undefined) {
      const tiposValidos = [
        "fundacion",
        "asociacion",
        "cooperativa",
        "empresa",
        "comunidad",
        "otro",
      ];
      if (!tiposValidos.includes(tipo)) {
        return res.status(400).json({
          success: false,
          error: "Tipo inválido",
          message: `El tipo debe ser uno de: ${tiposValidos.join(", ")}`,
        });
      }
      if (tipo.length > 50) {
        return res.status(400).json({
          success: false,
          error: "Tipo muy largo",
          message: "El tipo no puede exceder 50 caracteres",
        });
      }
      updates.tipo = tipo.trim();
    }

    if (descripcion !== undefined) {
      if (!descripcion || descripcion.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: "Descripción inválida",
          message: "La descripción no puede estar vacía",
        });
      }
      if (descripcion.length > 500) {
        return res.status(400).json({
          success: false,
          error: "Descripción muy larga",
          message: "La descripción no puede exceder 500 caracteres",
        });
      }
      updates.descripcion = descripcion.trim();
    }

    if (email_anfitrion !== undefined) {
      updates.email_anfitrion = email_anfitrion?.trim() || null;
    }

    // Verificar que haya algo para actualizar
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        error: "Sin cambios",
        message: "No se proporcionaron campos para actualizar",
      });
    }

    // Actualizar usando el servicio
    const organizacionActualizada =
      await organizacionService.actualizarOrganizacionCompleta(
        organizacionId,
        updates,
      );

    // Invalidar cache de organizaciones después de actualizar
    invalidateOrganizacionesCache();
    
    // ✅ Invalidar cache de imágenes (si hay imágenes en updates)
    if (organizacionActualizada) {
      const imagenesToInvalidate = [];
      if (organizacionActualizada.logoData?.url_imagen) {
        imagenesToInvalidate.push(organizacionActualizada.logoData.url_imagen);
      }
      if (organizacionActualizada.bannerData?.url_imagen) {
        imagenesToInvalidate.push(organizacionActualizada.bannerData.url_imagen);
      }
      
      if (imagenesToInvalidate.length > 0) {
        try {
          invalidateImages(imagenesToInvalidate);
        } catch (cacheError) {
          console.warn('[ORGANIZACIONES UPDATE] Advertencia invalidando cache de imágenes:', cacheError.message);
        }
      }
    }

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      data: organizacionActualizada,
      message: "Organización actualizada exitosamente",
      metadata: {
        id: organizacionId,
        updatedFields: Object.keys(updates),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error al actualizar organización:", error);

    return res.status(500).json({
      success: false,
      error: error.message || "Error al actualizar organización",
      message: "No fue posible actualizar la organización en la base de datos",
      details: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
}

/**
 * DELETE - Eliminar organización por ID
 * Elimina la organización y todos sus datos relacionados:
 * - Imágenes de la organización
 * - Miembros de la organización
 * - Notificaciones relacionadas
 */
async function handleDelete(req, res) {
  const { id } = req.query;

  try {
    // Validar ID
    const organizacionId = parseInt(id, 10);
    if (isNaN(organizacionId)) {
      return res.status(400).json({
        success: false,
        error: 'ID inválido',
        message: 'El ID debe ser un número válido'
      });
    }

    console.log('🗑️ [DELETE] Eliminando organización ID:', organizacionId);

    // 0. Obtener datos de la organización y miembros activos ANTES de eliminar
    console.log('📋 [DELETE] Obteniendo datos de la organización...');
    const { data: orgData, error: orgGetError } = await supabaseAdmin
      .from('organizacion')
      .select('*')
      .eq('id', organizacionId)
      .single();

    if (orgGetError || !orgData) {
      return res.status(404).json({
        success: false,
        error: 'Organización no encontrada',
        message: `No existe una organización con ID ${organizacionId}`
      });
    }

    // Obtener miembros activos de la organización
    console.log('👥 [DELETE] Obteniendo miembros activos...');
    const miembrosActivos = await MiembroOrganizacionModel.getMiembrosByOrganizacion(organizacionId);
    const miembrosFiltrados = miembrosActivos.filter(m => m.estado === 'Activo');
    console.log(`📊 [DELETE] ${miembrosFiltrados.length} miembros activos encontrados`);

    // Obtener nombre del anfitrión
    let anfitrionNombre = 'el Administrador';
    if (orgData.anfitrion_id) {
      try {
        const anfitrion = await UsuarioModel.getUsuarioById(orgData.anfitrion_id);
        if (anfitrion) {
          anfitrionNombre = anfitrion.nombre_completo || anfitrion.email;
        }
      } catch (error) {
        console.log('⚠️ [DELETE] No se pudo obtener nombre del anfitrión, usando valor por defecto');
      }
    }

    // 0.5. Enviar notificaciones a los miembros ANTES de eliminarlos
    if (miembrosFiltrados.length > 0) {
      console.log('📧 [DELETE] Enviando notificaciones a miembros...');
      try {
        await NotificacionModel.crearNotificacionesEliminacionOrganizacion({
          anfitrionId: orgData.anfitrion_id,
          anfitrionNombre: anfitrionNombre,
          organizacionId: organizacionId,
          organizacionNombre: orgData.nombre,
          miembrosActivos: miembrosFiltrados
        });
        console.log('✅ [DELETE] Notificaciones enviadas exitosamente');
      } catch (notifError) {
        console.error('❌ [DELETE] Error al enviar notificaciones:', notifError);
        // Continuar con la eliminación aunque fallen las notificaciones
      }
    }

    // 1. Eliminar imágenes de la organización
    console.log('📸 [DELETE] Eliminando imágenes...');
    const { error: imagenesError } = await supabaseAdmin
      .from('imagen_organizacion')
      .delete()
      .eq('organizacion_id', organizacionId);

    if (imagenesError) {
      console.error('❌ Error al eliminar imágenes:', imagenesError);
    } else {
      console.log('✅ Imágenes eliminadas');
    }

    // 2. Eliminar miembros de la organización
    console.log('👥 [DELETE] Eliminando miembros...');
    const { error: miembrosError } = await supabaseAdmin
      .from('miembros_organizacion')
      .delete()
      .eq('organizacion_id', organizacionId);

    if (miembrosError) {
      console.error('❌ Error al eliminar miembros:', miembrosError);
    } else {
      console.log('✅ Miembros eliminados');
    }

    // 3. Eliminar notificaciones relacionadas
    console.log('🔔 [DELETE] Eliminando notificaciones...');
    const { error: notificacionesError } = await supabaseAdmin
      .from('notificacion')
      .delete()
      .or(`metadata->>organizacion_id.eq.${organizacionId}`);

    if (notificacionesError) {
      console.error('❌ Error al eliminar notificaciones:', notificacionesError);
    } else {
      console.log('✅ Notificaciones eliminadas');
    }

    // 4. Actualizar tiendas que referencian esta organización (ponerlas en null)
    console.log('🏪 [DELETE] Actualizando tiendas...');
    const { error: tiendasError } = await supabaseAdmin
      .from('tienda')
      .update({ organizacion_id: null })
      .eq('organizacion_id', organizacionId);

    if (tiendasError) {
      console.error('❌ Error al actualizar tiendas:', tiendasError);
    } else {
      console.log('✅ Tiendas actualizadas');
    }

    // 5. Finalmente, eliminar la organización
    console.log('🏢 [DELETE] Eliminando organización...');
    const { data, error: orgError } = await supabaseAdmin
      .from('organizacion')
      .delete()
      .eq('id', organizacionId)
      .select();

    if (orgError) {
      console.error('❌ Error al eliminar organización:', orgError);
      throw new Error(orgError.message || 'Error al eliminar organización');
    }

    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Organización no encontrada',
        message: `No existe una organización con ID ${organizacionId}`
      });
    }

    console.log('✅ [DELETE] Organización eliminada exitosamente');

    // Invalidar cache de organizaciones después de eliminar
    invalidateOrganizacionesCache();

    // ✅ Invalidar cache de imágenes de la organización eliminada
    try {
      const imagesToInvalidate = [];
      if (orgData?.logo_url) imagesToInvalidate.push(orgData.logo_url);
      if (orgData?.banner_url) imagesToInvalidate.push(orgData.banner_url);
      
      if (imagesToInvalidate.length > 0) {
        invalidateImages(imagesToInvalidate);
        console.log(`✅ [CACHE INVALIDATE] ${imagesToInvalidate.length} imágenes de organización invalidadas`);
      }
    } catch (error) {
      console.warn('[ORGANIZACIONES DELETE] Advertencia invalidando imágenes:', error.message);
    }

    // Respuesta exitosa
    return res.status(200).json({
      success: true,
      message: 'Organización eliminada exitosamente',
      data: {
        id: organizacionId,
        nombre: data[0].nombre
      },
      metadata: {
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ [DELETE] Error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al eliminar organización',
      message: 'No fue posible eliminar la organización',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
