/**
 * =========================================
 * API ROUTE: GET TODAS LAS ORGANIZACIONES
 * =========================================
 *
 * Endpoint para obtener todas las organizaciones con sus imágenes
 * desde la base de datos de Supabase.
 *
 * @route GET /api/organizaciones
 * @param {string} tipo - Filtrar por tipo de organización (opcional)
 * @param {number} limit - Límite de resultados (opcional, default: 20)
 * @returns {Object} Lista de organizaciones en formato frontend
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { handleOrganizationsApiUseCase } from '../../../src/features/organization/application/use-cases/handle-organizations-api.use-case.js';

/**
 * Handler principal de la API
 * @param {Object} req - Request de Next.js
 * @param {Object} res - Response de Next.js
 */
export default async function handler(req, res) {
  try {
    const result = await handleOrganizationsApiUseCase(req.method, req.query, req.body);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
