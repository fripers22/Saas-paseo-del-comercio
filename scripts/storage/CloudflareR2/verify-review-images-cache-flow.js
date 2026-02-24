#!/usr/bin/env node

/**
 * Verifica flujo de imágenes de reseñas de productos:
 * - Gestión con R2
 * - Cache servidor e invalidación
 * - Cache navegador con v= local
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

function read(relPath) {
  const abs = path.join(projectRoot, relPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Archivo no encontrado: ${relPath}`);
  }
  return fs.readFileSync(abs, 'utf8');
}

function checkTokens(content, tokens = []) {
  return tokens.every((token) => content.includes(token));
}

async function runBrowserVersionChecks() {
  const store = new Map();
  global.window = {
    location: { origin: 'http://localhost:3000' },
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, value),
      removeItem: (key) => store.delete(key),
      clear: () => store.clear(),
    },
  };

  const imageProxyModule = await import(
    pathToFileURL(path.join(projectRoot, 'src/shared/utils/imageProxy.js')).href
  );

  const { toProxyUrl, touchImageUrlsFromData } = imageProxyModule;

  const rawReviewUrl = 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/reviews/review-123.jpg';
  const proxyBeforeTouch = toProxyUrl(rawReviewUrl);

  touchImageUrlsFromData({ imagenes: [rawReviewUrl] });
  const proxyAfterTouch = toProxyUrl(rawReviewUrl);

  return [
    {
      name: 'toProxyUrl para reseña produce URL servible (proxy o R2 directa)',
      ok:
        proxyBeforeTouch.includes('/api/images/proxy?url=') ||
        proxyBeforeTouch.startsWith('https://')
    },
    {
      name: 'touchImageUrlsFromData agrega v= para reseña',
      ok: proxyAfterTouch.includes('?v=') || proxyAfterTouch.includes('&v=')
    }
  ];
}

async function runServerCacheChecks() {
  const cacheModule = await import(
    pathToFileURL(path.join(projectRoot, 'backend/cache/imageStorageCache.js')).href
  );

  const {
    setCachedImage,
    getCachedImage,
    invalidateImage,
    clearAllCache
  } = cacheModule;

  clearAllCache();

  const reviewUrl = 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/reviews/review-cache-test.jpg';
  const reviewSignedUrl = `${reviewUrl}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20260223T000000Z`;
  const buffer = Buffer.from('review-image-cache-test');

  setCachedImage(reviewSignedUrl, buffer);
  const fetched = getCachedImage(reviewUrl);
  const invalidated = invalidateImage(reviewSignedUrl);

  clearAllCache();

  return [
    {
      name: 'Cache servidor guarda/lee reseña con key canónica',
      ok: Buffer.isBuffer(fetched) && fetched.toString() === buffer.toString()
    },
    {
      name: 'Invalidación servidor elimina reseña por URL/signed URL',
      ok: invalidated === true
    }
  ];
}

function runStaticFlowChecks() {
  const reviewsApi = read('pages/api/products/[id]/reviews.js');
  const productInfo = read('src/features/products/view/components/ProductInfo/ProductInfo.jsx');

  return [
    {
      name: 'API de reseñas sube imágenes al folder reviews (R2)',
      ok: checkTokens(reviewsApi, ["ImageStorageService.uploadImage", "'reviews'"])
    },
    {
      name: 'API de reseñas invalida cache servidor en cambios de imágenes',
      ok: checkTokens(reviewsApi, ['import { invalidateImages }', 'invalidateImages(Array.from(urlsToInvalidate))'])
    },
    {
      name: 'API de reseñas retorna URLs crudas (no proxy) para consistencia',
      ok: checkTokens(reviewsApi, ['imagenes: (imagenes || []).map(img => img.url_imagen)', 'imagenesMap[img.valoracion_id].push(img.url_imagen)'])
    },
    {
      name: 'ProductInfo usa toProxyUrl para render de imágenes de reseñas',
      ok: checkTokens(productInfo, ['import { toProxyUrl, touchImageUrlsFromData }', 'src={toProxyUrl(imagen)}', 'src={toProxyUrl(currentImageGallery[currentImageIndex])}', 'src={toProxyUrl(preview)}'])
    },
    {
      name: 'ProductInfo toca versiones v= tras insertar/modificar reseña',
      ok: checkTokens(productInfo, ['touchImageUrlsFromData(data.review, existingImages, removedExistingImages)'])
    }
  ];
}

console.log('========================================');
console.log('TEST: RESEÑAS - R2 + CACHE + INVALIDACIÓN');
console.log('========================================\n');

let checks = [];

try {
  checks.push(...runStaticFlowChecks());
  checks.push(...await runServerCacheChecks());
  checks.push(...await runBrowserVersionChecks());
} catch (error) {
  console.error('❌ Error en verificación de reseñas:', error.message);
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
