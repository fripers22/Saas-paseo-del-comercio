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
      throw new Error(
        errorData.message || `Error ${response.status}: ${response.statusText}`,
      );
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Error al obtener la organización");
    }

    return data.data;
  } catch (error) {
    console.error("❌ Error en fetchOrganization:", error);

    // Fallback a datos mockeados si la API falla
    if (process.env.NODE_ENV === "development") {
      console.warn("⚠️ Usando datos mockeados como fallback");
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
    console.error("❌ Error en fetchOrganizationStores:", error);

    // Fallback a datos mockeados si la API falla
    if (process.env.NODE_ENV === "development") {
      console.warn("⚠️ Usando datos mockeados como fallback");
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
    console.error("❌ Error en fetchAllOrganizations:", error);

    // Fallback a datos mockeados si la API falla
    if (process.env.NODE_ENV === "development") {
      console.warn("⚠️ Usando datos mockeados como fallback");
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
    console.error("❌ Error en searchOrganizations:", error);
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
    console.warn("⚠️ API no disponible:", error);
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
// EXPORTACIÓN
// =========================================

export default {
  fetchOrganization,
  fetchOrganizationStores,
  fetchAllOrganizations,
  searchOrganizations,
  checkApiHealth,
  getServiceStats,
};
