import { listProductsApiUseCase } from '../../../src/features/products/application/use-cases/list-products-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const result = await listProductsApiUseCase(req.body || {});
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /products] Error:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
