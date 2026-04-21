/**
 * =========================================
 * API ROUTE: MIEMBRO ESPECÍFICO DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para gestionar un miembro específico de una organización
 *
 * @route GET/PUT/DELETE /api/organizaciones/[id]/miembros/[memberId]
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import { handleOrganizationMemberByIdApiUseCase } from '../../../../../src/features/organization/application/use-cases/handle-organization-member-by-id-api.use-case.js';

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  try {
    const result = await handleOrganizationMemberByIdApiUseCase(req.method, req.query, req.body);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/miembros/[memberId]] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
