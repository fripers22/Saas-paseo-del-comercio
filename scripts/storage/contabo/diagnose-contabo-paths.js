#!/usr/bin/env node

/**
 * DIAGNOSTICO: Verificar estructura de archivos en Contabo
 * Compara las URLs en la BD con lo que existe realmente en Contabo
 */

import { S3Client, ListObjectsV2Command, HeadObjectCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import { supabaseClient } from '../backend/config/supabase.client.config.js';

dotenv.config({ path: '.env.local' });

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-central-1',
  endpoint: process.env.S3_ENDPOINT_URL || 'https://usc1.contabostorage.com',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

async function listContaboFiles() {
  try {
    console.log('📋 [CONTABO] Listando archivos en Contabo...\n');
    
    const command = new ListObjectsV2Command({
      Bucket: process.env.AWS_S3_BUCKET_NAME || 'paseocomercio',
      Prefix: 'plazoletas/',
      MaxKeys: 50
    });

    const response = await s3Client.send(command);
    
    if (!response.Contents || response.Contents.length === 0) {
      console.log('❌ No hay archivos con prefijo "plazoletas/"');
      console.log('   Intentando sin prefijo...\n');
      
      // Intentar listar todo el bucket
      const allCommand = new ListObjectsV2Command({
        Bucket: process.env.AWS_S3_BUCKET_NAME || 'paseocomercio',
        MaxKeys: 50
      });
      
      const allResponse = await s3Client.send(allCommand);
      console.log('📦 Primeros 50 archivos en el bucket:\n');
      allResponse.Contents?.forEach(obj => {
        console.log(`  ✓ ${obj.Key}`);
      });
      return;
    }

    console.log('📦 Archivos encontrados con prefijo "plazoletas/":\n');
    response.Contents.forEach(obj => {
      console.log(`  ✓ ${obj.Key}`);
    });
    
  } catch (error) {
    console.error('❌ Error listando Contabo:', error.message);
  }
}

async function checkDatabaseURLs() {
  try {
    console.log('\n🗄️  [BASE DE DATOS] Verificando URLs de imágenes...\n');
    
    // Obtener imágenes de plazoletas
    const { data: imagenes, error } = await supabaseClient
      .from('imagen_plazoleta')
      .select('id, plazoleta_id, url_imagen, tipo_imagen, activa')
      .eq('activa', true)
      .limit(10);

    if (error) {
      console.error('❌ Error consultando BD:', error.message);
      return;
    }

    console.log(`📸 Primeras ${imagenes.length} imágenes activas:\n`);
    
    // Agrupar por tipo
    const porTipo = {};
    imagenes.forEach(img => {
      if (!porTipo[img.tipo_imagen]) {
        porTipo[img.tipo_imagen] = [];
      }
      porTipo[img.tipo_imagen].push(img);
    });

    for (const [tipo, imgs] of Object.entries(porTipo)) {
      console.log(`  📌 Tipo: "${tipo}" (${imgs.length} imágenes)`);
      imgs.forEach(img => {
        const url = new URL(img.url_imagen);
        const path = url.pathname;
        console.log(`     URL: ${img.url_imagen}`);
        console.log(`     Path: ${path}`);
        console.log(`     Key extraído: ${path.split('/').slice(2).join('/')}\n`);
      });
    }

  } catch (error) {
    console.error('❌ Error consultando BD:', error.message);
  }
}

async function testContaboConnectivity() {
  try {
    console.log('\n🔌 [CONECTIVIDAD] Probando conexión con Contabo...\n');
    
    const testKeys = [
      'plazoletas/1768580436282-685570689.png',
      'paseocomercio/plazoletas/1768580436282-685570689.png',
      '1768580436282-685570689.png'
    ];

    for (const key of testKeys) {
      try {
        const command = new HeadObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET_NAME || 'paseocomercio',
          Key: key
        });
        
        const response = await s3Client.send(command);
        console.log(`✅ EXISTE: ${key}`);
      } catch (error) {
        if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
          console.log(`❌ NO EXISTE: ${key}`);
        } else {
          console.log(`⚠️  ERROR accediendo: ${key} - ${error.message}`);
        }
      }
    }

  } catch (error) {
    console.error('❌ Error de conectividad:', error.message);
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════╗');
  console.log('║  DIAGNÓSTICO: RUTAS DE IMÁGENES EN CONTABO ║');
  console.log('╚════════════════════════════════════════════╝\n');

  await listContaboFiles();
  await checkDatabaseURLs();
  await testContaboConnectivity();

  console.log('\n✅ Diagnóstico completado.\n');
  process.exit(0);
}

main().catch(error => {
  console.error('Error fatal:', error);
  process.exit(1);
});
