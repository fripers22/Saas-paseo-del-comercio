/**
 * =========================================
 * API ROUTE: BUSCAR ORGANIZACIONES
 * =========================================
 *
 * Endpoint para buscar organizaciones por término
 * desde la base de datos de Supabase.
 *
 * @route GET /api/organizaciones/search
 * @param {string} q - Término de búsqueda (mínimo 2 caracteres)
 * @param {string} tipo - Filtrar por tipo de organización (opcional)
 * @param {number} limit - Límite de resultados (opcional, default: 10)
 * @returns {Object} Lista de organizaciones que coinciden con la búsqueda
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { searchOrganizationsApiUseCase } from '../../../src/features/organization/application/use-cases/search-organizations-api.use-case.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  try {
    const result = await searchOrganizationsApiUseCase(req.method, req.query);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/search] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
