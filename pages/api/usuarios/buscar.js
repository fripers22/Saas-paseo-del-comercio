import { getAuth } from '@clerk/nextjs/server';
import { searchUsersUseCase } from '../../../src/features/dashboard/application/use-cases/search-users.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Método no permitido' });
  }

  const { userId: clerkUserId } = getAuth(req);
  if (!clerkUserId) {
    return res.status(401).json({ success: false, error: 'No autorizado', message: 'Debe iniciar sesión para buscar usuarios' });
  }

  const { query = '', organizacionId } = req.query;
  if (!query || query.trim().length < 2) {
    return res.status(200).json({ success: true, data: [] });
  }

  try {
    const data = await searchUsersUseCase({
      query,
      organizationId: organizacionId
    });

    return res.status(200).json({ success: true, data });
  } catch (error) {
    const apiError = error.message === 'USER_SEARCH_FAILED' ? 'Error al buscar usuarios' : 'Error interno del servidor';
    return res.status(500).json({ success: false, error: apiError });
  }
}
