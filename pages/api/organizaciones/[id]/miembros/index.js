/**
 * =========================================
 * API ROUTE: MIEMBROS DE ORGANIZACIÓN
 * =========================================
 *
 * Endpoint para gestionar miembros de una organización específica
 *
 * @route GET/POST /api/organizaciones/[id]/miembros
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import { getAuth } from '@clerk/nextjs/server';
import { handleOrganizationMembersApiUseCase } from '../../../../../src/features/organization/application/use-cases/handle-organization-members-api.use-case.js';

/**
 * Handler principal de la API
 */
export default async function handler(req, res) {
  const { userId: clerkUserId } = getAuth(req);
  try {
    const result = await handleOrganizationMembersApiUseCase(req.method, req.query, req.body, clerkUserId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/miembros] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
