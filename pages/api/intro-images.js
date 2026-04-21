import proxyHandler from './images/proxy.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'MÃ©todo no permitido', allowed: ['GET'] });
  }

  if (!req.query.path) {
    return res.status(400).json({ error: 'ParÃ¡metro "path" requerido', note: 'Use /api/images/proxy?path=...' });
  }

  res.setHeader('X-Forwarded-From', '/api/intro-images');
  return proxyHandler(req, res);
}

export const config = {
  api: {
    responseLimit: false,
  },
};
