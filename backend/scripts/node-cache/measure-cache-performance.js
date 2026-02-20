/**
 * TEST CACHE - MEDICIÓN DE PERFORMANCE
 * 
 * Valida que el cache funciona midiendo tiempos de descarga
 * Primera descarga = lenta (descarga de Contabo)
 * Segunda descarga = rápida (desde cache)
 */

import { supabaseAdmin } from '../../supabase/config/supabase.client.config.js';
import http from 'http';

const SERVER_PORT = process.env.PORT || 3000;
const SERVER_HOST = process.env.HOST || 'localhost';

function log(icon, message) {
  console.log(`${icon} ${message}`);
}

/**
 * Hace una request al proxy y mide el tiempo
 */
async function fetchWithTiming(contaboUrl) {
  const encodedUrl = encodeURIComponent(contaboUrl);
  const proxyPath = `/api/images/proxy?url=${encodedUrl}`;
  
  const startTime = Date.now();
  
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: SERVER_HOST,
      port: SERVER_PORT,
      path: proxyPath,
      method: 'GET',
      timeout: 15000,
    }, (res) => {
      let data = [];
      
      res.on('data', (chunk) => data.push(chunk));
      
      res.on('end', () => {
        const duration = Date.now() - startTime;
        
        if (res.statusCode === 200) {
          const buffer = Buffer.concat(data);
          resolve({ 
            success: true, 
            size: buffer.length, 
            duration,
            statusCode: res.statusCode 
          });
        } else {
          resolve({ 
            success: false, 
            statusCode: res.statusCode,
            duration 
          });
        }
      });
    });

    req.on('error', (error) => reject(error));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Timeout'));
    });

    req.end();
  });
}

async function main() {
  console.log('\n========================================');
  console.log('TEST: CACHE - MEDICIÓN DE PERFORMANCE');
  console.log('========================================\n');

  // Obtener una imagen de prueba
  log('⏳', 'Obteniendo URL de imagen desde BD...');
  
  const { data: plazoletas, error } = await supabaseAdmin
    .from('imagen_plazoleta')
    .select('url_imagen')
    .eq('activa', true)
    .not('url_imagen', 'is', null)
    .limit(1);

  if (error || !plazoletas || plazoletas.length === 0) {
    log('✗', 'No se encontraron imágenes en BD');
    process.exit(1);
  }

  const testUrl = plazoletas[0].url_imagen;
  log('✓', `URL: ${testUrl.substring(0, 70)}...\n`);

  // TEST 1: Primera descarga (debería ser lenta - descarga de Contabo)
  log('⏳', 'TEST 1: Primera descarga (sin cache)...');
  
  try {
    const result1 = await fetchWithTiming(testUrl);
    
    if (result1.success) {
      log('✓', `Descarga exitosa: ${result1.size} bytes`);
      log('⏱️', `Tiempo: ${result1.duration}ms`);
    } else {
      log('✗', `Error: HTTP ${result1.statusCode}`);
      process.exit(1);
    }
  } catch (error) {
    log('✗', `Error: ${error.message}`);
    process.exit(1);
  }

  console.log();

  // TEST 2: Segunda descarga (debería ser rápida - desde cache)
  log('⏳', 'TEST 2: Segunda descarga (debería usar cache)...');
  
  try {
    const result2 = await fetchWithTiming(testUrl);
    
    if (result2.success) {
      log('✓', `Descarga exitosa: ${result2.size} bytes`);
      log('⏱️', `Tiempo: ${result2.duration}ms`);
    } else {
      log('✗', `Error: HTTP ${result2.statusCode}`);
      process.exit(1);
    }
  } catch (error) {
    log('✗', `Error: ${error.message}`);
    process.exit(1);
  }

  console.log();

  // TEST 3: Tercera descarga (confirmar que sigue en cache)
  log('⏳', 'TEST 3: Tercera descarga (confirmar cache)...');
  
  try {
    const result3 = await fetchWithTiming(testUrl);
    
    if (result3.success) {
      log('✓', `Descarga exitosa: ${result3.size} bytes`);
      log('⏱️', `Tiempo: ${result3.duration}ms`);
    } else {
      log('✗', `Error: HTTP ${result3.statusCode}`);
      process.exit(1);
    }
  } catch (error) {
    log('✗', `Error: ${error.message}`);
    process.exit(1);
  }

  console.log();

  // ANÁLISIS
  console.log('========================================');
  console.log('ANÁLISIS DE CACHE:');
  console.log('========================================\n');

  // Descargar 5 imágenes adicionales para medir promedio
  log('⏳', 'Descargando 5 imágenes adicionales para análisis...');
  
  const { data: moreImages } = await supabaseAdmin
    .from('imagen_plazoleta')
    .select('url_imagen')
    .eq('activa', true)
    .not('url_imagen', 'is', null)
    .limit(5);

  const timings = [];
  
  for (const img of moreImages || []) {
    if (!img.url_imagen) continue;
    
    try {
      // Primera descarga
      const first = await fetchWithTiming(img.url_imagen);
      if (!first.success) continue;
      
      // Segunda descarga inmediata (cache)
      const second = await fetchWithTiming(img.url_imagen);
      if (!second.success) continue;
      
      timings.push({
        firstDownload: first.duration,
        cachedDownload: second.duration,
        speedup: (first.duration / second.duration).toFixed(2)
      });
    } catch (error) {
      // Ignorar errores individuales
    }
  }

  console.log();
  
  if (timings.length > 0) {
    const avgFirst = (timings.reduce((sum, t) => sum + t.firstDownload, 0) / timings.length).toFixed(0);
    const avgCached = (timings.reduce((sum, t) => sum + t.cachedDownload, 0) / timings.length).toFixed(0);
    const avgSpeedup = (timings.reduce((sum, t) => sum + parseFloat(t.speedup), 0) / timings.length).toFixed(2);
    
    log('📊', `Promedio primera descarga: ${avgFirst}ms`);
    log('📊', `Promedio con cache: ${avgCached}ms`);
    log('📊', `Aceleración promedio: ${avgSpeedup}x más rápido\n`);
    
    if (parseFloat(avgSpeedup) > 1.5) {
      log('✅', 'CACHE FUNCIONANDO PERFECTAMENTE');
      log('→', `Las imágenes se sirven ${avgSpeedup}x más rápido desde cache`);
    } else if (parseFloat(avgSpeedup) > 1.0) {
      log('⚠️', 'Cache funciona pero mejora limitada');
      log('→', 'Puede ser normal si la red es muy rápida o imágenes pequeñas');
    } else {
      log('❌', 'Cache NO parece estar funcionando');
      log('→', 'Los tiempos son similares entre primera y segunda descarga');
    }
  } else {
    log('⚠️', 'No hay suficientes datos para análisis');
  }

  console.log();
}

main().catch(error => {
  console.error('Error fatal:', error);
  process.exit(1);
});
