#!/usr/bin/env node

/**
 * Verifica fuentes de URLs de imagenes en BD (solo lectura).
 * Clasifica URLs entre R2, Contabo legacy, otras, o no-URL.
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
const { PROVIDER_CONFIGS, STORAGE_PROVIDER } = await import(
  pathToFileURL(path.join(projectRoot, 'lib/storage/config.js')).href
);

const ImageStorageService = ImageStorageModule.default;

const URL_SOURCES = [
  { table: 'imagen_productos', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_tienda', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_plazoleta', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_organizacion', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'contactos_empresa', columns: ['url_icono'] },
  { table: 'redes_sociales', columns: ['url_icono'] },
];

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

function normalizeHost(value = '') {
  if (!value) return '';
  try {
    return new URL(value).hostname;
  } catch {
    return value.replace(/^https?:\/\//, '').split('/')[0];
  }
}

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

function classifyUrl(value, context) {
  if (!value || typeof value !== 'string') {
    return 'non-url';
  }

  const trimmed = value.trim();
  if (!trimmed) return 'non-url';
  if (!isHttpUrl(trimmed)) return 'non-url';

  let host = '';
  try {
    host = new URL(trimmed).hostname;
  } catch {
    return 'other';
  }

  const legacyHost = normalizeHost(process.env.LEGACY_STORAGE_HOST || '');
  if (legacyHost && host === legacyHost) return 'contabo';
  if (host.includes('contabostorage.com')) return 'contabo';

  const r2Config = PROVIDER_CONFIGS['cloudflare-r2'] || {};
  const r2EndpointHost = normalizeHost(r2Config.endpoint || '');
  const r2PublicHost = normalizeHost(r2Config.publicDomain || '');

  if (r2EndpointHost && host === r2EndpointHost) return 'r2';
  if (r2PublicHost && host === r2PublicHost) return 'r2';
  if (host.endsWith('.r2.cloudflarestorage.com')) return 'r2';
  if (host.endsWith('.r2.dev')) return 'r2';

  if (context.valid) return 'other';
  return 'other';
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

    if (!data || data.length === 0) break;

    for (const row of data) {
      for (const column of columns) {
        const value = row[column];
        urls.push({ table, column, value });
        if (LIMIT > 0 && urls.length >= LIMIT) return urls;
      }
    }

    if (data.length < pageSize) break;
    start += pageSize;
  }

  return urls;
}

function initStats() {
  return {
    total: 0,
    r2: 0,
    contabo: 0,
    other: 0,
    nonUrl: 0,
    invalid: 0,
  };
}

async function main() {
  console.log('========================================');
  console.log('VERIFICACION ORIGEN URLs (BD)');
  console.log('========================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Provider activo: ${STORAGE_PROVIDER}`);
  console.log(`Limite global: ${LIMIT > 0 ? LIMIT : 'sin limite'}`);

  const overall = initStats();

  for (const source of URL_SOURCES) {
    const rows = await fetchUrlsFromTable(source.table, source.columns);
    const tableStats = initStats();

    rows.forEach((item) => {
      const valid = ImageStorageService.isValidUrl(item.value || '');
      const classification = classifyUrl(item.value, { valid });

      tableStats.total += 1;
      overall.total += 1;

      if (!valid && isHttpUrl(item.value || '')) {
        tableStats.invalid += 1;
        overall.invalid += 1;
      }

      if (classification === 'r2') {
        tableStats.r2 += 1;
        overall.r2 += 1;
        return;
      }
      if (classification === 'contabo') {
        tableStats.contabo += 1;
        overall.contabo += 1;
        return;
      }
      if (classification === 'non-url') {
        tableStats.nonUrl += 1;
        overall.nonUrl += 1;
        return;
      }

      tableStats.other += 1;
      overall.other += 1;
    });

    console.log(`\n▶ ${source.table}`);
    console.log(`Total: ${tableStats.total}`);
    console.log(`R2: ${tableStats.r2}`);
    console.log(`Contabo: ${tableStats.contabo}`);
    console.log(`No-URL: ${tableStats.nonUrl}`);
    console.log(`Otros: ${tableStats.other}`);
    console.log(`Invalidas: ${tableStats.invalid}`);
  }

  console.log('\n========================================');
  console.log('RESUMEN GLOBAL');
  console.log('========================================');
  console.log(`Total: ${overall.total}`);
  console.log(`R2: ${overall.r2}`);
  console.log(`Contabo: ${overall.contabo}`);
  console.log(`No-URL: ${overall.nonUrl}`);
  console.log(`Otros: ${overall.other}`);
  console.log(`Invalidas: ${overall.invalid}`);

  if (overall.contabo > 0) {
    console.warn('\n⚠️ Hay referencias legacy (Contabo) en la BD.');
  }
}

main().catch((error) => {
  console.error('❌ Error en verificacion de URLs:', error.message);
  process.exit(1);
});
