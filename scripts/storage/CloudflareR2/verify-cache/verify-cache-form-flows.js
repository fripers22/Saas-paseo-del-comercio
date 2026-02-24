#!/usr/bin/env node

/**
 * Verifica que los endpoints usados por formularios (create/update/delete)
 * invaliden el cache de imagenes del servidor.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

const FLOWS = [
  {
    name: 'Tienda',
    endpoints: [
      'pages/api/tiendas/crear.js',
      'pages/api/tiendas/[id]/update.js',
      'pages/api/tiendas/[id]/delete.js',
    ],
  },
  {
    name: 'Productos',
    endpoints: [
      'pages/api/products/create.js',
      'pages/api/products/[id].js',
    ],
  },
  {
    name: 'Plazoletas',
    endpoints: [
      'pages/api/plazoletas/create.js',
      'pages/api/plazoletas/[id].js',
    ],
  },
  {
    name: 'Organizaciones',
    endpoints: [
      'pages/api/organizaciones/index.js',
      'pages/api/organizaciones/[id].js',
      'pages/api/organizaciones/[id]/imagenes.js',
    ],
  },
  {
    name: 'Redes Sociales',
    endpoints: [
      'pages/api/redes-sociales/create.js',
      'pages/api/redes-sociales/update/[id].js',
      'pages/api/redes-sociales/delete/[id].js',
    ],
  },
  {
    name: 'Contactos',
    endpoints: [
      'pages/api/contactos-empresa/create.js',
      'pages/api/contactos-empresa/update/[id].js',
      'pages/api/contactos-empresa/delete/[id].js',
    ],
  },
];

function read(relPath) {
  const full = path.join(projectRoot, relPath);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8');
}

function hasInvalidation(code) {
  return /invalidateImages\(|invalidateImage\(/.test(code || '');
}

function hasImport(code) {
  return (code || '').includes('backend/cache/imageStorageCache.js');
}

function hasUrlFields(code) {
  return /url_imagen|url_thumb|url_medium|url_large|url_icono|urlIcono/.test(code || '');
}

let pass = 0;
let fail = 0;

function ok(msg) {
  console.log(`✅ ${msg}`);
  pass += 1;
}

function bad(msg) {
  console.error(`❌ ${msg}`);
  fail += 1;
}

console.log('========================================');
console.log('VERIFICACIÓN CACHE EN FORMULARIOS');
console.log('========================================');
console.log(`Proyecto: ${projectRoot}`);

for (const flow of FLOWS) {
  console.log(`\n▶ ${flow.name}`);
  for (const endpoint of flow.endpoints) {
    const code = read(endpoint);
    if (!code) {
      bad(`${endpoint} no existe`);
      continue;
    }

    const imported = hasImport(code);
    const invalidates = hasInvalidation(code);
    const urlFields = hasUrlFields(code);

    if (imported) {
      ok(`${endpoint} importa imageStorageCache`);
    } else {
      bad(`${endpoint} NO importa imageStorageCache`);
    }

    if (invalidates) {
      ok(`${endpoint} invalida cache de imagenes`);
    } else {
      bad(`${endpoint} NO invalida cache de imagenes`);
    }

    if (urlFields) {
      ok(`${endpoint} referencia campos de URL de imagen`);
    } else {
      console.log(`⚠️ ${endpoint} no muestra campos URL explicitamente`);
    }
  }
}

console.log('\n========================================');
console.log('RESUMEN');
console.log('========================================');
console.log(`OK: ${pass}`);
console.log(`FAIL: ${fail}`);

if (fail > 0) {
  process.exit(1);
}

console.log('\n✅ Todos los formularios invalidan cache de imagenes en sus endpoints.');