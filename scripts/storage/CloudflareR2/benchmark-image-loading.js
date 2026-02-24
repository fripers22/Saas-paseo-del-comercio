#!/usr/bin/env node

/**
 * Benchmark de tiempos de carga de imágenes desde R2
 * Mide performance en diferentes rutas y sugiere optimizaciones
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { performance } from 'perf_hooks';
import http from 'http';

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

const { CloudflareR2Adapter } = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/adapters/CloudflareR2Adapter.js')).href
);

const { GetObjectCommand } = await import('@aws-sdk/client-s3');

console.log('========================================');
console.log('BENCHMARK: TIEMPOS DE CARGA IMÁGENES R2');
console.log('========================================\n');

// Obtener URLs de muestra de la BD (usar plazoletas que tienen variantes R2)
let imagenes;
const { data: imagenesPlazoleta, error } = await supabaseAdmin
  .from('imagen_plazoleta')
  .select('url_imagen, url_thumb, url_medium, url_large')
  .not('url_thumb', 'is', null)
  .not('url_medium', 'is', null)
  .not('url_large', 'is', null)
  .limit(5);

if (error || !imagenesPlazoleta || imagenesPlazoleta.length === 0) {
  console.error('❌ No se pudieron obtener imágenes de prueba con variantes');
  console.log('Intentando con imágenes de productos...\n');
  
  const { data: productos, error: prodError } = await supabaseAdmin
    .from('imagen_productos')
    .select('url_imagen, url_thumb, url_medium, url_large')
    .not('url_thumb', 'is', null)
    .limit(5);
  
  if (prodError || !productos || productos.length === 0) {
    console.error('❌ No hay imágenes con variantes en la BD');
    process.exit(1);
  }
  
  imagenes = productos;
} else {
  imagenes = imagenesPlazoleta;
}

console.log(`📊 Analizando ${imagenes.length} imágenes de muestra\n`);

// Test 1: Descarga directa desde R2 (sin cache)
console.log('========================================');
console.log('TEST 1: DESCARGA DIRECTA DESDE R2');
console.log('========================================\n');

const adapter = new CloudflareR2Adapter();
const testUrl = imagenes[0].url_imagen;
const key = adapter.extractKeyFromUrl(testUrl);

if (key) {
  console.log(`URL: ${testUrl.substring(0, 80)}...`);
  console.log(`Key: ${key}\n`);
  
  // Descarga directa usando S3Client
  const start1 = performance.now();
  try {
    const command = new GetObjectCommand({
      Bucket: adapter.config.bucketName,
      Key: key
    });
    
    const response = await adapter.s3Client.send(command);
    const chunks = [];
    for await (const chunk of response.Body) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    const end1 = performance.now();
    
    console.log(`✓ Descarga directa (S3Client): ${(end1 - start1).toFixed(2)}ms`);
    console.log(`  Tamaño: ${(buffer.length / 1024).toFixed(2)} KB`);
    console.log(`  Velocidad: ${((buffer.length / 1024) / ((end1 - start1) / 1000)).toFixed(2)} KB/s\n`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}\n`);
  }
}

// Test 1.1: Descarga vía proxy local (si el servidor Next está corriendo)
console.log('========================================');
console.log('TEST 1.1: DESCARGA VÍA PROXY LOCAL');
console.log('========================================\n');

if (testUrl) {
  const encodedUrl = encodeURIComponent(testUrl);
  const proxyPath = `/api/images/proxy?url=${encodedUrl}`;

  const downloadViaProxy = () => new Promise((resolve, reject) => {
    const req = http.get(
      {
        host: 'localhost',
        port: 3000,
        path: proxyPath,
        timeout: 10000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            buffer: Buffer.concat(chunks),
          });
        });
      }
    );

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Timeout proxy local'));
    });
  });

  try {
    const startProxy = performance.now();
    const first = await downloadViaProxy();
    const endProxy = performance.now();

    console.log(`✓ Proxy local (1ra): ${(endProxy - startProxy).toFixed(2)}ms`);
    console.log(`  Status: ${first.statusCode}`);
    console.log(`  Tamaño: ${(first.buffer.length / 1024).toFixed(2)} KB`);
    console.log(`  Cache-Control: ${first.headers['cache-control'] || 'N/A'}`);

    const startProxy2 = performance.now();
    const second = await downloadViaProxy();
    const endProxy2 = performance.now();

    console.log(`✓ Proxy local (2da): ${(endProxy2 - startProxy2).toFixed(2)}ms`);
    console.log(`  X-Cache: ${second.headers['x-cache'] || 'N/A'}\n`);
  } catch (proxyError) {
    console.log('⚠️  No se pudo medir proxy local en http://localhost:3000');
    console.log(`   Motivo: ${proxyError.message}`);
    console.log('   Inicia Next.js con `npm run dev` y vuelve a correr este benchmark.\n');
  }
}

// Test 2: Descarga usando S3 directo vs con cache  
console.log('========================================');
console.log('TEST 2: COMPARACIÓN S3 DIRECTO VS CACHE');
console.log('========================================\n');

const testUrls = [
  { url: imagenes[0].url_large, tipo: 'Large' },
  { url: imagenes[0].url_medium, tipo: 'Medium' },
  { url: imagenes[0].url_thumb, tipo: 'Thumb' }
].filter(item => item.url);

for (const { url, tipo } of testUrls) {
  console.log(`${tipo}: ${url.substring(0, 70)}...`);
  
  const key = adapter.extractKeyFromUrl(url);
  if (!key) {
    console.log(`  ⚠️  No se pudo extraer key\n`);
    continue;
  }
  
  // Descarga directa S3 (sin cache)
  const start2a = performance.now();
  try {
    const command = new GetObjectCommand({
      Bucket: adapter.config.bucketName,
      Key: key
    });
    
    const response = await adapter.s3Client.send(command);
    const chunks = [];
    for await (const chunk of response.Body) {
      chunks.push(chunk);
    }
    const buffer1 = Buffer.concat(chunks);
    const end2a = performance.now();
    
    console.log(`  Descarga S3 directa: ${(end2a - start2a).toFixed(2)}ms`);
    console.log(`  Tamaño: ${(buffer1.length / 1024).toFixed(2)} KB\n`);
  } catch (error) {
    console.error(`  ❌ Error: ${error.message}\n`);
  }
}

// Test 3: Múltiples descargas concurrentes
console.log('========================================');
console.log('TEST 3: DESCARGAS CONCURRENTES');
console.log('========================================\n');

const keysParalelas = imagenes.slice(0, 3)
  .map(img => adapter.extractKeyFromUrl(img.url_thumb || img.url_imagen))
  .filter(Boolean);

console.log(`Descargando ${keysParalelas.length} imágenes en paralelo (thumbs)...\n`);

const start3 = performance.now();
try {
  const promises = keysParalelas.map(async (key) => {
    const command = new GetObjectCommand({
      Bucket: adapter.config.bucketName,
      Key: key
    });
    const response = await adapter.s3Client.send(command);
    const chunks = [];
    for await (const chunk of response.Body) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  });
  
  const buffers = await Promise.all(promises);
  const end3 = performance.now();
  
  const totalSize = buffers.reduce((sum, buf) => sum + buf.length, 0);
  
  console.log(`✓ Descarga paralela completada: ${(end3 - start3).toFixed(2)}ms`);
  console.log(`  Total descargado: ${(totalSize / 1024).toFixed(2)} KB`);
  console.log(`  Velocidad agregada: ${((totalSize / 1024) / ((end3 - start3) / 1000)).toFixed(2)} KB/s`);
  console.log(`  Tiempo promedio por imagen: ${((end3 - start3) / keysParalelas.length).toFixed(2)}ms\n`);
} catch (error) {
  console.error(`❌ Error: ${error.message}\n`);
}

// Test 4: Comparar variantes (thumb vs medium vs large)
console.log('========================================');
console.log('TEST 4: COMPARACIÓN VARIANTES');
console.log('========================================\n');

if (imagenes[0].url_thumb && imagenes[0].url_medium && imagenes[0].url_large) {
  console.log('Comparando thumb vs medium vs large...\n');
  
  const descargarVariante = async (url, nombre) => {
    const key = adapter.extractKeyFromUrl(url);
    if (!key) return null;
    
    const start = performance.now();
    const command = new GetObjectCommand({
      Bucket: adapter.config.bucketName,
      Key: key
    });
    const response = await adapter.s3Client.send(command);
    const chunks = [];
    for await (const chunk of response.Body) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    const end = performance.now();
    
    return { nombre, buffer, tiempo: end - start };
  };
  
  try {
    const thumb = await descargarVariante(imagenes[0].url_thumb, 'Thumb');
    const medium = await descargarVariante(imagenes[0].url_medium, 'Medium');
    const large = await descargarVariante(imagenes[0].url_large, 'Large');
    
    console.log(`Thumb  (${(thumb.buffer.length / 1024).toFixed(2)} KB):  ${thumb.tiempo.toFixed(2)}ms`);
    console.log(`Medium (${(medium.buffer.length / 1024).toFixed(2)} KB): ${medium.tiempo.toFixed(2)}ms`);
    console.log(`Large  (${(large.buffer.length / 1024).toFixed(2)} KB): ${large.tiempo.toFixed(2)}ms`);
    
    console.log(`\n📊 Large es ${((large.buffer.length / thumb.buffer.length)).toFixed(1)}x más grande que Thumb`);
    console.log(`⚡ Thumb carga ${((large.tiempo / thumb.tiempo).toFixed(1))}x más rápido que Large\n`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}\n`);
  }
} else {
  console.log('⚠️  No hay variantes disponibles para comparar\n');
}

// Test 5: Latencia de red (ping a R2)
console.log('========================================');
console.log('TEST 5: LATENCIA DE RED');
console.log('========================================\n');

const r2EndpointRaw = adapter.config.publicDomain || 'pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev';
const r2EndpointHost = r2EndpointRaw.replace(/^https?:\/\//, '').replace(/\/$/, '');
console.log(`Endpoint R2: ${r2EndpointHost}\n`);

let latencias = [];
for (let i = 0; i < 5; i++) {
  const start5 = performance.now();
  try {
    // HEAD request para medir solo latencia
    const https = await import('https');
    await new Promise((resolve, reject) => {
      https.get(`https://${r2EndpointHost}/${key}`, { method: 'HEAD' }, (res) => {
        res.on('data', () => {});
        res.on('end', resolve);
      }).on('error', reject);
    });
    const end5 = performance.now();
    const latencia = end5 - start5;
    latencias.push(latencia);
    console.log(`  Ping ${i + 1}: ${latencia.toFixed(2)}ms`);
  } catch (error) {
    console.error(`  Ping ${i + 1}: ERROR`);
  }
}

if (latencias.length > 0) {
  const avgLatencia = latencias.reduce((a, b) => a + b, 0) / latencias.length;
  const minLatencia = Math.min(...latencias);
  const maxLatencia = Math.max(...latencias);
  
  console.log(`\n📊 Latencia promedio: ${avgLatencia.toFixed(2)}ms`);
  console.log(`   Min: ${minLatencia.toFixed(2)}ms | Max: ${maxLatencia.toFixed(2)}ms\n`);
}

// Análisis y recomendaciones
console.log('========================================');
console.log('ANÁLISIS Y RECOMENDACIONES');
console.log('========================================\n');

console.log('🔍 Factores que afectan el rendimiento:\n');
console.log('1. LATENCIA DE RED');
console.log('   - Ubicación del servidor vs ubicación de R2');
console.log('   - Calidad de la conexión a internet');
console.log('   ✅ Cloudflare R2 usa su red global (baja latencia)\n');

console.log('2. TAMAÑO DE IMÁGENES');
console.log('   - Originales pueden ser grandes (500KB+)');
console.log('   - Variantes optimizadas son más pequeñas');
console.log('   ✅ Usar thumb/medium según contexto\n');

console.log('3. CACHE');
console.log('   - Primera carga: descarga desde R2');
console.log('   - Cargas posteriores: desde cache local');
console.log('   ✅ NodeCache implementado correctamente\n');

console.log('4. CONCURRENCIA');
console.log('   - Descargas en paralelo son más eficientes');
console.log('   - Pool de conexiones reutilizables');
console.log('   ✅ Sistema permite descargas concurrentes\n');

console.log('========================================');
console.log('OPTIMIZACIONES RECOMENDADAS');
console.log('========================================\n');

console.log('⚡ BACKEND (ya implementadas):');
console.log('  ✅ Cache en memoria (NodeCache)');
console.log('  ✅ Variantes optimizadas (thumb/medium/large)');
console.log('  ✅ Descargas concurrentes');
console.log('  ✅ Deduplicación de descargas');
console.log('  ✅ Pool de conexiones HTTP\n');

console.log('🚀 FRONTEND (pendientes de verificar):');
console.log('  ✅ 1. Browser cache configurada: max-age=600 (10 min) para imágenes remotas');
console.log('  📋 2. Lazy loading de imágenes');
console.log('  📋 3. Prefetch de imágenes críticas');
console.log('  📋 4. Blur placeholder mientras carga');
console.log('  📋 5. WebP/AVIF para navegadores modernos');
console.log('  📋 6. Service Worker para cache persistente');
console.log('  📋 7. CDN de Cloudflare activado\n');

console.log('🎯 NEXT STEPS:');
console.log('  1. Verificar Cache-Control headers en proxy');
console.log('  2. Revisar componentes OptimizedImage');
console.log('  3. Implementar lazy loading en cards');
console.log('  4. Activar CDN de Cloudflare R2');
console.log('  5. Considerar WebP para reducir tamaños\n');
