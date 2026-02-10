/**
 * =========================================
 * SCRIPT: MIGRAR IMÁGENES ENTRE PROVIDERS
 * =========================================
 * 
 * Script de ejemplo para migrar imágenes de un proveedor a otro.
 * Útil al cambiar de Contabo a Cloudflare R2, Bunny CDN, etc.
 * 
 * USO:
 * ```bash
 * node scripts/migrate-storage-provider.js --from=contabo --to=cloudflare-r2 --dry-run
 * node scripts/migrate-storage-provider.js --from=contabo --to=cloudflare-r2
 * ```
 * 
 * @author Comercio en Santander
 * @created 2026-02-09
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// =========================================
// CONFIGURACIÓN
// =========================================

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Faltan credenciales de Supabase');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Argumentos de línea de comandos
const args = process.argv.slice(2).reduce((acc, arg) => {
  const [key, value] = arg.split('=');
  acc[key.replace('--', '')] = value || true;
  return acc;
}, {});

const FROM_PROVIDER = args.from || 'contabo';
const TO_PROVIDER = args.to;
const DRY_RUN = args['dry-run'] || false;

// =========================================
// TABLAS CON IMÁGENES
// =========================================

const TABLES_WITH_IMAGES = [
  { table: 'plazoleta', columns: ['url_imagen_fondo'] },
  { table: 'tienda', columns: ['imagen_portada', 'banner_principal'] },
  { table: 'productos_new', columns: ['imagen_principal', 'imagenes'] },
  // Agregar más tablas según sea necesario
];

// =========================================
// FUNCIONES HELPER
// =========================================

/**
 * Descarga una imagen desde URL
 */
async function downloadImage(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.arrayBuffer();
}

/**
 * Sube una imagen al nuevo provider (implementar según provider)
 */
async function uploadToNewProvider(buffer, key, provider) {
  // TODO: Implementar según el provider destino
  // Ejemplos:
  // - Cloudflare R2: usar @aws-sdk/client-s3 con endpoint de R2
  // - Bunny CDN: usar API HTTP de Bunny
  // - DigitalOcean Spaces: usar @aws-sdk/client-s3 con endpoint de DO
  
  console.log(`   [TODO] Subir ${key} a ${provider}`);
  return `https://${provider}.example.com/${key}`; // URL del nuevo provider
}

/**
 * Actualiza URL en Supabase
 */
async function updateImageUrl(table, column, oldUrl, newUrl, recordId) {
  if (DRY_RUN) {
    console.log(`   [DRY-RUN] Actualizaría ${table}.${column}: ${oldUrl} → ${newUrl}`);
    return;
  }

  const { error } = await supabase
    .from(table)
    .update({ [column]: newUrl })
    .eq('id', recordId);

  if (error) {
    console.error(`   ❌ Error actualizando ${table}.${column}:`, error.message);
  } else {
    console.log(`   ✅ Actualizado ${table}.${column}`);
  }
}

/**
 * Extrae key desde URL de Contabo
 */
function extractKey(url) {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/').filter(Boolean);
    if (pathParts[0] === 'paseocomercio') {
      return pathParts.slice(1).join('/');
    }
    return pathParts.join('/');
  } catch {
    return null;
  }
}

// =========================================
// MIGRACIÓN PRINCIPAL
// =========================================

async function migrateImages() {
  console.log('\n📦 MIGRACIÓN DE IMÁGENES');
  console.log(`   Desde: ${FROM_PROVIDER}`);
  console.log(`   Hacia: ${TO_PROVIDER}`);
  console.log(`   Modo: ${DRY_RUN ? 'DRY-RUN (sin cambios)' : 'PRODUCCIÓN'}\n`);

  if (!TO_PROVIDER) {
    console.error('❌ Debes especificar --to=PROVIDER');
    process.exit(1);
  }

  let totalImages = 0;
  let migrated = 0;
  let errors = 0;

  for (const { table, columns } of TABLES_WITH_IMAGES) {
    console.log(`\n🔍 Procesando tabla: ${table}`);

    // Obtener todas las filas
    const { data: records, error } = await supabase
      .from(table)
      .select('*');

    if (error) {
      console.error(`❌ Error obteniendo ${table}:`, error.message);
      continue;
    }

    for (const record of records) {
      for (const column of columns) {
        const imageValue = record[column];
        
        if (!imageValue) continue;

        // Manejar columnas JSON (arrays de URLs)
        const urls = Array.isArray(imageValue) ? imageValue : [imageValue];

        for (const url of urls) {
          if (typeof url !== 'string' || !url.includes(FROM_PROVIDER)) continue;

          totalImages++;
          console.log(`\n📸 Imagen #${totalImages}: ${url}`);

          try {
            // 1. Extraer key
            const key = extractKey(url);
            if (!key) {
              console.warn('   ⚠️ No se pudo extraer key, saltando');
              continue;
            }

            console.log(`   Key: ${key}`);

            // 2. Descargar desde provider actual
            console.log(`   📥 Descargando desde ${FROM_PROVIDER}...`);
            const imageBuffer = await downloadImage(url);
            console.log(`   ✅ Descargado (${imageBuffer.byteLength} bytes)`);

            // 3. Subir al nuevo provider
            console.log(`   📤 Subiendo a ${TO_PROVIDER}...`);
            const newUrl = await uploadToNewProvider(imageBuffer, key, TO_PROVIDER);
            console.log(`   ✅ Subido: ${newUrl}`);

            // 4. Actualizar en Supabase
            await updateImageUrl(table, column, url, newUrl, record.id);

            migrated++;

          } catch (err) {
            console.error(`   ❌ Error: ${err.message}`);
            errors++;
          }
        }
      }
    }
  }

  // Resumen
  console.log('\n' + '='.repeat(60));
  console.log('📊 RESUMEN DE MIGRACIÓN');
  console.log('='.repeat(60));
  console.log(`Total imágenes encontradas: ${totalImages}`);
  console.log(`Migradas exitosamente: ${migrated}`);
  console.log(`Errores: ${errors}`);
  console.log(`Porcentaje éxito: ${((migrated / totalImages) * 100).toFixed(2)}%`);
  
  if (DRY_RUN) {
    console.log('\n⚠️  Modo DRY-RUN: No se realizaron cambios');
    console.log('   Ejecuta sin --dry-run para realizar la migración real');
  }
}

// =========================================
// EJECUCIÓN
// =========================================

migrateImages()
  .then(() => {
    console.log('\n✅ Migración completada');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error fatal:', error);
    process.exit(1);
  });
