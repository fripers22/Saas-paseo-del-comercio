/**
 * Middleware ligero para proteger endpoints de debugging.
 * Reglas:
 * - En producción siempre inaccesible (404)
 * - Requiere `ENABLE_DEBUG_ENDPOINTS=true` en entornos de desarrollo
 * - Si `DEBUG_ENDPOINT_SECRET` está definido, requiere encabezado `x-debug-secret`
 * Devuelve `true` si el acceso está permitido, `false` si ya respondió.
 */
export function ensureDebugAccess(req, res) {
  try {
    if (process.env.NODE_ENV === 'production') {
      res.status(404).end();
      return false;
    }

    if (process.env.ENABLE_DEBUG_ENDPOINTS !== 'true') {
      res.status(404).end();
      return false;
    }

    const secret = process.env.DEBUG_ENDPOINT_SECRET;
    if (secret) {
      const header = req.headers['x-debug-secret'] || req.headers['x-debug-token'];
      if (!header || header !== secret) {
        res.status(403).json({ error: 'Acceso denegado' });
        return false;
      }
    }

    return true;
  } catch (e) {
    // En caso inesperado, no exponer stack
    console.error('debug-guard error', e && e.message);
    res.status(500).json({ error: 'Error interno' });
    return false;
  }
}
