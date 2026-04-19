import { getAuth } from '@clerk/nextjs/server';
import { verifyCurrentUserRoleUseCase } from '../../../src/features/auth/application/use-cases/verify-current-user-role.use-case.js';

const ALLOWED_METHOD = 'GET';

export default async function handler(req, res) {
  if (req.method !== ALLOWED_METHOD) {
    return res.status(405).json({ error: 'Método no permitido', allowed: [ALLOWED_METHOD] });
  }

  try {
    const { userId } = getAuth(req);
    const role = Array.isArray(req.query.role) ? req.query.role[0] : req.query.role;
    const result = await verifyCurrentUserRoleUseCase(userId, role);
    return res.status(result.statusCode).json(result.body);
  } catch (error) {
    console.error('Error en /api/usuarios/has-role', { error: error.message });
    return res.status(500).json({ error: 'Error del servidor', message: 'Error interno del servidor', hasRole: false });
  }
}
