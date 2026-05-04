/**
 * Endpoint de diagnóstico para verificar identidad del usuario
 * Útil para debuggear problemas local vs producción
 * 
 * @route GET /api/diagnostico/user-identity
 */

import { getAuth } from '@clerk/nextjs/server';
import { resolveUserIdentityUseCase } from '../../../src/features/auth/application/use-cases/resolve-user-identity.use-case.js';
import { getStoresByUserApiUseCase } from '../../../src/features/store/application/use-cases/get-stores-by-user-api.use-case.js';

export default async function handler(req, res) {
  // Solo GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // 1. Verificar autenticación de Clerk
    const { userId: clerkUserId } = getAuth(req);
    
    const diagnostico = {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      clerkAuth: {
        isAuthenticated: !!clerkUserId,
        clerkUserId: clerkUserId || null
      },
      userIdentity: null,
      stores: null,
      issues: []
    };

    if (!clerkUserId) {
      diagnostico.issues.push('❌ No hay autenticación de Clerk');
      return res.status(200).json(diagnostico);
    }

    // 2. Intentar resolver identidad del usuario
    try {
      const identity = await resolveUserIdentityUseCase({
        clerkUserId,
        authProvider: 'clerk'
      });

      diagnostico.userIdentity = {
        found: !!identity.user,
        userId: identity.user?.id || null,
        matchedBy: identity.matchedBy,
        provider: identity.provider,
        userData: identity.user ? {
          id: identity.user.id,
          nombre_completo: identity.user.nombre_completo,
          email: identity.user.email,
          clerk_user_id: identity.user.clerk_user_id,
          roles_id: identity.user.roles_id
        } : null
      };

      if (!identity.user) {
        diagnostico.issues.push('❌ Usuario de Clerk no encontrado en BD (clerk_user_id no matchea)');
      } else {
        diagnostico.issues.push('✅ Usuario de Clerk encontrado en BD');
      }
    } catch (error) {
      diagnostico.issues.push(`❌ Error al resolver identidad: ${error.message}`);
    }

    // 3. Intentar obtener tiendas del usuario
    if (diagnostico.userIdentity?.found) {
      try {
        const storesResult = await getStoresByUserApiUseCase({
          clerkUserId,
          authProvider: 'clerk',
          resolvedUserId: diagnostico.userIdentity.userId
        });

        diagnostico.stores = {
          success: storesResult.success,
          count: storesResult.count,
          stores: storesResult.data || []
        };

        if (storesResult.count === 0) {
          diagnostico.issues.push('⚠️ Usuario encontrado pero sin tiendas asociadas');
        } else {
          diagnostico.issues.push(`✅ Usuario tiene ${storesResult.count} tienda(s)`);
        }
      } catch (error) {
        diagnostico.issues.push(`❌ Error al obtener tiendas: ${error.message}`);
      }
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    
    return res.status(200).json(diagnostico);
  } catch (error) {
    console.error('[api/diagnostico/user-identity] Error general:', error);
    return res.status(500).json({
      error: 'Error interno del servidor',
      message: error.message
    });
  }
}
