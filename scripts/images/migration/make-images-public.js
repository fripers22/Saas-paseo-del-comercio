/**
 * Script para hacer públicas todas las imágenes existentes en storage S3-compatible
 * 
 * Este script actualiza el ACL de todas las imágenes en la carpeta 'productos'
 * para que sean accesibles públicamente.
 * 
 * Uso: node scripts/make-images-public.js
 */

import { S3Client, ListObjectsV2Command, PutObjectAclCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../.env.local') });

// Cliente S3
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-central-1',
  endpoint: process.env.S3_ENDPOINT_URL || process.env.LEGACY_STORAGE_ENDPOINT || '',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  }
});

const bucketName = process.env.AWS_S3_BUCKET_NAME || 'paseocomercio';

async function makeImagesPublic() {
  console.log('🔓 Haciendo públicas todas las imágenes en storage remoto...\n');

  try {
    // 1. Listar todas las imágenes en la carpeta 'productos'
    console.log('📂 Listando imágenes en la carpeta "productos"...');
    
    const listCommand = new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: 'productos/'
    });

    const listResponse = await s3Client.send(listCommand);
    const images = listResponse.Contents || [];

    if (images.length === 0) {
      console.log('⚠️ No se encontraron imágenes en la carpeta "productos"');
      return;
    }

    console.log(`✅ Se encontraron ${images.length} archivos\n`);

    // 2. Actualizar ACL de cada imagen
    let successCount = 0;
    let errorCount = 0;

    for (const image of images) {
      try {
        // Actualizar ACL a public-read
        const aclCommand = new PutObjectAclCommand({
          Bucket: bucketName,
          Key: image.Key,
          ACL: 'public-read'
        });

        await s3Client.send(aclCommand);
        successCount++;
        
        // Mostrar progreso cada 10 imágenes
        if (successCount % 10 === 0) {
          console.log(`✅ Procesadas ${successCount}/${images.length} imágenes...`);
        }
      } catch (error) {
        errorCount++;
        console.error(`❌ Error al actualizar ${image.Key}:`, error.message);
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`✅ Proceso completado:`);
    console.log(`   • Imágenes públicas: ${successCount}`);
    console.log(`   • Errores: ${errorCount}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (successCount > 0) {
      console.log('🎉 Ahora puedes recargar la página y las imágenes deberían verse correctamente.');
      console.log('   Recuerda hacer un hard refresh: Ctrl + Shift + R');
    }

  } catch (error) {
    console.error('❌ Error fatal:', error);
  }
}

// Ejecutar el script
makeImagesPublic()
  .then(() => {
    console.log('\n✅ Script completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  });
