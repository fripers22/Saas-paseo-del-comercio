# Comercio En Santander

Aplicación React (Vite) para la experiencia de comercio en Santander.

## Scripts
- `npm run dev`: Inicia entorno de desarrollo.
- `npm run build`: Construye producción.
- `npm run preview`: Previsualiza build.

## Optimización de Imágenes Hero
Se usa un único formato fotográfico: **WebP** con dos imágenes fijas preparadas manualmente: una para móvil (`fachade-mobile.webp`) y otra para desktop (`fachada.webp`).

### Actualizar Imágenes
1. Reemplaza los dos archivos WebP en `public/assets` conservando los nombres (`fachade-mobile.webp`, `fachada.webp`).
2. Asegúrate de mantener compresión WebP equilibrada (móvil ~70–80 calidad, desktop ~72–78).
3. Verifica peso final (móvil <40KB, desktop <90KB).
4. Commit.

### Componente Hero
`HeroFullScreen.jsx` selecciona dinámicamente cuál de las dos imágenes usar según el ancho de ventana (<768px móvil, >=768px desktop). Propiedades: `mobileImage`, `desktopImage`.

### Parámetros de Compresión (guía)
- Móvil: calidad 78, Effort 6.
- Desktop: calidad 75, Effort 6.
- Eliminar metadata innecesaria.
- Submuestreo 4:2:0.

Más detalles en `docs/image-guidelines.md` (sección dos tamaños).

## Futuras Mejoras
- Añadir chequeo de pesos máximo en CI.
- Exploración AVIF para pantallas grandes.

## Pruebas de Rendimiento
Se incluye un script automatizado que evalúa el rendimiento con tres perfiles (low-mobile, mid-mobile, desktop) usando Lighthouse.

### Ejecutar pruebas
1. Generar build de producción:
```powershell
npm run build
```
2. Ejecutar script:
```powershell
npm run perf:test
```
3. Resultados: se crean archivos `perf-results/results-<timestamp>.json` y `perf-results/summary-<timestamp>.md`.

### Métricas recogidas
- Performance score
- LCP (Largest Contentful Paint)
- FCP (First Contentful Paint)
- TTFB (Time To First Byte)
- Speed Index
- Peso total transferido
- Número de peticiones

### Criterio rápido de alerta
Si LCP en `low-mobile` > 2500 ms el script mostrará advertencia para revisar peso de la imagen móvil.


## Licencia
Proyecto privado (sin licencia pública definida).
