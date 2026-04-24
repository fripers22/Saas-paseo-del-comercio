# TAREA-IMG-01: Migración a Cloudflare R2 Transform on-the-fly

**Objetivo:** Reemplazar el sistema de 3 copias pre-generadas (url_thumb / url_medium / url_large) + proxy servidor + node-cache por Cloudflare R2 Transform on-the-fly.

**Restricción clave:** NO modificar la base de datos. Los campos legacy permanecen como fallback silencioso.

**Regla operativa de compatibilidad backward:** mientras convivan campos viejos y nuevos, cada sprint debe escribir hacia el formato objetivo y mantener compatibilidad de lectura para registros legacy dentro de su alcance. La lógica legacy solo puede eliminarse cuando el sprint correspondiente ya migró a todos sus consumidores y existe validación ejecutable de que los datos históricos siguen funcionando.

**URL de transform validada:** `https://images.paseodelcomercio.com/{path}?w=800&h=800&q=85&f=webp&fit=cover`

**Mapeo de tamaños a usar:**
| Tamaño | Parámetros |
|--------|-----------|
| thumb | `w=300&h=300&q=80&f=webp&fit=cover` |
| medium | `w=800&h=800&q=85&f=webp&fit=cover` |
| large | `w=1400&h=1400&q=90&f=webp&fit=cover` |
| original | sin parámetros de resize |

---

## Sprint 1 — Infraestructura base: `buildImageUrl` + variable de entorno

**Objetivo:** Crear la nueva utilidad central sin romper nada existente.

### 1.1 — Agregar variable de entorno

**Archivo:** `.env.example`
- **AGREGAR** al final de la sección de storage:
  ```
  NEXT_PUBLIC_IMAGE_TRANSFORM_URL=https://images.paseodelcomercio.com
  ```

**Archivo:** `.env.local` (y `.env.docker`, `.env.production` si existen)
- **AGREGAR** la misma variable con el valor real.

---

### 1.2 — Crear archivo `src/shared/utils/imageTransform.js` (archivo nuevo)

**Ruta:** `src/shared/utils/imageTransform.js`

**Crear** este archivo con:

```js
/**
 * Utilidad para construir URLs de imágenes via Cloudflare R2 Transform.
 * Reemplaza la lógica de selectBestImageUrl + toProxyUrl + variantes pre-generadas.
 *
 * @module src/shared/utils/imageTransform
 */

const TRANSFORM_BASE_URL =
  process.env.NEXT_PUBLIC_IMAGE_TRANSFORM_URL || 'https://images.paseodelcomercio.com';

// Dominios de origen R2 (img.* es el bucket directo, images.* es el transform)
const R2_ORIGIN_HOSTS = [
  'img.paseodelcomercio.com',
  'pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev',
];

const SIZE_PARAMS = {
  thumb:    'w=300&h=300&q=80&f=webp&fit=cover',
  small:    'w=300&h=300&q=80&f=webp&fit=cover',
  medium:   'w=800&h=800&q=85&f=webp&fit=cover',
  md:       'w=800&h=800&q=85&f=webp&fit=cover',
  large:    'w=1400&h=1400&q=90&f=webp&fit=cover',
  lg:       'w=1400&h=1400&q=90&f=webp&fit=cover',
  original: null,
  full:     null,
};

/**
 * Extrae el path relativo de una URL de R2 (sin query string ni dominio).
 * Ej: "https://img.paseodelcomercio.com/tiendas/logo.jpg" → "tiendas/logo.jpg"
 */
function extractR2Path(url) {
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/^\//, '');
  } catch {
    return url;
  }
}

/**
 * Verifica si una URL ya es del dominio de transform (no re-transformar).
 */
function isAlreadyTransformed(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const { hostname } = new URL(url);
    return hostname === new URL(TRANSFORM_BASE_URL).hostname;
  } catch {
    return false;
  }
}

/**
 * Verifica si una URL es de un origen R2 que soporta transform.
 */
function isR2Origin(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const { hostname } = new URL(url);
    return R2_ORIGIN_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/**
 * Construye una URL de imagen con Cloudflare R2 Transform.
 *
 * @param {string|Object} imageData - URL string o objeto imagen con campos url_imagen/url_large/etc.
 * @param {string} [size='medium'] - Tamaño deseado: 'thumb'|'medium'|'large'|'original'
 * @returns {string|null} URL con transform aplicado, o URL legacy como fallback, o null
 */
export function buildImageUrl(imageData, size = 'medium') {
  // --- Caso 1: string directo ---
  if (typeof imageData === 'string') {
    return _applyTransform(imageData, size);
  }

  // --- Caso 2: objeto con variantes ---
  if (!imageData || typeof imageData !== 'object') return null;

  // GIF: preservar animación, siempre original sin transform
  const origen = imageData.url_imagen || imageData.url_large || imageData.url_medium || imageData.url_thumb;
  if (origen) {
    const ext = origen.toLowerCase().split('.').pop().split('?')[0];
    if (ext === 'gif') return origen;
  }

  // Intentar usar url_imagen (original del bucket) para el transform
  if (imageData.url_imagen) {
    return _applyTransform(imageData.url_imagen, size);
  }

  // Fallback: usar campo legacy de mayor resolución disponible
  const fallbackOrder = ['url_large', 'url_medium', 'url_thumb'];
  for (const field of fallbackOrder) {
    if (imageData[field]?.trim()) {
      return _applyTransform(imageData[field], size);
    }
  }

  return null;
}

/**
 * Aplica los parámetros de transform a una URL.
 * - Si la URL ya es del CDN de transform → devolver tal cual (evitar doble transform)
 * - Si la URL es de un origen R2 → construir URL de transform
 * - Si es otro origen → devolver sin cambios (URLs externas como Unsplash)
 */
function _applyTransform(url, size) {
  if (!url || typeof url !== 'string') return null;
  if (isAlreadyTransformed(url)) return url;

  const params = SIZE_PARAMS[size] ?? SIZE_PARAMS.medium;

  if (isR2Origin(url)) {
    const path = extractR2Path(url);
    return params
      ? `${TRANSFORM_BASE_URL}/${path}?${params}`
      : `${TRANSFORM_BASE_URL}/${path}`;
  }

  // URL externa o relativa: devolver sin transform
  return url;
}

/**
 * Devuelve todas las URLs de transform disponibles para srcSet/preload.
 * @param {string|Object} imageData
 * @returns {Object} { thumb, medium, large, original }
 */
export function buildImageSrcSet(imageData) {
  return {
    thumb:    buildImageUrl(imageData, 'thumb'),
    medium:   buildImageUrl(imageData, 'medium'),
    large:    buildImageUrl(imageData, 'large'),
    original: buildImageUrl(imageData, 'original'),
  };
}
```

**Check de salida:** El archivo existe, `buildImageUrl('https://img.paseodelcomercio.com/tiendas/logo.jpg', 'medium')` retorna `https://images.paseodelcomercio.com/tiendas/logo.jpg?w=800&h=800&q=85&f=webp&fit=cover`.

---

### 1.3 — Agregar dominio de transform a `next.config.js`

**Archivo:** `next.config.js`

**Buscar** el bloque `remotePatterns` (alrededor de línea 53) y **AGREGAR** antes del cierre del array:
```js
{
  protocol: "https",
  hostname: "images.paseodelcomercio.com",
  port: "",
  pathname: "/**",
},
```

**Check de salida:** `npm run build` sin errores de dominio no permitido.

### Evidencia de cierre

- Estado: PASSED
- Fecha UTC: 2026-04-24T00:00:00Z
- Scope ejecutado: `.env.example`, `.env.docker`, `.env.production.example`, `src/shared/utils/imageTransform.js`, `next.config.js`
- Archivos tocados: `.env.example`, `.env.docker`, `.env.production.example`, `src/shared/utils/imageTransform.js`, `next.config.js`, `.github/tasks/TAREA-IMG-01-migracion-r2-transform.md`
- Validaciones ejecutadas:
  - `Select-String -Path "src/shared/utils/imageTransform.js" -Pattern "export function buildImageUrl|buildImageSrcSet"` -> ok
  - `npm run build` -> ok
- Logica muerta eliminada:
  - `ninguna en Sprint 1 (solo infraestructura base)`
- Compatibilidad legacy verificada:
  - `buildImageUrl mantiene fallback de lectura para url_large/url_medium/url_thumb cuando no existe url_imagen`
  - `no se realizaron cambios de escritura en BD ni migraciones`
- Estado de flujo persistido:
  - `completed`: `Sprint 1.1 variable de entorno, Sprint 1.2 util buildImageUrl/buildImageSrcSet, Sprint 1.3 dominio transform en next.config`
  - `pending`: `Sprint 2 a Sprint 8`
  - `deferredRemoval`: `toProxyUrl, imageProxy y caches server-side se remueven en sprints posteriores segun plan`
  - `nextAction`: `Ejecutar Sprint 2 en components/OptimizedImage.jsx para delegar selectBestImageUrl a buildImageUrl`
- Riesgos pendientes:
  - `falta reemplazar consumidores directos de toProxyUrl (Sprint 3)`

---

## Sprint 2 — Reemplazar `selectBestImageUrl` en `OptimizedImage.jsx`

**Objetivo:** La función central que usan las 25+ vistas pasa a delegar en `buildImageUrl`. Todas las vistas que importan `selectBestImageUrl` se actualizan automáticamente en un solo cambio.

### 2.1 — Modificar `components/OptimizedImage.jsx`

**Archivo:** `components/OptimizedImage.jsx`

**ELIMINAR** la importación actual (línea ~24):
```js
import { toProxyUrl } from '@/shared/utils/imageProxy';
```

**AGREGAR** importación nueva en su lugar:
```js
import { buildImageUrl } from '@/shared/utils/imageTransform';
```

**REEMPLAZAR** la función completa `selectBestImageUrl` (líneas 33–95 aprox) con:
```js
function selectBestImageUrl(imageData, preferredSize = 'medium') {
  return buildImageUrl(imageData, preferredSize);
}
```

**ELIMINAR** la función `getAllImageUrls` (líneas ~100–125) que también usa `toProxyUrl` internamente, y **REEMPLAZAR** con:
```js
function getAllImageUrls(imageData) {
  if (!imageData || (typeof imageData !== 'object' && typeof imageData !== 'string')) return [];
  const { buildImageSrcSet } = require('@/shared/utils/imageTransform');
  const set = buildImageSrcSet(imageData);
  return Object.entries(set)
    .filter(([, url]) => Boolean(url))
    .map(([size, url]) => ({ url, size, raw: url }));
}
```

> Nota: si `getAllImageUrls` no se usa fuera del componente, simplemente eliminarla y reemplazar sus llamadas internas por `buildImageUrl`.

**Verificar** que NO quede ningún `toProxyUrl` en el archivo (hacer búsqueda con grep).

**Check de salida:** `grep -n "toProxyUrl" components/OptimizedImage.jsx` → sin resultados.

---

## Sprint 3 — Migrar vistas con `toProxyUrl` directo

**Objetivo:** Los archivos que llaman `toProxyUrl` directamente (sin pasar por OptimizedImage) deben usar `buildImageUrl`.

Para cada archivo de la lista siguiente:
1. **ELIMINAR** import de `toProxyUrl` desde `@/shared/utils/imageProxy`
2. **AGREGAR** import de `buildImageUrl` desde `@/shared/utils/imageTransform`
3. **REEMPLAZAR** cada llamada `toProxyUrl(url)` por `buildImageUrl(url, '<tamaño_apropiado>')`

### Archivos a modificar:

| Archivo | Línea aprox | Tamaño a usar |
|---------|-------------|---------------|
| `src/shared/components/Footer/Footer.jsx` | 43, 83 | `'medium'` |
| `src/shared/components/Header/Header.jsx` | 17, 19–20 | `'medium'` |
| `src/features/category/view/components/ProductsSlider/ProductsSlider.jsx` | 45 | `'medium'` |
| `src/features/store/viewmodel/useProductImages.js` | 44 | `'large'` |
| `src/features/store/view/pages/components/ProductModal/ProductModal.jsx` | 570 | `'large'` |
| `src/features/products/view/components/ProductInfo/components/ReviewCard.jsx` | 81 | `'thumb'` |
| `src/features/products/view/components/ProductInfo/components/ReviewForm.jsx` | 216 | `'medium'` |
| `src/features/products/view/components/ProductInfo/components/ImageGalleryModal.jsx` | 87 | `'large'` |
| `src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx` | 146, 221 | `'medium'` |
| `src/features/administracionBD/view/pages/GestionarContactosPage.jsx` | 180, 261 | `'medium'` |
| `src/store/view/components/CreateProductModal.jsx` | 719 | `'medium'` |

**Patrón de cambio (igual para todos):**
```js
// ANTES
import { toProxyUrl } from '@/shared/utils/imageProxy';
// ...
const src = toProxyUrl(imagen.url);

// DESPUÉS
import { buildImageUrl } from '@/shared/utils/imageTransform';
// ...
const src = buildImageUrl(imagen.url, 'medium');
```

### Nota sobre `ReviewForm.jsx` y `useProductReviews.js`

**`ReviewForm.jsx`** es el formulario donde el usuario sube fotos a una reseña de producto.
- Línea 5: `import { toProxyUrl } from '@/shared/utils/imageProxy'` → **ELIMINAR**
- Línea 216: `src={toProxyUrl(preview)}` — preview de la imagen antes de enviar → **REEMPLAZAR** con `src={buildImageUrl(preview, 'medium')}`

**`useProductReviews.js`** importa `touchImageUrlsFromData` de imageProxy (línea 12):
- **ELIMINAR** `import { touchImageUrlsFromData } from '@/shared/utils/imageProxy'`

> Las imágenes de reseñas NO usan variantes: se suben con `ImageStorageService.uploadImage()` (no `uploadImageWithVariants`), y se leen directamente como `url_imagen`. Esto las excluye del Sprint 5 (upload endpoints) pero sí requieren actualizar las dos vistas arriba.

### Nota sobre formularios administrativos con iconos persistidos

Los dos formularios administrativos siguientes también insertan y actualizan URLs de imágenes persistidas en BD mediante el campo `url_icono`:

- `src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx`
- `src/features/administracionBD/view/pages/GestionarContactosPage.jsx`

Cobertura requerida en este plan:

- **Sprint 3:** mantener explícitamente la migración visual de previews y render de iconos existentes en ambas vistas (`toProxyUrl(...)` → `buildImageUrl(...)`).
- **Sprint 5:** verificar que el flujo de subida usado por ambos formularios sigue funcionando, porque ambos llaman `uploadIconoUseCase()` y este usa `POST /api/imagenes/upload` antes de persistir `urlIcono` en `redes_sociales.url_icono` o `contactos_empresa.url_icono`.

Archivos de inserción/edición verificados:

- `src/features/administracionBD/viewmodel/useRedesSocialesViewModel.js` → sube icono con `uploadIconoUseCase()` y persiste con `createRedSocialUseCase()` / `updateRedSocialUseCase()`.
- `src/features/administracionBD/viewmodel/useContactosViewModel.js` → sube icono con `uploadIconoUseCase()` y persiste con `createContactoUseCase()` / `updateContactoUseCase()`.

**Check de salida:** `grep -rn "toProxyUrl" src/` → sin resultados.

---

## Sprint 4 — Simplificar proxy endpoint `/api/images/proxy`

**Objetivo:** El proxy ya no necesita lógica de caché de servidor ni variantes. Debe quedar como thin passthrough o eliminarse si ya no tiene llamadas.

### 4.1 — Simplificar `pages/api/images/proxy.js`

> **Ruta real del archivo** (via legacy-api): `src/features/legacy-api/infrastructure/repositories/pages-api/images/proxy.js`

**ELIMINAR** imports (líneas 29–30):
```js
import { getCachedImageWithStatus } from '@/backend/node-cache/imageCache'; // ELIMINAR
import { getVariantImageCache } from '@/backend/cache/variantImageCache';   // ELIMINAR
```

**ELIMINAR** toda la lógica que:
- Lee de `variantImageCache` antes del fetch
- Escribe en `variantImageCache` después del fetch
- Lee/escribe en `imageStorageCache`

**DEJAR** solo el passthrough básico: recibir `?url=` o `?path=`, hacer fetch, devolver la imagen con los headers apropiados. El límite es 40 líneas reales.

**Alternativamente**, si después del Sprint 3 ya no hay llamadas a `/api/images/proxy` desde el cliente, marcar el endpoint como `@deprecated` y programar su eliminación en Sprint 8.

**Check de salida:** El endpoint responde correctamente a `GET /api/images/proxy?url=<url_valida>` sin importar los módulos de caché eliminados.

---

### 4.2 — Verificar que `clientImageCache` en `OptimizedImage.jsx` sigue funcionando

**Archivo:** `components/OptimizedImage.jsx` (línea ~25)
- El import `import { getClientImageCache } from '@/shared/utils/clientImageCache'` puede **mantenerse** — este es caché de cliente (localStorage), no de servidor. No requiere cambios.

---

## Sprint 5 — Simplificar upload endpoints (dejar de generar variantes)

**Objetivo:** Los endpoints de subida ya no necesitan generar ni guardar url_thumb/url_medium/url_large. Solo guardan `url_imagen` (la original en R2). Las variantes se generan on-demand por Cloudflare.

### 5.1 — `src/features/legacy-api/.../imagenes/upload.js`

**ELIMINAR** las líneas que guardan variantes (aprox 121–123):
```js
url_thumb: variants.thumb,
url_medium: variants.medium,
url_large: variants.large,
```

**MANTENER** solo:
```js
url_imagen: uploadResult.url,
```

### 5.2 — `src/features/legacy-api/.../upload/image.js`

**Mismo patrón** que 5.1: eliminar asignación de `url_thumb`, `url_medium`, `url_large` en el objeto de inserción/actualización a Supabase (líneas ~121–123).

### 5.3 — `src/features/legacy-api/.../upload/producto-imagen.js`

**ELIMINAR** asignación de variantes al objeto de actualización (líneas ~187–189).

### 5.4 — `src/features/legacy-api/.../images/upload-with-variants.js`

**ELIMINAR** el mapeo de variantes a nombres de campo DB (líneas ~120–123):
```js
url_thumb: variants.thumb?.url,
url_medium: variants.medium?.url,
url_large: variants.large?.url,
```

**MANTENER** solo `url_imagen`.

**ACTUALIZAR** el nombre del endpoint de `/api/images/upload-with-variants` a `/api/images/upload` en una tarea futura, o simplemente conservar el nombre por compatibilidad.

### 5.5 — `src/features/legacy-api/.../equipo-marketing/upload-image.js`

**Mismo patrón**: eliminar guardado de variantes, conservar solo `url_imagen`.

**Check de salida:** Subir una imagen nueva → la fila en Supabase tiene `url_imagen` con la URL del bucket R2. Los campos `url_thumb/url_medium/url_large` quedan en `null` (o con valor anterior si era una edición). La imagen se visualiza correctamente a través del transform.

---

## Sprint 6 — Eliminar generación de variantes en el adapter de storage

**Objetivo:** `CloudflareR2Adapter.uploadImageWithVariants()` genera 3 copias físicas en R2. Ya no se necesitan. El adapter debe subir solo la imagen original.

### 6.1 — `lib/storage/adapters/CloudflareR2Adapter.js`

**ELIMINAR** importación (línea ~17):
```js
import { getCachedImage, setCachedImage } from '@/backend/cache/imageStorageCache';
```

**ELIMINAR** el método `uploadImageWithVariants()` completo (línea ~408 en adelante, aprox 60–80 líneas).

**AGREGAR** (o renombrar `uploadImage` existente a) un método `uploadOriginal(file, path, options)` que:
1. Sube la imagen original al bucket R2 bajo la ruta dada
2. Retorna `{ url: <url_publica_bucket> }` (la URL `img.paseodelcomercio.com/...`)

### 6.2 — `lib/storage/ImageStorageService.js`

**ELIMINAR** el método `uploadImageWithVariants()` (línea ~230).

**ACTUALIZAR** todos los call-sites dentro de `ImageStorageService` que llamaban a `adapter.uploadImageWithVariants()` para llamar a `adapter.uploadOriginal()`.

**Check de salida:** `grep -rn "uploadImageWithVariants" lib/` → sin resultados. Los endpoints de upload del Sprint 5 deben funcionar llamando al método simplificado.

---

## Sprint 7 — Limpiar repositorios que guardan/leen variantes

**Objetivo:** Los repositorios de features deben dejar de propagar campos de variantes.

### 7.1 — `src/features/store/services/imageUploadService.js`

**ELIMINAR** todas las referencias a `url_thumb`, `url_medium`, `url_large` en el payload de respuesta/retorno.

**MANTENER** solo `url_imagen`.

### 7.2 — `src/features/store/viewmodel/useFileUpload.js`

**ELIMINAR** líneas ~57–59:
```js
url_thumb: data.url_thumb,
url_medium: data.url_medium,
url_large: data.url_large,
```

**MANTENER** solo `url_imagen: data.url_imagen`.

### 7.3 — `src/features/store/viewmodel/useStoreSubmission.js`

**ELIMINAR** del payload (líneas ~146–148):
```js
url_thumb: logoData.url_thumb,
url_medium: logoData.url_medium,
url_large: logoData.url_large,
```

### 7.4 — `src/features/store/application/services/store-logo-api.service.js`

**ELIMINAR** referencias a variantes (líneas ~17–19 y ~32–34).

### 7.5 — `src/features/store/application/services/store-api-mapper.service.js`

**ELIMINAR** mapeo de variantes (líneas ~10–13). El mapper solo debe pasar `url_imagen`.

### 7.6 — `src/features/organization/application/use-cases/upload-organization-image-api.use-case.js`

**ELIMINAR** del objeto retornado (líneas ~95–97):
```js
url_thumb: result.url_thumb,
url_medium: result.url_medium,
url_large: result.url_large,
```

### 7.7 — `src/features/organization/infrastructure/repositories/organization-image-api.repository.js`

**ELIMINAR** del objeto de inserción/update (líneas ~108–110):
```js
url_thumb: data.url_thumb,
url_medium: data.url_medium,
url_large: data.url_large,
```

**ELIMINAR** la lógica de borrar variantes al actualizar (líneas ~66–76) — ya no existen rutas de variantes que borrar en R2. Solo borrar la imagen original.

### 7.8 — `src/features/products/application/services/product-api-mapper.service.js`

**ELIMINAR** mapeo de variantes (líneas ~13–16).

### 7.9 — `src/features/products/application/use-cases/update-product-api.use-case.js`

**ELIMINAR** uso de variantes (líneas ~10–12).

### 7.10 — `src/features/plazoletas/application/use-cases/update-plazoleta-api.use-case.js`

**ELIMINAR** escritura de variantes (líneas ~35–37).

### 7.11 — `src/features/plazoletas/application/services/plazoleta-api-image.service.js`

**ELIMINAR** todas las referencias a `url_thumb`, `url_medium`, `url_large`.

### 7.12 — `src/features/dashboard/viewmodel/useOrganizationData.js`

**ELIMINAR** propagación de variantes (líneas ~64–66 y ~148–150).

### 7.13 — `src/shared/data/CreateStore/storeData.js`

**ELIMINAR** de `formData.logoData` (líneas ~701–716):
```js
url_thumb: ...,
url_medium: ...,
url_large: ...,
```

**Check de salida:** `grep -rn "url_thumb\|url_medium\|url_large" src/features/` → solo puede aparecer dentro de `store-read-api.repository.js` como SELECT (para fallback de lectura) y en ningún otro lugar como escritura.

---

## Sprint 8 — Eliminar server-side caches de imágenes + limpieza final

**Objetivo:** Los tres módulos de caché de servidor para imágenes ya no tienen consumidores. Eliminarlos.

### 8.1 — Verificar que no quedan importaciones de los caches

Antes de eliminar, confirmar con grep:
```bash
grep -rn "imageStorageCache\|variantImageCache\|getCachedImageWithStatus\|getCachedImage\|setCachedImage\|invalidateImages" src/ pages/ lib/ backend/
```

Solo deben aparecer en los repositorios de invalidación de caché (siguiente paso) y en los propios archivos de caché.

### 8.2 — Eliminar llamadas a `invalidateImages` en repositorios de features

Los cuatro repositorios de cache-invalidación ya no necesitan invalidar el cache de imágenes (que va a desaparecer). Para cada uno:

**Archivos:**
- `src/features/products/infrastructure/repositories/product-api-cache.repository.js`
- `src/features/plazoletas/infrastructure/repositories/plazoletas-cache-api.repository.js`
- `src/features/organization/infrastructure/repositories/organization-cache-api.repository.js`
- `src/features/store/infrastructure/repositories/store-cache-api.repository.js`

**ELIMINAR** en cada uno:
```js
import { invalidateImages } from '@/backend/cache/imageStorageCache'; // ELIMINAR
```

**ELIMINAR** todas las llamadas a `invalidateImages(...)`.

### 8.3 — Eliminar archivos de caché de imágenes de servidor

Una vez confirmado que no tienen importadores:

- **ELIMINAR** `backend/cache/imageStorageCache.js`
- **ELIMINAR** `backend/cache/variantImageCache.js`
- **ELIMINAR** `backend/node-cache/imageCache.js`

> ⚠️ Confirmar con grep antes de eliminar. Si algún archivo aún los importa, resolver primero.

### 8.4 — Limpiar `src/shared/utils/imageProxy.js`

**ELIMINAR** (o vaciar) la constante y lógica de `IMAGE_VERSION_STORAGE_KEY` si ya no se usa.

Si `toProxyUrl` ya no tiene importadores (`grep -rn "toProxyUrl" src/ pages/ components/` → 0 resultados), **ELIMINAR** el archivo completo `src/shared/utils/imageProxy.js`.

Si todavía hay algún importador residual, mantener el archivo pero deprecar `toProxyUrl` con un wrapper que llame a `buildImageUrl`.

### 8.5 — Actualizar `src/features/store/infrastructure/repositories/store-read-api.repository.js`

**Archivo:** `src/features/store/infrastructure/repositories/store-read-api.repository.js`

El SELECT actual incluye `url_thumb,url_medium,url_large` (líneas ~3–4). **Mantenerlos** en el SELECT de lectura como fallback pasivo (por si hay filas legacy sin `url_imagen`). No es necesario cambiarlos.

### 8.6 — Verificación final integral

```bash
# No deben quedar importaciones de proxy viejo en vistas
grep -rn "toProxyUrl" src/ components/ pages/

# No deben quedar escrituras de variantes
grep -rn "url_thumb\|url_medium\|url_large" src/features/ --include="*.js" --include="*.jsx" | grep -v "repository\|SELECT\|select\|fallback"

# No deben quedar referencias a caches eliminados
grep -rn "imageStorageCache\|variantImageCache\|getCachedImageWithStatus" src/ pages/ lib/

# buildImageUrl debe ser el único punto de construcción de URLs de imágenes
grep -rn "buildImageUrl" src/ components/ | wc -l
```

**Check de salida final:**
- Subir imagen nueva → solo `url_imagen` se guarda en BD
- La imagen se muestra en todas las resoluciones (thumb/medium/large) via transform
- Imágenes legacy (solo tienen url_thumb/url_medium/url_large, sin url_imagen) siguen mostrándose usando el fallback en `buildImageUrl`
- `npm run build` sin errores
- `npm run test` sin regresiones

---

## Dependencias entre sprints

```
Sprint 1 (base)
  └─ Sprint 2 (OptimizedImage usa buildImageUrl)
       └─ Sprint 3 (vistas directas con toProxyUrl)
            └─ Sprint 4 (uploads no generan variantes)
                 └─ Sprint 5 (adapter no genera copias físicas)
                      └─ Sprint 6 (repositorios no propagan variantes)
                           └─ Sprint 7 (eliminar caches servidor)
                                └─ Sprint 8 (limpieza final y verificación)
```

Los sprints 2 y 3 pueden ejecutarse en paralelo una vez terminado el Sprint 1. Los sprints 4, 5 y 6 pueden ejecutarse en paralelo entre sí una vez terminado el Sprint 3.

---

## Plantilla estándar de evidencia por sprint

Cuando un sprint se complete o se revalide, agregar debajo de ese sprint un bloque con este formato:

```md
### Evidencia de cierre

- Estado: PASSED | FAILED
- Fecha UTC: 2026-04-24T00:00:00Z
- Scope ejecutado: `ruta/a`, `ruta/b`
- Archivos tocados: `ruta/a`, `ruta/b`
- Validaciones ejecutadas:
  - `comando o test 1` → ok|fail
  - `comando o test 2` → ok|fail
- Lógica muerta eliminada:
  - `símbolo o archivo eliminado`
  - `wrapper/import/branch removido`
- Compatibilidad legacy verificada:
  - `qué convivía`
  - `cómo se comprobó`
- Riesgos pendientes:
  - `ninguno` o detalle puntual
```

Reglas de uso:

- El check del sprint solo se marca cuando el bloque anterior existe y el estado es `PASSED`.
- Si el sprint falla o queda bloqueado, se documenta el bloque igual, pero sin marcar check.
- Si un sprint ya estaba marcado, debe revalidarse con este mismo formato antes de mantener el cierre.

---

## Archivos que NO cambian

- Todas las tablas de Supabase (sin migraciones de BD)
- Campos `url_thumb`, `url_medium`, `url_large` en las tablas (se conservan como fallback de lectura)
- `src/features/store/infrastructure/repositories/store-read-api.repository.js` — el SELECT puede conservar los campos legacy
- Worker de Cloudflare R2 Transform (ya deployado y validado)
- `backend/supabase/` — clientes de Supabase sin cambios

---

## Inventario completo de tablas BD con columnas de imagen

Auditoría realizada sobre migraciones SQL, modelos y repositorios. Confirma que el plan de sprints cubre todas las tablas de la base de datos que almacenan URLs de imágenes.

| Tabla | Columnas de imagen | Tipo | Sprint que la cubre |
|-------|-------------------|------|---------------------|
| `imagen_productos` | `url_imagen`, `url_thumb`, `url_medium`, `url_large`, `variantes` | imagen + variantes | Sprint 5 (upload), Sprint 7 (repositorios) |
| `imagen_tienda` | `url_imagen`, `url_thumb`, `url_medium`, `url_large`, `variantes` | imagen + variantes | Sprint 5 (upload), Sprint 7 (repositorios) |
| `imagen_plazoleta` | `url_imagen`, `url_thumb`, `url_medium`, `url_large`, `variantes` | imagen + variantes | Sprint 5 (upload), Sprint 7 (repositorios) |
| `imagen_organizacion` | `url_imagen`, `url_thumb`, `url_medium`, `url_large`, `variantes` | imagen + variantes | Sprint 5 (upload), Sprint 7 (repositorios) |
| `imagen_valoracion_producto` | `url_imagen` | solo original (sin variantes) | Sprint 3 (vistas de reseñas: `ReviewForm.jsx`, `ReviewCard.jsx`) |
| `contactos_empresa` | `url_icono` | icono persistido (emoji o imagen URL) | Sprint 3 (preview/render en formulario y listado), Sprint 5 (upload via `/api/imagenes/upload`) |
| `redes_sociales` | `url_icono` | icono persistido (imagen URL) | Sprint 3 (preview/render en formulario y listado), Sprint 5 (upload via `/api/imagenes/upload`) |

### Tablas verificadas SIN columnas de imagen directas

Las siguientes tablas de negocio NO almacenan URLs de imagen directamente. Sus imágenes se gestionan vía las tablas `imagen_*` de arriba:

| Tabla | Motivo |
|-------|--------|
| `plazoleta` | Solo datos de negocio (nombre, slug, tipo_ubicacion, etc.) |
| `organizacion` | Solo datos de negocio (nombre, descripcion, tipo, redes_sociales JSONB) |
| `tienda` | Solo datos de negocio; imágenes en `imagen_tienda` |
| `producto` | Solo datos de negocio; imágenes en `imagen_productos` |
| `usuario` | No tiene columnas de imagen en BD propia |
| `valoracion_producto` | Solo calificación/texto; imágenes en `imagen_valoracion_producto` |
| `categoria` | No tiene columnas de imagen |

### Formularios de inserción/edición verificados para iconos persistidos

- `GestionarContactosPage.jsx` permite elegir emoji o subir imagen personalizada; el submit persiste `urlIcono` en `contactos_empresa.url_icono`.
- `GestionarRedesSocialesPage.jsx` permite subir imagen personalizada; el submit persiste `urlIcono` en `redes_sociales.url_icono`.
- Ambos formularios usan `uploadIconoUseCase()` que llama a `/api/imagenes/upload`, así que también dependen del Sprint 5 además del Sprint 3.
- En `contactos_empresa`, `url_icono` puede ser emoji o URL. Si es emoji no pasa por R2; si es imagen sí entra al flujo de transform/render.
