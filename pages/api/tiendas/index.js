import { listStoresApiUseCase } from '../../../src/features/store/application/use-cases/list-stores-api.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Metodo no permitido' });
  }

  try {
    const { categoria, search, destacadas, limit, id_propietario } = req.query;
    const parsedOwnerId = Number.parseInt(id_propietario, 10);
    const ownerId = Number.isNaN(parsedOwnerId) ? null : parsedOwnerId;

    const result = await listStoresApiUseCase({
      ownerId,
      categoryName: categoria,
      searchTerm: search,
      onlyFeatured: destacadas,
      limit
    });

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    return res.status(200).json(result);
  } catch (error) {
    console.error('[api/tiendas/index] Error listando tiendas', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
