import { checkStoreLimitApiUseCase } from '../../../src/features/store/application/use-cases/check-store-limit-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Metodo no permitido' });
  }

  const { clerkUserId, firebaseUserId, authUserId, authProvider } = req.query;
  if (!clerkUserId && !firebaseUserId && !authUserId) {
    return res.status(400).json({
      success: false,
      error: 'Se requiere clerkUserId, firebaseUserId o authUserId'
    });
  }

  try {
    const result = await checkStoreLimitApiUseCase({
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider
    });

    if (!result.usuario) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }

    const canCreate = result.canCreateStore;
    return res.status(200).json({
      success: true,
      canCreate,
      currentCount: result.storesCount,
      maxAllowed: result.maxStores,
      message: canCreate ? 'Puedes crear una tienda' : 'Has alcanzado el limite de tiendas'
    });
  } catch (error) {
    console.error('[api/tiendas/check-limit] Error verificando limite de tiendas', error);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}
