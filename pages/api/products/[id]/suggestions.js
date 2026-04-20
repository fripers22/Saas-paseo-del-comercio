import { getProductSuggestionsApiUseCase } from '../../../../src/features/products/application/use-cases/get-product-suggestions-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const result = await getProductSuggestionsApiUseCase(req.query?.id);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /products/[id]/suggestions] Error:', error);
    return res.status(500).json({ error: 'Error del servidor' });
  }
}
