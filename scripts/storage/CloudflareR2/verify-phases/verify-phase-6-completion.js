#!/usr/bin/env node

/**
 * Verificación de Fase 6 - Retiro legacy y limpieza runtime
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

let testsPassed = 0;
let testsFailed = 0;

function check(condition, message, details = '') {
  if (condition) {
    console.log(`✅ ${message}`);
    testsPassed++;
  } else {
    console.error(`❌ ${message}`);
    if (details) console.error(`   ${details}`);
    testsFailed++;
  }
}

function section(title) {
  console.log(`\n▶ ${title}`);
}

function readFile(relativePath) {
  const fullPath = path.join(projectRoot, relativePath);
  return fs.readFileSync(fullPath, 'utf8');
}

function exists(relativePath) {
  return fs.existsSync(path.join(projectRoot, relativePath));
}

function collectFiles(dirRelative, allowedExt = new Set(['.js', '.jsx', '.ts', '.tsx'])) {
  const root = path.join(projectRoot, dirRelative);
  if (!fs.existsSync(root)) return [];

  const files = [];
  const stack = [root];

  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });

    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (allowedExt.has(ext)) {
          files.push(path.relative(projectRoot, full).replace(/\\/g, '/'));
        }
      }
    }
  }

  return files;
}

function findPatternInFiles(files, pattern) {
  const matches = [];

  for (const file of files) {
    const code = readFile(file);
    if (pattern.test(code)) {
      matches.push(file);
    }
  }

  return matches;
}

console.log('▶ VERIFICACIÓN DE FASE 6 - RETIRO LEGACY RUNTIME');
console.log(`ℹ️  Proyecto: ${projectRoot}`);

section('1. DEFAULT Y PROVIDER ACTIVO');

const storageConfig = readFile('lib/storage/config.js');
check(
  storageConfig.includes("process.env.STORAGE_PROVIDER || 'cloudflare-r2'"),
  'Default provider es cloudflare-r2 en lib/storage/config.js'
);

section('2. CARGA DE ADAPTADORES RUNTIME');

const imageStorageService = readFile('lib/storage/ImageStorageService.js');
check(
  !imageStorageService.includes('ContaboAdapter'),
  'ImageStorageService no importa adaptador legacy retirado'
);
check(
  imageStorageService.includes("'cloudflare-r2': CloudflareR2Adapter"),
  'ImageStorageService mantiene mapeo de CloudflareR2Adapter'
);

section('3. ACOPLAMIENTOS LEGACY EN RUNTIME');

const runtimeFiles = [
  ...collectFiles('pages'),
  ...collectFiles('src'),
  ...collectFiles('lib'),
  ...collectFiles('components'),
  ...collectFiles('backend/supabase'),
].filter(file => !file.startsWith('scripts/'));

const legacyImageCacheRefs = findPatternInFiles(runtimeFiles, /legacyImageCache\.js|contaboImageCache\.js/);
check(
  legacyImageCacheRefs.length === 0,
  'No hay imports runtime a cache legacy retirado',
  `Archivos: ${legacyImageCacheRefs.join(', ')}`
);

const legacyImagesServiceRefs = findPatternInFiles(runtimeFiles, /backend\/(legacy_images|storage_images)\//);
check(
  legacyImagesServiceRefs.length === 0,
  'No hay imports runtime a backend de imágenes legacy',
  `Archivos: ${legacyImagesServiceRefs.join(', ')}`
);

section('4. HOSTS HARDCODEADOS EN CONFIGURACIÓN WEB');

const nextConfigCode = readFile('next.config.js');
const knownLegacyHost = (process.env.LEGACY_STORAGE_HOST || '').replace(/^https?:\/\//, '');
check(
  !knownLegacyHost || !nextConfigCode.includes(knownLegacyHost),
  'next.config.js no contiene host hardcodeado legacy'
);

section('5. ARCHIVOS .env DE REFERENCIA');

const envFiles = ['.env.example', 'backend/.env.example', '.env.production.example'];
for (const envFile of envFiles) {
  check(exists(envFile), `${envFile} existe`);
  if (!exists(envFile)) continue;

  const content = readFile(envFile);
  check(
    content.includes('STORAGE_PROVIDER=cloudflare-r2'),
    `${envFile} define STORAGE_PROVIDER=cloudflare-r2`
  );
}

section('RESUMEN');
const total = testsPassed + testsFailed;
const successRate = total > 0 ? ((testsPassed / total) * 100).toFixed(1) : '0.0';

console.log(`\n  ✓ Pasadas:  ${testsPassed}/${total}`);
console.log(`  ✗ Fallidas: ${testsFailed}/${total}`);
console.log(`  % Éxito:    ${successRate}%\n`);

if (testsFailed > 0) {
  console.error('❌ FASE 6 INCOMPLETA - Hay acoplamientos runtime pendientes');
  process.exit(1);
}

console.log('✅ FASE 6 COMPLETADA - Runtime desacoplado de legacy');
process.exit(0);
