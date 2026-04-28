import { handleProductByIdApiUseCase } from '../../../src/features/products/application/use-cases/handle-product-by-id-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await handleProductByIdApiUseCase(req.method, req.query?.id, req.body);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /products/[id]] Error:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
