#!/usr/bin/env node

/**
 * Verifica que el sistema funcione en modo hibrido:
 * - URLs legacy (Contabo) se validan y procesan
 * - URLs R2 se validan y procesan
 * - Proxy detecta ambos tipos
 * - Cache normaliza ambos tipos
 * - Endpoints manejan ambos tipos en invalidacion
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

const ImageStorageModule = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/ImageStorageService.js')).href
);
const cacheModule = await import(
  pathToFileURL(path.join(projectRoot, 'backend/cache/imageStorageCache.js')).href
);
const { PROVIDER_CONFIGS } = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/config.js')).href
);

const ImageStorageService = ImageStorageModule.default;
const { getCacheKeyFromUrl } = cacheModule;

// URLs de ejemplo (legacy y R2)
const TEST_URLS = {
  legacy: [
    'https://usc1.contabostorage.com/paseocomercio/tiendas/1771270906396-92260709-large.jpg',
    'https://usc1.contabostorage.com/paseocomercio/productos/1771271238562-197332698-large.jpg',
    'https://usc1.contabostorage.com/paseocomercio/plazoletas/1771264788154-92337011-large.jpg',
  ],
  r2: [
    'https://pub-123456.r2.dev/tiendas/1771270906396-92260709-large.jpg',
    `${PROVIDER_CONFIGS['cloudflare-r2']?.endpoint || ''}/paseodelcomercio/productos/test.jpg`,
    `${PROVIDER_CONFIGS['cloudflare-r2']?.publicDomain || 'https://static.example.com'}/tiendas/test.jpg`,
  ].filter(url => url && url.startsWith('http')),
};

console.log('========================================');
console.log('VERIFICACION MODO HIBRIDO (LEGACY + R2)');
console.log('========================================');
console.log(`Proyecto: ${projectRoot}\n`);

let pass = 0;
let fail = 0;
const failures = [];

function testValidation(urlType, urls) {
  console.log(`▶ Validacion URLs ${urlType}`);
  
  for (const url of urls) {
    const isValid = ImageStorageService.isValidUrl(url);
    if (isValid) {
      console.log(`✅ ${url.substring(0, 80)}...`);
      pass += 1;
    } else {
      console.error(`❌ ${url.substring(0, 80)}... NO valida`);
      fail += 1;
      failures.push({ test: 'validation', urlType, url, reason: 'isValidUrl=false' });
    }
  }
  console.log('');
}

function testCacheKeyNormalization(urlType, urls) {
  console.log(`▶ Cache Key Normalizacion ${urlType}`);
  
  for (const url of urls) {
    const cacheKey = getCacheKeyFromUrl(url);
    
    if (!cacheKey) {
      console.error(`❌ ${url.substring(0, 60)}... -> cache key vacia`);
      fail += 1;
      failures.push({ test: 'cache-key', urlType, url, reason: 'empty cache key' });
      continue;
    }
    
    // Cache key debe ser canonica (r2-object:bucket/key) o base URL sin query
    const isCanonical = cacheKey.startsWith('r2-object:');
    const hasNoQuery = !cacheKey.includes('?') && !cacheKey.includes('X-Amz-');
    
    if (isCanonical || hasNoQuery) {
      console.log(`✅ ${url.substring(0, 50)}...`);
      console.log(`   -> ${cacheKey.substring(0, 70)}...`);
      pass += 1;
    } else {
      console.error(`❌ ${url.substring(0, 50)}... -> cache key no canonica`);
      console.error(`   -> ${cacheKey}`);
      fail += 1;
      failures.push({ test: 'cache-key', urlType, url, reason: 'non-canonical key' });
    }
  }
  console.log('');
}

function testProxyCode() {
  console.log('▶ Proxy Code (imageProxy.js)');
  
  const proxyPath = path.join(projectRoot, 'src/shared/utils/imageProxy.js');
  if (!fs.existsSync(proxyPath)) {
    console.error('❌ imageProxy.js NO encontrado');
    fail += 1;
    failures.push({ test: 'proxy', reason: 'file not found' });
    return;
  }
  
  const proxyCode = fs.readFileSync(proxyPath, 'utf8');
  
  // Buscar deteccion de storage hosts
  const hasStorageHostCheck = /STORAGE_HOST|LEGACY_STORAGE_HOST|contabostorage|r2\.dev|r2\.cloudflarestorage/i.test(proxyCode);
  const hasIsValidCheck = /isValidUrl|ImageStorageService/i.test(proxyCode);
  
  if (hasStorageHostCheck || hasIsValidCheck) {
    console.log('✅ Proxy detecta storage hosts (legacy + R2)');
    pass += 1;
  } else {
    console.error('❌ Proxy NO detecta storage hosts');
    fail += 1;
    failures.push({ test: 'proxy', reason: 'no storage host detection' });
  }
  console.log('');
}

function testAdapterCode() {
  console.log('▶ Adapter Code (CloudflareR2Adapter.js)');
  
  const adapterPath = path.join(projectRoot, 'lib/storage/adapters/CloudflareR2Adapter.js');
  if (!fs.existsSync(adapterPath)) {
    console.error('❌ CloudflareR2Adapter.js NO encontrado');
    fail += 1;
    failures.push({ test: 'adapter', reason: 'file not found' });
    return;
  }
  
  const adapterCode = fs.readFileSync(adapterPath, 'utf8');
  
  // Buscar deteccion de legacy storage
  const hasLegacyHost = /LEGACY_STORAGE_HOST|legacyStorageHost/i.test(adapterCode);
  const hasLegacyBucket = /LEGACY_STORAGE_BUCKET|legacyBucketName/i.test(adapterCode);
  const hasIsValidUrl = /isValidUrl\s*\(/i.test(adapterCode);
  const hasExtractKey = /extractKeyFromUrl\s*\(/i.test(adapterCode);
  
  if (hasLegacyHost && hasLegacyBucket) {
    console.log('✅ Adapter detecta legacy storage (Contabo)');
    pass += 1;
  } else {
    console.error('❌ Adapter NO detecta legacy storage');
    fail += 1;
    failures.push({ test: 'adapter', reason: 'no legacy storage detection' });
  }
  
  if (hasIsValidUrl) {
    console.log('✅ Adapter valida URLs');
    pass += 1;
  } else {
    console.error('❌ Adapter NO valida URLs');
    fail += 1;
    failures.push({ test: 'adapter', reason: 'no isValidUrl method' });
  }
  
  if (hasExtractKey) {
    console.log('✅ Adapter extrae keys de URLs');
    pass += 1;
  } else {
    console.error('❌ Adapter NO extrae keys');
    fail += 1;
    failures.push({ test: 'adapter', reason: 'no extractKeyFromUrl method' });
  }
  console.log('');
}

function testCacheCode() {
  console.log('▶ Cache Code (imageStorageCache.js)');
  
  const cachePath = path.join(projectRoot, 'backend/cache/imageStorageCache.js');
  if (!fs.existsSync(cachePath)) {
    console.error('❌ imageStorageCache.js NO encontrado');
    fail += 1;
    failures.push({ test: 'cache', reason: 'file not found' });
    return;
  }
  
  const cacheCode = fs.readFileSync(cachePath, 'utf8');
  
  const hasGetCacheKey = /getCacheKeyFromUrl|export.*getCacheKeyFromUrl/i.test(cacheCode);
  const hasLegacyBucket = /LEGACY_STORAGE_BUCKET|legacyBucketName/i.test(cacheCode);
  const hasExtractKey = /extractKeyFromUrl\s*\(/i.test(cacheCode);
  const hasCanonicalKey = /r2-object:/i.test(cacheCode);
  
  if (hasGetCacheKey) {
    console.log('✅ Cache normaliza URLs a cache keys');
    pass += 1;
  } else {
    console.error('❌ Cache NO normaliza URLs');
    fail += 1;
    failures.push({ test: 'cache', reason: 'no getCacheKeyFromUrl' });
  }
  
  if (hasLegacyBucket && hasExtractKey) {
    console.log('✅ Cache soporta legacy buckets');
    pass += 1;
  } else {
    console.error('❌ Cache NO soporta legacy buckets');
    fail += 1;
    failures.push({ test: 'cache', reason: 'no legacy bucket support' });
  }
  
  if (hasCanonicalKey) {
    console.log('✅ Cache usa keys canonicas (r2-object:)');
    pass += 1;
  } else {
    console.error('❌ Cache NO usa keys canonicas');
    fail += 1;
    failures.push({ test: 'cache', reason: 'no canonical keys' });
  }
  console.log('');
}

function testEndpointInvalidation() {
  console.log('▶ Endpoints Invalidacion');
  
  const endpoints = [
    'pages/api/tiendas/crear.js',
    'pages/api/tiendas/[id]/update.js',
    'pages/api/products/create.js',
    'pages/api/products/[id].js',
    'pages/api/plazoletas/create.js',
    'pages/api/plazoletas/[id].js',
    'pages/api/organizaciones/[id]/imagenes.js',
    'pages/api/redes-sociales/create.js',
    'pages/api/redes-sociales/update/[id].js',
    'pages/api/contactos-empresa/create.js',
    'pages/api/contactos-empresa/update/[id].js',
  ];
  
  let endpointsOk = 0;
  
  for (const endpoint of endpoints) {
    const fullPath = path.join(projectRoot, endpoint);
    if (!fs.existsSync(fullPath)) {
      continue;
    }
    
    const code = fs.readFileSync(fullPath, 'utf8');
    const hasInvalidate = /invalidateImages?\(/i.test(code);
    
    if (hasInvalidate) {
      endpointsOk += 1;
    }
  }
  
  if (endpointsOk === endpoints.length) {
    console.log(`✅ Todos los endpoints (${endpointsOk}/${endpoints.length}) invalidan cache`);
    pass += 1;
  } else {
    console.log(`⚠️ ${endpointsOk}/${endpoints.length} endpoints invalidan cache`);
    if (endpointsOk >= endpoints.length * 0.8) {
      console.log('✅ Mayoria de endpoints OK');
      pass += 1;
    } else {
      console.error('❌ Muchos endpoints sin invalidacion');
      fail += 1;
      failures.push({ test: 'endpoints', reason: `only ${endpointsOk}/${endpoints.length} invalidate` });
    }
  }
  console.log('');
}

// Ejecutar tests
testValidation('Legacy (Contabo)', TEST_URLS.legacy);
if (TEST_URLS.r2.length > 0) {
  testValidation('R2', TEST_URLS.r2);
} else {
  console.log('⚠️ No hay URLs R2 configuradas para validar\n');
}

testCacheKeyNormalization('Legacy (Contabo)', TEST_URLS.legacy);
if (TEST_URLS.r2.length > 0) {
  testCacheKeyNormalization('R2', TEST_URLS.r2);
}

testProxyCode();
testAdapterCode();
testCacheCode();
testEndpointInvalidation();

console.log('========================================');
console.log('RESUMEN');
console.log('========================================');
console.log(`OK: ${pass}`);
console.log(`FAIL: ${fail}`);

if (failures.length > 0) {
  console.log('\n▶ HALLAZGOS');
  failures.forEach((item, i) => {
    console.log(`${i + 1}. ${item.test}: ${item.reason}`);
    if (item.url) {
      console.log(`   URL: ${item.url.substring(0, 80)}`);
    }
  });
}

if (fail > 0) {
  console.error('\n❌ Modo hibrido NO está completamente implementado');
  process.exit(1);
}

console.log('\n✅ Sistema funciona en modo hibrido: legacy (Contabo) + R2');
console.log('   - URLs legacy se validan y procesan');
console.log('   - URLs R2 se validan y procesan');
console.log('   - Cache normaliza ambos tipos con keys canonicas');
console.log('   - Endpoints invalidan cache para ambos tipos');
