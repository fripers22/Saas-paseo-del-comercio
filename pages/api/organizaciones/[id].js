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

import { handleOrganizationByIdApiUseCase } from '../../../src/features/organization/application/use-cases/handle-organization-by-id-api.use-case.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  try {
    const result = await handleOrganizationByIdApiUseCase(req.method, req.query, req.body);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
