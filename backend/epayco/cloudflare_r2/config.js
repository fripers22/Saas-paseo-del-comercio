/**
 * =========================================
 * CONFIGURACIÓN: CLOUDFLARE R2 STORAGE
 * =========================================
 *
 * Configuración central de conexión para Cloudflare R2
 * usando API compatible con AWS S3.
 */

import { S3Client, HeadBucketCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables desde backend/.env.local
dotenv.config({ path: path.join(__dirname, '../.env.local') });

function normalizeDomain(domain = '') {
  if (!domain) return '';
  return domain.replace(/\/+$/, '');
}

function buildR2Endpoint(accountId, explicitEndpoint) {
  if (explicitEndpoint) return explicitEndpoint;
  if (!accountId) return '';
  return `https://${accountId}.r2.cloudflarestorage.com`;
}

export const r2Config = {
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID || '',
  bucketName: process.env.CLOUDFLARE_R2_BUCKET_NAME || '',
  region: process.env.CLOUDFLARE_R2_REGION || 'auto',
  endpoint: buildR2Endpoint(
    process.env.CLOUDFLARE_ACCOUNT_ID,
    process.env.CLOUDFLARE_R2_ENDPOINT,
  ),
  publicDomain: normalizeDomain(process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || ''),
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || '',
  },
};

export function validateR2Config() {
  const required = [
    ['CLOUDFLARE_ACCOUNT_ID', r2Config.accountId],
    ['CLOUDFLARE_R2_BUCKET_NAME', r2Config.bucketName],
    ['CLOUDFLARE_R2_ACCESS_KEY_ID', r2Config.credentials.accessKeyId],
    ['CLOUDFLARE_R2_SECRET_ACCESS_KEY', r2Config.credentials.secretAccessKey],
  ];

  const missing = required.filter(([, value]) => !value).map(([name]) => name);

  return {
    isValid: missing.length === 0,
    missing,
  };
}

export function getR2Client() {
  return new S3Client({
    region: r2Config.region,
    endpoint: r2Config.endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: r2Config.credentials.accessKeyId,
      secretAccessKey: r2Config.credentials.secretAccessKey,
    },
  });
}

export function buildPublicUrl(key) {
  if (!key) return '';

  if (r2Config.publicDomain) {
    return `${r2Config.publicDomain}/${key}`;
  }

  if (!r2Config.endpoint || !r2Config.bucketName) {
    return '';
  }

  return `${r2Config.endpoint}/${r2Config.bucketName}/${key}`;
}

export async function testR2Connection() {
  const validation = validateR2Config();

  if (!validation.isValid) {
    return {
      success: false,
      message: 'Variables de entorno faltantes para Cloudflare R2',
      missing: validation.missing,
    };
  }

  try {
    const client = getR2Client();
    const command = new HeadBucketCommand({ Bucket: r2Config.bucketName });
    await client.send(command);

    return {
      success: true,
      message: 'Conexión con Cloudflare R2 exitosa',
      bucket: r2Config.bucketName,
      endpoint: r2Config.endpoint,
      region: r2Config.region,
    };
  } catch (error) {
    return {
      success: false,
      message: 'Error al conectar con Cloudflare R2',
      error: error.message,
      metadata: error?.$metadata,
    };
  }
}

export default {
  r2Config,
  validateR2Config,
  getR2Client,
  buildPublicUrl,
  testR2Connection,
};
