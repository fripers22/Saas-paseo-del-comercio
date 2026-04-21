import { getUserByIdUseCase } from '../../../src/features/auth/application/use-cases/get-user-by-id.use-case.js';

const ALLOWED_METHOD = 'GET';

export default async function handler(req, res) {
  if (req.method !== ALLOWED_METHOD) {
    return res.status(405).json({ success: false, error: 'Método no permitido', allowed: [ALLOWED_METHOD] });
  }

  try {
    const result = await getUserByIdUseCase(req.query.id);
    return res.status(result.statusCode).json(result.body);
  } catch (error) {
    console.error('Error en /api/usuarios/[id]', { error: error.message });
    return res.status(500).json({ success: false, error: 'Error al obtener usuario' });
  }
}
