/**
 * GET /api/organizaciones/miembros/by-usuario?clerk_id={clerkId}
 * Obtiene todas las membresías de un usuario específico usando su Clerk ID
 */

import { getOrganizationMembershipsByUserApiUseCase } from '../../../../src/features/organization/application/use-cases/get-organization-memberships-by-user-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await getOrganizationMembershipsByUserApiUseCase(req.method, req.query);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/miembros/by-usuario] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: 'No fue posible procesar la solicitud'
    });
  }
}
