#!/usr/bin/env node

/**
 * Test de generateVariants con imagen real
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateVariants } from '../../../backend/storage/image-processor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

console.log('========================================');
console.log('TEST: GENERACIÓN DE VARIANTES');
console.log('========================================\n');

// Buscar una imagen de prueba (puede ser cualquier JPG/PNG pequeña)
const testImages = [
  path.join(projectRoot, 'public/assets/categories/comidas.png'),
  path.join(projectRoot, 'public/assets/categories/moda.png'),
  path.join(projectRoot, 'public/assets/categories/belleza.jpeg'),
  path.join(projectRoot, 'public/assets/categories/hogar.jpeg'),
  path.join(projectRoot, 'public/assets/categories/automotriz.png')
];

let testImagePath = null;
for (const imgPath of testImages) {
  if (fs.existsSync(imgPath)) {
    testImagePath = imgPath;
    console.log(`✓ Usando imagen de prueba: ${path.basename(imgPath)}\n`);
    break;
  }
}

if (!testImagePath) {
  console.error('❌ No se encontró ninguna imagen de prueba en public/assets/categories/');
  console.error('Puedes usar cualquier imagen JPG/PNG pequeña.\n');
  process.exit(1);
}

// Leer imagen
const buffer = fs.readFileSync(testImagePath);
const ext = path.extname(testImagePath).toLowerCase();
const mimeType = ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/jpeg';

console.log(`Archivo: ${path.basename(testImagePath)}`);
console.log(`Tamaño: ${(buffer.length / 1024).toFixed(2)} KB`);
console.log(`MimeType: ${mimeType}\n`);

// Test 1: Tipo "principal" (plazoleta icono principal)
console.log('--------------------');
console.log('TEST 1: tipoImagen="principal"');
console.log('--------------------');
try {
  const result = await generateVariants(buffer, {
    mimetype: mimeType,
    tipoImagen: 'principal',
    originalKey: 'plazoletas/test-principal.jpg'
  });

  console.log('Resultado:');
  console.log(`  processed: ${result.processed}`);
  console.log(`  reason: ${result.reason || 'N/A'}`);
  
  if (result.processed && result.variants) {
    console.log(`  variantes generadas: ${Object.keys(result.variants).length}`);
    for (const [name, variant] of Object.entries(result.variants)) {
      console.log(`    - ${name}: ${variant.width}x${variant.height}, ${(variant.size / 1024).toFixed(2)} KB`);
    }
  } else {
    console.log(`  ⚠️ NO se generaron variantes`);
  }
} catch (error) {
  console.error(`  ❌ ERROR: ${error.message}`);
}

console.log('');

// Test 2: Tipo "plazoleta_productos_fondo"
console.log('--------------------');
console.log('TEST 2: tipoImagen="plazoleta_productos_fondo"');
console.log('--------------------');
try {
  const result = await generateVariants(buffer, {
    mimetype: mimeType,
    tipoImagen: 'plazoleta_productos_fondo',
    originalKey: 'plazoletas/test-fondo.jpg'
  });

  console.log('Resultado:');
  console.log(`  processed: ${result.processed}`);
  console.log(`  reason: ${result.reason || 'N/A'}`);
  
  if (result.processed && result.variants) {
    console.log(`  variantes generadas: ${Object.keys(result.variants).length}`);
    for (const [name, variant] of Object.entries(result.variants)) {
      console.log(`    - ${name}: ${variant.width}x${variant.height}, ${(variant.size / 1024).toFixed(2)} KB`);
    }
  } else {
    console.log(`  ⚠️ NO se generaron variantes`);
  }
} catch (error) {
  console.error(`  ❌ ERROR: ${error.message}`);
}

console.log('\n========================================');
console.log('CONCLUSIÓN');
console.log('========================================');
console.log('Si ambos tests generaron variantes correctamente (processed: true),');
console.log('entonces el problema NO está en generateVariants().');
console.log('');
console.log('Si NO se generaron variantes, el problema está en image-processor.js');
console.log('y necesitamos investigar sharp o la lógica de procesamiento.');
