import { createPlazoletaApiUseCase } from '../../../src/features/plazoletas/application/use-cases/create-plazoleta-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await createPlazoletaApiUseCase(req.method, req.body || {});
    return res.status(result.status).json(result.body);
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
    });
  }
}
