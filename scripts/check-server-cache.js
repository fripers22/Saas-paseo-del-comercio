/**
 * Script para verificar el estado del cache de imágenes del servidor
 */

import ImageStorageService from '../lib/storage/ImageStorageService.js';
import imageCache from '../backend/node-cache/imageCache.js';

console.log('\n🔍 VERIFICACIÓN DEL CACHE DE IMÁGENES DEL SERVIDOR\n');

// ===== CACHE DE IMÁGENES REMOTAS (Contabo) =====
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📦 CACHE DE IMÁGENES REMOTAS (Contabo)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const remoteStats = ImageStorageService.getCacheStats();
const remoteInfo = ImageStorageService.getInfo();

console.log('Configuración:');
console.log(`  Provider: ${remoteInfo.provider}`);
console.log(`  Cache TTL: ${remoteInfo.cache?.ttl || 'N/A'}s (${(remoteInfo.cache?.ttl || 0) / 60} minutos)`);
console.log(`  Max Items: ${remoteInfo.cache?.maxKeys || 'N/A'} imágenes\n`);

console.log('Estadísticas:');
console.log(`  Imágenes en cache: ${remoteStats.keys}`);
console.log(`  Total hits: ${remoteStats.hits}`);
console.log(`  Total misses: ${remoteStats.misses}`);
console.log(`  Hit rate: ${(remoteStats.hitRate * 100).toFixed(2)}%\n`);

if (remoteStats.keys === 0) {
  console.log('⚠️  Cache vacío - no se han descargado imágenes aún');
  console.log('   Esto es normal si acabas de reiniciar el servidor.\n');
} else {
  console.log(`✅ Cache funcionando - ${remoteStats.keys} imágenes almacenadas\n`);
}

// ===== CACHE DE IMÁGENES LOCALES (filesystem) =====
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📦 CACHE DE IMÁGENES LOCALES (Intro)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const localStats = imageCache.getStats();
const localKeys = imageCache.keys();

console.log('Configuración:');
console.log(`  TTL: 3600s (1 hora)`);
console.log(`  Max Items: 1500 imágenes\n`);

console.log('Estadísticas:');
console.log(`  Imágenes en cache: ${localKeys.length}`);
console.log(`  Total hits: ${localStats.hits}`);
console.log(`  Total misses: ${localStats.misses}`);
console.log(`  Hit rate: ${((localStats.hits / (localStats.hits + localStats.misses)) * 100).toFixed(2)}%\n`);

if (localKeys.length > 0) {
  console.log('Ejemplos de imágenes cacheadas:');
  localKeys.slice(0, 5).forEach(key => {
    console.log(`  - ${key}`);
  });
  if (localKeys.length > 5) {
    console.log(`  ... y ${localKeys.length - 5} más\n`);
  }
}

// ===== RESUMEN GENERAL =====
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📊 RESUMEN GENERAL');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const totalImages = remoteStats.keys + localKeys.length;
const totalHits = remoteStats.hits + localStats.hits;
const totalMisses = remoteStats.misses + localStats.misses;
const totalHitRate = totalHits / (totalHits + totalMisses) || 0;

console.log(`Total imágenes en cache: ${totalImages}`);
console.log(`  - Remotas (Contabo): ${remoteStats.keys}`);
console.log(`  - Locales (filesystem): ${localKeys.length}\n`);

console.log(`Hit rate global: ${(totalHitRate * 100).toFixed(2)}%`);
console.log(`  Total hits: ${totalHits}`);
console.log(`  Total misses: ${totalMisses}\n`);

// Estimación de memoria
const avgImageSize = 50; // KB promedio por imagen
const estimatedMemory = (totalImages * avgImageSize / 1024).toFixed(2);
console.log(`Memoria estimada: ~${estimatedMemory} MB\n`);

// ===== CONFIGURACIÓN ACTUAL =====
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('⚙️  CONFIGURACIÓN DEL PROXY');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('Headers de cache del navegador:');
console.log('  - Imágenes remotas: max-age=86400s (24 horas)');
console.log('  - Imágenes locales: max-age=604800s (7 días)');
console.log('  - stale-while-revalidate activado ✅');
console.log('  - immutable flag activado ✅\n');

console.log('Cache del servidor (Node-Cache):');
console.log('  - Imágenes remotas: TTL 3600s (1 hora)');
console.log('  - Imágenes locales: TTL 3600s (1 hora)');
console.log('  - Max items: 1000 remotas + 1500 locales\n');

// ===== RECOMENDACIONES =====
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('💡 RECOMENDACIONES');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

if (totalHitRate < 0.5 && totalHits + totalMisses > 100) {
  console.log('⚠️  Hit rate bajo (<50%)');
  console.log('   Considera aumentar el TTL del cache\n');
} else if (totalHitRate > 0.8) {
  console.log('✅ Hit rate excelente (>80%)');
  console.log('   El cache está funcionando correctamente\n');
}

if (totalImages > 800) {
  console.log('⚠️  Muchas imágenes en cache (>800)');
  console.log('   Considera limpiar el cache periódicamente\n');
} else {
  console.log('✅ Uso de memoria del cache dentro de límites normales\n');
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
