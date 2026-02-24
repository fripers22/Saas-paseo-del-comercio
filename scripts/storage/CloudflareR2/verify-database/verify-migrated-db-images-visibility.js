#!/usr/bin/env node

import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath, pathToFileURL } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

function parseArgs(argv) {
  const output = {};
  for (const token of argv) {
    if (!token.startsWith('--')) continue;
    const [k, v] = token.split('=');
    output[k.replace(/^--/, '')] = v === undefined ? true : v;
  }
  return output;
}

const args = parseArgs(process.argv.slice(2));
const LIMIT = Number.isFinite(Number(args.limit)) ? Number(args.limit) : 218;
const DOWNLOAD_SAMPLE = Number.isFinite(Number(args.downloadSample)) ? Number(args.downloadSample) : 20;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Faltan credenciales Supabase para validar URLs en BD');
  process.exit(1);
}

const SOURCES = [
  { table: 'imagen_productos', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_tienda', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_plazoleta', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_organizacion', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_valoracion_producto', columns: ['url_imagen'] },
];

function hostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return 'invalid-url';
  }
}

function classifyHost(host) {
  if (host.endsWith('.r2.dev') || host.endsWith('.r2.cloudflarestorage.com') || host.includes('cloudflarestorage.com')) return 'r2';
  if (host.includes('storage.com')) return 'legacy';
  return 'other';
}

async function collectUrls(supabase, limit) {
  const unique = new Map();

  for (const source of SOURCES) {
    if (unique.size >= limit) break;

    const selectCols = source.columns.join(',');
    const { data, error } = await supabase
      .from(source.table)
      .select(selectCols)
      .limit(Math.max(limit * 3, 500));

    if (error) {
      console.warn(`⚠️ No se pudo leer ${source.table}: ${error.message}`);
      continue;
    }

    for (const row of data || []) {
      for (const column of source.columns) {
        const value = row[column];
        if (typeof value !== 'string') continue;
        if (!value.startsWith('http')) continue;
        if (!unique.has(value)) {
          unique.set(value, { url: value, table: source.table, column });
        }
        if (unique.size >= limit) break;
      }
      if (unique.size >= limit) break;
    }
  }

  return Array.from(unique.values()).slice(0, limit);
}

async function main() {
  console.log('========================================');
  console.log('VERIFICADOR BD: VISUALIZACIÓN IMÁGENES MIGRADAS');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Límite objetivo: ${LIMIT}`);
  console.log(`Descarga de muestra: ${DOWNLOAD_SAMPLE}`);

  const ImageStorageModule = await import(pathToFileURL(path.join(projectRoot, 'lib/storage/ImageStorageService.js')).href);
  const { CloudflareR2Adapter } = await import(pathToFileURL(path.join(projectRoot, 'lib/storage/adapters/CloudflareR2Adapter.js')).href);
  const imageProxyModule = await import(pathToFileURL(path.join(projectRoot, 'src/shared/utils/imageProxy.js')).href);

  const ImageStorageService = ImageStorageModule.default;
  const keyExtractor = new CloudflareR2Adapter();

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  const samples = await collectUrls(supabase, LIMIT);
  if (samples.length === 0) {
    console.error('❌ No se encontraron URLs HTTP en BD para verificar');
    process.exit(1);
  }

  let validCount = 0;
  let proxyCount = 0;
  let signedR2Count = 0;
  let downloadOkCount = 0;
  let downloadAttempts = 0;

  const hostCounters = { legacy: 0, r2: 0, other: 0 };
  const failures = [];

  for (let i = 0; i < samples.length; i += 1) {
    const item = samples[i];
    const originalHost = hostname(item.url);
    hostCounters[classifyHost(originalHost)] += 1;

    const isValid = ImageStorageService.isValidUrl(item.url);
    if (isValid) validCount += 1;

    const proxied = imageProxyModule.toProxyUrl(item.url);
    const isProxied = typeof proxied === 'string' && proxied.startsWith('/api/images/proxy?url=');
    if (isProxied) proxyCount += 1;

    const key = keyExtractor.extractKeyFromUrl(item.url);

    let signedHost = '';
    let signedOk = false;
    try {
      const signed = await ImageStorageService.getSignedUrl(item.url, 300);
      signedHost = hostname(signed);
      signedOk = signedHost.includes('r2.') || signedHost.endsWith('.r2.dev');
      if (signedOk) signedR2Count += 1;

      if (downloadAttempts < DOWNLOAD_SAMPLE) {
        downloadAttempts += 1;
        const buffer = await ImageStorageService.downloadImage(signed);
        const okBuffer = Buffer.isBuffer(buffer) && buffer.length > 0;
        if (okBuffer) downloadOkCount += 1;
        if (!okBuffer) {
          failures.push({
            index: i + 1,
            table: item.table,
            column: item.column,
            url: item.url,
            reason: 'download buffer vacío',
          });
        }
      }
    } catch (error) {
      failures.push({
        index: i + 1,
        table: item.table,
        column: item.column,
        url: item.url,
        key,
        reason: error.message,
      });
    }

    if (!isValid || !isProxied || !signedOk) {
      failures.push({
        index: i + 1,
        table: item.table,
        column: item.column,
        url: item.url,
        key,
        reason: `valid=${isValid}, proxy=${isProxied}, signedR2=${signedOk}, signedHost=${signedHost || 'n/a'}`,
      });
    }
  }

  console.log('\n▶ RESUMEN');
  console.log(`URLs analizadas: ${samples.length}`);
  console.log(`Hosts legacy detectados: ${hostCounters.legacy}`);
  console.log(`Hosts R2 detectados: ${hostCounters.r2}`);
  console.log(`Hosts otros detectados: ${hostCounters.other}`);
  console.log(`isValidUrl OK: ${validCount}/${samples.length}`);
  console.log(`toProxyUrl OK: ${proxyCount}/${samples.length}`);
  console.log(`Signed URL host R2 OK: ${signedR2Count}/${samples.length}`);
  console.log(`Descarga OK (muestra): ${downloadOkCount}/${downloadAttempts}`);

  const hardFail =
    validCount !== samples.length ||
    proxyCount !== samples.length ||
    signedR2Count !== samples.length ||
    downloadOkCount !== downloadAttempts;

  if (failures.length > 0) {
    console.log('\n▶ HALLAZGOS (primeros 15)');
    failures.slice(0, 15).forEach((f) => {
      console.log(`- [${f.index}] ${f.table}.${f.column} -> ${f.reason}`);
    });
  }

  if (hardFail) {
    console.log('\n⚠️ CONCLUSIÓN: Hay URLs que podrían generar riesgo de visualización y deben revisarse.');
    process.exit(1);
  }

  console.log('\n✅ CONCLUSIÓN:');
  console.log('- Las URLs migradas verificadas pasan por firma R2 y conversión a proxy frontend.');
  console.log('- Aunque al reemplazar una imagen la URL cambie, la visualización no debería romperse en el sistema actual.');
}

main().catch((error) => {
  console.error('❌ Error en verificador de BD:', error.message);
  process.exit(1);
});
