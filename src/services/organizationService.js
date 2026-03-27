/**
 * =========================================
 * SERVICIO FRONTEND: ORGANIZACIÓN
 * =========================================
 *
 * Servicio para consumir la API de organizaciones desde el frontend.
 * Reemplaza los datos mockeados por llamadas reales a la API.
 *
 * @module src/services/organizationService
 * @description Servicio para obtener organizaciones y tiendas desde la API
 * @author Comercio en Santander
 * @created 2026-01-15
 */

// =========================================
// CONFIGURACIÓN
// =========================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

// =========================================
// FUNCIONES DE CONSUMO DE API
// =========================================

/**
 * Obtener una organización por ID o slug
 * @param {string|number} organizationId - ID o slug de la organización
 * @returns {Promise<Object>} Organización en formato frontend
 */
export async function fetchOrganization(organizationId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/organizaciones/${organizationId}`,
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("❌ Error en fetchOrganization - respuesta no OK:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
        organizationId,
      });
      const error = new Error(
        errorData.message || `Error ${response.status}: ${response.statusText}`,
      );
      error.statusCode = response.status;
      error.organizationId = organizationId;
      throw error;
    }

    const data = await response.json();

    if (!data.success) {
      console.error("❌ Error en fetchOrganization - success false:", {
        data,
        organizationId,
        statusCode: data.message?.toLowerCase().includes("no encontrad")
          ? 404
          : undefined,
      });
      const error = new Error(
        data.message || "Error al obtener la organización",
      );
      // Si la API devuelve un mensaje de "no encontrado", asignar código 404
      // Búsqueda más flexible para errores 404 en español
      if (
        data.message &&
        (data.message.toLowerCase().includes("no encontrad") ||
          data.message.toLowerCase().includes("no se encontr") ||
          data.message.toLowerCase().includes("not found") ||
          data.message.toLowerCase().includes("404"))
      ) {
        error.statusCode = 404;
      }
      error.organizationId = organizationId;
      error.apiResponse = data;
      throw error;
    }

    return data.data;
  } catch (error) {
    console.error("❌ Error en fetchOrganization:", {
      message: error.message,
      statusCode: error.statusCode,
      organizationId: error.organizationId || organizationId,
      stack: error.stack,
    });

    // Si es un error 404, NO usar datos mockeados - redirigir a página 404
    if (error.statusCode === 404) {
      console.warn(
        `⚠️ Organización ${organizationId} no encontrada (404), no usando datos mockeados - redirigiendo a 404`,
      );
      throw error;
    }

    // Fallback a datos mockeados solo para otros errores en desarrollo
    if (process.env.NODE_ENV === "development") {
      console.warn("⚠️ Usando datos mockeados como fallback para error no-404");
      return getMockOrganization(organizationId);
    }

    throw error;
  }
}

/**
 * Obtener tiendas de una organización
 * @param {string|number} organizationId - ID o slug de la organización
 * @param {Object} options - Opciones de paginación
 * @param {number} options.page - Número de página (default: 1)
 * @param {number} options.limit - Límite por página (default: 12)
 * @returns {Promise<Array>} Array de tiendas en formato frontend
 */
export async function fetchOrganizationStores(organizationId, options = {}) {
  try {
    const { page = 1, limit = 12 } = options;
    let url = `${API_BASE_URL}/api/organizaciones/${organizationId}/tiendas`;
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("limit", limit);
    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `Error ${response.status}: ${response.statusText}`,
      );
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Error al obtener las tiendas");
    }

    return {
      stores: data.data,
      pagination: data.pagination,
    };
  } catch (error) {
    // Fallback a datos mockeados si la API falla
    if (process.env.NODE_ENV === "development") {
      return {
        stores: getMockStores(organizationId),
        pagination: {
          page: 1,
          limit: 12,
          total: 12,
          hasMore: false,
        },
      };
    }

    throw error;
  }
}

/**
 * Obtener todas las organizaciones
 * @param {Object} options - Opciones de filtrado
 * @param {string} options.tipo - Tipo de organización a filtrar
 * @param {number} options.limit - Límite de resultados
 * @returns {Promise<Array>} Array de organizaciones
 */
export async function fetchAllOrganizations(options = {}) {
  try {
    const { tipo, limit } = options;
    let url = `${API_BASE_URL}/api/organizaciones`;
    const params = new URLSearchParams();
    if (tipo) params.append("tipo", tipo);
    if (limit) params.append("limit", limit);
    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `Error ${response.status}: ${response.statusText}`,
      );
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Error al obtener las organizaciones");
    }

    return data.data;
  } catch (error) {
    // Fallback a datos mockeados si la API falla
    if (process.env.NODE_ENV === "development") {
      return getMockAllOrganizations();
    }

    throw error;
  }
}

/**
 * Buscar organizaciones por término
 * @param {string} term - Término de búsqueda
 * @returns {Promise<Array>} Array de organizaciones que coinciden
 */
export async function searchOrganizations(term) {
  try {
    if (!term || term.trim().length < 2) {
      return [];
    }

    let url = `${API_BASE_URL}/api/organizaciones/search`;
    const params = new URLSearchParams();
    params.append("q", term.trim());
    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `Error ${response.status}: ${response.statusText}`,
      );
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Error al buscar organizaciones");
    }

    return data.data;
  } catch (error) {
    return [];
  }
}

// =========================================
// FUNCIONES DE FALLBACK (MOCK)
// =========================================

/**
 * Obtener organización mockeada (fallback)
 * @param {string} organizationId - ID de la organización
 * @returns {Promise<Object>} Organización mockeada
 */
function getMockOrganization(organizationId) {
  // Importar dinámicamente para evitar dependencia circular
  const mockData = require("../shared/data/organizaciones").MOCK_ORGANIZATIONS;

  const org = mockData[organizationId];

  if (!org) {
    throw new Error(
      `Organización ${organizationId} no encontrada en datos mockeados`,
    );
  }

  return Promise.resolve(org);
}

/**
 * Obtener tiendas mockeadas (fallback)
 * @param {string} organizationId - ID de la organización
 * @returns {Promise<Array>} Array de tiendas mockeadas
 */
function getMockStores(organizationId) {
  // Importar dinámicamente para evitar dependencia circular
  const mockData = require("../shared/data/organizaciones").MOCK_STORES;

  const stores = mockData[organizationId] || [];

  return Promise.resolve(stores);
}

/**
 * Obtener todas las organizaciones mockeadas (fallback)
 * @returns {Promise<Array>} Array de organizaciones mockeadas
 */
function getMockAllOrganizations() {
  // Importar dinámicamente para evitar dependencia circular
  const mockData = require("../shared/data/organizaciones").MOCK_ORGANIZATIONS;

  const organizations = Object.values(mockData);

  return Promise.resolve(organizations);
}

// =========================================
// UTILIDADES
// =========================================

/**
 * Verificar si la API está disponible
 * @returns {Promise<boolean>} True si la API responde correctamente
 */
export async function checkApiHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return response.ok;
  } catch (error) {
    return false;
  }
}

/**
 * Obtener estadísticas de uso
 * @returns {Object} Estadísticas del servicio
 */
export function getServiceStats() {
  return {
    service: "organizationService",
    version: "1.0.0",
    apiBaseUrl: API_BASE_URL,
    environment: process.env.NODE_ENV,
    features: [
      "fetchOrganization",
      "fetchOrganizationStores",
      "fetchAllOrganizations",
      "searchOrganizations",
    ],
  };
}

// =========================================
// FUNCIONES PARA GESTIÓN DE ORGANIZACIONES (DASHBOARD)
// =========================================

/**
 * Obtiene la tienda de un usuario específico
 * @param {string} userId - ID del usuario/propietario
 * @returns {Promise<Object|null>} Datos de la tienda o null si no existe
 */
export async function getUserStore(userId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/tiendas?id_propietario=${userId}`
    );
    
    if (!response.ok) {
      throw new Error(`Error al obtener tienda: ${response.status}`);
    }
    
    const data = await response.json();
    // El endpoint devuelve: { success: true, stores: [...] }
    if (data.success && data.stores && data.stores.length > 0) {
      return data.stores[0];
    }
    return null;
  } catch (error) {
    throw error;
  }
}

/**
 * Obtiene los miembros de una organización
 * @param {string} organizacionId - ID de la organización
 * @returns {Promise<Array>} Lista de miembros
 */
export async function getOrganizationMembers(organizacionId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/organizaciones/${organizacionId}/miembros`
    );
    
    if (!response.ok) {
      throw new Error(`Error al obtener miembros: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    throw error;
  }
}

/**
 * Obtiene el logo de una organización
 * @param {string} organizacionId - ID de la organización
 * @returns {Promise<Object>} Respuesta con formato {success, data}
 */
export async function getOrganizationLogo(organizacionId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/organizaciones/${organizacionId}/imagenes`
    );
    
    if (!response.ok) {
      throw new Error(`Error al obtener logo: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    throw error;
  }
}

/**
 * Obtiene las tiendas de los miembros activos de una organización
 * @param {string} organizacionId - ID de la organización
 * @returns {Promise<Array>} Lista de tiendas con información del propietario
 */
export async function getMemberStores(organizacionId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/organizaciones/${organizacionId}/tiendas-miembros`
    );
    
    if (!response.ok) {
      throw new Error(`Error al obtener tiendas de miembros: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    throw error;
  }
}

/**
 * Obtiene las tiendas de los miembros activos de una organización (PÚBLICO)
 * Versión pública sin requierir autenticación
 * @param {string} organizacionId - ID de la organización
 * @returns {Promise<Array>} Lista de tiendas con información del propietario
 */
export async function getMemberStoresPublic(organizacionId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/organizaciones/${organizacionId}/tiendas-publico`
    );
    
    if (!response.ok) {
      throw new Error(`Error al obtener tiendas de miembros: ${response.status}`);
    }
    
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('❌ Error en getMemberStoresPublic:', error);
    throw error;
  }
}

/**
 * Elimina un miembro de la organización
 * @param {string} organizacionId - ID de la organización
 * @param {string} memberId - ID del miembro a eliminar
 * @returns {Promise<Object>} Resultado de la operación
 */
export async function removeMemberFromOrganization(organizacionId, memberId) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/organizaciones/${organizacionId}/miembros/${memberId}`,
      { method: 'DELETE' }
    );
    
    if (!response.ok) {
      throw new Error(`Error al eliminar miembro: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    throw error;
  }
}

/**
 * Carga completa de datos de organización para el dashboard
 * Incluye: organización, miembros, logo y tiendas de miembros
 * @param {string} userId - ID del usuario propietario
 * @returns {Promise<Object>} Objeto con {organization, members, logoUrl, stores} o null
 */
export async function loadCompleteOrganizationData(userId) {
  try {
    // PASO 1: Obtener la tienda del usuario
    const tienda = await getUserStore(userId);
    
    if (!tienda) {
      return null;
    }

    const organizacionId = tienda.organizacion_id;
    const idPropietario = tienda.id_propietario;

    if (!organizacionId) {
      return null;
    }

    // PASO 2: Obtener la organización
    const orgResponse = await fetch(
      `${API_BASE_URL}/api/organizaciones/${organizacionId}?id_propietario=${idPropietario}`
    );
    const orgResult = await orgResponse.json();
    
    if (!orgResult.success || !orgResult.data) {
      return null;
    }

    const organization = orgResult.data;

    // PASO 3: Cargar miembros, logo y tiendas en paralelo
    const [membersResult, logoResult, storesResult] = await Promise.all([
      getOrganizationMembers(organization.id),
      getOrganizationLogo(organization.id),
      getMemberStores(organization.id)
    ]);

    // Procesar resultados
    const members = (membersResult.success && membersResult.data) ? membersResult.data : [];
    
    let logoUrl = null;
    if (logoResult.success && logoResult.data) {
      const logo = logoResult.data.find(img => img.tipo_imagen === 'logo');
      if (logo) {
        logoUrl = logo.url_imagen;
      }
    }

    const stores = (storesResult.success && storesResult.data) ? storesResult.data : [];

    return {
      organization,
      members,
      logoUrl,
      stores
    };
  } catch (error) {
    throw error;
  }
}

// =========================================
// EXPORTACIÓN
// =========================================

export default {
  fetchOrganization,
  fetchOrganizationStores,
  fetchAllOrganizations,
  searchOrganizations,
  checkApiHealth,
  getServiceStats,
  getUserStore,
  getOrganizationMembers,
  getOrganizationLogo,
  getMemberStores,
  getMemberStoresPublic,
  removeMemberFromOrganization,
  loadCompleteOrganizationData,
};
