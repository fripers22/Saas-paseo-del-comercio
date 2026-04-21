import { checkAdminFromCookieUseCase } from '../../../src/features/auth/application/use-cases/check-admin-from-cookie.use-case.js';

const ALLOWED_METHOD = 'GET';

export default async function handler(req, res) {
  if (req.method !== ALLOWED_METHOD) {
    return res.status(405).json({ success: false, error: 'Método no permitido', message: 'Solo GET permitido' });
  }

  try {
    const result = await checkAdminFromCookieUseCase(req.headers.cookie);
    return res.status(result.statusCode).json(result.body);
  } catch (error) {
    console.error('Error en /api/usuarios/is-admin', { error: error.message });
    return res.status(500).json({ success: false, error: 'Error del servidor', message: 'Error interno del servidor' });
  }
}
