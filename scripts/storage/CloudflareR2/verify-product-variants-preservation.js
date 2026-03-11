#!/usr/bin/env node

/**
 * Verifica preservación de variantes al editar producto
 * mezclando imágenes antiguas + nuevas.
 */

import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

const imageUploadService = await import(
  pathToFileURL(path.join(projectRoot, 'src/features/store/services/imageUploadService.js')).href
);

const { uploadMultipleImages } = imageUploadService;

function assert(name, ok) {
  console.log(`${ok ? '✅' : '❌'} ${name}`);
  return ok;
}

global.window = {
  location: { origin: 'http://localhost:3000' }
};

const originalImage = {
  url_imagen: 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/original-large.jpg',
  url_thumb: 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/original-thumb.jpg',
  url_medium: 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/original-medium.jpg',
  url_large: 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/original-large.jpg',
  variantes: {
    thumb: { url: 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/original-thumb.jpg', width: 150, height: 150 },
    medium: { url: 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/original-medium.jpg', width: 600, height: 600 },
    large: { url: 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/productos/original-large.jpg', width: 1200, height: 1200 }
  }
};

const existingProxyFromMedium = `/api/images/proxy?url=${encodeURIComponent(originalImage.url_medium)}`;

console.log('========================================');
console.log('TEST: PRESERVACIÓN VARIANTES PRODUCTO');
console.log('========================================\n');

const result = await uploadMultipleImages(
  [existingProxyFromMedium],
  'temp_test_product',
  'Producto Test',
  [originalImage]
);

const img = result[0] || {};

let passed = 0;
let total = 0;

total++; if (assert('Retorna al menos 1 imagen procesada', result.length === 1)) passed++;
total++; if (assert('Mantiene URL canónica url_imagen original', img.url_imagen === originalImage.url_imagen)) passed++;
total++; if (assert('Preserva url_thumb', img.url_thumb === originalImage.url_thumb)) passed++;
total++; if (assert('Preserva url_medium', img.url_medium === originalImage.url_medium)) passed++;
total++; if (assert('Preserva url_large', img.url_large === originalImage.url_large)) passed++;
total++; if (assert('Preserva objeto variantes', !!img.variantes && typeof img.variantes === 'object' && !!img.variantes.thumb && !!img.variantes.medium && !!img.variantes.large)) passed++;

const productsServiceContent = fs.readFileSync(path.join(projectRoot, 'backend/supabase/services/products.service.js'), 'utf8');

total++; if (assert('fetchProductComplete expone variantes', productsServiceContent.includes('variantes: parseVariantes(img.variantes)'))) passed++;
total++; if (assert('updateProductComplete evita doble stringify de variantes', productsServiceContent.includes("typeof img.variantes === 'string'"))) passed++;

console.log('\n----------------------------------------');
console.log(`RESULTADO: ${passed}/${total} checks OK`);
console.log('----------------------------------------\n');

if (passed !== total) {
  process.exit(1);
}
