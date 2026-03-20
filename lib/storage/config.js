/**
 * =========================================
 * CONFIGURACIÓN CENTRALIZADA DE ALMACENAMIENTO
 * =========================================
 * 
 * Punto único de configuración para el servicio de almacenamiento de imágenes.
 * Para migrar a otro proveedor (Cloudflare R2, Bunny CDN, DigitalOcean Spaces, etc.),
 * solo cambia el 'provider' y crea el adaptador correspondiente.
 * 
 * @module lib/storage/config
 * @created 2026-02-09
 */

// =========================================
// PROVEEDOR ACTIVO
// =========================================

/**
 * Provider activo de almacenamiento
 * Valores soportados:
 * - 'cloudflare-r2' (actual)
 * - 'bunny-cdn' (migración futura)
 * - 'digitalocean-spaces' (migración futura)
 * - 'aws-s3' (migración futura)
 */
export const STORAGE_PROVIDER = process.env.STORAGE_PROVIDER || 'cloudflare-r2';

// =========================================
// CONFIGURACIÓN GENERAL
// =========================================

export const STORAGE_CONFIG = {
  // Cache - Aumentado para vista de plazoleta
  cacheTTL: 3600, // 1 hora en segundos
  cacheMaxItems: 1000, // Máximo de 1000 imágenes en cache (aumentado de 500)

  // Timeouts y reintentos
  timeoutMs: Number(process.env.IMAGE_PROXY_TIMEOUT_MS || 8000), // timeout por intento (ms)
  maxRetries: Number(process.env.IMAGE_PROXY_MAX_RETRIES || 1), // reintentos controlados
  retryDelayBase: Number(process.env.IMAGE_PROXY_RETRY_DELAY_BASE_MS || 500), // backoff base (ms)
  requestBudgetMs: Number(process.env.IMAGE_PROXY_REQUEST_BUDGET_MS || 12000), // SLA total por descarga

  // Control de concurrencia
  maxConcurrentDownloads: 6, // Máximo de descargas simultáneas (aumentado de 1 para paralelizar)

  // Límites de imágenes
  maxFileSize: 10 * 1024 * 1024, // 10MB

  // Formatos soportados
  allowedMimeTypes: [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/gif'
  ]
};

// =========================================
// CONFIGURACIÓN POR PROVEEDOR
// =========================================

export const PROVIDER_CONFIGS = {
  // Cloudflare R2 (actual)
  'cloudflare-r2': {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
    endpoint: process.env.CLOUDFLARE_R2_ENDPOINT,
    region: process.env.CLOUDFLARE_R2_REGION || 'auto',
    bucketName: process.env.CLOUDFLARE_R2_BUCKET_NAME,
    credentials: {
      accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY
    },
    publicDomain: process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN,
    // R2 es mucho más rápido y tolerante
    maxConcurrentDownloads: 10,
    retryDelayBase: 1000
  },

  // Bunny CDN (para migración futura)
  'bunny-cdn': {
    storageZone: process.env.BUNNY_STORAGE_ZONE,
    apiKey: process.env.BUNNY_API_KEY,
    publicDomain: process.env.BUNNY_PUBLIC_DOMAIN,
    // Bunny es el más rápido (CDN global)
    maxConcurrentDownloads: 20,
    retryDelayBase: 500
  },

  // DigitalOcean Spaces (para migración futura)
  'digitalocean-spaces': {
    region: process.env.DO_SPACES_REGION || 'nyc3',
    endpoint: process.env.DO_SPACES_ENDPOINT,
    bucketName: process.env.DO_SPACES_BUCKET_NAME,
    credentials: {
      accessKeyId: process.env.DO_SPACES_KEY,
      secretAccessKey: process.env.DO_SPACES_SECRET
    },
    publicDomain: process.env.DO_SPACES_CDN_DOMAIN,
    maxConcurrentDownloads: 5,
    retryDelayBase: 2000
  }
};

/**
 * Obtiene la configuración del provider activo
 */
export function getActiveProviderConfig() {
  const config = PROVIDER_CONFIGS[STORAGE_PROVIDER];
  
  if (!config) {
    throw new Error(`Provider '${STORAGE_PROVIDER}' no está configurado`);
  }
  
  return {
    ...STORAGE_CONFIG,
    ...config
  };
}

/**
 * Valida que las credenciales del provider activo estén configuradas
 */
export function validateProviderConfig() {
  const config = PROVIDER_CONFIGS[STORAGE_PROVIDER];
  
  if (!config) {
    console.error(`❌ Provider '${STORAGE_PROVIDER}' no existe`);
    return false;
  }

  // Validación específica por provider

  if (STORAGE_PROVIDER === 'cloudflare-r2') {
    const required = ['accountId', 'credentials.accessKeyId', 'credentials.secretAccessKey', 'bucketName'];
    const missing = required.filter(key => {
      const value = key.split('.').reduce((obj, k) => obj?.[k], config);
      return !value;
    });

    if (missing.length > 0) {
      console.warn(`⚠️  Credenciales faltantes para Cloudflare R2:`, missing);
      return false;
    }
  }

  return true;
}
