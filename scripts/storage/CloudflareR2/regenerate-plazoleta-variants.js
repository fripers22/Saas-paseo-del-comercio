#!/usr/bin/env node

/**
 * Regenerar variantes para imágenes de plazoletas que tienen variantes NULL
 * 
 * NOTA: Las URLs principales permanecerán en Contabo (legacy),
 * pero las variantes se generarán y subirán a R2.
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

const { supabaseAdmin } = await import(
  pathToFileURL(path.join(projectRoot, 'backend/supabase/config/supabase.client.config.js')).href
);

const { default: ImageStorageService } = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/ImageStorageService.js')).href
);

const { generateVariants } = await import(
  pathToFileURL(path.join(projectRoot, 'backend/storage/image-processor.js')).href
);

const { CloudflareR2Adapter } = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/adapters/CloudflareR2Adapter.js')).href
);

console.log('========================================');
console.log('REGENERAR VARIANTES - PLAZOLETAS');
console.log('========================================\n');

// Verificar que estamos en modo DRY RUN por defecto
const DRY_RUN = process.env.DRY_RUN !== 'false';
if (DRY_RUN) {
  console.log('⚠️  MODO DRY RUN: No se modificará la base de datos');
  console.log('   Para ejecutar cambios reales: DRY_RUN=false node ...');
  console.log('');
}

// 1. Buscar imágenes sin variantes
console.log('▶ Buscando imágenes de plazoletas sin variantes...\n');

const { data: imagenesSinVariantes, error } = await supabaseAdmin
  .from('imagen_plazoleta')
  .select('id, id_ubicacion, tipo_imagen, url_imagen, url_thumb, url_medium, url_large')
  .is('url_thumb', null)
  .is('url_medium', null)
  .is('url_large', null)
  .not('url_imagen', 'is', null)
  .order('id', { ascending: true });

if (error) {
  console.error('❌ Error consultando BD:', error.message);
  process.exit(1);
}

if (!imagenesSinVariantes || imagenesSinVariantes.length === 0) {
  console.log('✅ No hay imágenes sin variantes. Todo está OK!');
  process.exit(0);
}

console.log(`Encontradas ${imagenesSinVariantes.length} imágenes sin variantes\n`);

// 2. Procesar cada imagen
let procesadas = 0;
let exitosas = 0;
let fallidas = 0;
const errores = [];

// Inicializar adapter (usa configuración de .env automáticamente)
const adapter = new CloudflareR2Adapter();

// También importar PutObjectCommand para subir variantes
const { PutObjectCommand, GetObjectCommand } = await import('@aws-sdk/client-s3');

for (const imagen of imagenesSinVariantes) {
  procesadas++;
  
  console.log(`\n[${procesadas}/${imagenesSinVariantes.length}] ID ${imagen.id} - ${imagen.tipo_imagen}`);
  console.log(`  URL original: ${imagen.url_imagen.substring(0, 80)}...`);

  try {
    // Paso 1: Descargar imagen original
    console.log(`  📥 Descargando...`);
    let imageBuffer;
    
    // Si es una URL local (assets), usar ruta del filesystem
    if (imagen.url_imagen.startsWith('/assets/')) {
      const fs = (await import('fs')).default;
      const localPath = path.join(projectRoot, 'public', imagen.url_imagen);
      
      if (!fs.existsSync(localPath)) {
        throw new Error(`Archivo local no encontrado: ${localPath}`);
      }
      
      imageBuffer = fs.readFileSync(localPath);
      console.log(`  ✓ Leído desde filesystem (${(imageBuffer.length / 1024).toFixed(2)} KB)`);
    } else {
      // Extraer key de URL (funciona para Contabo y R2)
      const key = adapter.extractKeyFromUrl(imagen.url_imagen);
      
      if (!key) {
        throw new Error(`No se pudo extraer key de la URL: ${imagen.url_imagen}`);
      }
      
      console.log(`  ✓ Key extraída: ${key}`);
      console.log(`  ✓ Descargando desde R2...`);
      
      // Descargar directamente desde R2 usando la key
      const command = new GetObjectCommand({
        Bucket: adapter.config.bucketName,
        Key: key
      });
      
      const response = await adapter.s3Client.send(command);
      
      // Convertir stream a buffer
      const chunks = [];
      for await (const chunk of response.Body) {
        chunks.push(chunk);
      }
      imageBuffer = Buffer.concat(chunks);
      
      console.log(`  ✓ Descargado desde R2 (${(imageBuffer.length / 1024).toFixed(2)} KB)`);
    }

    // Paso 2: Generar variantes
    console.log(`  🔄 Generando variantes...`);
    
    // Detectar mimetype de la extensión
    const ext = path.extname(imagen.url_imagen).toLowerCase();
    const mimeType = ext === '.png' ? 'image/png' : 
                     ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' :
                     ext === '.webp' ? 'image/webp' :
                     ext === '.gif' ? 'image/gif' : 'image/jpeg';
    
    const resultado = await generateVariants(imageBuffer, {
      mimetype: mimeType,
      tipoImagen: imagen.tipo_imagen,
      originalKey: `plazoletas/regenerated-${imagen.id}-${Date.now()}${ext}`
    });

    if (!resultado.processed || !resultado.variants) {
      console.log(`  ⚠️  No se procesó: ${resultado.reason}`);
      continue;
    }

    console.log(`  ✓ Variantes generadas: ${Object.keys(resultado.variants).length}`);

    // Paso 3: Subir variantes a R2
    console.log(`  📤 Subiendo variantes a R2...`);
    const variantesSubidas = {};

    for (const [name, variant] of Object.entries(resultado.variants)) {
      const key = variant.key;
      
      // Subir usando el s3Client del adapter (ya configurado)
      const command = new PutObjectCommand({
        Bucket: adapter.config.bucketName,
        Key: key,
        Body: variant.buffer,
        ContentType: mimeType,
        Metadata: {
          originalImageId: String(imagen.id),
          variant: name,
          regenerated: 'true',
          regeneratedAt: new Date().toISOString()
        }
      });

      await adapter.s3Client.send(command);
      
      const url = adapter.buildPublicUrl(key);
      variantesSubidas[name] = url;
      
      console.log(`    ✓ ${name}: ${url.substring(0, 60)}...`);
    }

    // Paso 4: Actualizar BD
    if (!DRY_RUN) {
      console.log(`  💾 Actualizando base de datos...`);
      
      const { error: updateError } = await supabaseAdmin
        .from('imagen_plazoleta')
        .update({
          url_thumb: variantesSubidas.thumb || null,
          url_medium: variantesSubidas.medium || null,
          url_large: variantesSubidas.large || null,
          variantes: {
            regenerated: true,
            regeneratedAt: new Date().toISOString(),
            thumb: variantesSubidas.thumb,
            medium: variantesSubidas.medium,
            large: variantesSubidas.large
          }
        })
        .eq('id', imagen.id);

      if (updateError) {
        throw new Error(`Error actualizando BD: ${updateError.message}`);
      }

      console.log(`  ✅ Actualizado correctamente`);
    } else {
      console.log(`  ⏭️  (DRY RUN: no se actualizó la BD)`);
    }

    exitosas++;

  } catch (err) {
    fallidas++;
    errores.push({ id: imagen.id, tipo: imagen.tipo_imagen, error: err.message });
    console.error(`  ❌ Error: ${err.message}`);
  }
}

// Resumen
console.log('\n========================================');
console.log('RESUMEN');
console.log('========================================');
console.log(`Total procesadas: ${procesadas}`);
console.log(`Exitosas: ${exitosas}`);
console.log(`Fallidas: ${fallidas}`);

if (DRY_RUN) {
  console.log('\n⚠️  MODO DRY RUN ACTIVO');
  console.log('   Los cambios NO fueron guardados en la BD');
  console.log('   Para aplicar cambios reales:');
  console.log('   DRY_RUN=false node scripts/storage/CloudflareR2/regenerate-plazoleta-variants.js');
}

if (errores.length > 0) {
  console.log('\n❌ ERRORES:');
  errores.forEach(e => {
    console.log(`  - ID ${e.id} (${e.tipo}): ${e.error}`);
  });
}

if (!DRY_RUN && exitosas > 0) {
  console.log('\n✅ Regeneración completada!');
  console.log(`   ${exitosas} imágenes ahora tienen variantes en R2`);
  console.log('   Las URLs principales permanecen en Contabo (legacy)');
}

console.log('');
