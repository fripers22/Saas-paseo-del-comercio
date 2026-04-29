# Intro Multimedia Assets

Estructura canonica para la intro adaptativa (video alto -> video bajo -> imagenes).

## Carpetas

- `videos/source/`: fuente maestra por escena (`intro-scene-XX-source.mp4`).
- `videos/high/`: variante alta calidad (`intro-scene-XX-high.mp4`).
- `videos/low/`: variante baja calidad (`intro-scene-XX-low.mp4`).
- `posters/`: poster por escena (`intro-scene-XX-poster.jpg`).
- `images-fallback/desktop/`: fallback desktop (`intro-scene-XX-desktop.png`).
- `images-fallback/mobile/`: fallback mobile (`intro-scene-XX-mobile.png`).

## Convencion de nombres

Para video se usa un clip principal por dispositivo:

- Desktop: `intro-main-desktop-*`
- Mobile: `intro-main-mobile-*`

Ejemplos en `videos/source/`:

- `intro-main-desktop-source.mp4`
- `intro-main-mobile-source.mp4`

Ejemplos de salida del Sprint 2:

- `videos/high/intro-main-desktop-high.mp4`
- `videos/high/intro-main-mobile-high.mp4`
- `videos/low/intro-main-desktop-low.mp4`
- `videos/low/intro-main-mobile-low.mp4`

Nota: las imágenes fallback sí se mantienen por escena (`intro-scene-01-*`, `intro-scene-02-*`) para la intro por imágenes.

## Nota operativa

Las rutas usadas por la app se centralizan en `src/features/home/view/config/introConfig.js`.
No hardcodear rutas de intro en componentes.
