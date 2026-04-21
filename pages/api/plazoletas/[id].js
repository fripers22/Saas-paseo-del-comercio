import { handlePlazoletaByIdApiUseCase } from '../../../src/features/plazoletas/application/use-cases/handle-plazoleta-by-id-api.use-case.js';

export default async function handler(req, res) {
  try {
    const result = await handlePlazoletaByIdApiUseCase(
      req.method,
      req.query || {},
      req.body || {},
    );
    return res.status(result.status).json(result.body);
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
    });
  }
}
