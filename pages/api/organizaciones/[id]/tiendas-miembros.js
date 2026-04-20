/**
 * =========================================
 * API ROUTE: /api/organizaciones/[id]/tiendas-miembros
 * =========================================
 * 
 * Obtiene las tiendas de los miembros activos de una organización
 * 
 * @method GET
 * @param {string} id - ID de la organización
 * @returns {Array} Lista de tiendas con nombre, logo e id
 */

import { getAuth } from '@clerk/nextjs/server';
import { getOrganizationMemberStoresPrivateApiUseCase } from '../../../../src/features/organization/application/use-cases/get-organization-member-stores-private-api.use-case.js';

export default async function handler(req, res) {
  try {
    const { userId: clerkUserId } = getAuth(req);
    const result = await getOrganizationMemberStoresPrivateApiUseCase(req.method, req.query, clerkUserId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /organizaciones/[id]/tiendas-miembros] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      message: 'No fue posible procesar la solicitud'
    });
  }
}
