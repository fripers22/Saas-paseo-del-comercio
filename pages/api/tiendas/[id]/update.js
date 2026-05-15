import { updateStoreApiUseCase } from '../../../../src/features/store/application/use-cases/update-store-api.use-case.js';
import { storeIdParamSchema, updateStoreSchema } from '../../../../lib/validation/schemas.js';
import { validateRequest } from '../../../../lib/validation/validate-request.js';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ success: false, error: 'Metodo no permitido' });
  }

  const idValidation = validateRequest({ schema: storeIdParamSchema, data: req.query });
  if (!idValidation.ok) {
    return res.status(idValidation.status).json({ success: false, error: idValidation.error });
  }

  const bodyValidation = validateRequest({ schema: updateStoreSchema, data: req.body || {} });
  if (!bodyValidation.ok) {
    return res.status(bodyValidation.status).json({ success: false, error: bodyValidation.error });
  }

  try {
    const result = await updateStoreApiUseCase(idValidation.data.id, bodyValidation.data);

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
