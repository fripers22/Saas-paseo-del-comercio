#!/usr/bin/env node

import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import { HeadObjectCommand } from '@aws-sdk/client-s3';
import { getR2Client, r2Config } from '../../../../backend/cloudflare_r2/config.js';
import { createLegacySourceClient } from '../../shared/legacy-source-client.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });
dotenv.config({ path: path.join(projectRoot, '.env.local') });

function parseArgs(argv) {
  const parsed = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;

    if (token.includes('=')) {
      const [rawKey, rawValue] = token.split('=');
      parsed[rawKey.replace(/^--/, '')] = rawValue === undefined ? true : rawValue;
      continue;
    }

    const key = token.replace(/^--/, '');
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      parsed[key] = next;
      i += 1;
    } else {
      parsed[key] = true;
    }
  }
  return parsed;
}

const args = parseArgs(process.argv.slice(2));

const SAMPLE_SIZE = Number.isFinite(Number(args.limit)) ? Number(args.limit) : 10;
const PROVIDER = typeof args.provider === 'string' ? args.provider : 'cloudflare-r2';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Faltan credenciales Supabase (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)');
  process.exit(1);
}

process.env.STORAGE_PROVIDER = PROVIDER;

const ImageStorageModule = await import('../../../../lib/storage/ImageStorageService.js');
const ImageStorageService = ImageStorageModule.default;
const { CloudflareR2Adapter } = await import('../../../../lib/storage/adapters/CloudflareR2Adapter.js');
const r2Client = getR2Client();
const { client: legacyClient, bucketName: legacyBucketName } = createLegacySourceClient();
const keyExtractor = new CloudflareR2Adapter();

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const SOURCES = [
  { table: 'imagen_productos', cols: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_tienda', cols: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_plazoleta', cols: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_organizacion', cols: ['url_imagen', 'url_thumb', 'url_medium', 'url_large'] },
  { table: 'imagen_valoracion_producto', cols: ['url_imagen'] },
];

async function collectUrls(limit = 10) {
  const collected = [];

  for (const source of SOURCES) {
    if (collected.length >= limit) break;

    const query = source.cols.join(',');
    const { data, error } = await supabase
      .from(source.table)
      .select(query)
      .limit(100);

    if (error) {
      console.warn(`⚠️ No se pudo leer ${source.table}: ${error.message}`);
      continue;
    }

    for (const row of data || []) {
      for (const col of source.cols) {
        const value = row[col];
        if (typeof value !== 'string') continue;
        if (!value.startsWith('http')) continue;

        collected.push({ table: source.table, column: col, url: value });
        if (collected.length >= limit) break;
      }
      if (collected.length >= limit) break;
    }
  }

  return collected;
}

function hostOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return 'invalid-url';
  }
}

async function existsInBucket(client, bucket, key) {
  if (!key) return false;
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch {
    return false;
  }
}

async function testOne(item, index, total) {
  const { table, column, url } = item;

  try {
    const extractedKey = keyExtractor.extractKeyFromUrl(url);

    const valid = ImageStorageService.isValidUrl(url);
    if (!valid) {
      return { ok: false, reason: 'isValidUrl=false', table, column, url, extractedKey };
    }

    const signedUrl = await ImageStorageService.getSignedUrl(url, 600);
    const signedHost = hostOf(signedUrl);
    const fromR2 = signedHost.includes('r2.') || signedHost.endsWith('.r2.dev');

    const buffer = await ImageStorageService.downloadImage(signedUrl);
    const size = Buffer.isBuffer(buffer) ? buffer.length : 0;

    if (size <= 0) {
      return { ok: false, reason: 'buffer vacío', table, column, url, signedHost, extractedKey };
    }

    console.log(`✅ [${index}/${total}] ${table}.${column} -> ${hostOf(url)} | signed:${signedHost} | bytes:${size}`);

    return {
      ok: true,
      table,
      column,
      url,
      signedHost,
      extractedKey,
      fromR2,
      size,
    };
  } catch (error) {
    const extractedKey = keyExtractor.extractKeyFromUrl(url);
    const [inLegacy, inR2] = await Promise.all([
      existsInBucket(legacyClient, legacyBucketName, extractedKey),
      existsInBucket(r2Client, r2Config.bucketName, extractedKey),
    ]);
    return {
      ok: false,
      reason: error.message,
      table,
      column,
      url,
      extractedKey,
      inLegacy,
      inR2,
    };
  }
}

async function main() {
  console.log(`\n🧪 SMOKE TEST LEGACY URLS -> PROVIDER=${PROVIDER}`);
  console.log(`   Muestra objetivo: ${SAMPLE_SIZE}\n`);

  const samples = await collectUrls(SAMPLE_SIZE);

  if (samples.length === 0) {
    console.error('❌ No se encontraron URLs para testear en BD');
    process.exit(1);
  }

  const results = [];

  for (let i = 0; i < samples.length; i += 1) {
    const result = await testOne(samples[i], i + 1, samples.length);
    results.push(result);
    if (!result.ok) {
      console.error(`❌ [${i + 1}/${samples.length}] ${samples[i].table}.${samples[i].column} -> ${result.reason}`);
      if (result.extractedKey) {
        console.error(`   key: ${result.extractedKey}`);
      }
      if (typeof result.inLegacy === 'boolean' && typeof result.inR2 === 'boolean') {
        console.error(`   exists(legacy): ${result.inLegacy} | exists(r2): ${result.inR2}`);
      }
    }
  }

  const passed = results.filter(r => r.ok).length;
  const failed = results.length - passed;
  const signedR2 = results.filter(r => r.ok && r.fromR2).length;

  console.log('\n============================================================');
  console.log('📊 RESUMEN SMOKE TEST');
  console.log('============================================================');
  console.log(`Muestra total: ${results.length}`);
  console.log(`Pasadas: ${passed}`);
  console.log(`Fallidas: ${failed}`);
  console.log(`Signed URL con host R2: ${signedR2}/${passed}`);
  console.log(`Resultado: ${failed === 0 ? '✅ APTO' : '⚠️ REVISAR FALLOS'}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('\n❌ Error fatal en smoke test:', error.message);
  process.exit(1);
});
