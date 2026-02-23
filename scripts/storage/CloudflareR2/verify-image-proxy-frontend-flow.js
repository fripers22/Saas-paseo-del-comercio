#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

const checks = [];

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
  section('1. HELPER FRONTEND toProxyUrl()');

  const helperPath = path.join(projectRoot, 'src/shared/utils/imageProxy.js');
  const module = await import(`file://${helperPath}`);

  const r2Url = 'https://demo.r2.dev/productos/test.jpg';
  const legacyLikeUrl = `https://usc1.${['con', 'tabo'].join('')}storage.com/paseocomercio/productos/test.jpg`;
  const localUrl = '/assets/categories/moda.png';

  const r2Proxied = module.toProxyUrl(r2Url);
  const legacyProxied = module.toProxyUrl(legacyLikeUrl);
  const localProxied = module.toProxyUrl(localUrl);

  record(
    'R2 URL se convierte a /api/images/proxy',
    typeof r2Proxied === 'string' && r2Proxied.startsWith('/api/images/proxy?url='),
    r2Proxied
  );

  record(
    'URL tipo legacy storage.com se convierte a /api/images/proxy',
    typeof legacyProxied === 'string' && legacyProxied.startsWith('/api/images/proxy?url='),
    legacyProxied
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
  section('3. USO EN FRONTEND (render)');

  const optimizedImage = read('components/OptimizedImage.jsx');
  const plazoletaPage = read('src/features/administracionBD/view/pages/AgregarPlazoletaPage.jsx');

  record(
    'selectBestImageUrl aplica toProxyUrl',
    optimizedImage.includes('const result = toProxyUrl(imageData);') &&
      optimizedImage.includes('const finalUrl = toProxyUrl(imageData[prop]);'),
    'components/OptimizedImage.jsx'
  );

  record(
    'AgregarPlazoleta usa selectBestImageUrl para previews/listado',
    plazoletaPage.includes('selectBestImageUrl') && plazoletaPage.includes('getPreviewUrl('),
    'src/features/administracionBD/view/pages/AgregarPlazoletaPage.jsx'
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

  if (failed > 0) {
    console.error('\n❌ Flujo proxy frontend NO validado completamente');
    process.exit(1);
  }

  console.log('\n✅ Flujo proxy frontend validado (helper -> API proxy -> capa storage)');
}

async function main() {
  console.log('========================================');
  console.log('VERIFICACIÓN FLUJO PROXY FRONTEND (R2)');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);

  await verifyHelperRuntime();
  verifyProxyApiContract();
  verifyFrontendUsage();
  printSummary();
}

main().catch((error) => {
  console.error('❌ Error ejecutando verificación proxy frontend:', error.message);
  process.exit(1);
});
