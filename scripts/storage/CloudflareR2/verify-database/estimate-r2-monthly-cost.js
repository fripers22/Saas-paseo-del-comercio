#!/usr/bin/env node

import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath, pathToFileURL } from 'url';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

dotenv.config({ path: path.join(projectRoot, '.env.local') });
dotenv.config({ path: path.join(projectRoot, 'backend/.env.local') });

const configModule = await import(pathToFileURL(path.join(projectRoot, 'lib/storage/config.js')).href);
const { PROVIDER_CONFIGS } = configModule;
const r2 = PROVIDER_CONFIGS['cloudflare-r2'];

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

const PRICING = {
  storagePerGBMonth: Number(args.storagePerGBMonth ?? 0.015),
  classAPerMillion: Number(args.classAPerMillion ?? 4.5),
  classBPerMillion: Number(args.classBPerMillion ?? 0.36),
  freeStorageGB: Number(args.freeStorageGB ?? 10),
  freeClassA: Number(args.freeClassA ?? 1_000_000),
  freeClassB: Number(args.freeClassB ?? 10_000_000),
};

const suppliedReads = Number(args.monthlyReads);
const suppliedClassA = Number(args.monthlyClassA);

function buildEndpoint(cfg) {
  if (cfg.endpoint) return cfg.endpoint;
  return `https://${cfg.accountId}.r2.cloudflarestorage.com`;
}

function bytesToGB(bytes) {
  return bytes / (1024 * 1024 * 1024);
}

function round(value, digits = 4) {
  const p = 10 ** digits;
  return Math.round(value * p) / p;
}

function classifyVariant(key = '') {
  if (/_thumb\./i.test(key)) return 'thumb';
  if (/_medium\./i.test(key)) return 'medium';
  if (/_large\./i.test(key)) return 'large';
  return 'original_or_other';
}

function folderFromKey(key = '') {
  const parts = key.split('/').filter(Boolean);
  return parts[0] || 'root';
}

async function listAllObjects(client, bucket) {
  const objects = [];
  let continuationToken;

  while (true) {
    const command = new ListObjectsV2Command({
      Bucket: bucket,
      ContinuationToken: continuationToken,
      MaxKeys: 1000,
    });

    const response = await client.send(command);
    const contents = response.Contents || [];

    for (const item of contents) {
      objects.push({
        key: item.Key,
        size: Number(item.Size || 0),
        lastModified: item.LastModified,
      });
    }

    if (!response.IsTruncated) break;
    continuationToken = response.NextContinuationToken;
  }

  return objects;
}

function buildScenarios(objectCount) {
  if (Number.isFinite(suppliedReads) && Number.isFinite(suppliedClassA)) {
    return [
      {
        name: 'Custom (input)',
        monthlyReads: Math.max(0, suppliedReads),
        monthlyClassA: Math.max(0, suppliedClassA),
      },
    ];
  }

  const safeObjects = Math.max(1, objectCount);

  return [
    {
      name: 'Conservador',
      monthlyReads: safeObjects * 40,
      monthlyClassA: Math.round(safeObjects * 0.02 * 6),
    },
    {
      name: 'Medio',
      monthlyReads: safeObjects * 180,
      monthlyClassA: Math.round(safeObjects * 0.05 * 6),
    },
    {
      name: 'Alto',
      monthlyReads: safeObjects * 600,
      monthlyClassA: Math.round(safeObjects * 0.10 * 6),
    },
  ];
}

function estimateCost(storageGB, monthlyClassA, monthlyReads) {
  const billableStorageGB = Math.max(0, storageGB - PRICING.freeStorageGB);
  const storageCost = billableStorageGB * PRICING.storagePerGBMonth;

  const billableClassA = Math.max(0, monthlyClassA - PRICING.freeClassA);
  const classACost = (billableClassA / 1_000_000) * PRICING.classAPerMillion;

  const billableClassB = Math.max(0, monthlyReads - PRICING.freeClassB);
  const classBCost = (billableClassB / 1_000_000) * PRICING.classBPerMillion;

  const total = storageCost + classACost + classBCost;

  return {
    storageCost: round(storageCost, 4),
    classACost: round(classACost, 4),
    classBCost: round(classBCost, 4),
    total: round(total, 4),
    billableStorageGB: round(billableStorageGB, 4),
    billableClassA,
    billableClassB,
  };
}

async function main() {
  if (!r2?.credentials?.accessKeyId || !r2?.credentials?.secretAccessKey || !r2?.bucketName) {
    console.error('❌ Configuración de Cloudflare R2 incompleta (credenciales/bucket).');
    process.exit(1);
  }

  const endpoint = buildEndpoint(r2);
  const client = new S3Client({
    region: r2.region || 'auto',
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: r2.credentials.accessKeyId,
      secretAccessKey: r2.credentials.secretAccessKey,
    },
  });

  console.log('========================================');
  console.log('ESTIMADOR COSTO MENSUAL CLOUDFLARE R2');
  console.log('========================================');
  console.log(`Bucket: ${r2.bucketName}`);

  const objects = await listAllObjects(client, r2.bucketName);

  const totalBytes = objects.reduce((sum, o) => sum + o.size, 0);
  const totalGB = bytesToGB(totalBytes);

  const byFolder = new Map();
  const byVariant = { original_or_other: 0, thumb: 0, medium: 0, large: 0 };

  for (const obj of objects) {
    const folder = folderFromKey(obj.key);
    const current = byFolder.get(folder) || { count: 0, bytes: 0 };
    current.count += 1;
    current.bytes += obj.size;
    byFolder.set(folder, current);

    const variant = classifyVariant(obj.key);
    byVariant[variant] += 1;
  }

  console.log('\n▶ INVENTARIO ACTUAL R2');
  console.log(`- Objetos totales: ${objects.length}`);
  console.log(`- Tamaño total: ${round(totalGB, 4)} GB`);
  console.log(`- Variantes (thumb/medium/large): ${byVariant.thumb}/${byVariant.medium}/${byVariant.large}`);

  console.log('\n▶ DISTRIBUCIÓN POR CARPETA');
  for (const [folder, info] of Array.from(byFolder.entries()).sort((a, b) => b[1].bytes - a[1].bytes)) {
    console.log(`- ${folder}: ${info.count} objetos, ${round(bytesToGB(info.bytes), 4)} GB`);
  }

  console.log('\n▶ TARIFAS USADAS (editables por args)');
  console.log(`- Storage: $${PRICING.storagePerGBMonth}/GB-mes`);
  console.log(`- Class A: $${PRICING.classAPerMillion}/millón`);
  console.log(`- Class B: $${PRICING.classBPerMillion}/millón`);
  console.log(`- Free tier: ${PRICING.freeStorageGB} GB, ${PRICING.freeClassA} Class A, ${PRICING.freeClassB} Class B`);

  const scenarios = buildScenarios(objects.length);

  console.log('\n▶ ESTIMADO MENSUAL');
  for (const scenario of scenarios) {
    const cost = estimateCost(totalGB, scenario.monthlyClassA, scenario.monthlyReads);

    console.log(`\n[${scenario.name}]`);
    console.log(`- Reads Class B/mes: ${scenario.monthlyReads.toLocaleString()}`);
    console.log(`- Ops Class A/mes: ${scenario.monthlyClassA.toLocaleString()}`);
    console.log(`- Storage billable: ${cost.billableStorageGB} GB`);
    console.log(`- Costo storage: $${cost.storageCost}`);
    console.log(`- Costo Class A: $${cost.classACost}`);
    console.log(`- Costo Class B: $${cost.classBCost}`);
    console.log(`- TOTAL estimado: $${cost.total} / mes`);
  }

  console.log('\nℹ️ Nota: estimado aproximado; Cloudflare puede cambiar tarifas/free-tier y tu tráfico real (reads/writes) define el costo final.');
}

main().catch((error) => {
  console.error('❌ Error calculando estimado R2:', error.message);
  process.exit(1);
});
