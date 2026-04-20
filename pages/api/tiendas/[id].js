import {
  getStoreByIdApiUseCase,
  invalidateStoreByIdApiUseCase
} from '../../../src/features/store/application/use-cases/get-store-by-id-api.use-case.js';

export default async function handler(req, res) {
  const storeId = Number.parseInt(req.query.id, 10);
  if (Number.isNaN(storeId) || storeId <= 0) {
    return res.status(400).json({ error: 'ID de tienda requerido' });
  }

  if (req.method === 'POST' && req.query.invalidate === 'true') {
    const invalidateResult = await invalidateStoreByIdApiUseCase(storeId);
    return res.status(invalidateResult.status).json(invalidateResult);
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Metodo no permitido' });
  }

  try {
    const result = await getStoreByIdApiUseCase(storeId);
    if (!result.success) {
      return res.status(result.status).json({ success: false, error: result.error });
    }

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    return res.status(result.status).json({
      success: true,
      store: result.store,
      _cacheStatus: result._cacheStatus
    });
  } catch (error) {
    console.error('[api/tiendas/[id]] Error obteniendo tienda', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
