import { createProductApiUseCase } from '../../../src/features/products/application/use-cases/create-product-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Método no permitido. Use POST' });
  }

  try {
    const result = await createProductApiUseCase(req.body || {});
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /products/create] Error:', error);
    return res.status(500).json({ success: false, error: 'Error al crear el producto' });
  }
}
