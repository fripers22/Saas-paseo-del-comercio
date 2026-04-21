/**
 * =========================================
 * API ROUTE: GET TIPOS DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para obtener los tipos de organización disponibles
 * desde el enum de la base de datos.
 *
 * @route GET /api/organizaciones/tipos
 * @returns {Object} Lista de tipos con su clave y etiqueta
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import { getOrganizationTypesApiUseCase } from '../../../src/features/organization/application/use-cases/get-organization-types-api.use-case.js';

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  try {
    const result = await getOrganizationTypesApiUseCase(req.method);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/tipos] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
