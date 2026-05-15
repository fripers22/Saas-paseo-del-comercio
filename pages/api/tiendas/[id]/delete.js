import { deleteStoreApiUseCase } from '../../../../src/features/store/application/use-cases/delete-store-api.use-case.js';
import { deleteStoreSchema, storeIdParamSchema } from '../../../../lib/validation/schemas.js';
import { validateRequest } from '../../../../lib/validation/validate-request.js';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ success: false, error: 'Metodo no permitido' });
  }

  const idValidation = validateRequest({ schema: storeIdParamSchema, data: req.query });
  if (!idValidation.ok) {
    return res.status(idValidation.status).json({ success: false, error: idValidation.error });
  }

  const bodyValidation = validateRequest({ schema: deleteStoreSchema, data: req.body || {} });
  if (!bodyValidation.ok) {
    return res.status(bodyValidation.status).json({ success: false, error: bodyValidation.error });
  }

  try {
    const result = await deleteStoreApiUseCase(idValidation.data.id, bodyValidation.data.userId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[api/tiendas/[id]/delete] Error eliminando tienda', error);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}
