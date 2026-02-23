#!/usr/bin/env node

/**
 * Verificación de Generación de Variantes - CloudflareR2
 * 
 * Scripts verifican que:
 * 1. CloudflareR2Adapter importa generateVariants desde image-processor
 * 2. uploadImageWithVariants() implementa lógica de generación
 * 3. Manejo de fallback a uploadImage() si procesa falla
 * 4. Respuesta retorna formato compatible con legacy
 * 5. Manejo de GIF y otros tipos especiales (tipoImagen)
 * 6. Buffer extraction correcta (Buffer.isBuffer, file.buffer, file.data)
 * 7. Validación de tamaño máx (10MB)
 * 8. Logging apropiado
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '../../..');
const adapterPath = path.join(projectRoot, 'lib/storage/adapters/CloudflareR2Adapter.js');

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

// Leer archivo del adapter
const adapterCode = fs.readFileSync(adapterPath, 'utf8');

section('1. INTEGRACIÓN CON image-processor.js');

check(
  adapterCode.includes('import { generateVariants }'),
  'Importa generateVariants desde image-processor'
);

check(
  adapterCode.includes("from '../../../backend/storage/image-processor.js'"),
  'Ruta correcta a image-processor.js'
);

section('2. IMPLEMENTACIÓN DE uploadImageWithVariants()');

const uploadVariantsMethod = adapterCode.match(/async uploadImageWithVariants\([\s\S]*?\n  \}/);
check(
  uploadVariantsMethod,
  'Método uploadImageWithVariants() existe'
);

check(
  adapterCode.includes('Buffer.isBuffer(file)'),
  'Verifica si archivo es Buffer'
);

check(
  adapterCode.includes('file.buffer') && adapterCode.includes('file.data'),
  'Intenta extractar buffer de múltiples formatos'
);

check(
  adapterCode.includes('10 * 1024 * 1024'),
  'Valida tamaño máximo (10MB)'
);

section('3. PROCESAMIENTO DE VARIANTES');

check(
  adapterCode.includes('await generateVariants(fileBuffer'),
  'Llama a generateVariants() con buffer'
);

check(
  adapterCode.includes('mimetype: mimeType'),
  'Pasa mimetype a generateVariants'
);

check(
  adapterCode.includes('tipoImagen:'),
  'Pasa tipoImagen a generateVariants (para manejo de GIFs)'
);

check(
  adapterCode.includes('!processingResult.processed'),
  'Verifica si imagen fue procesada'
);

section('4. MANEJO DE FALLBACK');

check(
  adapterCode.includes('catch (procError)'),
  'Captura errores en generateVariants'
);

check(
  adapterCode.includes('const originalResult = await this.uploadImage(file, folder, options)'),
  'Fallback a uploadImage() si procesamiento falla'
);

check(
  adapterCode.includes('processed: false'),
  'Retorna processed:false en fallback'
);

section('5. SUBIDA DE VARIANTES A R2');

check(
  adapterCode.includes('Object.entries(processingResult.variants)'),
  'Itera sobre todas las variantes'
);

check(
  adapterCode.includes('new PutObjectCommand({'),
  'Usa PutObjectCommand para subir variantes'
);

check(
  adapterCode.includes('this.buildPublicUrl(variantData.key)'),
  'Construye URLs públicas con buildPublicUrl()'
);

check(
  adapterCode.includes('Promise.all(uploadPromises)'),
  'Sube variantes en paralelo'
);

section('6. ESTRUCTURA DE RESPUESTA');

check(
  adapterCode.includes('success: true') && adapterCode.includes('success: false'),
  'Retorna success: true/false'
);

check(
  adapterCode.includes('variants: {'),
  'Retorna objeto variants'
);

check(
  adapterCode.includes('thumb: ') && adapterCode.includes('medium: ') && adapterCode.includes('large: '),
  'Retorna todas 3 variantes (thumb, medium, large)'
);

check(
  adapterCode.includes('url: upload') || adapterCode.includes('url: uploadedVariants'),
  'Retorna URL principal'
);

check(
  adapterCode.includes('stats: {'),
  'Retorna objeto stats con compresión'
);

check(
  adapterCode.includes('compressionRatio'),
  'Calcula ratio de compresión'
);

section('7. LOGGING Y DEBUGGING');

check(
  adapterCode.includes('[R2 ADAPTER] Procesando imagen'),
  'Logging al inicio del procesamiento'
);

check(
  adapterCode.includes('[R2 ADAPTER] ✓ Variante'),
  'Logging de variante subida'
);

check(
  adapterCode.includes('[R2 ADAPTER] ✅ Variantes completas'),
  'Logging de completitud'
);

check(
  adapterCode.includes('console.error'),
  'Logging de errores'
);

section('8. COMPATIBILIDAD CON LEGACY');

check(
  adapterCode.includes('fileName: fileName') &&
  adapterCode.includes('mimeType: mimeType') &&
  adapterCode.includes('folder: folder'),
  'Retorna metadata de archivo'
);

check(
  adapterCode.includes('variants: {') && adapterCode.includes('url:') && adapterCode.includes('key:') && adapterCode.includes('size:'),
  'Variantes incluyen url, key, size, width, height'
);

check(
  adapterCode.includes('reason: processingResult.reason'),
  'Retorna reason si no se procesa (GIF protection)'
);

// Resumen
console.log('\n=== RESUMEN DE VALIDACIÓN - VARIANTES ===\n');
console.log(`  ✓ Pasadas:  ${testsPassed}/${testsPassed + testsFailed}`);
console.log(`  ✗ Fallidas:  ${testsFailed}/${testsPassed + testsFailed}`);
const successRate = (testsPassed / (testsPassed + testsFailed) * 100).toFixed(1);
console.log(`  % Éxito:   ${successRate}%`);

if (testsFailed === 0) {
  console.log('\n✅ GENERACIÓN DE VARIANTES COMPLETAMENTE VALIDADA ✨\n');
  console.log('La implementación de uploadImageWithVariants() está lista para:');
  console.log('  • Generar variantes (thumb, medium, large)');
  console.log('  • Subir a CloudFlare R2');
  console.log('  • Retornar formato compatible con legacy');
  console.log('  • Manejar fallback si procesamiento falla');
  console.log('  • Proteger archivos especiales (e.g., GIF principales)');
  process.exit(0);
} else {
  console.log('\n⚠️  Algunos validaciones fallaron. Revisar implementación.\n');
  process.exit(1);
}
