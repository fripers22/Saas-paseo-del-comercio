import { incrementProductViewApiUseCase } from '../../../src/features/products/application/use-cases/increment-product-view-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Método no permitido' });
  }

  try {
    const result = await incrementProductViewApiUseCase(req.body?.productId);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /products/increment-view] Error:', error);
    return res.status(200).json({ success: true, tracked: false });
  }
}
