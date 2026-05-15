#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = resolveProjectRoot();

const checks = [];
const residualToProxyUsages = [];

const TARGET_VIEW_DIRS = [
  'src/features/home',
  'src/features/filtro',
  'src/features/category',
  'src/features/organization',
  'src/features/dashboard',
  'src/features/plazoletas',
];

function resolveProjectRoot() {
  const fromScript = path.resolve(__dirname, '../../../..');
  if (fs.existsSync(path.join(fromScript, 'package.json'))) {
    return fromScript;
  }

  const fromCwd = process.cwd();
  if (fs.existsSync(path.join(fromCwd, 'package.json'))) {
    return fromCwd;
  }

  throw new Error('No se pudo resolver la raiz del proyecto (package.json no encontrado)');
}

function read(relPath) {
  const absPath = path.join(projectRoot, relPath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Archivo no existe: ${relPath}`);
  }
  return fs.readFileSync(absPath, 'utf8');
}

function record(name, pass, detail = '') {
  checks.push({ name, pass, detail });
}

function section(title) {
  console.log(`\n▶ ${title}`);
}

async function verifyHelperRuntime() {
  section('1. HELPERS FRONTEND (buildImageUrl + toProxyUrl)');

  const transformPath = path.join(projectRoot, 'src/shared/utils/imageTransform.js');
  const proxyPath = path.join(projectRoot, 'src/shared/utils/imageProxy.js');

  const transformModule = await import(`file://${transformPath}`);
  const proxyModule = await import(`file://${proxyPath}`);

  const r2Url = 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/test.jpg';
  const imgUrl = 'https://img.paseodelcomercio.com/productos/test.jpg';
  const legacyLikeUrl = `https://usc1.${['con', 'tabo'].join('')}storage.com/paseocomercio/productos/test.jpg`;
  const localUrl = '/assets/categories/moda.png';

  const transformedFromR2 = transformModule.buildImageUrl(r2Url, 'medium');
  const transformedFromImg = transformModule.buildImageUrl(imgUrl, 'medium');
  const transformedLegacy = transformModule.buildImageUrl(legacyLikeUrl, 'medium');

  const r2Proxied = proxyModule.toProxyUrl(r2Url);
  const legacyProxied = proxyModule.toProxyUrl(legacyLikeUrl);
  const localProxied = proxyModule.toProxyUrl(localUrl);

  record(
    'buildImageUrl transforma host img.paseodelcomercio.com',
    typeof transformedFromImg === 'string' && transformedFromImg.startsWith('https://images.paseodelcomercio.com/'),
    transformedFromImg
  );

  record(
    'buildImageUrl transforma host R2 publico',
    typeof transformedFromR2 === 'string' && transformedFromR2.startsWith('https://images.paseodelcomercio.com/'),
    transformedFromR2
  );

  record(
    'buildImageUrl conserva URL legacy sin transform (fallback de compatibilidad)',
    transformedLegacy === legacyLikeUrl,
    transformedLegacy
  );

  record(
    'toProxyUrl convierte URL tipo legacy a /api/images/proxy',
    typeof legacyProxied === 'string' && legacyProxied.startsWith('/api/images/proxy?url='),
    legacyProxied
  );

  record(
    'toProxyUrl para URL R2 publica mantiene comportamiento valido (directo o proxy)',
    typeof r2Proxied === 'string' && (r2Proxied.startsWith('http') || r2Proxied.startsWith('/api/images/proxy?url=')),
    r2Proxied
  );

  record(
    'URL local NO se proxifica',
    localProxied === localUrl,
    localProxied
  );
}

function verifyProxyApiContract() {
  section('2. API PROXY /api/images/proxy');

  const apiProxy = read('pages/api/images/proxy.js');

  record(
    'Proxy valida URL con ImageStorage.isValidUrl',
    apiProxy.includes('ImageStorage.isValidUrl(decodedUrl)'),
    'pages/api/images/proxy.js'
  );

  record(
    'Proxy firma URL con getSignedUrl',
    apiProxy.includes('ImageStorage.getSignedUrl(decodedUrl, 21600)'),
    'pages/api/images/proxy.js'
  );

  record(
    'Proxy descarga bytes vía ImageStorage.downloadImage',
    apiProxy.includes('ImageStorage.downloadImage(finalUrl)'),
    'pages/api/images/proxy.js'
  );
}

function verifyFrontendUsage() {
  section('3. USO EN FRONTEND (render actual)');

  const optimizedImage = read('components/OptimizedImage.jsx');
  const productsSlider = read('src/features/category/view/components/ProductsSlider/ProductsSlider.jsx');

  record(
    'OptimizedImage importa buildImageUrl',
    optimizedImage.includes("import { buildImageUrl, buildImageSrcSet } from '@/shared/utils/imageTransform';"),
    'components/OptimizedImage.jsx'
  );

  record(
    'selectBestImageUrl delega a buildImageUrl',
    optimizedImage.includes('return buildImageUrl(imageData, preferredSize);'),
    'components/OptimizedImage.jsx'
  );

  record(
    'ProductsSlider usa buildImageUrl (migrado en Sprint 3)',
    productsSlider.includes('buildImageUrl(product.image, \'medium\')'),
    'src/features/category/view/components/ProductsSlider/ProductsSlider.jsx'
  );
}

function walkFiles(dirPath, collector = []) {
  if (!fs.existsSync(dirPath)) return collector;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const absPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkFiles(absPath, collector);
      continue;
    }

    if (!entry.isFile()) continue;
    if (!/\.(js|jsx)$/.test(entry.name)) continue;
    collector.push(absPath);
  }

  return collector;
}

function verifyTargetViewsResidualProxyUsage() {
  section('4. BARRIDO DE VISTAS OBJETIVO (residuales toProxyUrl)');

  for (const relDir of TARGET_VIEW_DIRS) {
    const absDir = path.join(projectRoot, relDir);
    const files = walkFiles(absDir, []);

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      if (!content.includes('toProxyUrl')) continue;

      const relPath = path.relative(projectRoot, filePath).replace(/\\/g, '/');
      const lines = content.split(/\r?\n/);
      const firstLine = lines.findIndex((line) => line.includes('toProxyUrl')) + 1;
      residualToProxyUsages.push(`${relPath}:${firstLine}`);
    }
  }

  record(
    'No quedan usos de toProxyUrl en vistas objetivo',
    residualToProxyUsages.length === 0,
    residualToProxyUsages.length === 0 ? 'Sin residuales' : `${residualToProxyUsages.length} archivo(s) con residual`
  );
}

function printSummary() {
  section('RESUMEN');

  const passed = checks.filter(c => c.pass).length;
  const failed = checks.length - passed;

  for (const check of checks) {
    const icon = check.pass ? '✅' : '❌';
    const detail = check.detail ? ` -> ${check.detail}` : '';
    console.log(`${icon} ${check.name}${detail}`);
  }

  console.log(`\nTotal: ${checks.length}`);
  console.log(`Pasadas: ${passed}`);
  console.log(`Fallidas: ${failed}`);

  if (residualToProxyUsages.length > 0) {
    console.log('\n▶ RESIDUALES toProxyUrl (vistas objetivo)');
    residualToProxyUsages.forEach((item) => console.log(`- ${item}`));
  }

  if (failed > 0) {
    console.error('\n❌ Flujo frontend NO validado completamente para la migracion a transform');
    process.exit(1);
  }

  console.log('\n✅ Flujo frontend validado para helpers y vistas objetivo');
}

async function main() {
  console.log('========================================');
  console.log('VERIFICACIÓN FLUJO PROXY FRONTEND (R2)');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);

  await verifyHelperRuntime();
  verifyProxyApiContract();
  verifyFrontendUsage();
  verifyTargetViewsResidualProxyUsage();
  printSummary();
}

main().catch((error) => {
  console.error('❌ Error ejecutando verificación proxy frontend:', error.message);
  process.exit(1);
});
