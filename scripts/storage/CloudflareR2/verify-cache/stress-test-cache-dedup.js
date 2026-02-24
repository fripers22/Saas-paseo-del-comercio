#!/usr/bin/env node

import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath, pathToFileURL } from 'url';
import https from 'https';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

function parseArgs(argv) {
  const output = {};
  for (const token of argv) {
    if (!token.startsWith('--')) continue;
    const [key, value] = token.split('=');
    output[key.replace(/^--/, '')] = value === undefined ? true : value;
  }
  return output;
}

const args = parseArgs(process.argv.slice(2));
const CONCURRENCY = Number.isFinite(Number(args.concurrency)) ? Number(args.concurrency) : 100;
const SECOND_WAVE = Number.isFinite(Number(args.secondWave)) ? Number(args.secondWave) : 50;

const { supabaseAdmin } = await import(
  pathToFileURL(path.join(projectRoot, 'backend/supabase/config/supabase.client.config.js')).href
);
const ImageStorageModule = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/ImageStorageService.js')).href
);
const cacheModule = await import(
  pathToFileURL(path.join(projectRoot, 'backend/cache/imageStorageCache.js')).href
);

const ImageStorageService = ImageStorageModule.default;
const { clearAllCache, getCacheStats } = cacheModule;

const SOURCES = [
  { table: 'imagen_productos', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_tienda', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_plazoleta', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_organizacion', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'contactos_empresa', columns: ['url_icono'] },
  { table: 'redes_sociales', columns: ['url_icono'] },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getSampleUrl() {
  for (const source of SOURCES) {
    const { data, error } = await supabaseAdmin
      .from(source.table)
      .select(source.columns.join(','))
      .limit(100);

    if (error || !data) continue;

    for (const row of data) {
      for (const column of source.columns) {
        const candidate = row[column];
        if (typeof candidate === 'string' && candidate.startsWith('http') && ImageStorageService.isValidUrl(candidate)) {
          return { table: source.table, column, url: candidate };
        }
      }
    }
  }

  return null;
}

async function main() {
  console.log('========================================');
  console.log('STRESS TEST CACHE DEDUP (R2)');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Concurrencia ola #1: ${CONCURRENCY}`);
  console.log(`Concurrencia ola #2: ${SECOND_WAVE}`);

  const sample = await getSampleUrl();
  if (!sample) {
    console.error('❌ No se encontró URL válida para prueba de estrés');
    process.exit(1);
  }

  console.log(`URL muestra: ${sample.table}.${sample.column}`);

  let networkCalls = 0;
  const originalHttpsGet = https.get;
  https.get = function patchedHttpsGet(...params) {
    networkCalls += 1;
    return originalHttpsGet.apply(https, params);
  };

  try {
    clearAllCache();
    const statsBefore = getCacheStats();

    // Signed URL #1
    const signedUrl1 = await ImageStorageService.getSignedUrl(sample.url, 300);

    const startWave1 = Date.now();
    await Promise.all(
      Array.from({ length: CONCURRENCY }, () => ImageStorageService.downloadImage(signedUrl1))
    );
    const wave1Ms = Date.now() - startWave1;
    const callsAfterWave1 = networkCalls;

    // Signed URL #2 (mismo objeto, firma distinta)
    await sleep(1500);
    const signedUrl2 = await ImageStorageService.getSignedUrl(sample.url, 300);

    const startWave2 = Date.now();
    await Promise.all(
      Array.from({ length: SECOND_WAVE }, () => ImageStorageService.downloadImage(signedUrl2))
    );
    const wave2Ms = Date.now() - startWave2;
    const callsAfterWave2 = networkCalls;

    const statsAfter = getCacheStats();

    const dedupOk = callsAfterWave1 <= 2;
    const canonicalKeyOk = callsAfterWave2 === callsAfterWave1;

    console.log('\n▶ RESULTADOS');
    console.log(`- Network calls tras ola #1: ${callsAfterWave1}`);
    console.log(`- Network calls tras ola #2: ${callsAfterWave2}`);
    console.log(`- Tiempo ola #1: ${wave1Ms}ms`);
    console.log(`- Tiempo ola #2: ${wave2Ms}ms`);
    console.log(`- Cache before: keys=${statsBefore.keys} hits=${statsBefore.hits} misses=${statsBefore.misses}`);
    console.log(`- Cache after: keys=${statsAfter.keys} hits=${statsAfter.hits} misses=${statsAfter.misses}`);

    console.log('\n▶ VEREDICTO');
    console.log(`- Deduplicación concurrente (misma URL): ${dedupOk ? '✅ OK' : '❌ FALLA'}`);
    console.log(`- Reuso entre signed URLs del mismo objeto: ${canonicalKeyOk ? '✅ OK' : '❌ FALLA'}`);

    if (!dedupOk || !canonicalKeyOk) {
      process.exit(1);
    }

    console.log('\n✅ Stress test superado: no se detectan descargas repetidas innecesarias del mismo objeto.');
  } finally {
    https.get = originalHttpsGet;
  }
}

main().catch((error) => {
  console.error('❌ Error en stress test:', error.message);
  process.exit(1);
});
