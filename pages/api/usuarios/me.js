import { getAuth } from '@clerk/nextjs/server';
import { getCurrentUserUseCase } from '../../../src/features/auth/application/use-cases/get-current-user.use-case.js';

const ALLOWED_METHOD = 'GET';

export default async function handler(req, res) {
  if (req.method !== ALLOWED_METHOD) {
    return res.status(405).json({ error: 'Método no permitido', allowed: [ALLOWED_METHOD] });
  }

  try {
    const { userId } = getAuth(req);
    const result = await getCurrentUserUseCase(userId);
    return res.status(result.statusCode).json(result.body);
  } catch (error) {
    console.error('Error en /api/usuarios/me', { error: error.message });
    return res.status(500).json({ error: 'Error del servidor', message: 'Error interno del servidor' });
  }
}
