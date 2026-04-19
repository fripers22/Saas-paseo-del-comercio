import { handleProductReviewsApiUseCase } from '../../../../src/features/products/application/use-cases/handle-product-reviews-api.use-case.js';

export const config = {
  api: {
    bodyParser: false
  }
};

export default async function handler(req, res) {
  try {
    const result = await handleProductReviewsApiUseCase(
      req.method,
      req.query?.id,
      req,
      req.query?.user_clerk_id || null
    );

    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('[API /products/[id]/reviews] Error:', error);
    return res.status(500).json({ error: 'Error del servidor' });
  }
}
