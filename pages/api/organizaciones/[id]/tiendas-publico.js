/**
 * =========================================
 * API ROUTE: /api/organizaciones/[id]/tiendas-publico
 * =========================================
 * 
 * Obtiene las tiendas de los miembros activos de una organización (PÚBLICO)
 * Versión pública de tiendas-miembros sin requierir autenticación
 * Retorna tiendas con transformación completa incluyendo imágenes
 * 
 * @method GET
 * @param {string} id - ID de la organización
 * @returns {Array} Lista de tiendas con estructura completa
 */

import { getOrganizationMemberStoresPublicApiUseCase } from '../../../../src/features/organization/application/use-cases/get-organization-member-stores-public-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await getOrganizationMemberStoresPublicApiUseCase(req.method, req.query);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/tiendas-publico] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
