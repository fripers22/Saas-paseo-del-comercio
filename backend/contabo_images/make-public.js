/**
 * =========================================
 * SCRIPT: Hacer Público el Bucket de Contabo
 * =========================================
 * 
 * Este script configura el bucket para permitir acceso público
 * a todos los objetos mediante política de bucket.
 * 
 * Ejecutar: node backend/contabo_images/make-public.js
 */

import { PutBucketPolicyCommand, PutBucketAclCommand, GetBucketPolicyCommand } from '@aws-sdk/client-s3';
import { s3Client, bucketConfig } from './config.js';

console.log('🔓 Configurando acceso público al bucket...\n');

/**
 * Política de bucket para hacer todos los objetos públicos
 */
const publicPolicy = {
  Version: '2012-10-17',
  Statement: [
    {
      Sid: 'PublicReadGetObject',
      Effect: 'Allow',
      Principal: '*',
      Action: ['s3:GetObject'],
      Resource: [`arn:aws:s3:::${bucketConfig.name}/*`]
    }
  ]
};

async function makeBucketPublic() {
  try {
    console.log('📋 Configuración:');
    console.log(`   Bucket: ${bucketConfig.name}`);
    console.log(`   Endpoint: ${s3Client.config.endpoint}\n`);

    // OPCIÓN 1: Aplicar política de bucket (recomendado)
    console.log('🔧 Aplicando política de bucket pública...');
    const policyCommand = new PutBucketPolicyCommand({
      Bucket: bucketConfig.name,
      Policy: JSON.stringify(publicPolicy)
    });

    await s3Client.send(policyCommand);
    console.log('✅ Política de bucket aplicada correctamente\n');

    // Verificar la política
    console.log('🔍 Verificando política...');
    const getPolicyCommand = new GetBucketPolicyCommand({
      Bucket: bucketConfig.name
    });
    
    const result = await s3Client.send(getPolicyCommand);
    console.log('✅ Política actual:');
    console.log(JSON.stringify(JSON.parse(result.Policy), null, 2));
    console.log('\n');

    // OPCIÓN 2: Configurar ACL del bucket (alternativa)
    console.log('🔧 Configurando ACL del bucket...');
    try {
      const aclCommand = new PutBucketAclCommand({
        Bucket: bucketConfig.name,
        ACL: 'public-read'
      });
      
      await s3Client.send(aclCommand);
      console.log('✅ ACL del bucket configurado como público\n');
    } catch (aclError) {
      console.log('⚠️  No se pudo configurar ACL (puede que Contabo no lo soporte)');
      console.log(`   Error: ${aclError.message}\n`);
    }

    console.log('═══════════════════════════════════════');
    console.log('✅ BUCKET CONFIGURADO COMO PÚBLICO');
    console.log('═══════════════════════════════════════');
    console.log('Las imágenes ahora deberían ser accesibles públicamente.');
    console.log('\n📝 Prueba una URL:');
    console.log(`   ${bucketConfig.baseUrl}/${bucketConfig.tenantId}:${bucketConfig.name}/uploads/test.jpg`);

  } catch (error) {
    console.error('❌ Error al configurar acceso público:', error);
    console.error('\n💡 Posibles causas:');
    console.error('   1. Permisos insuficientes en las credenciales');
    console.error('   2. Contabo requiere configuración manual desde el panel');
    console.error('   3. El bucket ya está configurado correctamente');
    
    if (error.Code === 'MalformedPolicy') {
      console.error('\n⚠️  La política tiene formato incorrecto');
    } else if (error.Code === 'AccessDenied') {
      console.error('\n⚠️  Acceso denegado - verifica tus credenciales S3');
    }
  }
}

// Ejecutar
makeBucketPublic();
