import { createStoreApiUseCase } from '../../../src/features/store/application/use-cases/create-store-api.use-case.js';
import { createStoreSchema } from '../../../lib/validation/schemas.js';
import { validateRequest } from '../../../lib/validation/validate-request.js';

// Configurar límite de body a 10MB
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb'
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metodo no permitido' });
  }

  const validation = validateRequest({ schema: createStoreSchema, data: req.body || {} });
  if (!validation.ok) {
    return res.status(validation.status).json({ success: false, error: validation.error });
  }

  try {
    const { status, body } = await createStoreApiUseCase(validation.data);
    return res.status(status).json(body);
  } catch (error) {
    console.error('[api/tiendas/crear] Error creando tienda', error);
    return res.status(500).json({
      success: false,
      error: 'Error al crear la tienda. Por favor, intenta nuevamente.'
    });
  }
}
