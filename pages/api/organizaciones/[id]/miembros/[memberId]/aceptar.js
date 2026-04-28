/**
 * =========================================
 * API: ACEPTAR INVITACIÓN A ORGANIZACIÓN
 * =========================================
 * 
 * @route PUT /api/organizaciones/[id]/miembros/[memberId]/aceptar
 */

import { acceptOrganizationInvitationApiUseCase } from '../../../../../../src/features/organization/application/use-cases/accept-organization-invitation-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await acceptOrganizationInvitationApiUseCase(req.method, req.query);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/miembros/[memberId]/aceptar] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
