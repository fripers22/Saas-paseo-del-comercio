/**
 * =========================================
 * SERVICIO: ORGANIZACIÓN
 * =========================================
 *
 * Servicios de negocio para la gestión de organizaciones
 * y sus imágenes asociadas. Transforma datos de la base de datos
 * al formato esperado por el frontend de organizaciones.
 *
 * @module backend/services/organizacion/organizacion.service
 * @description Lógica de negocio para organizaciones con imágenes
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import * as OrganizacionModel from "../../models/organizacion/Organizacion.model.js";
import * as ImagenOrganizacionModel from "../../models/organizacion/ImagenOrganizacion.model.js";
import * as StoreModel from "../../models/tienda/Store.model.js";
import { getImagenesByTienda } from "../../models/imagenes/ImagenTienda.model.js";

// Forzar recompilación de Turbopack - fix export getByTienda
// =========================================
// CONSTANTES Y CONFIGURACIÓN
// =========================================

/**
 * Tipos de imagen que se mapean al frontend
 */
const IMAGEN_TIPOS_FRONTEND = {
  BANNER: "banner",
  LOGO: "logo",
};

/**
 * URLs de imágenes por defecto para fallback
 */
const DEFAULT_IMAGES = {
  BANNER: "/assets/backgrounds/default-banner.jpg",
  LOGO: "/assets/StoreLogos/default-logo.svg",
};

/**
 * Redes sociales por defecto (mock hasta que se implemente tabla)
 */
const DEFAULT_SOCIAL_MEDIA = [
  {
    id: 1,
    name: "Facebook",
    url: "https://facebook.com",
    icon: "facebook",
    color: "#1877F2",
    handle: "@organizacion",
  },
  {
    id: 2,
    name: "Instagram",
    url: "https://instagram.com",
    icon: "instagram",
    color: "#E4405F",
    handle: "@organizacion",
  },
  {
    id: 3,
    name: "WhatsApp",
    url: "https://wa.me",
    icon: "whatsapp",
    color: "#25D366",
    handle: "+57 XXX XXX XXXX",
  },
];

// =========================================
// FUNCIONES DE TRANSFORMACIÓN
// =========================================

/**
 * Transforma una organización de la base de datos al formato del frontend
 * @param {Object} organizacionDB - Organización desde la base de datos
 * @param {Array} imagenesDB - Imágenes de la organización
 * @returns {Object} Organización en formato frontend
 */
function transformarOrganizacionParaFrontend(organizacionDB, imagenesDB) {
  if (!organizacionDB) return null;

  console.log('🔄 [transformarOrganizacionParaFrontend] Iniciando transformación para:', organizacionDB.nombre);
  console.log('📸 [transformarOrganizacionParaFrontend] Imágenes recibidas:', {
    cantidad: imagenesDB?.length || 0,
    imagenesDB: imagenesDB?.map(img => ({
      tipo: img.tipo_imagen,
      url_imagen: img.url_imagen?.substring(0, 80),
      url_thumb: img.url_thumb ? 'SÍ' : 'NO',
      url_medium: img.url_medium ? 'SÍ' : 'NO',
      url_large: img.url_large ? 'SÍ' : 'NO'
    }))
  });

  // Filtrar y obtener imágenes específicas
  const imagenesFiltradas = imagenesDB || [];
  const logo = imagenesFiltradas.find(
    (img) => img.tipo_imagen === IMAGEN_TIPOS_FRONTEND.LOGO,
  );
  const banner = imagenesFiltradas.find(
    (img) => img.tipo_imagen === IMAGEN_TIPOS_FRONTEND.BANNER,
  );
  
  console.log('🏷️ [transformarOrganizacionParaFrontend] Logo encontrado:', logo ? 'SÍ' : 'NO');
  if (logo) {
    console.log('   Logo URLs:', {
      url_imagen: logo.url_imagen?.substring(0, 80),
      url_thumb: logo.url_thumb?.substring(0, 80) || 'NULL',
      url_medium: logo.url_medium?.substring(0, 80) || 'NULL',
      url_large: logo.url_large?.substring(0, 80) || 'NULL'
    });
  }

  // 🆕 Preparar objeto de logo con todas las variantes
  const logoObject = logo ? {
    url_imagen: logo.url_imagen || DEFAULT_IMAGES.LOGO,
    url_thumb: logo.url_thumb || null,
    url_medium: logo.url_medium || null,
    url_large: logo.url_large || null,
    variantes: logo.variantes || null,
    alt: logo.alt || `Logo de ${organizacionDB.nombre || "organización"}`
  } : null;
  
  console.log('📦 [transformarOrganizacionParaFrontend] logoObject construido:', logoObject ? {
    url_imagen: logoObject.url_imagen?.substring(0, 80),
    url_thumb: logoObject.url_thumb?.substring(0, 80) || 'NULL',
    url_medium: logoObject.url_medium?.substring(0, 80) || 'NULL',
    url_large: logoObject.url_large?.substring(0, 80) || 'NULL',
    tieneVariantes: !!logoObject.variantes
  } : 'NULL');

  // 🆕 Preparar objeto de banner con todas las variantes
  const bannerObject = banner ? {
    url_imagen: banner.url_imagen || DEFAULT_IMAGES.BANNER,
    url_thumb: banner.url_thumb || null,
    url_medium: banner.url_medium || null,
    url_large: banner.url_large || null,
    variantes: banner.variantes || null,
    alt: banner.alt || `Banner de ${organizacionDB.nombre || "organización"}`
  } : null;

  const resultado = {
    id: organizacionDB.id.toString(), // Convertir bigint a string
    name: organizacionDB.nombre || "Organización sin nombre",
    description: organizacionDB.descripcion || "Sin descripción disponible",
    // 🆕 URLs simples para compatibilidad
    bannerImage: bannerObject?.url_imagen || DEFAULT_IMAGES.BANNER,
    logoImage: logoObject?.url_imagen || DEFAULT_IMAGES.LOGO,
    // 🆕 Objetos completos con variantes para optimización
    bannerData: bannerObject,
    logoData: logoObject,
    socialMedia: DEFAULT_SOCIAL_MEDIA, // Mock por ahora
    metadata: {
      tipo: organizacionDB.tipo,
      emailAnfitrion: organizacionDB.email_anfitrion,
      fechaCreacion: organizacionDB.created_at,
      anfitrionId: organizacionDB.anfitrion_id,
    },
  };
  
  console.log('✅ [transformarOrganizacionParaFrontend] Resultado final:', {
    id: resultado.id,
    name: resultado.name,
    tieneLogoData: !!resultado.logoData,
    tieneBannerData: !!resultado.bannerData
  });
  
  return resultado;
}

/**
 * Transforma una tienda de la base de datos al formato del frontend
 * @param {Object} tiendaDB - Tienda desde la base de datos
 * @returns {Promise<Object>} Tienda en formato frontend
 */
async function transformarTiendaParaFrontend(tiendaDB) {
  if (!tiendaDB) return null;

  try {
    // Obtener imágenes de la tienda desde la base de datos
    const imagenes = await getImagenesByTienda(tiendaDB.id);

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

    console.log(`📸 Tienda ${tiendaDB.id}:`, {
      totalImagenes: imagenes.length,
      activas: imagenesActivas.length,
      logoSeleccionado: imagenLogo?.url_imagen,
      brandIcon,
    });

    return {
      id: tiendaDB.id.toString(),
      name: tiendaDB.nombre_tienda || "Tienda sin nombre",
      farefaImage: "/assets/facades/fachada_tienda_mobile.png",
      logo: logoUrl,
      brandIcon: brandIcon,
      category: "General", // TODO: Obtener categoría real
      description: tiendaDB.descripcion || "Sin descripción disponible",
      showBrandIcon: true,
      imagenes: imagenes, // Para debugging
    };
  } catch (error) {
    console.error(
      `❌ Error al obtener imágenes para tienda ${tiendaDB.id}:`,
      error,
    );
    // Fallback a datos mock
    return {
      id: tiendaDB.id.toString(),
      name: tiendaDB.nombre_tienda || "Tienda sin nombre",
      farefaImage: "/assets/facades/fachada_tienda_mobile.png",
      logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png",
      brandIcon: "/assets/brand-icons/nike.png",
      category: "General",
      description: tiendaDB.descripcion || "Sin descripción disponible",
      showBrandIcon: true,
    };
  }
}

// =========================================
// SERVICIOS DE CONSULTA
// =========================================

/**
 * Obtener una organización completa con sus imágenes
 * @param {number|string} organizacionId - ID de la organización
 * @returns {Promise<Object>} Organización en formato frontend
 */
export async function getOrganizacionCompleta(organizacionId) {
  try {
    // Convertir string a number si es necesario
    const id =
      typeof organizacionId === "string"
        ? parseInt(organizacionId, 10)
        : organizacionId;

    if (isNaN(id)) {
      throw new Error(`ID de organización inválido: ${organizacionId}`);
    }

    // 1. Obtener organización desde la base de datos
    const organizacionDB = await OrganizacionModel.getOrganizacionById(id);

    if (!organizacionDB) {
      throw new Error(`Organización con ID ${id} no encontrada`);
    }

    // 2. Obtener imágenes de la organización
    const imagenesDB =
      await ImagenOrganizacionModel.getImagenesByOrganizacion(id);

    // 3. Transformar al formato del frontend
    const organizacionFrontend = transformarOrganizacionParaFrontend(
      organizacionDB,
      imagenesDB,
    );

    return organizacionFrontend;
  } catch (error) {
    console.error("❌ [SERVICE] Error en getOrganizacionCompleta:", error);
    throw error;
  }
}

/**
 * Obtener tiendas de una organización
 * @param {number|string} organizacionId - ID de la organización
 * @param {Object} options - Opciones de paginación y filtrado
 * @returns {Promise<Array>} Array de tiendas en formato frontend
 */
export async function getTiendasByOrganizacion(organizacionId, options = {}) {
  try {
    // Convertir string a number si es necesario
    const id =
      typeof organizacionId === "string"
        ? parseInt(organizacionId, 10)
        : organizacionId;

    if (isNaN(id)) {
      throw new Error(`ID de organización inválido: ${organizacionId}`);
    }

    const { page = 1, limit = 12 } = options;
    const offset = (page - 1) * limit;

    // 1. Obtener tiendas desde la base de datos
    const tiendasDB = await StoreModel.getAllStores({
      organizacion_id: id,
      limit: limit,
      offset: offset,
    });

    // 2. Transformar cada tienda al formato del frontend
    const tiendasFrontend = await Promise.all(
      tiendasDB.map(transformarTiendaParaFrontend),
    );

    return tiendasFrontend;
  } catch (error) {
    console.error("❌ [SERVICE] Error en getTiendasByOrganizacion:", error);
    throw error;
  }
}

/**
 * Obtener todas las organizaciones con sus imágenes principales
 * @param {Object} options - Opciones de filtrado
 * @returns {Promise<Array>} Array de organizaciones en formato frontend
 */
export async function getAllOrganizacionesConImagenes(options = {}) {
  try {
    const { tipo, limit = 20, anfitrion_id } = options;

    // 1. Obtener todas las organizaciones
    const organizacionesDB = await OrganizacionModel.getAllOrganizaciones({
      tipo: tipo,
      limit: limit,
      anfitrion_id: anfitrion_id
    });

    // 2. Para cada organización, obtener sus imágenes
    const organizacionesConImagenes = await Promise.all(
      organizacionesDB.map(async (org) => {
        try {
          const imagenesDB =
            await ImagenOrganizacionModel.getImagenesByOrganizacion(org.id);
          return transformarOrganizacionParaFrontend(org, imagenesDB);
        } catch (error) {
          console.error(
            `⚠️ Error al obtener imágenes para organización ${org.id}:`,
            error,
          );
          return transformarOrganizacionParaFrontend(org, []);
        }
      }),
    );

    return organizacionesConImagenes;
  } catch (error) {
    console.error(
      "❌ [SERVICE] Error en getAllOrganizacionesConImagenes:",
      error,
    );
    throw error;
  }
}

/**
 * Obtener organización por slug/nombre URL-friendly
 * @param {string} slug - Slug de la organización
 * @returns {Promise<Object>} Organización en formato frontend
 */
export async function getOrganizacionBySlug(slug) {
  try {
    // 1. Buscar organización por nombre (approximación)
    const organizacionesDB =
      await OrganizacionModel.getOrganizacionByNombre(slug);

    if (!organizacionesDB || organizacionesDB.length === 0) {
      throw new Error(`Organización con slug "${slug}" no encontrada`);
    }

    // Tomar la primera coincidencia (podría mejorarse con campo slug en DB)
    const organizacionDB = organizacionesDB[0];

    // 2. Obtener imágenes de la organización
    const imagenesDB = await ImagenOrganizacionModel.getImagenesByOrganizacion(
      organizacionDB.id,
    );

    // 3. Transformar al formato del frontend
    const organizacionFrontend = transformarOrganizacionParaFrontend(
      organizacionDB,
      imagenesDB,
    );

    return organizacionFrontend;
  } catch (error) {
    console.error("❌ [SERVICE] Error en getOrganizacionBySlug:", error);
    throw error;
  }
}

/**
 * Obtener estadísticas de una organización
 * @param {number|string} organizacionId - ID de la organización
 * @returns {Promise<Object>} Estadísticas de la organización
 */
export async function getEstadisticasOrganizacion(organizacionId) {
  try {
    const id =
      typeof organizacionId === "string"
        ? parseInt(organizacionId, 10)
        : organizacionId;

    if (isNaN(id)) {
      throw new Error(`ID de organización inválido: ${organizacionId}`);
    }

    // 1. Obtener organización
    const organizacionDB = await OrganizacionModel.getOrganizacionById(id);

    if (!organizacionDB) {
      throw new Error(`Organización con ID ${id} no encontrada`);
    }

    // 2. Obtener número de tiendas
    const tiendasDB = await StoreModel.getAllStores({ organizacion_id: id });
    const totalTiendas = tiendasDB.length;

    // 3. Obtener número de imágenes
    const imagenesDB =
      await ImagenOrganizacionModel.getImagenesByOrganizacion(id);
    const totalImagenes = imagenesDB.length;

    return {
      organizacionId: id,
      nombre: organizacionDB.nombre,
      totalTiendas: totalTiendas,
      totalImagenes: totalImagenes,
      fechaCreacion: organizacionDB.created_at,
      tipo: organizacionDB.tipo,
    };
  } catch (error) {
    console.error("❌ [SERVICE] Error en getEstadisticasOrganizacion:", error);
    throw error;
  }
}

/**
 * Buscar organizaciones por término
 * @param {string} termino - Término de búsqueda
 * @returns {Promise<Array>} Array de organizaciones que coinciden
 */
export async function buscarOrganizaciones(termino) {
  try {
    if (!termino || termino.trim().length < 2) {
      return [];
    }

    // 1. Buscar por nombre
    const organizacionesDB =
      await OrganizacionModel.getOrganizacionByNombre(termino);

    // 2. Para cada organización, obtener imágenes y transformar
    const resultados = await Promise.all(
      organizacionesDB.map(async (org) => {
        try {
          const imagenesDB =
            await ImagenOrganizacionModel.getImagenesByOrganizacion(org.id);
          return transformarOrganizacionParaFrontend(org, imagenesDB);
        } catch (error) {
          console.error(
            `⚠️ Error al obtener imágenes para organización ${org.id}:`,
            error,
          );
          return transformarOrganizacionParaFrontend(org, []);
        }
      }),
    );

    return resultados;
  } catch (error) {
    console.error("❌ [SERVICE] Error en buscarOrganizaciones:", error);
    throw error;
  }
}

// =========================================
// SERVICIOS DE CREACIÓN/ACTUALIZACIÓN
// =========================================

/**
 * Crear nueva organización con imágenes y vincular tiendas del usuario
 * @param {Object} organizacionData - Datos de la organización
 * @param {Array} imagenesData - Datos de las imágenes
 * @returns {Promise<Object>} Organización creada en formato frontend
 */
export async function crearOrganizacionCompleta(
  organizacionData,
  imagenesData = [],
) {
  try {
    // 1. Crear organización en la base de datos
    const organizacionCreada =
      await OrganizacionModel.createOrganizacion(organizacionData);

    // 2. Si hay imágenes, crearlas
    let imagenesCreadas = [];
    if (imagenesData && imagenesData.length > 0) {
      // Añadir organizacion_id a cada imagen
      const imagenesConOrganizacionId = imagenesData.map((imagen) => ({
        ...imagen,
        organizacion_id: organizacionCreada.id,
      }));

      imagenesCreadas =
        await ImagenOrganizacionModel.createImagenesOrganizacion(
          imagenesConOrganizacionId,
        );

      console.log(
        `✅ ${imagenesCreadas.length} imagen(es) creada(s) para la organización`,
      );
    }

    // 3. Vincular automáticamente las tiendas del anfitrión con la organización
    if (organizacionCreada.anfitrion_id) {
      try {
        // Buscar todas las tiendas del anfitrión que NO tienen organización asignada
        const tiendasDelUsuario = await StoreModel.getAllStores({
          id_propietario: organizacionCreada.anfitrion_id,
        });

        // Filtrar solo las que no tienen organización
        const tiendasSinOrganizacion = tiendasDelUsuario.filter(
          (tienda) => !tienda.organizacion_id,
        );

        if (tiendasSinOrganizacion.length > 0) {
          // Actualizar cada tienda para vincularla con la organización
          const vinculacionPromises = tiendasSinOrganizacion.map((tienda) =>
            StoreModel.updateStore(tienda.id, {
              organizacion_id: organizacionCreada.id,
            }),
          );

          await Promise.all(vinculacionPromises);

          console.log(
            `✅ ${tiendasSinOrganizacion.length} tienda(s) vinculada(s) automáticamente a la organización`,
          );
        } else {
          console.log("ℹ️ No hay tiendas sin organización para vincular");
        }
      } catch (errorVinculacion) {
        // No fallar la creación de la organización si falla la vinculación
        console.warn(
          "⚠️ Error al vincular tiendas automáticamente:",
          errorVinculacion,
        );
      }
    }

    // 4. Transformar al formato del frontend
    const organizacionFrontend = transformarOrganizacionParaFrontend(
      organizacionCreada,
      imagenesCreadas,
    );

    return organizacionFrontend;
  } catch (error) {
    console.error("❌ [SERVICE] Error en crearOrganizacionCompleta:", error);
    throw error;
  }
}

/**
 * Actualizar organización y sus imágenes
 * @param {number} organizacionId - ID de la organización
 * @param {Object} organizacionUpdates - Campos a actualizar
 * @param {Array} nuevasImagenes - Nuevas imágenes a agregar
 * @returns {Promise<Object>} Organización actualizada en formato frontend
 */
export async function actualizarOrganizacionCompleta(
  organizacionId,
  organizacionUpdates,
  nuevasImagenes = [],
) {
  try {
    // 1. Actualizar organización
    const organizacionActualizada = await OrganizacionModel.updateOrganizacion(
      organizacionId,
      organizacionUpdates,
    );

    // 2. Si hay nuevas imágenes, crearlas
    let todasImagenes = [];
    if (nuevasImagenes && nuevasImagenes.length > 0) {
      const imagenesConOrganizacionId = nuevasImagenes.map((imagen) => ({
        ...imagen,
        organizacion_id: organizacionId,
      }));

      const imagenesCreadas =
        await ImagenOrganizacionModel.createImagenesOrganizacion(
          imagenesConOrganizacionId,
        );

      // 3. Obtener todas las imágenes (las nuevas + las existentes)
      const imagenesExistentes =
        await ImagenOrganizacionModel.getImagenesByOrganizacion(organizacionId);
      todasImagenes = [...imagenesExistentes, ...imagenesCreadas];
    } else {
      // Solo obtener imágenes existentes
      todasImagenes =
        await ImagenOrganizacionModel.getImagenesByOrganizacion(organizacionId);
    }

    // 4. Transformar al formato del frontend
    const organizacionFrontend = transformarOrganizacionParaFrontend(
      organizacionActualizada,
      todasImagenes,
    );

    return organizacionFrontend;
  } catch (error) {
    console.error(
      "❌ [SERVICE] Error en actualizarOrganizacionCompleta:",
      error,
    );
    throw error;
  }
}

// =========================================
// EXPORTACIÓN
// =========================================

export default {
  getOrganizacionCompleta,
  getTiendasByOrganizacion,
  getAllOrganizacionesConImagenes,
  getOrganizacionBySlug,
  getEstadisticasOrganizacion,
  buscarOrganizaciones,
  crearOrganizacionCompleta,
  actualizarOrganizacionCompleta,

  // Funciones de transformación (para testing)
  _transformarOrganizacionParaFrontend: transformarOrganizacionParaFrontend,
  _transformarTiendaParaFrontend: transformarTiendaParaFrontend,

  // Constantes
  DEFAULT_IMAGES,
  DEFAULT_SOCIAL_MEDIA,
};
