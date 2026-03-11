# Guía práctica: cómo implementar consulta de imágenes en modo híbrido (R2 + URLs antiguas)

## Para quién es esta guía
Para un compañero que va a implementar la lógica de imágenes en la app y necesita que:
- funcionen URLs viejas y nuevas,
- no se rompa la visualización,
- y el sistema siga estable cuando una imagen se reemplaza.

---

## Qué debes construir (mínimo viable)
Implementa estas 4 piezas:

1. **Helper de frontend para proxificar URLs externas**
2. **Selector de variante (thumb/medium/large) antes de renderizar**
3. **Endpoint proxy de imágenes**
4. **Adaptador de storage híbrido (acepta URL vieja + URL R2)**

Si una de estas piezas falta, tendrás imágenes directas, rotas o inconsistentes.

---

## Paso 1: Helper de frontend

### Método que debes tener
- `isExternalStorageUrl(url)`
- `toProxyUrl(url)`

### Qué debe hacer
- Detectar si una URL es externa (R2 o host legacy).
- Convertirla a: `/api/images/proxy?url=<url-encoded>`
- Si es local (`/assets/...`) dejarla igual.

### Regla clave
**Nunca renderices en `<img src>` una URL remota sin pasar por `toProxyUrl()`.**

---

## Paso 2: Selector de variante

### Método recomendado
- `selectBestImageUrl(imageData, preferredSize)`

### Entrada esperada
Objeto de imagen con posibles campos:
- `url_thumb`
- `url_medium`
- `url_large`
- `url_imagen`

### Comportamiento recomendado
- Para listados: usa `thumb`.
- Para detalle/card grande: usa `medium` o `large`.
- Si falta la variante pedida, usa fallback en cascada.
- Al final, pasa la URL elegida por `toProxyUrl()`.

---

## Paso 3: Endpoint proxy de imágenes

### Contrato
- `GET /api/images/proxy?url=<encoded>`

### Pipeline que debe ejecutar
1. Decodificar URL.
2. Validar con `storageService.isValidUrl(url)`.
3. Si no viene firmada, firmar con `storageService.getSignedUrl(url, ttl)`.
4. Descargar bytes con `storageService.downloadImage(signedUrl)`.
5. Responder imagen con headers correctos.

### Por qué existe
Centraliza seguridad, compatibilidad de proveedores y estabilidad de render.

---

## Paso 4: Adaptador híbrido de storage

### Métodos obligatorios
- `isValidUrl(url)`
- `extractKeyFromUrl(url)`
- `getSignedUrl(urlOrKey)`

### Comportamiento híbrido
- Debe aceptar URL de R2.
- Debe aceptar URL antigua (legacy).
- Debe extraer la **misma key lógica** desde ambos formatos.
- Debe firmar lectura contra R2 para ambos casos.

Esto es lo que evita que “URL vieja en BD” implique “imagen rota”.

---

## ¿Qué pasa cuando se reemplaza una imagen?

### Respuesta corta
Sí, la URL cambia (normal y esperado).

### Por qué
La subida genera una key nueva (timestamp/random), por eso cambia la URL pública.

### ¿Rompe visualización?
No, si cumples esta guía:
- frontend proxifica,
- proxy valida/firma,
- adaptador acepta legacy + R2.

### Caso donde no cambia URL
Si solo actualizas metadatos (sin subir binario nuevo).

---

## Checklist de implementación (copiar/pegar en PR)

- [ ] Todas las imágenes remotas pasan por `toProxyUrl()`.
- [ ] Existe `selectBestImageUrl()` con fallback entre variantes.
- [ ] El endpoint `/api/images/proxy` valida, firma y descarga.
- [ ] El adaptador acepta URLs legacy y R2.
- [ ] Al reemplazar imagen, se persiste la URL nueva en BD.
- [ ] Ningún componente usa URL remota directa en `<img src>`.

---

## Pruebas que debes correr

1. **Visual**
   - Abrir listado y detalle con imágenes legacy y R2.
   - Confirmar que cargan por `/api/images/proxy?...`.

2. **Reemplazo de imagen**
   - Editar una imagen y subir una nueva.
   - Confirmar que cambió URL en BD y sigue renderizando.

3. **Automatizadas**
   - `npm run verify:image-proxy-flow`
   - `npm run verify:edit-url-impact`
   - `npm run verify:db-images-visibility`

---

## Si algo falla, revisa en este orden

1. El `src` final del componente (debe ser `/api/images/proxy?...`).
2. Respuesta HTTP del proxy (200 y bytes válidos).
3. `isValidUrl` para la URL que llega.
4. `extractKeyFromUrl` (que obtenga key correcta).
5. `getSignedUrl` (que firme hacia R2).

---

## Nota práctica final
Si vas a empezar desde cero en otra app de la plataforma, replica exactamente estos contratos (`toProxyUrl`, selector de variante, proxy endpoint y adaptador híbrido). Con eso cubres convivencia de URLs antiguas + nuevas sin romper visualización cuando haya reemplazos.

