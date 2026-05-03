/**
 * TEST CACHE CON PROXY
 * 
 * Valida que el sistema de cache funciona correctamente
 * usando el proxy que genera signed URLs automáticamente
 */

const getCacheStats = () => ({
  enabled: false,
  note: 'server image cache removed in Sprint 9',
});
const getCache = () => null;
import { listActivePlazoletaImageUrls } from '../../node-cache/repositories/plazoleta-image.repository.js';
import ImageStorageService from '../../../lib/storage/ImageStorageService.js';
import http from 'http';

const SERVER_PORT = process.env.PORT || 3000;
const SERVER_HOST = process.env.HOST || 'localhost';

// =========================================
// UTILIDADES
// =========================================
function log(icon, message) {
  console.log(`${icon} ${message}`);
}

/**
 * Hace una request al proxy interno
 */
async function fetchThroughProxy(storageUrl) {
  const encodedUrl = encodeURIComponent(storageUrl);
  const proxyPath = `/api/images/proxy?url=${encodedUrl}`;
  
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: SERVER_HOST,
      port: SERVER_PORT,
      path: proxyPath,
      method: 'GET',
      timeout: 10000,
    }, (res) => {
      let data = [];
      
      res.on('data', (chunk) => data.push(chunk));
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          const buffer = Buffer.concat(data);
          resolve({ success: true, size: buffer.length, statusCode: res.statusCode });
        } else {
          resolve({ success: false, statusCode: res.statusCode });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Timeout'));
    });

    req.end();
  });
}

/**
 * Verifica que el servidor esté corriendo
 */
async function checkServerRunning() {
  try {
    await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: SERVER_HOST,
        port: SERVER_PORT,
        path: '/api/health',
        method: 'GET',
        timeout: 3000,
      }, (res) => {
        resolve(res.statusCode === 200);
      });
      
      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Timeout'));
      });
      
      req.end();
    });
    return true;
  } catch {
    return false;
  }
}

// =========================================
// TESTS
// =========================================

async function main() {
  console.log('\n========================================');
  console.log('TEST: CACHE CON PROXY (SIGNED URLs)');
  console.log('========================================\n');

  // 1. Verificar servidor
  log('⏳', 'Verificando que el servidor esté corriendo...');
  const serverRunning = await checkServerRunning();
  
  if (!serverRunning) {
    log('✗', `Servidor NO está corriendo en http://${SERVER_HOST}:${SERVER_PORT}`);
    log('→', 'Inicia el servidor con: npm run dev');
    process.exit(1);
  }
  
  log('✓', `Servidor corriendo en http://${SERVER_HOST}:${SERVER_PORT}\n`);

  // 2. Obtener imágenes de la BD
  log('⏳', 'Obteniendo URLs de imágenes desde BD...');
  
  const imageUrls = await listActivePlazoletaImageUrls(10);

  if (!imageUrls || imageUrls.length === 0) {
    log('✗', 'No se encontraron imágenes en BD');
    process.exit(1);
  }

  const testUrls = imageUrls
    .filter(url => url && ImageStorageService.isValidUrl(url));

  log('✓', `Encontradas ${testUrls.length} URLs para probar\n`);

  if (testUrls.length === 0) {
    log('✗', 'No hay URLs válidas de storage para probar');
    process.exit(1);
  }

  // 3. Obtener stats iniciales del cache
  const cache = getCache();
  const statsBefore = getCacheStats();
  
  console.log('📊 CACHE INICIAL:');
  log('→', `Keys: ${statsBefore.keys}`);
  log('→', `Hits: ${statsBefore.hits}`);
  log('→', `Misses: ${statsBefore.misses}`);
  log('→', `Hit Rate: ${statsBefore.hitRate}\n`);

  // 4. Primera descarga (debe MISS y cachear)
  log('⏳', 'TEST 1: Primera descarga (debería cachear)...');
  
  const firstUrl = testUrls[0];
  log('→', `URL: ${firstUrl.substring(0, 60)}...`);
  
  try {
    const result1 = await fetchThroughProxy(firstUrl);
    
    if (result1.success) {
      log('✓', `Descarga exitosa: ${result1.size} bytes (${result1.statusCode})`);
      
      // Verificar que se cacheó
      const cached = cache.get(firstUrl);
      if (cached) {
        log('✓', 'Imagen ALMACENADA en cache');
      } else {
        log('✗', 'Imagen NO se almacenó en cache (problema detectado)');
      }
    } else {
      log('✗', `Descarga falló: HTTP ${result1.statusCode}`);
    }
  } catch (error) {
    log('✗', `Error: ${error.message}`);
  }

  console.log();

  // 5. Segunda descarga de la MISMA imagen (debe HIT)
  log('⏳', 'TEST 2: Segunda descarga de la misma imagen (debería usar cache)...');
  
  const statsBeforeSecond = getCacheStats();
  
  try {
    const result2 = await fetchThroughProxy(firstUrl);
    
    if (result2.success) {
      const statsAfterSecond = getCacheStats();
      const hitsIncreased = statsAfterSecond.hits > statsBeforeSecond.hits;
      
      if (hitsIncreased) {
        log('✓', 'Cache HIT detectado (hits aumentaron)');
        log('✓', `Hits: ${statsBeforeSecond.hits} → ${statsAfterSecond.hits}`);
      } else {
        log('⚠', 'Cache parece no estar sirviendo (hits no aumentaron)');
      }
    }
  } catch (error) {
    log('✗', `Error: ${error.message}`);
  }

  console.log();

  // 6. Probar múltiples imágenes
  if (testUrls.length > 1) {
    log('⏳', `TEST 3: Descargando ${Math.min(5, testUrls.length)} imágenes diferentes...`);
    
    const statsBatch = getCacheStats();
    let successCount = 0;
    let failCount = 0;
    
    for (const url of testUrls.slice(0, 5)) {
      try {
        const result = await fetchThroughProxy(url);
        if (result.success) {
          successCount++;
          // Verificar cache
          const cached = cache.get(url);
          if (!cached) {
            log('⚠', `URL no cacheada: ${url.substring(0, 50)}...`);
          }
        } else {
          failCount++;
        }
      } catch (error) {
        failCount++;
        log('✗', `Error en ${url.substring(0, 40)}...: ${error.message}`);
      }
    }
    
    log('✓', `Descargadas: ${successCount} exitosas, ${failCount} fallidas\n`);
  }

  // 7. Stats finales
  const statsAfter = getCacheStats();
  
  console.log('📊 CACHE FINAL:');
  log('→', `Keys: ${statsAfter.keys} (antes: ${statsBefore.keys})`);
  log('→', `Hits: ${statsAfter.hits} (antes: ${statsBefore.hits})`);
  log('→', `Misses: ${statsAfter.misses} (antes: ${statsBefore.misses})`);
  log('→', `Hit Rate: ${statsAfter.hitRate}\n`);

  // 8. Resumen
  console.log('========================================');
  console.log('RESUMEN:');
  console.log('========================================');
  
  const keysAdded = statsAfter.keys - statsBefore.keys;
  const hitsAdded = statsAfter.hits - statsBefore.hits;
  const missesAdded = statsAfter.misses - statsBefore.misses;
  
  if (keysAdded > 0) {
    log('✓', `Se agregaron ${keysAdded} imágenes al cache`);
  } else {
    log('⚠', 'No se agregaron nuevas imágenes al cache');
  }
  
  if (hitsAdded > 0) {
    log('✓', `Se detectaron ${hitsAdded} cache hits (imágenes servidas desde cache)`);
  } else {
    log('⚠', 'No se detectaron cache hits');
  }
  
  if (missesAdded > 0) {
    log('→', `${missesAdded} cache misses (descargas nuevas)`);
  }

  console.log();
  
  const cacheWorking = keysAdded > 0 && (hitsAdded > 0 || missesAdded > 0);
  
  if (cacheWorking) {
    log('✅', 'CACHE FUNCIONANDO CORRECTAMENTE');
    log('→', 'Las imágenes se están almacenando y sirviendo desde cache');
  } else {
    log('❌', 'CACHE NO ESTÁ FUNCIONANDO');
    log('→', 'Revisar configuración de cache legado (deprecado en Sprint 9)');
  }
  
  console.log();
}

main().catch(error => {
  console.error('Error fatal:', error);
  process.exit(1);
});
