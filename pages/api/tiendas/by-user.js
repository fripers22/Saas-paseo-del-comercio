import { getStoresByUserApiUseCase } from '../../../src/features/store/application/use-cases/get-stores-by-user-api.use-case.js';
import { resolveUserIdentityUseCase } from '../../../src/features/auth/application/use-cases/resolve-user-identity.use-case.js';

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
    const identity = await resolveUserIdentityUseCase({
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider
    });

    const result = await getStoresByUserApiUseCase({
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider,
      resolvedUserId: identity?.user?.id || null
    });

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    return res.status(200).json(result);
  } catch (error) {
    console.error('[api/tiendas/by-user] Error obteniendo tiendas por usuario', error);
    return res.status(500).json({ success: false, error: 'Error al obtener tiendas del usuario' });
  }
}
