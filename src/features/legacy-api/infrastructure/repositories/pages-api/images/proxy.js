import path from 'path';
import { promises as fs } from 'fs';
import ImageStorage from '@/lib/storage/ImageStorageService.js';
const LOCAL_PREFIX = 'assets/ImagesBackgroundHome/intro/';
const LOCAL_CACHE_HEADER = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=300';
const REMOTE_CACHE_HEADER = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400';
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', svg: 'image/svg+xml' };
const setHeaders = (res, headers) => { for (const [k, v] of Object.entries(headers)) res.setHeader(k, v); };

const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  process.env.NEXT_PUBLIC_APP_URL,
  process.env.NEXT_PUBLIC_SITE_URL
].filter(Boolean);

function resolveAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return '';
  return ALLOWED_ORIGINS.includes(origin) ? origin : '';
}

// Server-side host allowlist for proxied remote URLs.
// Format (env): PROXY_ALLOWED_HOSTS=usc1.contabostorage.com,.r2.cloudflarestorage.com
// If empty in production => DENY all remote hosts (fail closed).
const PROXY_ALLOWED_HOSTS = process.env.PROXY_ALLOWED_HOSTS
  ? process.env.PROXY_ALLOWED_HOSTS.split(',').map(s => s.trim()).filter(Boolean)
  : [];

function isHostAllowed(url) {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    if (PROXY_ALLOWED_HOSTS.length === 0) return process.env.NODE_ENV !== 'production';
    return PROXY_ALLOWED_HOSTS.some(pattern => {
      const p = pattern.toLowerCase();
      if (p.startsWith('.')) return hostname.endsWith(p);
      return hostname === p || hostname.endsWith('.' + p);
    });
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const allowedOrigin = resolveAllowedOrigin(req);
  const rawPath = Array.isArray(req.query.path) ? req.query.path[0] : req.query.path;
  const rawUrl = Array.isArray(req.query.url) ? req.query.url[0] : req.query.url;
  if (rawPath) {
    const normalized = path.posix.normalize(String(rawPath).replace(/^\/+/, ''));
    if (!normalized || normalized.includes('..') || !normalized.startsWith(LOCAL_PREFIX)) return res.status(403).json({ error: 'Path no permitido' });
    const ext = path.extname(normalized).toLowerCase().replace('.', '');
    if (!['jpg', 'jpeg', 'png'].includes(ext)) return res.status(400).json({ error: 'Solo se permiten imágenes JPG/JPEG/PNG' });
    try {
      const buffer = await fs.readFile(path.join(process.cwd(), 'public', normalized));
      setHeaders(res, { 'Content-Type': MIME[ext] || 'image/jpeg', 'Content-Length': buffer.length, 'Cache-Control': LOCAL_CACHE_HEADER, ...(allowedOrigin ? { 'Access-Control-Allow-Origin': allowedOrigin, Vary: 'Origin' } : {}), 'X-Content-Type-Options': 'nosniff' });
      return res.status(200).send(buffer);
    } catch { return res.status(404).json({ error: 'Imagen no encontrada' }); }
  }
  if (rawUrl) {
    const url = String(rawUrl);
    if (!ImageStorage.isValidUrl(url)) return res.status(400).json({ error: 'URL no valida' });
    if (!isHostAllowed(url)) return res.status(403).json({ error: 'Host no permitido' });
    try {
      const signedUrl = await ImageStorage.getSignedUrl(url, 600);
      const buffer = await ImageStorage.downloadImage(signedUrl);
      const ext = path.extname(new URL(url).pathname).toLowerCase().replace('.', '') || 'jpg';
      setHeaders(res, { 'Content-Type': MIME[ext] || 'image/jpeg', 'Content-Length': buffer.length, 'Cache-Control': REMOTE_CACHE_HEADER, ...(allowedOrigin ? { 'Access-Control-Allow-Origin': allowedOrigin, Vary: 'Origin' } : {}), 'X-Content-Type-Options': 'nosniff' });
      return res.status(200).send(buffer);
    } catch { return res.status(502).json({ error: 'No se pudo obtener la imagen' }); }
  }
  return res.status(400).json({ error: 'URL o path requerido' });
}
