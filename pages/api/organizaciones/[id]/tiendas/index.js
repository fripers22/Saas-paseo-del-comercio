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

import { getOrganizationStoresApiUseCase } from '../../../../../src/features/organization/application/use-cases/get-organization-stores-api.use-case.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  try {
    const result = await getOrganizationStoresApiUseCase(req.method, req.query);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/tiendas] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
