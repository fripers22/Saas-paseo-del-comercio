import { deleteStoreApiUseCase } from '../../../../src/features/store/application/use-cases/delete-store-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ success: false, error: 'Metodo no permitido' });
  }

  const storeId = Number.parseInt(req.query.id, 10);
  const userId = req.body?.userId;

  if (Number.isNaN(storeId) || storeId <= 0) {
    return res.status(400).json({ success: false, error: 'ID de tienda requerido' });
  }

  if (!userId) {
    return res.status(400).json({ success: false, error: 'ID de usuario requerido' });
  }

  try {
    const result = await deleteStoreApiUseCase(storeId, userId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[api/tiendas/[id]/delete] Error eliminando tienda', error);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}
