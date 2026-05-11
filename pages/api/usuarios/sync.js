import { getAuth } from '@clerk/nextjs/server';
import {
  getCurrentSyncedUserUseCase,
  syncUserWithClerkUseCase
} from '../../../src/features/auth/application/use-cases/sync-user.use-case.js';
import { applyRateLimit, rateLimitConfigs } from '../../../lib/security/rate-limit.js';

const ALLOWED_METHODS = ['GET', 'POST'];

export default async function handler(req, res) {
  res.setHeader('X-Debug-Request-Id', `sync-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  if (!ALLOWED_METHODS.includes(req.method)) {
    return res.status(405).json({ error: 'MÃ©todo no permitido', allowed: ALLOWED_METHODS });
  }

  const limit = applyRateLimit(req, res, rateLimitConfigs.auth);
  if (!limit.ok) {
    return;
  }

  try {
    const auth = getAuth(req);
    const { userId } = auth;
    const clerkEmail = auth?.claims?.email || null;

    if (!userId) {
      return res.status(200).json({ success: false, message: 'Usuario no autenticado', authenticated: false });
    }

    const result = req.method === 'GET'
      ? await getCurrentSyncedUserUseCase(userId, clerkEmail)
      : await syncUserWithClerkUseCase(userId, {
          ...(req.body || {}),
          email: req.body?.email || clerkEmail || ''
        });

    return res.status(result.statusCode).json(result.body);
  } catch (error) {
    console.error('❌ [API/usuarios/sync] Error general del endpoint', { error: error.message });
    return res.status(500).json({ error: 'Error del servidor', message: 'Error interno del servidor' });
  }
}
