import { countStoreProductsApiUseCase } from '../../../../../src/features/store/application/use-cases/count-store-products-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Metodo no permitido' });
  }

  const storeId = Number.parseInt(req.query.id, 10);
  if (Number.isNaN(storeId) || storeId <= 0) {
    return res.status(400).json({ error: 'ID de tienda requerido' });
  }

  try {
    const result = await countStoreProductsApiUseCase(storeId);
    if (!result.success) {
      return res.status(result.status).json({ error: result.error });
    }

    return res.status(200).json({ success: true, count: result.count });
  } catch (error) {
    console.error('[api/tiendas/[id]/productos/count] Error contando productos', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
