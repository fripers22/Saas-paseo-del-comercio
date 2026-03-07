#!/usr/bin/env node

/**
 * Verificación funcional de cache de imágenes en runtime (mismo proceso)
 *
 * Objetivo:
 * - Validar que URLs obtenidas desde Supabase son procesables
 * - Validar que descargas desde Cloudflare R2 se guardan en cache servidor
 * - Validar que segunda descarga usa HIT de cache
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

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
const { getCacheStats, clearAllCache, getCache } = cacheModule;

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
const LIMIT = Number.isFinite(Number(args.limit)) ? Number(args.limit) : 0;

const URL_SOURCES = [
  { table: 'imagen_productos', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_tienda', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_plazoleta', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_organizacion', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'contactos_empresa', columns: ['url_icono'] },
  { table: 'redes_sociales', columns: ['url_icono'] },
];

function toBaseUrl(url) {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.hostname}${parsed.pathname}`;
  } catch {
    return url;
  }
}

async function fetchUrlsFromTable(table, columns) {
  const select = columns.join(',');
  const urls = [];
  const pageSize = 1000;
  let start = 0;

  while (true) {
    const end = start + pageSize - 1;
    const { data, error } = await supabaseAdmin
      .from(table)
      .select(select)
      .range(start, end);

    if (error) {
      console.warn(`⚠️ ${table}: error consultando -> ${error.message}`);
      return urls;
    }

    if (!data || data.length === 0) {
      break;
    }

    for (const row of data) {
      for (const column of columns) {
        const value = row[column];
        if (typeof value === 'string' && value.startsWith('http')) {
          urls.push({ table, column, url: value });
        }
      }
    }

    if (data.length < pageSize) break;
    start += pageSize;
  }

  return urls;
}

async function collectSupabaseUrls() {
  const collected = [];

  for (const source of URL_SOURCES) {
    const rows = await fetchUrlsFromTable(source.table, source.columns);
    collected.push(...rows);
  }

  const dedup = new Map();
  for (const item of collected) {
    if (!dedup.has(item.url)) dedup.set(item.url, item);
  }

  const unique = Array.from(dedup.values());
  return LIMIT > 0 ? unique.slice(0, LIMIT) : unique;
}

async function main() {
  console.log('========================================');
  console.log('VERIFICACIÓN CACHE RUNTIME (SUPABASE + R2)');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Límite URLs: ${LIMIT > 0 ? LIMIT : 'sin límite'}`);

  const supabaseUrls = await collectSupabaseUrls();
  if (supabaseUrls.length === 0) {
    console.error('❌ No se encontraron URLs en Supabase para validar cache');
    process.exit(1);
  }

  let validUrls = 0;
  let tested = 0;
  let success = 0;
  let failed = 0;
  const failures = [];

  for (const item of supabaseUrls) {
    if (!ImageStorageService.isValidUrl(item.url)) {
      continue;
    }

    validUrls += 1;
    tested += 1;

    try {
      clearAllCache();
      const before = getCacheStats();

      const signedUrl = await ImageStorageService.getSignedUrl(item.url, 300);
      const cacheKey = ImageStorageService.adapter?.getCacheKey
        ? ImageStorageService.adapter.getCacheKey(signedUrl)
        : toBaseUrl(signedUrl);

      await ImageStorageService.downloadImage(signedUrl);
      const afterFirst = getCacheStats();

      await ImageStorageService.downloadImage(signedUrl);
      const afterSecond = getCacheStats();

      const cacheHasKey = Boolean(getCache().get(cacheKey));
      const firstStored = afterFirst.keys >= 1 && afterFirst.misses > before.misses;
      const secondHit = afterSecond.hits > afterFirst.hits;

      if (firstStored && secondHit && cacheHasKey) {
        success += 1;
      } else {
        failed += 1;
        failures.push({
          table: item.table,
          column: item.column,
          url: item.url,
          reason: `stored=${firstStored} secondHit=${secondHit} cacheKey=${cacheHasKey}`,
        });
      }
    } catch (error) {
      failed += 1;
      failures.push({
        table: item.table,
        column: item.column,
        url: item.url,
        reason: error.message,
      });
    }
  }

  console.log('\n▶ RESUMEN');
  console.log(`URLs únicas desde Supabase: ${supabaseUrls.length}`);
  console.log(`URLs válidas para storage: ${validUrls}`);
  console.log(`URLs testeadas cache R2: ${tested}`);
  console.log(`OK: ${success}`);
  console.log(`FAIL: ${failed}`);

  if (failures.length > 0) {
    console.log('\n▶ HALLAZGOS (primeros 20)');
    failures.slice(0, 20).forEach((f, i) => {
      console.log(`${i + 1}. ${f.table}.${f.column} -> ${f.reason}`);
    });
  }

  if (tested === 0) {
    console.error('\n❌ No hubo URLs válidas para validar cache en runtime');
    process.exit(1);
  }

  if (failed > 0) {
    console.error('\n❌ Hay fallos en el flujo de cache servidor (Supabase -> R2 -> cache)');
    process.exit(1);
  }

  console.log('\n✅ Flujo de cache servidor validado: URLs de Supabase se firman/descargan desde R2 y quedan cacheadas correctamente.');
}

main().catch((error) => {
  console.error('❌ Error en verificación de cache runtime:', error.message);
  process.exit(1);
});
