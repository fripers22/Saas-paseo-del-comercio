const buckets = new Map();

function resolveClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];

  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }

  return req.socket?.remoteAddress || 'unknown';
}

function now() {
  return Date.now();
}

function getKey(req, namespace) {
  const ip = resolveClientIp(req);
  return `${namespace}:${ip}`;
}

function consume({ key, max, windowMs }) {
  const currentTime = now();
  const entry = buckets.get(key);

  if (!entry || currentTime > entry.resetAt) {
    const resetAt = currentTime + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { limited: false, remaining: max - 1, resetAt };
  }

  entry.count += 1;

  if (entry.count > max) {
    return { limited: true, remaining: 0, resetAt: entry.resetAt };
  }

  return { limited: false, remaining: Math.max(max - entry.count, 0), resetAt: entry.resetAt };
}

export function applyRateLimit(req, res, config) {
  const { namespace, max, windowMs, message } = config;
  const key = getKey(req, namespace);
  const result = consume({ key, max, windowMs });

  res.setHeader('X-RateLimit-Limit', String(max));
  res.setHeader('X-RateLimit-Remaining', String(result.remaining));
  res.setHeader('X-RateLimit-Reset', String(Math.ceil(result.resetAt / 1000)));

  if (!result.limited) {
    return { ok: true };
  }

  const retryAfter = Math.max(Math.ceil((result.resetAt - now()) / 1000), 1);
  res.setHeader('Retry-After', String(retryAfter));
  res.status(429).json({
    error: 'Too Many Requests',
    message
  });

  return { ok: false };
}

export const rateLimitConfigs = {
  auth: {
    namespace: 'auth',
    max: 10,
    windowMs: 60 * 1000,
    message: 'Demasiados intentos, intenta de nuevo en un minuto.'
  },
  search: {
    namespace: 'search',
    max: 100,
    windowMs: 60 * 1000,
    message: 'Demasiadas busquedas, intenta de nuevo en un minuto.'
  },
  upload: {
    namespace: 'upload',
    max: 30,
    windowMs: 60 * 1000,
    message: 'Demasiadas cargas, intenta de nuevo en un minuto.'
  }
};
