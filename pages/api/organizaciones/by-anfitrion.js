/**
 * GET /api/organizaciones/by-anfitrion?anfitrion_id={id}
 * Verifica si un usuario es propietario de alguna organización
 */

import { getOrganizationByHostApiUseCase } from '../../../src/features/organization/application/use-cases/get-organization-by-host-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await getOrganizationByHostApiUseCase(req.method, req.query);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/by-anfitrion] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'No fue posible procesar la solicitud'
    });
  }
}
