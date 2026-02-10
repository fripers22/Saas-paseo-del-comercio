# Sistema de Almacenamiento de Imágenes Centralizado

## 📦 Arquitectura

El sistema está diseñado para abstraer el proveedor de almacenamiento de imágenes, permitiendo migración fácil entre servicios sin tocar el código de la aplicación.

```
lib/storage/
├── config.js                    # Configuración centralizada
├── ImageStorageService.js       # Interfaz principal (singleton)
└── adapters/
    ├── ContaboAdapter.js        # Adaptador para Contabo S3 (actual)
    ├── CloudflareR2Adapter.js   # (futuro)
    ├── BunnyCDNAdapter.js       # (futuro)
    └── DigitalOceanAdapter.js   # (futuro)
```

## 🎯 Uso en el Código

### Importar el servicio

```javascript
import ImageStorage from '@/lib/storage/ImageStorageService';
```

### Obtener URL del proxy

```javascript
const proxyUrl = ImageStorage.getProxyUrl(originalUrl);
// Ejemplo: /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F...
```

### Descargar imagen (API interna)

```javascript
// Usado por /api/images/proxy
const imageBuffer = await ImageStorage.downloadImage(signedUrl);
// Maneja cache, reintentos, rate limiting automáticamente
```

### Generar signed URL

```javascript
const signedUrl = await ImageStorage.getSignedUrl(urlOrKey, 21600); // 6 horas
```

### Construir URL pública

```javascript
const publicUrl = ImageStorage.buildPublicUrl('tiendas/123.jpg');
```

### Utilidades

```javascript
// Validar URL
const isValid = ImageStorage.isValidUrl(url);

// Obtener info del servicio
const info = ImageStorage.getInfo();
console.log(info);
// {
//   service: 'ImageStorageService',
//   provider: 'contabo',
//   adapter: { name: 'Contabo Object Storage', ... },
//   cache: { keys: 42, hits: 120, misses: 18, hitRate: 0.87 }
// }

// Limpiar cache
ImageStorage.clearCache(); // Todo el cache
ImageStorage.clearCache(url); // URL específica

// Placeholder
const placeholderBuffer = ImageStorage.createPlaceholder(); // PNG 1x1 transparente
```

## 🔧 Providers Soportados

### Contabo S3 (Actual)

Configuración en `.env.local`:

```env
STORAGE_PROVIDER=contabo

# Credenciales Contabo
AWS_REGION=us-central-1
S3_ENDPOINT_URL=https://usc1.contabostorage.com
AWS_S3_BUCKET_NAME=paseocomercio
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
```

**Características:**
- ✅ Compatible con AWS S3 API
- ⚠️ Rate limiting agresivo (HTTP 429)
- ⚠️ Errores HTTP 503 frecuentes
- 🐌 Lento (max 1 descarga concurrente)
- 💰 Costo: 256GB plan

### Cloudflare R2 (Futuro)

```env
STORAGE_PROVIDER=cloudflare-r2

CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_R2_BUCKET_NAME=your_bucket
CLOUDFLARE_R2_ACCESS_KEY_ID=your_key
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret
CLOUDFLARE_R2_PUBLIC_DOMAIN=your-bucket.r2.dev
```

**Ventajas:**
- ⚡ Mucho más rápido que Contabo
- 🌍 CDN global integrado
- ✅ Sin rate limiting agresivo
- 💰 $0.015/GB egreso (primeros 10GB gratis)
- 🚀 10 descargas concurrentes

### Bunny CDN (Futuro)

```env
STORAGE_PROVIDER=bunny-cdn

BUNNY_STORAGE_ZONE=your_zone
BUNNY_API_KEY=your_api_key
BUNNY_PUBLIC_DOMAIN=your-zone.b-cdn.net
```

**Ventajas:**
- ⚡⚡ EL MÁS RÁPIDO (CDN dedicado)
- 🌍 374 PoPs globales
- 💰 MÁS BARATO ($0.01/GB)
- 🚀 20 descargas concurrentes
- ✅ Sin rate limiting

### DigitalOcean Spaces (Futuro)

```env
STORAGE_PROVIDER=digitalocean-spaces

DO_SPACES_REGION=nyc3
DO_SPACES_ENDPOINT=https://nyc3.digitaloceanspaces.com
DO_SPACES_BUCKET_NAME=your_bucket
DO_SPACES_KEY=your_key
DO_SPACES_SECRET=your_secret
DO_SPACES_CDN_DOMAIN=your-bucket.nyc3.cdn.digitaloceanspaces.com
```

## 🚀 Migrar a Otro Proveedor

### Paso 1: Crear el Adaptador

Crea `lib/storage/adapters/NuevoProviderAdapter.js` implementando:

```javascript
export class NuevoProviderAdapter {
  constructor(options = {}) {
    // Inicializar configuración
  }

  /**
   * Construir URL pública
   * @param {string} key - Key del archivo
   * @returns {string} URL pública
   */
  buildPublicUrl(key) {
    // Implementar
  }

  /**
   * Generar signed URL (opcional para buckets privados)
   * @param {string} urlOrKey - URL o key
   * @param {number} expiresIn - TTL en segundos
   * @returns {Promise<string>} Signed URL
   */
  async getSignedUrl(urlOrKey, expiresIn = 3600) {
    // Implementar (o retornar buildPublicUrl si es público)
  }

  /**
   * Validar URL
   * @param {string} url - URL a validar
   * @returns {boolean}
   */
  isValidUrl(url) {
    // Implementar
  }

  /**
   * Descargar imagen
   * @param {string} url - URL de la imagen
   * @returns {Promise<Buffer>} Buffer de la imagen
   */
  async downloadImage(url) {
    // Implementar con reintentos y manejo de errores
  }

  /**
   * Info del adaptador
   * @returns {Object} Metadata
   */
  getInfo() {
    return {
      provider: 'nuevo-provider',
      name: 'Nombre del Proveedor',
      // ...
    };
  }
}
```

### Paso 2: Registrar en config.js

```javascript
// lib/storage/config.js

export const PROVIDER_CONFIGS = {
  contabo: { /* ... */ },
  
  'nuevo-provider': {
    endpoint: process.env.NUEVO_PROVIDER_ENDPOINT,
    apiKey: process.env.NUEVO_PROVIDER_API_KEY,
    // ...
    maxConcurrentDownloads: 10, // Ajustar según capacidad
    retryDelayBase: 1000
  }
};
```

### Paso 3: Registrar en ImageStorageService.js

```javascript
// lib/storage/ImageStorageService.js

import NuevoProviderAdapter from './adapters/NuevoProviderAdapter.js';

const ADAPTERS = {
  'contabo': ContaboAdapter,
  'nuevo-provider': NuevoProviderAdapter
};
```

### Paso 4: Cambiar Provider

```env
STORAGE_PROVIDER=nuevo-provider
```

### Paso 5: Migrar Imágenes

```bash
# Script de migración (crear en scripts/)
node scripts/migrate-images.js --from=contabo --to=nuevo-provider
```

**¡Listo! El resto del código NO necesita cambios.**

## 📊 Monitoreo

### Ver estadísticas

```javascript
const stats = ImageStorage.getCacheStats();
console.log(`Hit rate: ${(stats.hitRate * 100).toFixed(2)}%`);
```

### Logs del proxy

Busca estos prefijos en la consola:
- `[IMAGE STORAGE]` - Servicio principal
- `[CONTABO ADAPTER]` - Adaptador específico
- `[IMAGE_PROXY]` - API route

## ⚙️ Configuración Avanzada

### Ajustar timeout y reintentos

En `lib/storage/config.js`:

```javascript
export const STORAGE_CONFIG = {
  timeoutMs: 20000,        // 20 segundos
  maxRetries: 5,           // 5 intentos
  retryDelayBase: 3000,    // 3s base para backoff
  maxConcurrentDownloads: 1, // Contabo solo soporta 1
  cacheTTL: 3600,          // 1 hora cache
  cacheMaxItems: 500       // Max imágenes en cache
};
```

### Configuración per-provider

```javascript
export const PROVIDER_CONFIGS = {
  contabo: {
    // Contabo es LENTO
    maxConcurrentDownloads: 1,
    retryDelayBase: 3000
  },
  'cloudflare-r2': {
    // R2 es RÁPIDO
    maxConcurrentDownloads: 10,
    retryDelayBase: 1000
  }
};
```

## 🐛 Troubleshooting

### Problema: HTTP 429 (Rate Limiting)

**Contabo**: Ajustar `maxConcurrentDownloads` a 1 y `retryDelayBase` a 3000ms.

**Solución permanente**: Migrar a Cloudflare R2 o Bunny CDN.

### Problema: HTTP 503 (Service Unavailable)

**Contabo**: Su infraestructura es inestable. El adaptador reintenta automáticamente.

**Solución permanente**: Migrar a proveedor más confiable.

### Problema: Placeholders en lugar de imágenes

Verifica:
1. Credenciales correctas en `.env.local`
2. Signed URLs generándose correctamente
3. Logs del servidor con `[IMAGE_PROXY]`

## 📚 Referencias

- [AWS S3 SDK](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/clients/client-s3/)
- [Cloudflare R2](https://developers.cloudflare.com/r2/)
- [Bunny CDN Storage](https://docs.bunny.net/docs/storage-overview)
- [DigitalOcean Spaces](https://docs.digitalocean.com/products/spaces/)

---

**Autor**: Comercio en Santander  
**Creado**: 2026-02-09  
**Última actualización**: 2026-02-09
