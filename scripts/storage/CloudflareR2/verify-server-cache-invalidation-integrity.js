#!/usr/bin/env node

/**
 * Verifica que no se haya dañado la cache del servidor ni su invalidación.
 *
 * Cubre:
 * 1) Integridad funcional de backend/cache/imageStorageCache.js
 * 2) Presencia de invalidación en endpoints CRUD relevantes
 * 3) Política de cache headers en /api/images/proxy
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

const cacheModule = await import(
  pathToFileURL(path.join(projectRoot, 'backend/cache/imageStorageCache.js')).href
);

const {
  getCacheKeyFromUrl,
  getCachedImage,
  setCachedImage,
  invalidateImage,
  invalidateImages,
  clearAllCache,
  getCacheStats,
} = cacheModule;

function ensure(cond, message) {
  if (!cond) {
    throw new Error(message);
  }
}

function runRuntimeCacheChecks() {
  const checks = [];

  clearAllCache();

  const baseUrl = 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/test-cache-image.jpg';
  const signedUrl = `${baseUrl}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20260223T000000Z`;
  const buffer = Buffer.from('cache-test-buffer');

  // set + get
  const saved = setCachedImage(signedUrl, buffer);
  checks.push({
    name: 'setCachedImage guarda entrada',
    ok: saved === true,
  });

  const fetched = getCachedImage(baseUrl);
  checks.push({
    name: 'getCachedImage resuelve misma key sin query',
    ok: Buffer.isBuffer(fetched) && fetched.toString() === buffer.toString(),
  });

  // key normalization
  const key1 = getCacheKeyFromUrl(baseUrl);
  const key2 = getCacheKeyFromUrl(signedUrl);
  checks.push({
    name: 'Normalización de key ignora query/signed params',
    ok: key1 === key2,
  });

  // invalidate single
  const invalidated = invalidateImage(baseUrl);
  checks.push({
    name: 'invalidateImage elimina entrada',
    ok: invalidated === true,
  });

  // invalidate batch
  const urlA = 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/plazoletas/a.jpg';
  const urlB = 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/plazoletas/b.jpg';
  setCachedImage(urlA, Buffer.from('a'));
  setCachedImage(urlB, Buffer.from('b'));

  const batchCount = invalidateImages([urlA, urlB, '']);
  checks.push({
    name: 'invalidateImages elimina múltiples entradas',
    ok: batchCount >= 2,
  });

  const stats = getCacheStats();
  checks.push({
    name: 'getCacheStats responde estructura válida',
    ok: typeof stats.keys === 'number' && typeof stats.hits === 'number' && typeof stats.misses === 'number',
  });

  clearAllCache();
  return checks;
}

function readFile(relPath) {
  const abs = path.join(projectRoot, relPath);
  ensure(fs.existsSync(abs), `Archivo no encontrado: ${relPath}`);
  return fs.readFileSync(abs, 'utf8');
}

function hasInvalidateCall(relPath) {
  const content = readFile(relPath);
  const hasImport = /import\s+\{[^}]*invalidateImages|import\s+\{[^}]*invalidateImage/m.test(content);
  const hasCall = /invalidateImages\s*\(|invalidateImage\s*\(/m.test(content);
  return hasImport && hasCall;
}

function runApiCoverageChecks() {
  const apiFiles = [
    'pages/api/products/create.js',
    'pages/api/products/[id].js',
    'pages/api/products/[id]/reviews.js',
    'pages/api/tiendas/crear.js',
    'pages/api/tiendas/[id]/update.js',
    'pages/api/tiendas/[id]/delete.js',
    'pages/api/plazoletas/create.js',
    'pages/api/plazoletas/[id].js',
    'pages/api/organizaciones/index.js',
    'pages/api/organizaciones/[id].js',
    'pages/api/organizaciones/[id]/imagenes.js',
    'pages/api/redes-sociales/create.js',
    'pages/api/redes-sociales/update/[id].js',
    'pages/api/redes-sociales/delete/[id].js'
  ];

  return apiFiles.map((file) => ({
    name: `API invalidation presente en ${file}`,
    ok: hasInvalidateCall(file)
  }));
}

function runProxyHeaderChecks() {
  const content = readFile('pages/api/images/proxy.js');

  return [
    {
      name: 'Proxy usa cache header remoto moderado',
      ok: content.includes("const REMOTE_CACHE_HEADER = 'public, max-age=600, s-maxage=3600, stale-while-revalidate=60'")
    },
    {
      name: 'Proxy usa cache header local moderado',
      ok: content.includes("const LOCAL_CACHE_HEADER = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=300'")
    },
    {
      name: 'Proxy mantiene short cache para fallback/error',
      ok: content.includes("const SHORT_CACHE_HEADER = 'public, max-age=60, s-maxage=300, stale-while-revalidate=30'")
    },
    {
      name: 'Proxy local reporta X-Cache status',
      ok: content.includes("res.setHeader('X-Cache', cacheStatus || 'MISS')")
    }
  ];
}

console.log('========================================');
console.log('TEST: INTEGRIDAD CACHE SERVIDOR');
console.log('========================================\n');

let checks = [];

try {
  checks = [
    ...runRuntimeCacheChecks(),
    ...runApiCoverageChecks(),
    ...runProxyHeaderChecks(),
  ];
} catch (error) {
  console.error('❌ Error ejecutando validaciones:', error.message);
  process.exit(1);
}

checks.forEach((check) => {
  console.log(`${check.ok ? '✅' : '❌'} ${check.name}`);
});

const passed = checks.filter(c => c.ok).length;
console.log('\n----------------------------------------');
console.log(`RESULTADO: ${passed}/${checks.length} checks OK`);
console.log('----------------------------------------\n');

if (passed !== checks.length) {
  process.exit(1);
}
