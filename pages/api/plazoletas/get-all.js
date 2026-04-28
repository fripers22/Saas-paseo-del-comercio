import { getPlazoletasApiUseCase } from '../../../src/features/plazoletas/application/use-cases/get-plazoletas-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await getPlazoletasApiUseCase(req.method, req.query || {});
    return res.status(result.status).json(result.body);
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
    });
  }
}

