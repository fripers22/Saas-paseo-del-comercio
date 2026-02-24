#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

function read(relPath) {
  const abs = path.join(projectRoot, relPath);
  if (!fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, 'utf8');
}

const checks = [];
function add(flow, check, pass, detail = '') {
  checks.push({ flow, check, pass, detail });
}

function verifyCompatibility() {
  const adapter = read('lib/storage/adapters/CloudflareR2Adapter.js') || '';

  add('Global', 'isValidUrl acepta legacy host/url',
    adapter.includes('this.legacyStorageHost') &&
    adapter.includes('if (this.legacyStorageHost && host === this.legacyStorageHost) return true;') &&
    adapter.includes("if (pathParts[0] === legacyBucketName && pathParts.length > 1) return true;"),
    'CloudflareR2Adapter.isValidUrl()'
  );

  add('Global', 'deleteImageByUrl usa extractKeyFromUrl (legacy + R2)',
    adapter.includes('async deleteImageByUrl(url)') &&
    adapter.includes('const key = this.extractKeyFromUrl(url);') &&
    adapter.includes('return await this.deleteImage(key);'),
    'CloudflareR2Adapter.deleteImageByUrl()'
  );
}

function verifyStoreFlow() {
  const apiUpdate = read('pages/api/tiendas/[id]/update.js') || '';
  const apiDelete = read('pages/api/tiendas/[id]/delete.js') || '';

  add('Tienda', 'Update elimina imagen anterior en storage (R2)',
    apiUpdate.includes('ImageStorageService.deleteImageByUrl(urlAnterior)'),
    'pages/api/tiendas/[id]/update.js'
  );

  add('Tienda', 'Update elimina variantes (thumb/medium/large)',
    apiUpdate.includes('url_thumb') && apiUpdate.includes('deleteImageByUrl(imagenActual.url_thumb)') &&
    apiUpdate.includes('deleteImageByUrl(imagenActual.url_medium)') &&
    apiUpdate.includes('deleteImageByUrl(imagenActual.url_large)'),
    'No se encontró limpieza explícita de variantes en update'
  );

  add('Tienda', 'Delete endpoint elimina imagen en storage (R2)',
    apiDelete.includes('ImageStorageService.deleteImageByUrl(imagen.url_imagen)'),
    'pages/api/tiendas/[id]/delete.js'
  );

  add('Tienda', 'Delete endpoint elimina registro en BD',
    apiDelete.includes(".from(\"imagen_tienda\")") && apiDelete.includes('.delete().eq("tienda_id", id)'),
    'pages/api/tiendas/[id]/delete.js'
  );

  add('Tienda', 'Delete endpoint elimina variantes (thumb/medium/large)',
    apiDelete.includes('imagen.url_thumb') && apiDelete.includes('imagen.url_medium') && apiDelete.includes('imagen.url_large'),
    'No se encontró limpieza explícita de variantes en delete'
  );
}

function verifyProductFlow() {
  const service = read('backend/supabase/services/products.service.js') || '';

  add('Producto', 'Update elimina imagen principal en storage',
    service.includes('await ImageStorageService.deleteImageByUrl(imagen.url_imagen);'),
    'products.service.js update'
  );

  add('Producto', 'Update elimina variantes en storage',
    service.includes('await ImageStorageService.deleteImageByUrl(imagen.url_thumb);') &&
    service.includes('await ImageStorageService.deleteImageByUrl(imagen.url_medium);') &&
    service.includes('await ImageStorageService.deleteImageByUrl(imagen.url_large);'),
    'products.service.js update'
  );

  add('Producto', 'Update elimina registro de imagen en BD',
    service.includes(".from('imagen_productos')") && service.includes('.delete()') && service.includes('.eq(\'id\', imagen.id)'),
    'products.service.js update'
  );

  add('Producto', 'Delete completo elimina storage + BD de imágenes',
    service.includes('deleteProductComplete') &&
    service.includes('await ImageStorageService.deleteImageByUrl(imagen.url_imagen);') &&
    service.includes(".from('imagen_productos')") &&
    service.includes('.delete()') &&
    service.includes(".eq('id_producto', productId)"),
    'products.service.js delete'
  );
}

function verifyPlazaFlow() {
  const api = read('pages/api/plazoletas/[id].js') || '';

  add('Plazoleta', 'Delete elimina principal y variantes en storage',
    api.includes('await ImageStorageService.deleteImageByUrl(imagen.url_imagen);') &&
    api.includes('if (imagen.url_thumb) await ImageStorageService.deleteImageByUrl(imagen.url_thumb);') &&
    api.includes('if (imagen.url_medium) await ImageStorageService.deleteImageByUrl(imagen.url_medium);') &&
    api.includes('if (imagen.url_large) await ImageStorageService.deleteImageByUrl(imagen.url_large);'),
    'pages/api/plazoletas/[id].js'
  );

  add('Plazoleta', 'Delete elimina registro de imágenes en BD',
    api.includes(".from('imagen_plazoleta')") && api.includes('.delete()') && api.includes(".eq('id_ubicacion', plazoletaId)"),
    'pages/api/plazoletas/[id].js'
  );
}

function verifyOrganizationFlow() {
  const api = read('pages/api/organizaciones/[id]/imagenes.js') || '';

  add('Organización', 'Reemplazo logo elimina principal y variantes en storage',
    api.includes('await ImageStorageService.deleteImageByUrl(logoAnterior.url_imagen);') &&
    api.includes('if (logoAnterior.url_thumb) await ImageStorageService.deleteImageByUrl(logoAnterior.url_thumb);') &&
    api.includes('if (logoAnterior.url_medium) await ImageStorageService.deleteImageByUrl(logoAnterior.url_medium);') &&
    api.includes('if (logoAnterior.url_large) await ImageStorageService.deleteImageByUrl(logoAnterior.url_large);'),
    'pages/api/organizaciones/[id]/imagenes.js'
  );

  add('Organización', 'Reemplazo logo elimina registro antiguo en BD',
    api.includes('await ImagenOrganizacionModel.delete(logoAnterior.id);'),
    'pages/api/organizaciones/[id]/imagenes.js'
  );
}

function verifyContactFlow() {
  const frontend = read('src/features/administracionBD/view/pages/GestionarContactosPage.jsx') || '';
  const apiDelete = read('pages/api/contactos-empresa/delete/[id].js') || '';

  add('Contactos', 'Frontend edición/remoción llama /api/imagenes/delete',
    frontend.includes("await fetch('/api/imagenes/delete'"),
    'GestionarContactosPage.jsx'
  );

  add('Contactos', 'DELETE de contacto elimina imagen en storage',
    apiDelete.includes('ImageStorageService.deleteImageByUrl') || apiDelete.includes('/api/imagenes/delete'),
    'El endpoint delete de contacto elimina solo BD, no storage'
  );
}

function verifySocialFlow() {
  const frontend = read('src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx') || '';
  const apiDelete = read('pages/api/redes-sociales/delete/[id].js') || '';

  add('Redes Sociales', 'Frontend edición/remoción llama /api/imagenes/delete',
    frontend.includes("await fetch('/api/imagenes/delete'"),
    'GestionarRedesSocialesPage.jsx'
  );

  add('Redes Sociales', 'DELETE de red social elimina imagen en storage',
    apiDelete.includes('ImageStorageService.deleteImageByUrl') || apiDelete.includes('/api/imagenes/delete'),
    'El endpoint delete de red social elimina solo BD, no storage'
  );
}

function printSummary() {
  const byFlow = new Map();
  for (const item of checks) {
    if (!byFlow.has(item.flow)) byFlow.set(item.flow, []);
    byFlow.get(item.flow).push(item);
  }

  console.log('========================================');
  console.log('VERIFICACIÓN ELIMINACIÓN IMÁGENES (R2)');
  console.log('========================================');

  let total = 0;
  let passed = 0;

  for (const [flow, items] of byFlow.entries()) {
    const flowPass = items.filter(i => i.pass).length;
    console.log(`\n▶ ${flow} (${flowPass}/${items.length})`);
    for (const item of items) {
      total += 1;
      if (item.pass) passed += 1;
      console.log(`${item.pass ? '✅' : '❌'} ${item.check}${item.detail ? ` -> ${item.detail}` : ''}`);
    }
  }

  const failed = total - passed;
  console.log('\n========================================');
  console.log('RESUMEN');
  console.log('========================================');
  console.log(`Checks: ${total}`);
  console.log(`OK: ${passed}`);
  console.log(`FAIL: ${failed}`);

  if (failed > 0) {
    console.log('\n⚠️ Hay huecos en algunos flujos de eliminación (ver checks ❌).');
    process.exitCode = 1;
  } else {
    console.log('\n✅ Todos los flujos auditados eliminan correctamente en storage + BD.');
  }
}

function main() {
  verifyCompatibility();
  verifyStoreFlow();
  verifyProductFlow();
  verifyPlazaFlow();
  verifyOrganizationFlow();
  verifyContactFlow();
  verifySocialFlow();
  printSummary();
}

main();
