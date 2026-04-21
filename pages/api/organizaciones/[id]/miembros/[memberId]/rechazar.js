/**
 * =========================================
 * API: RECHAZAR INVITACIÓN A ORGANIZACIÓN
 * =========================================
 * 
 * @route PUT /api/organizaciones/[id]/miembros/[memberId]/rechazar
 */

import { rejectOrganizationInvitationApiUseCase } from '../../../../../../src/features/organization/application/use-cases/reject-organization-invitation-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await rejectOrganizationInvitationApiUseCase(req.method, req.query);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/miembros/[memberId]/rechazar] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
