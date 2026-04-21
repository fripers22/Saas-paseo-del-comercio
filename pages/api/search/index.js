import { searchApiUseCase } from '../../../src/features/filtro/application/use-cases/search-api.use-case.js';

const ALLOWED_METHOD = 'POST';

export default async function handler(req, res) {
  if (req.method !== ALLOWED_METHOD) {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { query, searchType = 'all', limit = 50, offset = 0 } = req.body || {};
  if (!query || query.trim().length < 2) {
    return res.status(400).json({ error: 'Query debe tener al menos 2 caracteres' });
  }

  try {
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
