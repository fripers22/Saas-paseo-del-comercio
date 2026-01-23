/**
 * =========================================
 * API ROUTE: GET TIENDAS DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para obtener las tiendas de una organización
 * desde la base de datos de Supabase.
 *
 * @route GET /api/organizaciones/[id]/tiendas
 * @param {string} id - ID numérico de la organización
 * @param {number} page - Número de página (opcional, default: 1)
 * @param {number} limit - Límite por página (opcional, default: 12)
 * @returns {Object} Tiendas en formato frontend con paginación
 */

import { supabaseAdmin } from "../../../../../backend/supabase/config/supabase.client.config.js";
import { getImagenesByTienda } from "../../../../../backend/supabase/models/imagenes/ImagenTienda.model.js";

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  // Solo permitir método GET
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      error: "Método no permitido",
      message: "Solo se permite GET",
    });
  }

  try {
    const { id } = req.query;
    const { page = 1, limit = 12 } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: "ID de organización requerido",
        message: "Se requiere el ID de la organización",
      });
    }

    // Validar parámetros
    const organizacionId = parseInt(id, 10);
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);

    if (isNaN(organizacionId)) {
      return res.status(400).json({
        success: false,
        error: "ID inválido",
        message: "El ID de organización debe ser un número",
      });
    }

    if (isNaN(pageNumber) || pageNumber < 1) {
      return res.status(400).json({
        success: false,
        error: "Página inválida",
        message: "La página debe ser un número mayor a 0",
      });
    }

    if (isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      return res.status(400).json({
        success: false,
        error: "Límite inválido",
        message: "El límite debe ser un número entre 1 y 100",
      });
    }

    console.log(
      `🔍 Buscando tiendas para organización ID: ${organizacionId}, página: ${pageNumber}, límite: ${limitNumber}`,
    );

    // Calcular offset para paginación
    const offset = (pageNumber - 1) * limitNumber;

    // 1. Obtener tiendas de la organización con paginación
    // 1. Obtener tiendas de la organización con paginación
    const {
      data: tiendas,
      error: tiendasError,
      count,
    } = await supabaseAdmin
      .from("tienda")
      .select("*", { count: "exact" })
      .eq("organizacion_id", organizacionId)
      .range(offset, offset + limitNumber - 1)
      .order("fecha_creacion", { ascending: false });

    console.log("📊 Respuesta de Supabase - Tiendas:", {
      tieneDatos: !!tiendas,
      esArray: Array.isArray(tiendas),
      cantidad: tiendas ? tiendas.length : 0,
      count,
      error: tiendasError,
      organizacionId,
      timestamp: new Date().toISOString(),
    });

    // Log columnas disponibles si hay datos
    if (tiendas && tiendas.length > 0) {
      console.log(
        "📋 Columnas disponibles en tienda:",
        Object.keys(tiendas[0]),
      );
    }

    if (tiendasError) {
      console.error("❌ Error detallado al obtener tiendas:", {
        error: tiendasError,
        organizacionId,
        page: pageNumber,
        limit: limitNumber,
        offset,
        timestamp: new Date().toISOString(),
      });
      return res.status(500).json({
        success: false,
        error: "Error al obtener tiendas",
        message: "No se pudieron obtener las tiendas de la organización",
      });
    }

    // 2. Transformar tiendas al formato del frontend (async)
    const tiendasTransformadas = await Promise.all(
      (tiendas || []).map(transformarTiendaParaFrontend),
    );

    console.log(
      `✅ Tiendas transformadas: ${tiendasTransformadas.length} tiendas`,
    );

    // 3. Calcular información de paginación
    const total = count || 0;
    const totalPages = Math.ceil(total / limitNumber);
    const hasMore = pageNumber < totalPages;

    // 4. Respuesta exitosa
    return res.status(200).json({
      success: true,
      data: tiendasTransformadas,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: totalPages,
        hasMore: hasMore,
      },
      message: "Tiendas obtenidas exitosamente",
      metadata: {
        organizacionId: organizacionId,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error en /api/organizaciones/[id]/tiendas:", error);

    return res.status(500).json({
      success: false,
      error: error.message || "Error interno del servidor",
      message: "Error al procesar la solicitud",
    });
  }
}

/**
 * Transforma los datos de una tienda de la base de datos al formato esperado por el frontend
 * @param {Object} tienda - Datos de la tienda desde DB
 * @returns {Promise<Object>} Tienda en formato frontend
 */
async function transformarTiendaParaFrontend(tienda) {
  // Validar que tienda no sea null/undefined
  if (!tienda) {
    console.warn("⚠️ Tienda es null/undefined en transformación");
    return {
      id: "0",
      name: "Tienda no disponible",
      description: "Información no disponible",
      category: "General",
      farefaImage: "/assets/facades/fachada_tienda_mobile.png",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png",
      brandIcon: "/assets/brand-icons/nike.png",
      showBrandIcon: true,
      slug: "tienda-no-disponible",
      isActive: false,
      rating: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      email: "no-disponible@tienda.com",
      phone: "",
      address: "",
      views: 0,
      followers: 0,
      organizacionId: "0",
      anfitrionId: "0",
    };
  }

  try {
    // Obtener imágenes de la tienda desde la base de datos
    const imagenes = await getImagenesByTienda(tienda.id);

    // Filtrar imágenes activas
    const imagenesActivas = imagenes.filter((img) => img.activa === true);

    // Buscar imagen de tipo logo activa
    const imagenLogo =
      imagenesActivas.find((img) => img.tipo_imagen === "logo") ||
      imagenesActivas[0] ||
      imagenes[0]; // fallback a cualquier imagen

    // URL del logo real o default
    const logoUrl = imagenLogo?.url_imagen || "/assets/brand-icons/nike.png";
    const brandIcon = imagenLogo?.url_imagen || "/assets/brand-icons/nike.png";

    console.log(`📸 Tienda ${tienda.id}:`, {
      totalImagenes: imagenes.length,
      activas: imagenesActivas.length,
      logoSeleccionado: imagenLogo?.url_imagen,
      brandIcon,
    });

    // Mapear categorías si es necesario
    const categoriaMap = {
      ROPA: "Ropa",
      CALZADO: "Calzado",
      ACCESORIOS: "Accesorios",
      TECNOLOGIA: "Tecnología",
      HOGAR: "Hogar",
      ALIMENTOS: "Alimentos",
      BELLEZA: "Belleza",
      DEPORTES: "Deportes",
      JUGUETES: "Juguetes",
      LIBROS: "Libros",
      OTROS: "Otros",
      GENERAL: "General",
    };

    return {
      id: tienda.id.toString(),
      name: tienda.nombre_tienda || "Tienda sin nombre",
      description: tienda.descripcion || "Descripción no disponible",
      category: categoriaMap[tienda.categoria] || tienda.categoria || "General",
      farefaImage:
        tienda.imagen_fachada || "/assets/facades/fachada_tienda_mobile.png",
      logo: logoUrl,
      brandIcon: brandIcon,
      showBrandIcon: true,
      // Campos adicionales para compatibilidad
      slug:
        tienda.nombre_tienda?.toLowerCase().replace(/\s+/g, "-") ||
        `tienda-${tienda.id}`,
      isActive: tienda.activa !== false,
      rating: tienda.calificacion || 4.5,
      createdAt: tienda.fecha_creacion,
      updatedAt: tienda.fecha_creacion,
      // Información de contacto
      email: tienda.email_contacto || "contacto@tienda.com",
      phone: tienda.telefono_contacto || "",
      address: tienda.direccion || "",
      // Estadísticas
      views: tienda.vistas || 0,
      followers: tienda.seguidores || 0,
      // Relaciones
      organizacionId: tienda.organizacion_id?.toString() || "",
      anfitrionId: tienda.id_propietario?.toString() || "",
      imagenes: imagenes, // Para debugging
    };
  } catch (error) {
    console.error(
      `❌ Error al obtener imágenes para tienda ${tienda.id}:`,
      error,
    );
    // Fallback a datos mock
    return {
      id: tienda.id.toString(),
      name: tienda.nombre_tienda || "Tienda sin nombre",
      description: tienda.descripcion || "Descripción no disponible",
      category: "General",
      farefaImage: "/assets/facades/fachada_tienda_mobile.png",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png",
      brandIcon: "/assets/brand-icons/nike.png",
      showBrandIcon: true,
      slug:
        tienda.nombre_tienda?.toLowerCase().replace(/\s+/g, "-") ||
        `tienda-${tienda.id}`,
      isActive: tienda.activa !== false,
      rating: tienda.calificacion || 4.5,
      createdAt: tienda.fecha_creacion,
      updatedAt: tienda.fecha_creacion,
      email: tienda.email_contacto || "contacto@tienda.com",
      phone: tienda.telefono_contacto || "",
      address: tienda.direccion || "",
      views: tienda.vistas || 0,
      followers: tienda.seguidores || 0,
      organizacionId: tienda.organizacion_id?.toString() || "",
      anfitrionId: tienda.id_propietario?.toString() || "",
    };
  }
}
