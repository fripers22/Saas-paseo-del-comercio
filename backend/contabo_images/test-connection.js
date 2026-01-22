/**
 * =========================================
 * TEST: CONTABO S3 CONNECTION
 * =========================================
 * 
 * Script para verificar la conexión con Contabo Object Storage
 * 
 * Uso: npm run s3:test
 */

import { testS3Connection, bucketConfig, buildPublicUrl } from './config.js';
import imageStorageService from './service.js';

console.log('🧪 Probando conexión con Contabo S3...\n');

async function runTests() {
  // Test 1: Verificar configuración
  console.log('📋 Test 1: Variables de Entorno');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Bucket:', bucketConfig.name);
  console.log('Tenant ID:', bucketConfig.tenantId);
  console.log('Folder Name:', bucketConfig.folderName);
  console.log('Base URL:', bucketConfig.baseUrl);
  console.log('Access Key:', process.env.AWS_ACCESS_KEY_ID ? '✅ Configurado' : '❌ No configurado');
  console.log('Secret Key:', process.env.AWS_SECRET_ACCESS_KEY ? '✅ Configurado' : '❌ No configurado');
  console.log('Region:', process.env.AWS_REGION);
  console.log();

  // Test 2: Verificar conexión
  console.log('🔌 Test 2: Conexión al Bucket');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  try {
    const result = await testS3Connection();
    
    if (result.success) {
      console.log('✅', result.message);
      console.log('Bucket:', result.bucket);
      console.log('Endpoint:', result.endpoint);
      console.log('Base URL:', result.baseUrl);
    } else {
      console.log('❌', result.message);
      console.log('Error:', result.error);
    }
  } catch (error) {
    console.log('❌ Error al conectar:', error.message);
  }
  console.log();

  // Test 3: Listar carpetas
  console.log('📁 Test 3: Carpetas Configuradas');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  Object.entries(bucketConfig.folders).forEach(([key, value]) => {
    console.log(`  ${key}: ${value}`);
  });
  console.log();

  // Test 4: Ejemplo de URL
  console.log('🌐 Test 4: Formato de URL Pública');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  const exampleKey = 'productos/1234567890-12345.jpg';
  const exampleUrl = buildPublicUrl(exampleKey);
  console.log('Key:', exampleKey);
  console.log('URL:', exampleUrl);
  console.log();

  // Test 5: Límites configurados
  console.log('⚙️  Test 5: Configuración de Límites');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Tamaño máximo:', `${bucketConfig.maxFileSize / 1024 / 1024}MB`);
  console.log('Formatos permitidos:');
  bucketConfig.allowedMimeTypes.forEach(type => {
    console.log(`  - ${type}`);
  });
  console.log();

  // Test 6: Listar imágenes existentes
  console.log('🖼️  Test 6: Imágenes Existentes');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  try {
    const folders = Object.keys(bucketConfig.folders);
    
    for (const folder of folders) {
      const result = await imageStorageService.listImages(folder);
      
      if (result.success) {
        console.log(`${folder}: ${result.count} imágenes`);
        if (result.count > 0) {
          console.log(`  Primera: ${result.images[0].key}`);
        }
      }
    }
  } catch (error) {
    console.log('⚠️  No se pudieron listar las imágenes:', error.message);
  }
  console.log();

  // Resumen
  console.log('══════════════════════════════════════');
  console.log('📊 RESUMEN');
  console.log('══════════════════════════════════════');
  
  const configured = process.env.AWS_ACCESS_KEY_ID && 
                     process.env.AWS_SECRET_ACCESS_KEY && 
                     process.env.S3_ENDPOINT_URL &&
                     process.env.AWS_S3_BUCKET_NAME;
  
  if (configured) {
    console.log('✅ Contabo S3 configurado correctamente');
    console.log('\n💡 Próximos pasos:');
    console.log('   1. Importa el servicio:');
    console.log('      import imageStorageService from "@/backend/image_storage/service"');
    console.log('\n   2. Sube una imagen:');
    console.log('      const result = await imageStorageService.uploadImage(file, "productos")');
    console.log('\n   3. La URL estará en: result.url');
  } else {
    console.log('❌ Contabo S3 no está completamente configurado');
    console.log('\n💡 Para configurar:');
    console.log('   1. Las credenciales deben estar en backend/.env.local');
    console.log('   2. Consulta backend/image_storage/README.md');
  }
  console.log('══════════════════════════════════════');
}

runTests().catch(console.error);
