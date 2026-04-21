import { getStoresByUserApiUseCase } from '../../../src/features/store/application/use-cases/get-stores-by-user-api.use-case.js';
import { resolveUserIdentityUseCase } from '../../../src/features/auth/application/use-cases/resolve-user-identity.use-case.js';
import { getAuth } from '@clerk/nextjs/server';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Metodo no permitido' });
  }

  const { clerkUserId, firebaseUserId, authUserId, authProvider } = req.query;
  if (!clerkUserId && !firebaseUserId && !authUserId) {
    return res.status(400).json({
      success: false,
      error: 'Se requiere clerkUserId, firebaseUserId o authUserId'
    });
  }

  try {
    // Resolver identidad del usuario
    const identity = await resolveUserIdentityUseCase({
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider
    });

    let resolvedUserId = identity?.user?.id || null;

    // ESTRATEGIA DE FALLBACK: Si no se encontró por clerk_user_id,
    // intentar obtener el email de Clerk e intentar por email
    if (!resolvedUserId && clerkUserId) {
      try {
        const auth = getAuth(req);
        if (auth?.userId === clerkUserId) {
          // Esto significa que estamos autenticados, así que intentamos obtener usuario por email
          // desde otra fuente o desde el mismo Clerk
          console.log(`[api/tiendas/by-user] Fallback: No se encontró por clerk_id, intentando resolver por contexto...`);
          
          // Aquí podríamos hacer un fetch a Clerk para obtener el email, pero como no tenemos
          // el email disponible fácilmente, lo dejaremos para logging
        }
      } catch (fallbackError) {
        // Continuar sin fallback si hay error
        console.warn(`[api/tiendas/by-user] Fallback fallido:`, fallbackError.message);
      }
    }

    const result = await getStoresByUserApiUseCase({
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider,
      resolvedUserId
    });

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    // Log de diagnóstico (sin exponer datos sensibles)
    if (!result.success || result.count === 0) {
      console.warn(`[api/tiendas/by-user] Usuario sin tiendas:`, {
        clerkUserId: clerkUserId?.substring(0, 10),
        identityFound: !!identity?.user,
        resolvedUserId,
        resultCount: result.count
      });
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('[api/tiendas/by-user] Error obteniendo tiendas por usuario', {
      error: error.message,
      clerkUserId: clerkUserId?.substring(0, 10)
    });
    return res.status(500).json({ success: false, error: 'Error al obtener tiendas del usuario' });
  }
}
