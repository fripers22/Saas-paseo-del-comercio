#!/usr/bin/env node

import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import { HeadObjectCommand } from '@aws-sdk/client-s3';
import { getR2Client, r2Config, buildPublicUrl } from '../../../../backend/cloudflare_r2/config.js';
import { CloudflareR2Adapter } from '../../../../lib/storage/adapters/CloudflareR2Adapter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../..');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

function parseArgs(argv) {
  const parsed = {};
  for (const token of argv) {
    if (!token.startsWith('--')) continue;
    const [rawKey, rawValue] = token.split('=');
    parsed[rawKey.replace(/^--/, '')] = rawValue === undefined ? true : rawValue;
  }
  return parsed;
}

const args = parseArgs(process.argv.slice(2));
const BATCH_SIZE = Number.isFinite(Number(args.batch)) ? Number(args.batch) : 200;
const LIMIT_PER_TABLE = Number.isFinite(Number(args.limit)) ? Number(args.limit) : 0;
const DRY_RUN = String(args.dryRun || 'false').toLowerCase() === 'true';
const TABLE_FILTER = typeof args.tables === 'string'
  ? args.tables.split(',').map((t) => t.trim()).filter(Boolean)
  : [];
const MAX_LOG_MISSING = Number.isFinite(Number(args.maxMissingLog)) ? Number(args.maxMissingLog) : 20;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('ERROR: Faltan credenciales Supabase (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).');
  process.exit(1);
}

const TABLES = [
  { name: 'imagen_productos', primaryKey: 'id', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { name: 'imagen_tienda', primaryKey: 'id_imagen', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { name: 'imagen_plazoleta', primaryKey: 'id', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { name: 'imagen_organizacion', primaryKey: 'id', columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { name: 'imagen_valoracion_producto', primaryKey: 'id', columns: ['url_imagen'] },
  { name: 'contactos_empresa', primaryKey: 'id', columns: ['url_icono'] },
  { name: 'redes_sociales', primaryKey: 'id', columns: ['url_icono'] },
];

const TABLES_TO_PROCESS = TABLE_FILTER.length > 0
  ? TABLES.filter((table) => TABLE_FILTER.includes(table.name))
  : TABLES;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const r2Client = getR2Client();
const keyExtractor = new CloudflareR2Adapter();

function safeHost(value) {
  if (!value || typeof value !== 'string') return '';
  try {
    return new URL(value).hostname;
  } catch {
    return '';
  }
}

function stripProtocol(value = '') {
  return value.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
}

const transformHost = safeHost(
  process.env.NEXT_PUBLIC_IMAGE_TRANSFORM_URL || 'https://images.paseodelcomercio.com'
);

const publicDomainHost = safeHost(r2Config.publicDomain);
const r2EndpointHost = safeHost(r2Config.endpoint);
const legacyHost = stripProtocol(process.env.LEGACY_STORAGE_HOST || '');
const legacyEndpointHost = stripProtocol(process.env.LEGACY_STORAGE_ENDPOINT || process.env.S3_ENDPOINT_URL || '');

function hostMatches(host, candidate) {
  if (!host || !candidate) return false;
  return host === candidate || host.endsWith(`.${candidate}`);
}

function isR2Host(host) {
  if (!host) return false;
  if (publicDomainHost && hostMatches(host, publicDomainHost)) return true;
  if (r2EndpointHost && hostMatches(host, r2EndpointHost)) return true;
  if (host.endsWith('.r2.dev')) return true;
  if (host.endsWith('.r2.cloudflarestorage.com')) return true;
  return false;
}

function isLegacyHost(host) {
  if (!host) return false;
  if (hostMatches(host, transformHost)) return true;
  if (legacyHost && hostMatches(host, legacyHost)) return true;
  if (legacyEndpointHost && hostMatches(host, legacyEndpointHost)) return true;
  if (/contabostorage\.com/i.test(host)) return true;
  if (/\bcontabo\b/i.test(host)) return true;
  return false;
}

function isLegacyCandidate(url) {
  if (!url || typeof url !== 'string') return false;
  if (!/^https?:\/\//i.test(url)) return false;

  const host = safeHost(url);
  if (!host) return false;
  if (isR2Host(host)) return false;

  return isLegacyHost(host);
}

const r2ExistenceCache = new Map();

async function existsInR2(key) {
  if (!key) return false;
  if (r2ExistenceCache.has(key)) return r2ExistenceCache.get(key);

  try {
    await r2Client.send(new HeadObjectCommand({ Bucket: r2Config.bucketName, Key: key }));
    r2ExistenceCache.set(key, true);
    return true;
  } catch {
    r2ExistenceCache.set(key, false);
    return false;
  }
}

function buildUpdatePayload(url, stats, column, sourceLabel) {
  if (!isLegacyCandidate(url)) {
    stats.skipped += 1;
    return null;
  }

  const key = keyExtractor.extractKeyFromUrl(url);
  if (!key) {
    stats.invalid += 1;
    stats.invalidByColumn[column] = (stats.invalidByColumn[column] || 0) + 1;
    return { type: 'invalid', key: null, column, sourceLabel };
  }

  return { type: 'candidate', key, column, sourceLabel };
}

async function resolvePublicUrl(candidate, stats, missingSamples) {
  if (!candidate || candidate.type !== 'candidate') return null;

  const exists = await existsInR2(candidate.key);
  if (!exists) {
    stats.missing += 1;
    stats.missingByColumn[candidate.column] = (stats.missingByColumn[candidate.column] || 0) + 1;
    if (missingSamples.length < MAX_LOG_MISSING) {
      missingSamples.push({ key: candidate.key, column: candidate.column, source: candidate.sourceLabel });
    }
    return null;
  }

  return buildPublicUrl(candidate.key);
}

async function processRow(table, row, stats, missingSamples) {
  const updates = {};

  const urlImagen = row.url_imagen;
  const urlIcono = row.url_icono;
  const urlThumb = row.url_thumb;
  const urlMedium = row.url_medium;
  const urlLarge = row.url_large;

  const imagenCandidate = buildUpdatePayload(urlImagen, stats, 'url_imagen', 'url_imagen');
  if (imagenCandidate?.type === 'candidate') {
    const publicUrl = await resolvePublicUrl(imagenCandidate, stats, missingSamples);
    if (publicUrl) {
      updates.url_imagen = publicUrl;
      stats.updatedByColumn.url_imagen = (stats.updatedByColumn.url_imagen || 0) + 1;
    }
  }

  if (!updates.url_imagen && (!urlImagen || String(urlImagen).trim() === '') && urlLarge) {
    const largeCandidate = buildUpdatePayload(urlLarge, stats, 'url_large', 'url_large');
    if (largeCandidate?.type === 'candidate') {
      const publicUrl = await resolvePublicUrl(largeCandidate, stats, missingSamples);
      if (publicUrl) {
        updates.url_imagen = publicUrl;
        stats.promotedFromLarge += 1;
        stats.updatedByColumn.url_imagen = (stats.updatedByColumn.url_imagen || 0) + 1;
      }
    }
  }

  if (urlThumb) {
    const thumbCandidate = buildUpdatePayload(urlThumb, stats, 'url_thumb', 'url_thumb');
    if (thumbCandidate?.type === 'candidate') {
      const publicUrl = await resolvePublicUrl(thumbCandidate, stats, missingSamples);
      if (publicUrl) {
        updates.url_thumb = publicUrl;
        stats.updatedByColumn.url_thumb = (stats.updatedByColumn.url_thumb || 0) + 1;
      }
    }
  }

  if (urlMedium) {
    const mediumCandidate = buildUpdatePayload(urlMedium, stats, 'url_medium', 'url_medium');
    if (mediumCandidate?.type === 'candidate') {
      const publicUrl = await resolvePublicUrl(mediumCandidate, stats, missingSamples);
      if (publicUrl) {
        updates.url_medium = publicUrl;
        stats.updatedByColumn.url_medium = (stats.updatedByColumn.url_medium || 0) + 1;
      }
    }
  }

  // Procesar url_large como su propio campo si es legacy
  // (no solo como fallback de url_imagen)
  if (urlLarge && !updates.url_imagen) {
    const largeCandidate = buildUpdatePayload(urlLarge, stats, 'url_large', 'url_large');
    if (largeCandidate?.type === 'candidate') {
      const publicUrl = await resolvePublicUrl(largeCandidate, stats, missingSamples);
      if (publicUrl) {
        updates.url_large = publicUrl;
        stats.updatedByColumn.url_large = (stats.updatedByColumn.url_large || 0) + 1;
      }
    }
  }

  if (urlIcono) {
    const iconCandidate = buildUpdatePayload(urlIcono, stats, 'url_icono', 'url_icono');
    if (iconCandidate?.type === 'candidate') {
      const publicUrl = await resolvePublicUrl(iconCandidate, stats, missingSamples);
      if (publicUrl) {
        updates.url_icono = publicUrl;
        stats.updatedByColumn.url_icono = (stats.updatedByColumn.url_icono || 0) + 1;
      }
    }
  }

  if (Object.keys(updates).length === 0) return null;

  const pkValue = row[table.primaryKey];
  if (!pkValue) {
    stats.invalid += 1;
    return null;
  }

  if (DRY_RUN) {
    stats.updated += 1;
    return { updates, pkValue };
  }

  const { error } = await supabase
    .from(table.name)
    .update(updates)
    .eq(table.primaryKey, pkValue);

  if (error) {
    stats.errors += 1;
    console.warn(`WARN: Error actualizando ${table.name}.${table.primaryKey}=${pkValue}: ${error.message}`);
    return null;
  }

  stats.updated += 1;
  return { updates, pkValue };
}

function createStats() {
  return {
    updated: 0,
    missing: 0,
    invalid: 0,
    skipped: 0,
    errors: 0,
    promotedFromLarge: 0,
    updatedByColumn: {},
    missingByColumn: {},
    invalidByColumn: {},
  };
}

async function processTable(table) {
  console.log(`\nINFO: Procesando tabla ${table.name}`);

  const stats = createStats();
  const missingSamples = [];
  let offset = 0;
  let processed = 0;

  while (true) {
    const selectColumns = [table.primaryKey, ...table.columns].join(',');
    const { data, error } = await supabase
      .from(table.name)
      .select(selectColumns)
      .order(table.primaryKey, { ascending: true })
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      console.error(`ERROR: No se pudo leer ${table.name}: ${error.message}`);
      break;
    }

    if (!data || data.length === 0) break;

    for (const row of data) {
      processed += 1;
      await processRow(table, row, stats, missingSamples);

      if (LIMIT_PER_TABLE > 0 && processed >= LIMIT_PER_TABLE) break;
    }

    if (LIMIT_PER_TABLE > 0 && processed >= LIMIT_PER_TABLE) break;
    if (data.length < BATCH_SIZE) break;

    offset += BATCH_SIZE;
  }

  console.log(`INFO: ${table.name} -> actualizadas=${stats.updated}, faltantesR2=${stats.missing}, invalidas=${stats.invalid}, errores=${stats.errors}`);

  if (missingSamples.length > 0) {
    console.log(`INFO: ${table.name} -> muestras faltantes en R2 (max ${MAX_LOG_MISSING})`);
    missingSamples.forEach((item, index) => {
      console.log(`  ${index + 1}. ${item.column} | ${item.source} | key=${item.key}`);
    });
  }

  return { stats, processed };
}

async function main() {
  if (!r2Config.bucketName) {
    console.error('ERROR: CLOUDFLARE_R2_BUCKET_NAME no configurado.');
    process.exit(1);
  }

  console.log('============================================================');
  console.log('NORMALIZADOR BD -> URLs LEGACY A R2');
  console.log('============================================================');
  console.log(`Proyecto: ${projectRoot}`);
  console.log(`Batch size: ${BATCH_SIZE}`);
  console.log(`Limit por tabla: ${LIMIT_PER_TABLE || 'sin limite'}`);
  console.log(`Dry run: ${DRY_RUN ? 'si' : 'no'}`);
  console.log(`Tablas: ${TABLES_TO_PROCESS.map((t) => t.name).join(', ')}`);

  const totals = {
    updated: 0,
    missing: 0,
    invalid: 0,
    errors: 0,
    promotedFromLarge: 0,
  };

  const tableSummaries = [];

  for (const table of TABLES_TO_PROCESS) {
    const { stats, processed } = await processTable(table);
    tableSummaries.push({ table: table.name, processed, stats });
    totals.updated += stats.updated;
    totals.missing += stats.missing;
    totals.invalid += stats.invalid;
    totals.errors += stats.errors;
    totals.promotedFromLarge += stats.promotedFromLarge;
  }

  console.log('\n============================================================');
  console.log('RESUMEN GLOBAL');
  console.log('============================================================');
  tableSummaries.forEach((summary) => {
    console.log(`- ${summary.table}: procesadas=${summary.processed}, actualizadas=${summary.stats.updated}, faltantesR2=${summary.stats.missing}`);
  });
  console.log(`Total actualizadas: ${totals.updated}`);
  console.log(`Total faltantes R2: ${totals.missing}`);
  console.log(`Total invalidas: ${totals.invalid}`);
  console.log(`Total errores: ${totals.errors}`);
  console.log(`Promociones desde url_large: ${totals.promotedFromLarge}`);

  if (totals.errors > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`ERROR: Fallo inesperado: ${error.message}`);
  process.exit(1);
});
