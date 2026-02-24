#!/usr/bin/env node

/**
 * Verifica integración de cache e invalidación en endpoints runtime
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

const endpointFiles = [
  'pages/api/tiendas/crear.js',
  'pages/api/tiendas/[id]/update.js',
  'pages/api/tiendas/[id]/delete.js',
  'pages/api/products/create.js',
  'pages/api/products/[id].js',
  'pages/api/plazoletas/create.js',
  'pages/api/plazoletas/[id].js',
  'pages/api/organizaciones/index.js',
  'pages/api/organizaciones/[id].js',
  'pages/api/contactos-empresa/delete/[id].js',
  'pages/api/redes-sociales/delete/[id].js',
];

let pass = 0;
let fail = 0;

function ok(msg) {
  console.log(`✅ ${msg}`);
  pass++;
}

function bad(msg) {
  console.error(`❌ ${msg}`);
  fail++;
}

function read(relPath) {
  const full = path.join(projectRoot, relPath);
  if (!fs.existsSync(full)) {
    bad(`${relPath} no existe`);
    return null;
  }
  return fs.readFileSync(full, 'utf8');
}

console.log('▶ VERIFICACIÓN CACHE/INVALIDACIÓN EN ENDPOINTS');
console.log(`ℹ️  Proyecto: ${projectRoot}\n`);

for (const file of endpointFiles) {
  const code = read(file);
  if (!code) continue;

  const hasImport = code.includes('backend/cache/imageStorageCache.js');
  const hasInvalidateCall = /invalidateImages\(|invalidateImage\(/.test(code);
  const hasUrlFields = /url_imagen|url_thumb|url_medium|url_large/.test(code);

  if (hasImport) {
    ok(`${file} importa imageStorageCache`);
  } else {
    bad(`${file} NO importa imageStorageCache`);
  }

  if (hasInvalidateCall) {
    ok(`${file} ejecuta invalidación de cache de imágenes`);
  } else {
    bad(`${file} NO ejecuta invalidación de cache de imágenes`);
  }

  if (hasUrlFields) {
    ok(`${file} considera campos de URL de imagen`);
  } else {
    console.log(`⚠️ ${file} no evidencia campos URL explícitos (revisar si invalida por agregado)`);
  }
}

console.log('\n▶ RESUMEN');
console.log(`  ✓ Pasadas:  ${pass}`);
console.log(`  ✗ Fallidas: ${fail}`);

if (fail > 0) {
  console.error('\n❌ INVALIDACIÓN INCOMPLETA EN ENDPOINTS');
  process.exit(1);
}

console.log('\n✅ INVALIDACIÓN EN ENDPOINTS VALIDADA');
