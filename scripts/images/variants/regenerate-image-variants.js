/**
 * =========================================
 * SCRIPT: REGENERAR VARIANTES DE IMÁGENES
 * =========================================
 * 
 * Procesa todas las imágenes existentes en la BD que no tienen variantes
 * y genera url_thumb (300px), url_medium (800px), url_large (1600px).
 * 
 * USO:
 * ```bash
 * node scripts/regenerate-image-variants.js --table=imagen_plazoleta --dry-run
 * node scripts/regenerate-image-variants.js --table=imagen_tienda
 * node scripts/regenerate-image-variants.js --all
 * ```
 * 
 * @author Comercio en Santander
 * @created 2026-02-10
 */

import { createClient } from '@supabase/supabase-js';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import { generateVariants } from '../../../backend/storage/image-processor.js';
import ImageStorageService from '../../../lib/storage/ImageStorageService.js';

dotenv.config({ path: '.env.local' });

// =========================================
// CONFIGURACIÓN
// =========================================

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Faltan credenciales de Supabase (URL o SERVICE_ROLE_KEY)');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Argumentos de línea de comandos
const args = process.argv.slice(2).reduce((acc, arg) => {
  const [key, value] = arg.split('=');
  acc[key.replace('--', '')] = value || true;
  return acc;
}, {});

const TARGET_TABLE = args.table;
const DRY_RUN = args['dry-run'] || false;
const PROCESS_ALL = args.all || false;

// Tablas soportadas
const SUPPORTED_TABLES = [
  'imagen_plazoleta',
  'imagen_tienda',
  'imagen_productos',
  'imagen_organizacion'
];

// =========================================
// FUNCIONES HELPER
// =========================================

/**
 * Descarga una imagen desde URL
 */
async function downloadImage(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error) {
    throw new Error(`Error descargando ${url}: ${error.message}`);
  }
}

/**
 * Extrae key base del nombre del archivo
 */
function extractBaseKey(url) {
  try {
    const urlObj = new URL(url);
    const path = urlObj.pathname;
    // Ejemplo: /paseocomercio/plazoletas/1768580436282-685570689.png
    const parts = path.split('/').filter(Boolean);
    if (parts[0] === 'paseocomercio') {
      // Obtener carpeta y nombre sin extensión
      const folder = parts[1]; // 'plazoletas', 'tiendas', etc.
      const filename = parts[2]; // '1768580436282-685570689.png'
      const baseFilename = filename.split('.')[0]; // '1768580436282-685570689'
      return `${folder}/${baseFilename}`;
    }
    return null;
  } catch (error) {
    console.error('   ⚠️ Error extrayendo key:', error.message);
    return null;
  }
}

/**
 * Determina el mimetype desde URL
 */
function getMimetype(url) {
  const ext = url.split('.').pop().toLowerCase().split('?')[0];
  const mimetypes = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'webp': 'image/webp',
    'avif': 'image/avif',
    'gif': 'image/gif'
  };
  return mimetypes[ext] || 'image/jpeg';
}

/**
 * Procesa una imagen y genera sus variantes
 */
async function processImage(record, table) {
  const { id, url_imagen, url_thumb, url_medium, url_large } = record;

  // Si ya tiene todas las variantes, saltar
  if (url_thumb && url_medium && url_large) {
    console.log(`   ⏭️  ID ${id}: Ya tiene variantes, saltando...`);
    return { skipped: true, reason: 'tiene_variantes' };
  }

  if (!url_imagen) {
    console.log(`   ⚠️  ID ${id}: No tiene url_imagen, saltando...`);
    return { skipped: true, reason: 'sin_url_imagen' };
  }

  console.log(`   📸 ID ${id}: Procesando ${url_imagen.split('/').pop()}...`);

  try {
    // 1. Descargar imagen original
    const buffer = await downloadImage(url_imagen);
    console.log(`      ✓ Descargada (${(buffer.length / 1024).toFixed(1)} KB)`);

    // 2. Generar variantes
    const mimetype = getMimetype(url_imagen);
    const result = await generateVariants(buffer, {
      mimetype,
      tipoImagen: 'principal',
      originalKey: extractBaseKey(url_imagen)
    });

    if (!result.processed || !result.variants) {
      console.log(`      ⚠️ No se generaron variantes: ${result.reason}`);
      return { skipped: true, reason: 'no_procesada' };
    }

    const { thumb, medium, large } = result.variants;
    console.log(`      ✓ Variantes generadas:`);
    console.log(`        - thumb:  ${(thumb.size / 1024).toFixed(1)} KB (${thumb.width}×${thumb.height})`);
    console.log(`        - medium: ${(medium.size / 1024).toFixed(1)} KB (${medium.width}×${medium.height})`);
    console.log(`        - large:  ${(large.size / 1024).toFixed(1)} KB (${large.width}×${large.height})`);

    if (DRY_RUN) {
      console.log(`      [DRY-RUN] No se subirán variantes ni actualizará BD`);
      return { processed: true, dryRun: true };
    }

    // 3. Subir variantes al storage configurado
    const baseKey = extractBaseKey(url_imagen);
    const folder = baseKey.split('/')[0];

    // Construir nombres de archivo con sufijos
    const baseName = baseKey.split('/')[1];
    const ext = url_imagen.split('.').pop();

    const uploadPromises = [
      ImageStorageService.uploadImage(thumb.buffer, folder, {
        fileName: `${baseName}-thumb.${ext}`,
        mimeType: mimetype
      }),
      ImageStorageService.uploadImage(medium.buffer, folder, {
        fileName: `${baseName}-medium.${ext}`,
        mimeType: mimetype
      }),
      ImageStorageService.uploadImage(large.buffer, folder, {
        fileName: `${baseName}-large.${ext}`,
        mimeType: mimetype
      })
    ];

    const [thumbResult, mediumResult, largeResult] = await Promise.all(uploadPromises);
    
    if (!thumbResult.success || !mediumResult.success || !largeResult.success) {
      const errors = [thumbResult, mediumResult, largeResult]
        .filter(r => !r.success)
        .map(r => r.error)
        .join(', ');
      throw new Error(`Error subiendo variantes: ${errors}`);
    }

    const thumbUrl = thumbResult.url;
    const mediumUrl = mediumResult.url;
    const largeUrl = largeResult.url;
    
    console.log(`      ✓ Variantes subidas al storage configurado`);

    // 4. Actualizar base de datos
    const { error } = await supabase
      .from(table)
      .update({
        url_thumb: thumbUrl,
        url_medium: mediumUrl,
        url_large: largeUrl
      })
      .eq('id', id);

    if (error) {
      console.error(`      ❌ Error actualizando BD:`, error.message);
      return { error: error.message };
    }

    console.log(`      ✅ Base de datos actualizada`);
    return { processed: true };

  } catch (error) {
    console.error(`      ❌ Error:`, error.message);
    return { error: error.message };
  }
}

/**
 * Procesa todas las imágenes de una tabla
 */
async function processTable(table) {
  console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`📋 Procesando tabla: ${table}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

  // Obtener todas las imágenes
  const { data: records, error } = await supabase
    .from(table)
    .select('id, url_imagen, url_thumb, url_medium, url_large')
    .order('id', { ascending: true });

  if (error) {
    console.error(`❌ Error obteniendo registros de ${table}:`, error.message);
    return { table, error: error.message };
  }

  if (!records || records.length === 0) {
    console.log(`⚠️  No hay registros en ${table}`);
    return { table, total: 0 };
  }

  console.log(`📦 Total registros: ${records.length}\n`);

  let processed = 0;
  let skipped = 0;
  let errors = 0;

  for (const record of records) {
    const result = await processImage(record, table);
    
    if (result.skipped) {
      skipped++;
    } else if (result.error) {
      errors++;
    } else if (result.processed) {
      processed++;
    }

    // Delay para no saturar el servidor
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`📊 RESUMEN - ${table}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`   ✅ Procesadas: ${processed}`);
  console.log(`   ⏭️  Saltadas:   ${skipped}`);
  console.log(`   ❌ Errores:    ${errors}`);
  console.log(`   📦 Total:      ${records.length}`);

  return { table, total: records.length, processed, skipped, errors };
}

// =========================================
// EJECUCIÓN PRINCIPAL
// =========================================

async function main() {
  console.log('\n🖼️  REGENERACIÓN DE VARIANTES DE IMÁGENES');
  console.log(`   Modo: ${DRY_RUN ? '🔍 DRY-RUN (sin cambios)' : '💾 PRODUCCIÓN (escribirá en BD)'}\n`);

  if (!TARGET_TABLE && !PROCESS_ALL) {
    console.error('❌ Debes especificar --table=NOMBRE o --all');
    console.log('\nTablas soportadas:');
    SUPPORTED_TABLES.forEach(t => console.log(`   - ${t}`));
    console.log('\nEjemplos:');
    console.log('   node scripts/regenerate-image-variants.js --table=imagen_plazoleta --dry-run');
    console.log('   node scripts/regenerate-image-variants.js --all');
    process.exit(1);
  }

  const tables = PROCESS_ALL 
    ? SUPPORTED_TABLES 
    : [TARGET_TABLE];

  // Validar tabla
  if (!PROCESS_ALL && !SUPPORTED_TABLES.includes(TARGET_TABLE)) {
    console.error(`❌ Tabla no soportada: ${TARGET_TABLE}`);
    console.log('Tablas válidas:', SUPPORTED_TABLES.join(', '));
    process.exit(1);
  }

  const results = [];

  for (const table of tables) {
    try {
      const result = await processTable(table);
      results.push(result);
    } catch (error) {
      console.error(`❌ Error fatal en tabla ${table}:`, error);
      results.push({ table, error: error.message });
    }
  }

  // Resumen global
  console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 RESUMEN GLOBAL');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  let totalProcessed = 0;
  let totalErrors = 0;
  
  results.forEach(r => {
    if (r.processed !== undefined) {
      console.log(`   ${r.table}: ${r.processed}/${r.total} procesadas`);
      totalProcessed += r.processed;
      totalErrors += r.errors || 0;
    } else {
      console.log(`   ${r.table}: ERROR - ${r.error}`);
    }
  });

  console.log(`\n   Total procesadas: ${totalProcessed}`);
  console.log(`   Total errores: ${totalErrors}`);
  
  if (DRY_RUN) {
    console.log('\n⚠️  DRY-RUN: No se realizaron cambios en la BD ni en el storage remoto');
  } else {
    console.log('\n✅ Proceso completado');
  }
}

main().catch(error => {
  console.error('\n❌ Error fatal:', error);
  process.exit(1);
});
