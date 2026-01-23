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
    default:
      return res.status(405).json({
        success: false,
        error: "Método no permitido",
        message: "Solo se permiten GET y PUT",
      });
  }
}

/**
 * GET - Obtener organización por ID
 */
async function handleGet(req, res) {
  try {
    const { id } = req.query;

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

    console.log(`🔍 Buscando organización ID: ${organizacionId}`);

    // 1. Obtener organización básica
    const { data: organizacion, error: orgError } = await supabaseAdmin
      .from("organizacion")
      .select("*")
      .eq("id", organizacionId)
      .single();

    if (orgError || !organizacion) {
      console.error("❌ Error al obtener organización:", orgError);
      return res.status(404).json({
        success: false,
        error: "Organización no encontrada",
        message: `No se encontró la organización con ID: ${organizacionId}`,
      });
    }

    // 2. Obtener imágenes de la organización
    const { data: imagenes, error: imgError } = await supabaseAdmin
      .from("imagen_organizacion")
      .select("*")
      .eq("organizacion_id", organizacionId);

    if (imgError) {
      console.error("❌ Error al obtener imágenes:", imgError);
    }

    console.log("📸 Imágenes obtenidas de la BD:", {
      organizacionId,
      totalImagenes: imagenes ? imagenes.length : 0,
      imagenes: imagenes || [],
      tieneError: !!imgError,
    });

    // 3. Transformar al formato del frontend
    const organizacionTransformada = transformarParaFrontend(
      organizacion,
      imagenes || [],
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
    console.error("❌ Error en /api/organizaciones/[id]:", error);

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
 * @returns {Object} Organización en formato frontend
 */
function transformarParaFrontend(organizacion, imagenes) {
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

  return {
    id: organizacion.id.toString(),
    name: organizacion.nombre || "Organización sin nombre",
    description: organizacion.descripcion || "Descripción no disponible",
    type: tipoMap[organizacion.tipo] || organizacion.tipo || "Otro",
    banner: banner?.url_imagen || "/assets/backgrounds/default-banner.jpg",
    logo: logo?.url_imagen || "/assets/StoreLogos/default-logo.svg",
    socialMedia: redesSociales,
    email: organizacion.email_anfritrion || "contacto@organizacion.com",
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
