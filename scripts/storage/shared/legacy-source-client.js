import { S3Client } from '@aws-sdk/client-s3';

function normalizeEndpoint(endpoint) {
  if (!endpoint) return process.env.LEGACY_STORAGE_HOST || '';
  return endpoint.replace(/\/+$/, '');
}

export function getLegacySourceConfigFromEnv() {
  const endpoint = process.env.LEGACY_STORAGE_ENDPOINT || process.env.LEGACY_STORAGE_HOST || process.env.S3_ENDPOINT_URL || '';

  return {
    endpoint: normalizeEndpoint(endpoint),
    region: process.env.LEGACY_STORAGE_REGION || process.env.AWS_REGION || 'us-east-1',
    bucketName: process.env.LEGACY_STORAGE_BUCKET || process.env.AWS_S3_BUCKET_NAME || 'paseocomercio',
    forcePathStyle: true,
    accessKeyId: process.env.LEGACY_STORAGE_ACCESS_KEY || process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.LEGACY_STORAGE_SECRET_KEY || process.env.AWS_SECRET_ACCESS_KEY,
  };
}

export function createLegacySourceClient() {
  const config = getLegacySourceConfigFromEnv();

  const client = new S3Client({
    region: config.region,
    endpoint: config.endpoint,
    forcePathStyle: config.forcePathStyle,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });

  return { client, bucketName: config.bucketName, config };
}
