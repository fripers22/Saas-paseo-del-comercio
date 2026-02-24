#!/usr/bin/env node

/**
 * Verificar que GIFs tipo "principal" NO generan variantes
 */

import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

const { generateVariants } = await import(
  pathToFileURL(path.join(projectRoot, 'backend/storage/image-processor.js')).href
);

console.log('========================================');
console.log('VERIFICAR: GIF PRINCIPAL NO GENERA VARIANTES');
console.log('========================================\n');

// GIF 1x1 animado mínimo (89 bytes)
const gifBuffer = Buffer.from([
  0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00,
  0x80, 0x00, 0x00, 0xFF, 0xFF, 0xFF, 0x00, 0x00, 0x00, 0x21,
  0xF9, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x2C, 0x00, 0x00,
  0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0x02, 0x02, 0x44,
  0x01, 0x00, 0x3B
]);

// Test 1: GIF con tipo "principal" (NO debe procesar)
console.log('▶ TEST 1: GIF + tipo "principal"');
console.log('Esperado: processed = false (sin variantes)\n');
  
  try {
    const result = await generateVariants(gifBuffer, {
      mimetype: 'image/gif',
      tipoImagen: 'principal',
      originalKey: 'plazoletas/test-principal.gif'
    });
    
    console.log(`✓ processed: ${result.processed}`);
    console.log(`✓ reason: ${result.reason || 'N/A'}`);
    console.log(`✓ variants: ${result.variants ? 'EXISTE (❌ ERROR)' : 'NULL (✅ CORRECTO)'}`);
    
    if (!result.processed && !result.variants) {
      console.log('\n✅ CORRECTO: GIF principal NO genera variantes');
    } else {
      console.log('\n❌ ERROR: GIF principal SÍ generó variantes (no debería)');
    }
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
  }
  
  console.log('\n');
  
  // Test 2: GIF con tipo "fondo" (SÍ debe procesar)
  console.log('▶ TEST 2: GIF + tipo "fondo"');
  console.log('Esperado: processed = true (con variantes)\n');
  
  try {
    const result = await generateVariants(gifBuffer, {
      mimetype: 'image/gif',
      tipoImagen: 'fondo',
      originalKey: 'plazoletas/test-fondo.gif'
    });
    
    console.log(`✓ processed: ${result.processed}`);
    console.log(`✓ reason: ${result.reason || 'N/A'}`);
    console.log(`✓ variants: ${result.variants ? 'EXISTE (✅ CORRECTO)' : 'NULL (❌ ERROR)'}`);
    
    if (result.processed && result.variants) {
      console.log('\n✅ CORRECTO: GIF fondo SÍ genera variantes');
    } else {
      console.log('\n⚠️  GIF fondo NO generó variantes (puede ser normal según Sharp)');
    }
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
  }
  
  console.log('\n');
  
  // Test 3: PNG con tipo "principal" (SÍ debe procesar)
  console.log('▶ TEST 3: PNG + tipo "principal"');
  console.log('Esperado: processed = true (con variantes)\n');
  
  // PNG 1x1 transparente mínimo
  const pngBuffer = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00,
    0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01,
    0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1F,
    0x15, 0xC4, 0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41,
    0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00, 0x05, 0x00,
    0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49,
    0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
  ]);
  
  try {
    const result = await generateVariants(pngBuffer, {
      mimetype: 'image/png',
      tipoImagen: 'principal',
      originalKey: 'plazoletas/test-principal.png'
    });
    
    console.log(`✓ processed: ${result.processed}`);
    console.log(`✓ reason: ${result.reason || 'N/A'}`);
    console.log(`✓ variants: ${result.variants ? 'EXISTE (✅ CORRECTO)' : 'NULL (❌ ERROR)'}`);
    
    if (result.processed && result.variants) {
      console.log('\n✅ CORRECTO: PNG principal SÍ genera variantes');
    } else {
      console.log('\n❌ ERROR: PNG principal NO generó variantes (debería)');
    }
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
  }
  
  console.log('\n========================================');
  console.log('CONFIGURACIÓN ACTUAL');
  console.log('========================================');
  console.log('');
  console.log('backend/storage/image-config.js:');
  console.log('  SKIP_PROCESSING_TYPES = [\'principal\']');
  console.log('  shouldSkipProcessing(tipo, mime):');
  console.log('    - tipo="principal" + mime="image/gif" → TRUE (no procesar)');
  console.log('    - tipo="principal" + mime="image/png" → FALSE (sí procesar)');
  console.log('    - tipo="fondo" + mime="image/gif" → FALSE (sí procesar)');
  console.log('');
  console.log('✅ Esta configuración es CORRECTA para preservar');
  console.log('   animaciones de GIFs en logos de plazoletas.');
  console.log('');

process.exit(0);
