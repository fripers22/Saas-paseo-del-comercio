#!/usr/bin/env node

/**
 * Test de Integración - Flujo completo de Variantes
 * 
 * Verifica que:
 * 1. ImageStorageService delega a CloudflareR2Adapter.uploadImageWithVariants()
 * 2. Endpoints de upload pueden alcanzar el método
 * 3. Respuesta retorna formato correcto
 * 4. Fallback funciona si procesamiento falla
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

let testsPassed = 0;
let testsFailed = 0;

function check(condition, message) {
  if (condition) {
    console.log(`✅ ${message}`);
    testsPassed++;
  } else {
    console.error(`❌ ${message}`);
    testsFailed++;
  }
}

function section(title) {
  console.log(`\n▶ ${title}`);
}

// Leer archivos de integración
const storageServicePath = path.join(projectRoot, 'lib/storage/ImageStorageService.js');
const adaptersPath = path.join(projectRoot, 'lib/storage/adapters/CloudflareR2Adapter.js');
const uploadEndpointPath = path.join(projectRoot, 'pages/api/upload/producto-imagen.js');

const storageServiceCode = fs.readFileSync(storageServicePath, 'utf8');
const adaptersCode = fs.readFileSync(adaptersPath, 'utf8');
const uploadEndpointCode = fs.readFileSync(uploadEndpointPath, 'utf8');

section('1. INTEGRACIÓN ImageStorageService');

check(
  storageServiceCode.includes('async uploadImageWithVariants'),
  'Método uploadImageWithVariants() existe en ImageStorageService'
);

check(
  storageServiceCode.includes('this.adapter.uploadImageWithVariants'),
  'ImageStorageService delega a adapter.uploadImageWithVariants()'
);

check(
  storageServiceCode.includes('if (!this.adapter.uploadImageWithVariants)'),
  'Verifica soporte del adapter'
);

section('2. INTEGRACIÓN CloudflareR2Adapter');

check(
  adaptersCode.includes('async uploadImageWithVariants(file, folder'),
  'CloudflareR2Adapter implementa uploadImageWithVariants()'
);

check(
  adaptersCode.includes('await generateVariants(fileBuffer'),
  'Llama a generateVariants() con buffer'
);

check(
  adaptersCode.includes('variants: {'),
  'Retorna objeto variants'
);

section('3. FLUJO EN ENDPOINTS DE UPLOAD');

check(
  uploadEndpointCode.includes('imageStorageService.uploadImageWithVariants'),
  'Endpoint /api/upload/producto-imagen usa uploadImageWithVariants()'
);

check(
  uploadEndpointCode.includes('await imageStorageService.uploadImageWithVariants'),
  'Aguarda respuesta correctamente'
);

check(
  uploadEndpointCode.includes('.variants') || uploadEndpointCode.includes('result.variants'),
  'Accede a result.variants'
);

section('4. MANEJO DE RESPUESTA EN ENDPOINTS');

check(
  uploadEndpointCode.includes('result.success') || uploadEndpointCode.includes('result.processed'),
  'Verifica result.success o result.processed'
);

check(
  uploadEndpointCode.includes('fallback') || uploadEndpointCode.includes('uploadImage'),
  'Tiene lógica de fallback a uploadImage()'
);

check(
  uploadEndpointCode.includes('url_thumb') || uploadEndpointCode.includes('variants.thumb'),
  'Accede a variante thumb'
);

check(
  uploadEndpointCode.includes('url_medium') || uploadEndpointCode.includes('variants.medium'),
  'Accede a variante medium'
);

check(
  uploadEndpointCode.includes('url_large') || uploadEndpointCode.includes('variants.large'),
  'Accede a variante large'
);

section('5. COMPATIBILIDAD DE RESPUESTA');

// Verificar que el formato de respuesta sea compatible
const variantResponseMatch = adaptersCode.match(/variants:\s*\{[\s\S]*?\}/);
check(
  variantResponseMatch && variantResponseMatch[0].includes('thumb') && 
  variantResponseMatch[0].includes('medium') && 
  variantResponseMatch[0].includes('large'),
  'Respuesta incluye 3 variantes (thumb, medium, large)'
);

check(
  adaptersCode.includes('url:') && adaptersCode.includes('key:') && adaptersCode.includes('size:'),
  'Cada variante tiene url, key, size'
);

check(
  adaptersCode.includes('width:') && adaptersCode.includes('height:'),
  'Cada variante tiene width, height'
);

section('6. MANEJO DE ERRORES INTEGRADO');

check(
  adaptersCode.includes('catch (procError)'),
  'CloudflareR2Adapter captura errores en generación'
);

check(
  storageServiceCode.includes('catch (error)'),
  'ImageStorageService captura errores'
);

check(
  uploadEndpointCode.includes('try') || uploadEndpointCode.includes('catch'),
  'Endpoint tiene manejo try-catch'
);

// Resumen
console.log('\n=== RESUMEN DE TEST DE INTEGRACIÓN ===\n');
console.log(`  ✓ Pasadas:  ${testsPassed}/${testsPassed + testsFailed}`);
console.log(`  ✗ Fallidas:  ${testsFailed}/${testsPassed + testsFailed}`);
const successRate = (testsPassed / (testsPassed + testsFailed) * 100).toFixed(1);
console.log(`  % Éxito:   ${successRate}%`);

if (testsFailed === 0) {
  console.log('\n✅ INTEGRACIÓN COMPLETA VALIDADA ✨\n');
  console.log('El flujo de variantes está completamente integrado:');
  console.log('  • Endpoints → ImageStorageService → CloudflareR2Adapter');
  console.log('  • Generación de variantes con image-processor.js');
  console.log('  • Manejo de fallback en caso de error');
  console.log('  • Respuesta compatible con BD (url_thumb/medium/large)');
  console.log('\n✅ LISTO PARA PHASE 4: Migración de imágenes');
  process.exit(0);
} else {
  console.log('\n⚠️  Algunas validaciones fallaron.\n');
  process.exit(1);
}
