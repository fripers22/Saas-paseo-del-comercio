import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

console.log('\n╔════════════════════════════════════════════════════════════════╗');
console.log('║          ESCANEO EXHAUSTIVO SPRINT 4 Y 5                        ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

// ═══════════════════════════════════════════════════════════════════════════════
// SPRINT 4: NORMALIZAR URLs LEGACY EN BD
// ═══════════════════════════════════════════════════════════════════════════════

console.log('┌─ SPRINT 4: NORMALIZAR URLs LEGACY EN BD ─────────────────────────┐\n');

// 4.1 Script de normalización existe
const script4Path = 'scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js';
const script4Exists = fs.existsSync(path.join(__dirname, script4Path));
console.log(`4.1 Script normalización existe: ${script4Exists ? '✅ SI' : '❌ NO'}`);
if (!script4Exists) console.log(`     Falta: ${script4Path}`);

// 4.2 Script detecta url_thumb/url_medium/url_large como legacy
let hasUrlVariantsDetection = false;
if (script4Exists) {
  const scriptContent = fs.readFileSync(path.join(__dirname, script4Path), 'utf8');
  // Buscar si el script procesa url_thumb, url_medium, url_large
  const hasThumb = scriptContent.includes("'url_thumb'") || scriptContent.includes('"url_thumb"');
  const hasMedium = scriptContent.includes("'url_medium'") || scriptContent.includes('"url_medium"');
  const hasLarge = scriptContent.includes("'url_large'") || scriptContent.includes('"url_large"');
  hasUrlVariantsDetection = hasThumb && hasMedium && hasLarge;
  
  console.log(`4.2 Script detecta url_thumb/medium/large: ${hasUrlVariantsDetection ? '✅ SI' : '❌ NO'}`);
  if (!hasUrlVariantsDetection) {
    console.log(`     ❌ CRÍTICO: Script solo lee 'url_imagen' y 'url_large'`);
    console.log(`     ❌ Las variantes legacy (url_thumb, url_medium) NO se procesan`);
    console.log(`     ❌ Por eso reportó "0 actualizadas"`);
  }
}

// 4.3 Conteo real de URLs legacy en BD
console.log(`\n4.3 Estado actual de URLs en BD (muestra de 10):`);

const { data: legacyCheck } = await supabase
  .from('imagen_productos')
  .select('id, url_imagen, url_thumb, url_medium, url_large')
  .limit(10);

const legacyCount = {
  urlImagenR2: 0,
  urlImagenLegacy: 0,
  urlThumbLegacy: 0,
  urlMediumLegacy: 0,
  urlLargeLegacy: 0,
};

if (legacyCheck && legacyCheck.length > 0) {
  legacyCheck.forEach((row) => {
    if (row.url_imagen) {
      if (row.url_imagen.includes('contabo')) legacyCount.urlImagenLegacy++;
      else legacyCount.urlImagenR2++;
    }
    if (row.url_thumb?.includes('contabo')) legacyCount.urlThumbLegacy++;
    if (row.url_medium?.includes('contabo')) legacyCount.urlMediumLegacy++;
    if (row.url_large?.includes('contabo')) legacyCount.urlLargeLegacy++;
  });

  console.log(`     url_imagen R2:       ${legacyCount.urlImagenR2}/10 ✅ (migradas a R2)`);
  console.log(`     url_imagen legacy:   ${legacyCount.urlImagenLegacy}/10 ❌ (siguen legacy)`);
  console.log(`     url_thumb legacy:    ${legacyCount.urlThumbLegacy}/10 ❌ (NO NORMALIZADAS)`);
  console.log(`     url_medium legacy:   ${legacyCount.urlMediumLegacy}/10 ❌ (NO NORMALIZADAS)`);
  console.log(`     url_large legacy:    ${legacyCount.urlLargeLegacy}/10 ❌ (NO NORMALIZADAS)`);
}

// 4.4 Validación: ¿se ejecutó el script realmente?
console.log(`\n4.4 ¿Se ejecutó script de normalización realmente?`);
const { data: totalImages } = await supabase
  .from('imagen_productos')
  .select('id', { count: 'exact' });

console.log(`     Total imágenes en BD: ${totalImages?.length || 0}`);
console.log(`     Script reportó actualizadas: 0`);
console.log(`     ❌ Script NO se ejecutó o tiene BUG (no detecta variantes legacy)`);

// ═══════════════════════════════════════════════════════════════════════════════
// SPRINT 5: SIMPLIFICAR PROXY ENDPOINT
// ═══════════════════════════════════════════════════════════════════════════════

console.log(`\n\n┌─ SPRINT 5: SIMPLIFICAR PROXY ENDPOINT ──────────────────────────┐\n`);

// 5.1 Proxy endpoint existe
const proxyPath = 'src/features/legacy-api/infrastructure/repositories/pages-api/images/proxy.js';
const proxyExists = fs.existsSync(path.join(__dirname, proxyPath));
console.log(`5.1 Proxy endpoint existe: ${proxyExists ? '✅ SI' : '❌ NO'}`);

// 5.2 Proxy NO tiene imports de caches server-side
let hasServerCacheImports = false;
if (proxyExists) {
  const proxyContent = fs.readFileSync(path.join(__dirname, proxyPath), 'utf8');
  const badImports = [
    'getCachedImageWithStatus',
    'getVariantImageCache',
    'imageStorageCache',
    'variantImageCache'
  ];
  hasServerCacheImports = badImports.some(imp => proxyContent.includes(imp));
  
  console.log(`5.2 Proxy sin imports de caches server: ${hasServerCacheImports ? '❌ TIENE' : '✅ LIMPIO'}`);
  if (hasServerCacheImports) {
    console.log(`     ❌ Proxy aún importa caches de servidor`);
  }
}

// 5.3 Proxy funciona como thin passthrough
let isProxyThin = false;
if (proxyExists) {
  const proxyContent = fs.readFileSync(path.join(__dirname, proxyPath), 'utf8');
  const lines = proxyContent.split('\n').length;
  isProxyThin = lines < 50; // thin = menos de 50 líneas
  
  console.log(`5.3 Proxy es thin passthrough (< 50 líneas): ${isProxyThin ? '✅ SI' : '❌ NO'}`);
  console.log(`     Líneas reales: ${lines}`);
}

// 5.4 ¿Proxy sigue siendo necesario?
console.log(`\n5.4 ¿Proxy sigue siendo NECESARIO?`);
if (legacyCount && (legacyCount.urlThumbLegacy > 0 || legacyCount.urlMediumLegacy > 0 || legacyCount.urlLargeLegacy > 0)) {
  console.log(`     ❌ SI, SIGUE SIENDO NECESARIO`);
  console.log(`     Razón: Aún hay URLs legacy en variantes que cargan por proxy`);
  console.log(`     Sprint 5 NO PUEDE COMPLETARSE sin Sprint 4`);
} else {
  console.log(`     ✅ NO, todas las URLs están en R2`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// BONUS: Sprint 6 - Upload endpoints
// ═══════════════════════════════════════════════════════════════════════════════

console.log(`\n\n┌─ BONUS: Sprint 6 - ENDPOINTS DE UPLOAD ──────────────────────────┐\n`);

const uploadPath = 'src/features/legacy-api/infrastructure/repositories/pages-api/imagenes/upload.js';
const uploadExists = fs.existsSync(path.join(__dirname, uploadPath));
console.log(`6.1 Endpoint /api/imagenes/upload existe: ${uploadExists ? '✅ SI' : '❌ NO'}`);

let uploadContent = '';
let stillSavesVariants = false;

if (uploadExists) {
  uploadContent = fs.readFileSync(path.join(__dirname, uploadPath), 'utf8');
  stillSavesVariants = uploadContent.includes('url_thumb:') && 
                       uploadContent.includes('url_medium:') && 
                       uploadContent.includes('url_large:');
  
  console.log(`6.2 Upload SIGUE guardando variantes: ${stillSavesVariants ? '❌ SI (BUG)' : '✅ NO'}`);
  
  if (stillSavesVariants) {
    console.log(`     ❌ VIOLACIÓN DE SPRINT 6`);
    console.log(`     El endpoint aún hace: uploadImageWithVariants() y persiste url_thumb/medium/large`);
    console.log(`     Debería: Usar uploadImage() y guardar SOLO url_imagen`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESUMEN FINAL
// ═══════════════════════════════════════════════════════════════════════════════

console.log(`\n\n╔════════════════════════════════════════════════════════════════╗`);
console.log(`║                      RESUMEN FINAL                              ║`);
console.log(`╚════════════════════════════════════════════════════════════════╝\n`);

const sprint4Done = script4Exists && hasUrlVariantsDetection && (legacyCount.urlThumbLegacy === 0 && legacyCount.urlMediumLegacy === 0);
const sprint5Done = isProxyThin && !hasServerCacheImports && !legacyCount.urlThumbLegacy && !legacyCount.urlMediumLegacy;

console.log(`Sprint 4 - Normalizar URLs legacy: ${sprint4Done ? '✅ 100% COMPLETO' : '❌ INCOMPLETO'}`);
console.log(`Sprint 5 - Simplificar proxy:      ${sprint5Done ? '✅ 100% COMPLETO' : '❌ INCOMPLETO'}`);

console.log(`\n┌─ TAREAS PENDIENTES ──────────────────────────────────────────────┐\n`);

if (!hasUrlVariantsDetection) {
  console.log(`❌ SPRINT 4.2: Agregar url_thumb/url_medium/url_large al script de normalización`);
  console.log(`   Archivo: scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js`);
  console.log(`   Línea ~44: Agregar 'url_thumb', 'url_medium', 'url_large' a columns[]`);
  console.log(`   Línea ~174-190: Procesar url_thumb/medium/large en processRow()`);
}

if (legacyCount && (legacyCount.urlThumbLegacy > 0 || legacyCount.urlMediumLegacy > 0 || legacyCount.urlLargeLegacy > 0)) {
  console.log(`\n❌ SPRINT 4.3: EJECUTAR script de normalización contra BD`);
  console.log(`   Comando: node scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js`);
  console.log(`   Conteo faltante: ~${legacyCount.urlThumbLegacy + legacyCount.urlMediumLegacy + legacyCount.urlLargeLegacy} variantes legacy`);
}

if (hasServerCacheImports) {
  console.log(`\n❌ SPRINT 5.1: Remover imports de caches server del proxy`);
  console.log(`   Archivo: ${proxyPath}`);
}

if (uploadExists && stillSavesVariants) {
  console.log(`\n❌ SPRINT 6.1: Eliminar persistencia de variantes en endpoint upload`);
  console.log(`   Archivo: ${uploadPath}`);
  console.log(`   Cambiar: uploadImageWithVariants() → uploadImage()`);
  console.log(`   Remover: url_thumb, url_medium, url_large del insertData`);
}

console.log(`\n└──────────────────────────────────────────────────────────────────┘\n`);
