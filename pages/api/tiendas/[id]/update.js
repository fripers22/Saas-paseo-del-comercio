import { updateStoreApiUseCase } from '../../../../src/features/store/application/use-cases/update-store-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ success: false, error: 'Metodo no permitido' });
  }

  const storeId = Number.parseInt(req.query.id, 10);
  if (Number.isNaN(storeId) || storeId <= 0) {
    return res.status(400).json({ success: false, error: 'ID de tienda requerido' });
  }

  try {
    const result = await updateStoreApiUseCase(storeId, req.body || {});

    if (result.headers) {
      Object.entries(result.headers).forEach(([key, value]) => {
        res.setHeader(key, value);
      });
    }

    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[api/tiendas/[id]/update] Error actualizando tienda', error);
    return res.status(500).json({ success: false, error: 'Error al actualizar la tienda' });
  }
}
