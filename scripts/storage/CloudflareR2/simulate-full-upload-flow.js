#!/usr/bin/env node

/**
 * Simulación del flujo completo de subida de imagen de plazoleta
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

console.log('========================================');
console.log('SIMULACIÓN: FLUJO COMPLETO UPLOAD IMAGEN');
console.log('========================================\n');

// Buscar imagen de prueba
const testImagePath = path.join(projectRoot, 'public/assets/categories/comidas.png');
if (!fs.existsSync(testImagePath)) {
  console.error('❌ No se encontró imagen de prueba');
  process.exit(1);
}

console.log(`✓ Imagen de prueba: ${path.basename(testImagePath)}\n`);

// Leer imagen como buffer
const fileBuffer = fs.readFileSync(testImagePath);
const fileName = 'test-plazoleta-icon.png';
const mimeType = 'image/png';

// Crear objeto File-like (igual que el endpoint)
const fileObject = {
  buffer: fileBuffer,
  originalname: fileName,
  mimetype: mimeType,
  size: fileBuffer.length
};

console.log('Archivo cargado:');
console.log(`  Nombre: ${fileName}`);
console.log(`  Tamaño: ${(fileBuffer.length / 1024).toFixed(2)} KB`);
console.log(`  MimeType: ${mimeType}\n`);

// PASO 1: Importar ImageStorageService
console.log('--------------------');
console.log('PASO 1: Llamar ImageStorageService.uploadImageWithVariants()');
console.log('--------------------');

const { default: ImageStorageService } = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/ImageStorageService.js')).href
);

const uploadResult = await ImageStorageService.uploadImageWithVariants(fileObject, 'plazoletas', {
  tipoImagen: 'principal',
  fileName,
  mimeType
});

console.log('\nResultado de ImageStorageService.uploadImageWithVariants:');
console.log(`  success: ${uploadResult.success}`);
console.log(`  processed: ${uploadResult.processed}`);
console.log(`  url: ${uploadResult.url?.substring(0, 80)}...`);
console.log(`  variants existe: ${!!uploadResult.variants}`);

if (uploadResult.variants) {
  console.log(`  variants.thumb existe: ${!!uploadResult.variants.thumb}`);
  console.log(`  variants.medium existe: ${!!uploadResult.variants.medium}`);
  console.log(`  variants.large existe: ${!!uploadResult.variants.large}`);
  
  if (uploadResult.variants.thumb) {
    console.log(`  variants.thumb.url: ${uploadResult.variants.thumb.url?.substring(0, 80)}...`);
  }
  if (uploadResult.variants.medium) {
    console.log(`  variants.medium.url: ${uploadResult.variants.medium.url?.substring(0, 80)}...`);
  }
  if (uploadResult.variants.large) {
    console.log(`  variants.large.url: ${uploadResult.variants.large.url?.substring(0, 80)}...`);
  }
} else {
  console.log(`  ⚠️ variants es NULL o undefined`);
  console.log(`  reason: ${uploadResult.reason || 'N/A'}`);
}

// PASO 2: Simular lo que hace el endpoint /api/imagenes/upload
console.log('\n--------------------');
console.log('PASO 2: Formatear respuesta como endpoint');
console.log('--------------------');

const apiResponse = {
  success: true,
  url: uploadResult.url,
  url_thumb: uploadResult.variants?.thumb?.url || null,
  url_medium: uploadResult.variants?.medium?.url || null,
  url_large: uploadResult.variants?.large?.url || null,
  variantes: uploadResult.variants || null,
  storage: uploadResult,
  supabase: null
};

console.log('\nRespuesta del API (simulada):');
console.log(`  url: ${apiResponse.url?.substring(0, 80)}...`);
console.log(`  url_thumb: ${apiResponse.url_thumb ? apiResponse.url_thumb.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  url_medium: ${apiResponse.url_medium ? apiResponse.url_medium.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  url_large: ${apiResponse.url_large ? apiResponse.url_large.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  variantes: ${apiResponse.variantes ? 'EXISTE' : 'NULL'}`);

// PASO 3: Simular lo que hace el frontend (uploadImageToStorage)
console.log('\n--------------------');
console.log('PASO 3: Extraer datos como frontend');
console.log('--------------------');

const frontendData = {
  url_imagen: apiResponse.url || apiResponse.storage?.url,
  url_thumb: apiResponse.url_thumb || apiResponse.storage?.variants?.thumb?.url || null,
  url_medium: apiResponse.url_medium || apiResponse.storage?.variants?.medium?.url || null,
  url_large: apiResponse.url_large || apiResponse.storage?.variants?.large?.url || null,
  variantes: apiResponse.variantes || apiResponse.storage?.variants || null
};

console.log('\nDatos extraídos por frontend:');
console.log(`  url_imagen: ${frontendData.url_imagen ? frontendData.url_imagen.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  url_thumb: ${frontendData.url_thumb ? frontendData.url_thumb.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  url_medium: ${frontendData.url_medium ? frontendData.url_medium.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  url_large: ${frontendData.url_large ? frontendData.url_large.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  variantes: ${frontendData.variantes ? 'EXISTE' : 'NULL'}`);

// PASO 4: Simular normalizeImageData (backend de plazoletas)
console.log('\n--------------------');
console.log('PASO 4: normalizeImageData() (backend plazoletas)');
console.log('--------------------');

function normalizeImageData(imageData, fallbackUrl) {
  if (imageData && typeof imageData === 'object') {
    const url = imageData.url_imagen || imageData.url;
    if (!url) return null;
    
    return {
      url_imagen: url,
      url_thumb: imageData.url_thumb || null,
      url_medium: imageData.url_medium || null,
      url_large: imageData.url_large || null,
      variantes: imageData.variantes || imageData.variants || null
    };
  }
  
  if (typeof imageData === 'string') {
    return {
      url_imagen: imageData,
      url_thumb: null,
      url_medium: null,
      url_large: null,
      variantes: null
    };
  }
  
  if (fallbackUrl) {
    return {
      url_imagen: fallbackUrl,
      url_thumb: null,
      url_medium: null,
      url_large: null,
      variantes: null
    };
  }
  
  return null;
}

const normalizedData = normalizeImageData(frontendData);

console.log('\nDatos normalizados (para guardar en BD):');
console.log(`  url_imagen: ${normalizedData?.url_imagen ? normalizedData.url_imagen.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  url_thumb: ${normalizedData?.url_thumb ? normalizedData.url_thumb.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  url_medium: ${normalizedData?.url_medium ? normalizedData.url_medium.substring(0, 80) + '...' : 'NULL'}`);
console.log(`  url_large: ${normalizedData?.url_large ? normalizedData.url_large.substring(0, 80) + '...' : 'NULL'}`);

// CONCLUSIÓN
console.log('\n========================================');
console.log('CONCLUSIÓN');
console.log('========================================');

if (normalizedData?.url_thumb && normalizedData?.url_medium && normalizedData?.url_large) {
  console.log('✅ TODAS las variantes llegaron correctamente hasta la BD');
  console.log('✅ El flujo está funcionando correctamente');
  console.log('\n⚠️ Si en producción las variantes están NULL, el problema es:');
  console.log('  1. Las imágenes se subieron ANTES de esta corrección');
  console.log('  2. Hay algún error SILENCIOSO que no estamos viendo en logs');
  console.log('  3. El frontend está enviando las imágenes usando otro endpoint');
} else {
  console.log('❌ Las variantes se perdieron en algún punto del flujo:');
  
  if (!uploadResult.variants) {
    console.log('  ❌ PASO 1: uploadImageWithVariants NO generó variantes');
  } else if (!apiResponse.url_thumb) {
    console.log('  ❌ PASO 2: El endpoint NO formateó las variantes correctamente');
  } else if (!frontendData.url_thumb) {
    console.log('  ❌ PASO 3: El frontend NO extrajo las variantes');
  } else if (!normalizedData?.url_thumb) {
    console.log('  ❌ PASO 4: normalizeImageData NO preservó las variantes');
  }
}

console.log('');
