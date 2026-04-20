#!/usr/bin/env node

import { ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getR2Client, r2Config } from '../../../../backend/cloudflare_r2/config.js';
import { createLegacySourceClient } from '../../shared/legacy-source-client.js';

const args = process.argv.slice(2).reduce((acc, arg) => {
  const [rawKey, rawValue] = arg.split('=');
  const key = rawKey.replace(/^--/, '');
  acc[key] = rawValue === undefined ? true : rawValue;
  return acc;
}, {});

const PREFIX = typeof args.prefix === 'string' ? args.prefix : '';
const LIMIT = Number.isFinite(Number(args.limit)) ? Number(args.limit) : Infinity;

const { client: legacyClient, bucketName: SOURCE_BUCKET } = createLegacySourceClient();
const TARGET_BUCKET = r2Config.bucketName;
const r2Client = getR2Client();

function assertConfig() {
  const missing = [];
  if (!SOURCE_BUCKET) missing.push('AWS_S3_BUCKET_NAME');
  if (!TARGET_BUCKET) missing.push('CLOUDFLARE_R2_BUCKET_NAME');
  if (!r2Config.endpoint) missing.push('CLOUDFLARE_ACCOUNT_ID/CLOUDFLARE_R2_ENDPOINT');
  if (!r2Config.credentials.accessKeyId) missing.push('CLOUDFLARE_R2_ACCESS_KEY_ID');
  if (!r2Config.credentials.secretAccessKey) missing.push('CLOUDFLARE_R2_SECRET_ACCESS_KEY');

  if (missing.length > 0) {
    throw new Error(`Faltan variables requeridas: ${missing.join(', ')}`);
  }
}

async function listAll(client, bucket, prefix = '', limit = Infinity) {
  const objects = [];
  let continuationToken;

  while (objects.length < limit) {
    const response = await client.send(new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: prefix || undefined,
      ContinuationToken: continuationToken,
      MaxKeys: Math.min(1000, limit - objects.length),
    }));

    const batch = response.Contents || [];
    for (const item of batch) {
      if (item?.Key) objects.push(item);
      if (objects.length >= limit) break;
    }

    if (!response.IsTruncated || !response.NextContinuationToken) break;
    continuationToken = response.NextContinuationToken;
  }

  return objects;
}

function countVariants(keys) {
  const result = { thumb: 0, medium: 0, large: 0 };
  for (const key of keys) {
    if (/-thumb\./i.test(key)) result.thumb += 1;
    if (/-medium\./i.test(key)) result.medium += 1;
    if (/-large\./i.test(key)) result.large += 1;
  }
  return result;
}

async function main() {
  assertConfig();

  console.log('\n🔎 VERIFICACIÓN FASE 4 - INVENTARIO LEGACY vs R2');
  console.log(`   Prefix: ${PREFIX || '(todo el bucket)'}`);
  console.log(`   Limit: ${Number.isFinite(LIMIT) ? LIMIT : 'sin límite'}`);

  const [sourceObjects, targetObjects] = await Promise.all([
    listAll(legacyClient, SOURCE_BUCKET, PREFIX, LIMIT),
    listAll(r2Client, TARGET_BUCKET, PREFIX, LIMIT),
  ]);

  const sourceKeys = new Set(sourceObjects.map(o => o.Key));
  const targetKeys = new Set(targetObjects.map(o => o.Key));

  const missingInR2 = [...sourceKeys].filter(key => !targetKeys.has(key));
  const extraInR2 = [...targetKeys].filter(key => !sourceKeys.has(key));

  const sourceVariants = countVariants(sourceKeys);
  const targetVariants = countVariants(targetKeys);

  const sourceCount = sourceKeys.size;
  const targetCount = targetKeys.size;
  const presentCount = sourceCount - missingInR2.length;
  const coverage = sourceCount === 0 ? 100 : ((presentCount / sourceCount) * 100).toFixed(2);

  console.log('\n============================================================');
  console.log('📊 RESUMEN VERIFICACIÓN FASE 4');
  console.log('============================================================');
  console.log(`Objetos en origen legacy: ${sourceCount}`);
  console.log(`Objetos en R2: ${targetCount}`);
  console.log(`Cobertura en R2: ${presentCount}/${sourceCount} (${coverage}%)`);
  console.log(`Faltantes en R2: ${missingInR2.length}`);
  console.log(`Extras en R2: ${extraInR2.length}`);

  console.log('\n🖼️ Variantes detectadas:');
  console.log(`Legacy  -> thumb:${sourceVariants.thumb} medium:${sourceVariants.medium} large:${sourceVariants.large}`);
  console.log(`R2      -> thumb:${targetVariants.thumb} medium:${targetVariants.medium} large:${targetVariants.large}`);

  if (missingInR2.length > 0) {
    console.log('\n⚠️ Keys faltantes en R2 (primeros 25):');
    missingInR2.slice(0, 25).forEach((key, idx) => {
      console.log(`  ${idx + 1}. ${key}`);
    });
  }

  if (extraInR2.length > 0) {
    console.log('\nℹ️ Keys extra en R2 (primeros 25):');
    extraInR2.slice(0, 25).forEach((key, idx) => {
      console.log(`  ${idx + 1}. ${key}`);
    });
  }

  const complete = missingInR2.length === 0;
  console.log(`\nResultado Fase 4: ${complete ? '✅ COMPLETA' : '⚠️ INCOMPLETA'}`);

  if (!complete) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('\n❌ Error verificando Fase 4:', error.message);
  process.exit(1);
});
