import { searchApiUseCase } from '../../../src/features/filtro/application/use-cases/search-api.use-case.js';
import { searchSchema } from '../../../lib/validation/schemas.js';
import { validateRequest } from '../../../lib/validation/validate-request.js';
import { applyRateLimit, rateLimitConfigs } from '../../../lib/security/rate-limit.js';

const ALLOWED_METHOD = 'POST';

export default async function handler(req, res) {
  if (req.method !== ALLOWED_METHOD) {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const limit = applyRateLimit(req, res, rateLimitConfigs.search);
  if (!limit.ok) {
    return;
  }

  const validation = validateRequest({ schema: searchSchema, data: req.body || {} });
  if (!validation.ok) {
    return res.status(validation.status).json({ error: validation.error });
  }

  try {
    const { query, searchType, limit, offset } = validation.data;
    const result = await searchApiUseCase({ query, searchType, limit, offset });

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error('Error en /api/search', { error: error.message });
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
