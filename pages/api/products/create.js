import { createProductApiUseCase } from '../../../src/features/products/application/use-cases/create-product-api.use-case.js';
import { createProductSchema } from '../../../lib/validation/schemas.js';
import { validateRequest } from '../../../lib/validation/validate-request.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Método no permitido. Use POST' });
  }

  const validation = validateRequest({ schema: createProductSchema, data: req.body || {} });
  if (!validation.ok) {
    return res.status(validation.status).json({ success: false, error: validation.error });
  }

  try {
    const result = await createProductApiUseCase(validation.data);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /products/create] Error:', error);
    return res.status(500).json({ success: false, error: 'Error al crear el producto' });
  }
}
