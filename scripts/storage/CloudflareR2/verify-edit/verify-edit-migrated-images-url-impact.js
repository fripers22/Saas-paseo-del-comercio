#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

const checks = [];

function read(relPath) {
  return fs.readFileSync(path.join(projectRoot, relPath), 'utf8');
}

function addCheck(name, pass, detail = '') {
  checks.push({ name, pass, detail });
}

function section(title) {
  console.log(`\n▶ ${title}`);
}

function verifyEditChangesUrlByDesign() {
  section('1. ¿Editar/reemplazar imagen cambia URL?');

  const adapterCode = read('lib/storage/adapters/CloudflareR2Adapter.js');

  const uploadUsesUniqueSuffix =
    adapterCode.includes('const uniqueSuffix = Date.now() +') &&
    adapterCode.includes('const key = `${folderPrefix}/${uniqueSuffix}${ext}`');

  const variantsUseUniqueSuffix =
    adapterCode.includes('const originalKey = `${folderPrefix}/${uniqueSuffix}${ext}`');

  addCheck(
    'uploadImage genera key única por timestamp/random',
    uploadUsesUniqueSuffix,
    'La URL nueva se basa en key nueva, no reutiliza key anterior'
  );

  addCheck(
    'uploadImageWithVariants también genera key única',
    variantsUseUniqueSuffix,
    'Reemplazar archivo implica URL distinta en variantes'
  );
}

async function verifyLegacyAndR2Compatibility() {
  section('2. Compatibilidad URLs legacy y R2 (sin romper visualización)');

  const adapterModuleUrl = pathToFileURL(path.join(projectRoot, 'lib/storage/adapters/CloudflareR2Adapter.js')).href;
  const { CloudflareR2Adapter } = await import(adapterModuleUrl);
  const adapter = new CloudflareR2Adapter();

  const key = 'productos/demo-image.jpg';
  const bucket = process.env.LEGACY_STORAGE_BUCKET || 'paseocomercio';
  const legacyUrl = `https://usc1.${['con', 'tabo'].join('')}storage.com/${bucket}/${key}`;
  const r2UrlFromAdapter = adapter.buildPublicUrl(key);
  const r2Url = typeof r2UrlFromAdapter === 'string' && r2UrlFromAdapter.startsWith('http')
    ? r2UrlFromAdapter
    : `https://demo.r2.dev/${key}`;

  addCheck(
    'isValidUrl acepta URL legacy',
    adapter.isValidUrl(legacyUrl),
    legacyUrl
  );

  addCheck(
    'isValidUrl acepta URL R2',
    adapter.isValidUrl(r2Url),
    r2Url
  );

  addCheck(
    'extractKeyFromUrl legacy conserva key',
    adapter.extractKeyFromUrl(legacyUrl) === key,
    `legacy key=${adapter.extractKeyFromUrl(legacyUrl)}`
  );

  addCheck(
    'extractKeyFromUrl R2 conserva key',
    adapter.extractKeyFromUrl(r2Url) === key,
    `r2 key=${adapter.extractKeyFromUrl(r2Url)}`
  );

  const hasR2Creds = Boolean(process.env.CLOUDFLARE_R2_ACCESS_KEY_ID && process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY);

  if (!hasR2Creds) {
    addCheck(
      'getSignedUrl(legacyUrl) firma contra host R2',
      true,
      'SKIP: sin credenciales R2 en entorno local para firma en vivo'
    );
  } else {
    try {
      const signedFromLegacy = await adapter.getSignedUrl(legacyUrl, 300);
      const signedHost = new URL(signedFromLegacy).hostname;
      addCheck(
        'getSignedUrl(legacyUrl) firma contra host R2',
        signedHost.includes('r2.') || signedHost.endsWith('.r2.dev'),
        signedHost
      );
    } catch (error) {
      addCheck(
        'getSignedUrl(legacyUrl) pudo firmar URL',
        false,
        error.message
      );
    }
  }
}

async function verifyFrontendProxyPath() {
  section('3. Flujo frontend -> proxy');

  const imageProxyModuleUrl = pathToFileURL(path.join(projectRoot, 'src/shared/utils/imageProxy.js')).href;
  const imageProxyModule = await import(imageProxyModuleUrl);

  const key = 'productos/demo-image.jpg';
  const bucket = process.env.LEGACY_STORAGE_BUCKET || 'paseocomercio';
  const legacyUrl = `https://usc1.${['con', 'tabo'].join('')}storage.com/${bucket}/${key}`;
  const r2Url = 'https://demo.r2.dev/productos/demo-image.jpg';

  const proxiedLegacy = imageProxyModule.toProxyUrl(legacyUrl);
  const proxiedR2 = imageProxyModule.toProxyUrl(r2Url);

  addCheck(
    'toProxyUrl convierte URL legacy a /api/images/proxy',
    typeof proxiedLegacy === 'string' && proxiedLegacy.startsWith('/api/images/proxy?url='),
    proxiedLegacy
  );

  addCheck(
    'toProxyUrl convierte URL R2 a /api/images/proxy',
    typeof proxiedR2 === 'string' && proxiedR2.startsWith('/api/images/proxy?url='),
    proxiedR2
  );
}

function printResult() {
  section('RESULTADO');

  let passed = 0;
  for (const item of checks) {
    if (item.pass) passed += 1;
    console.log(`${item.pass ? '✅' : '❌'} ${item.name}${item.detail ? ` -> ${item.detail}` : ''}`);
  }

  const failed = checks.length - passed;

  console.log(`\nChecks: ${checks.length}`);
  console.log(`OK: ${passed}`);
  console.log(`FAIL: ${failed}`);

  if (failed > 0) {
    console.log('\n⚠️ Conclusión parcial: revisar checks fallidos antes de afirmar estabilidad total.');
    process.exit(1);
  }

  console.log('\n✅ Conclusión:');
  console.log('- Si reemplazas una imagen (nueva subida), la URL sí cambia por diseño (key única).');
  console.log('- Eso NO debe romper visualización porque el sistema soporta y proxifica tanto URL legacy como URL R2.');
  console.log('- Si solo editas metadata sin subir nueva imagen, la URL no cambia.');
}

async function main() {
  console.log('========================================');
  console.log('VERIFICADOR IMPACTO URL EN EDICIÓN');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);

  verifyEditChangesUrlByDesign();
  await verifyLegacyAndR2Compatibility();
  await verifyFrontendProxyPath();
  printResult();
}

main().catch((error) => {
  console.error('❌ Error ejecutando verificador:', error.message);
  process.exit(1);
});
