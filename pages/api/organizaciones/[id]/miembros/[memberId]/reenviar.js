/**
 * =========================================
 * API ROUTE: /api/organizaciones/[id]/miembros/[memberId]/reenviar
 * =========================================
 * 
 * Reenvía una invitación a un miembro que la rechazó
 * 
 * @method POST
 * @param {string} id - ID de la organización
 * @param {string} memberId - ID del miembro
 * @returns {Object} Resultado del reenvío
 */

import { getAuth } from '@clerk/nextjs/server';
import { resendOrganizationInvitationApiUseCase } from '../../../../../../src/features/organization/application/use-cases/resend-organization-invitation-api.use-case.js';

export default async function handler(req, res) {
  try {
    const { userId: clerkUserId } = getAuth(req);
    const result = await resendOrganizationInvitationApiUseCase(req.method, req.query, clerkUserId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/miembros/[memberId]/reenviar] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
