#!/usr/bin/env node

/**
 * Verificación funcional de cache de imágenes en runtime (mismo proceso)
 */

import dotenv from 'dotenv';
import { supabaseAdmin } from '../../../backend/supabase/config/supabase.client.config.js';
import ImageStorageService from '../../../lib/storage/ImageStorageService.js';
import { getCacheStats, clearAllCache } from '../../../backend/cache/imageStorageCache.js';

dotenv.config({ path: 'backend/.env.local' });
dotenv.config({ path: '.env.local' });

async function getSampleImageUrl() {
  const tables = ['imagen_productos', 'imagen_plazoleta', 'imagen_tienda', 'imagen_organizacion'];

  for (const table of tables) {
    const { data, error } = await supabaseAdmin
      .from(table)
      .select('url_imagen, url_thumb, url_medium, url_large')
      .eq('activa', true)
      .limit(5);

    if (error || !data) continue;

    for (const row of data) {
      const candidates = [row.url_imagen, row.url_thumb, row.url_medium, row.url_large]
        .filter(Boolean)
        .filter(url => typeof url === 'string');

      if (candidates.length > 0) {
        return candidates[0];
      }
    }
  }

  return null;
}

async function main() {
  console.log('▶ VERIFICACIÓN FUNCIONAL DE CACHE (RUNTIME)');

  clearAllCache();
  const before = getCacheStats();
  console.log(`Cache inicial: keys=${before.keys} hits=${before.hits} misses=${before.misses}`);

  const originalUrl = await getSampleImageUrl();
  if (!originalUrl) {
    console.error('❌ No se encontró URL de imagen para prueba');
    process.exit(1);
  }

  console.log(`URL muestra: ${originalUrl.substring(0, 80)}...`);

  const signedUrl = await ImageStorageService.getSignedUrl(originalUrl, 300);
  if (!signedUrl) {
    console.error('❌ No se pudo generar signed URL');
    process.exit(1);
  }

  await ImageStorageService.downloadImage(signedUrl);
  const afterFirst = getCacheStats();

  await ImageStorageService.downloadImage(signedUrl);
  const afterSecond = getCacheStats();

  console.log(`Después 1ra descarga: keys=${afterFirst.keys} hits=${afterFirst.hits} misses=${afterFirst.misses}`);
  console.log(`Después 2da descarga: keys=${afterSecond.keys} hits=${afterSecond.hits} misses=${afterSecond.misses}`);

  const cached = afterFirst.keys > before.keys;
  const hitUsed = afterSecond.hits > afterFirst.hits;

  if (!cached) {
    console.error('❌ No se almacenó la imagen en cache en la primera descarga');
    process.exit(1);
  }

  if (!hitUsed) {
    console.error('❌ No se detectó cache HIT en la segunda descarga');
    process.exit(1);
  }

  console.log('✅ Cache de servidor funcionando: almacena y reutiliza imágenes');
}

main().catch((error) => {
  console.error('❌ Error en verificación de cache runtime:', error.message);
  process.exit(1);
});
