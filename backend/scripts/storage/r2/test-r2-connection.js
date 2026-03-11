/**
 * =========================================
 * TEST: CLOUDFLARE R2 CONNECTION
 * =========================================
 *
 * Verifica conectividad de Cloudflare R2 con API S3-compatible.
 *
 * Uso:
 *   node backend/scripts/storage/r2/test-r2-connection.js
 *
 * Opcional (prueba de escritura/borrado):
 *   R2_WRITE_TEST=true node backend/scripts/storage/r2/test-r2-connection.js
 */

if (process.env.NODE_ENV === 'production') {
  console.error('⛔ ERROR: Este script de testing NO debe ejecutarse en producción');
  process.exit(1);
}

import {
  ListObjectsV2Command,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import {
  r2Config,
  validateR2Config,
  getR2Client,
  testR2Connection,
} from '../../../cloudflare_r2/config.js';

const WRITE_TEST_ENABLED = String(process.env.R2_WRITE_TEST || 'false').toLowerCase() === 'true';

function mask(value) {
  if (!value) return '❌ No configurado';
  if (value.length <= 8) return '✅ Configurado';
  return `✅ Configurado (${value.slice(0, 4)}...${value.slice(-4)})`;
}

async function run() {
  console.log('🧪 Probando conexión con Cloudflare R2...\n');

  console.log('📋 Test 1: Variables de Entorno');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const validation = validateR2Config();
  console.log('Provider esperado: cloudflare-r2');
  console.log('Account ID:', mask(r2Config.accountId));
  console.log('Bucket:', r2Config.bucketName || '❌ No configurado');
  console.log('Region:', r2Config.region);
  console.log('Endpoint:', r2Config.endpoint || '❌ No configurado');
  console.log('Access Key:', mask(r2Config.credentials.accessKeyId));
  console.log('Secret Key:', mask(r2Config.credentials.secretAccessKey));
  console.log('Public Domain:', r2Config.publicDomain || '⚠️ No configurado (opcional)');

  if (!validation.isValid) {
    console.log('\n❌ Faltan variables requeridas:');
    validation.missing.forEach((name) => console.log(`   - ${name}`));
    process.exit(1);
  }

  console.log('\n🔌 Test 2: Conexión al Bucket');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const connection = await testR2Connection();
  if (!connection.success) {
    console.log('❌', connection.message);
    console.log('Error:', connection.error || 'Sin detalle');
    if (connection.metadata?.httpStatusCode) {
      console.log('HTTP Status:', connection.metadata.httpStatusCode);
    }
    process.exit(1);
  }

  console.log('✅', connection.message);

  console.log('\n📁 Test 3: Listado de objetos (muestra)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const client = getR2Client();
  const listResult = await client.send(new ListObjectsV2Command({
    Bucket: r2Config.bucketName,
    MaxKeys: 5,
  }));

  const objects = listResult.Contents || [];
  console.log(`Objetos encontrados (muestra): ${objects.length}`);
  objects.forEach((item, index) => {
    console.log(`   ${index + 1}. ${item.Key} (${item.Size} bytes)`);
  });

  console.log('\n✍️  Test 4: Escritura/Borrado temporal');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  if (!WRITE_TEST_ENABLED) {
    console.log('⏭️ Omitido (activa con R2_WRITE_TEST=true)');
  } else {
    const key = `healthchecks/r2-connection-${Date.now()}-${randomUUID()}.txt`;
    const body = `healthcheck ${new Date().toISOString()}`;

    await client.send(new PutObjectCommand({
      Bucket: r2Config.bucketName,
      Key: key,
      Body: body,
      ContentType: 'text/plain',
    }));
    console.log('✅ Escritura OK:', key);

    await client.send(new DeleteObjectCommand({
      Bucket: r2Config.bucketName,
      Key: key,
    }));
    console.log('✅ Borrado OK:', key);
  }

  console.log('\n══════════════════════════════════════');
  console.log('📊 RESUMEN');
  console.log('══════════════════════════════════════');
  console.log('✅ Cloudflare R2 configurado correctamente');
  console.log('✅ Conexión y listado verificados');
  if (WRITE_TEST_ENABLED) {
    console.log('✅ Prueba de escritura/borrado verificada');
  }
  console.log('══════════════════════════════════════');
}

run().catch((error) => {
  console.error('\n❌ Error fatal en test R2:', error.message);
  if (error?.$metadata?.httpStatusCode) {
    console.error('HTTP Status:', error.$metadata.httpStatusCode);
  }
  process.exit(1);
});
