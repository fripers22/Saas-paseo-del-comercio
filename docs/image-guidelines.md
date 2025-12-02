# Guía de Optimización de Imágenes (Hero)

## Objetivo
Unificar el uso de un solo formato fotográfico (WebP) con variantes responsivas para asegurar buena calidad y rendimiento en móviles de gama baja y equipos de escritorio.

## Formato
- Formato único: **WebP (lossy)**.
- Razones: menor tamaño vs JPEG (~25–35%), decodificación rápida, soporte amplio.

## Enfoque Actual (Dos Imágenes Manuales)
Se abandonó la generación automática y el uso de `srcset`. Ahora se almacenan y mantienen manualmente dos archivos WebP:

| Archivo | Uso | Calidad sugerida | Peso objetivo |
|---------|-----|------------------|---------------|
| fachade-mobile.webp | Móvil / tablet pequeña (<768px) | 75–80 | <40 KB |
| fachada.webp | Tablet grande / desktop (≥768px) | 72–78 | <90 KB |

## Parámetros WebP
- Submuestreo cromático: 4:2:0 (por defecto).
- Effort: 6 (balance tiempo/compresión). Ajustable a 8 si se prioriza menor tamaño.
- Eliminar metadata (EXIF/ICC) salvo que el perfil de color sea crítico.
- Rotación automática: `sharp().rotate()` preserva orientación.

## Generación / Mantenimiento
El script ha sido eliminado. Las imágenes se optimizan externamente (ej. Squoosh, Photoshop, sharp local) y se reemplazan directamente en `public/assets`.

## Integración en Componente
Componente: `src/components/HeroFullScreen.jsx`
- Determina la imagen a usar según `window.innerWidth` (umbral 768px).
- Props: `mobileImage`, `desktopImage`, `overlayText`, `debugVariant`.
- Sin `<picture>` ni `srcset`; selección controlada por JavaScript.

## Mejores Prácticas
- Mantener tamaños finales aprox: 640 (<35 KB), 1280 (<85 KB).
- Evitar aplicar filtros CSS costosos (blur dinámico) al hero.
- Usar `loading="eager"` solo en hero principal.
- Cache: servir con `Cache-Control: public, max-age=31536000, immutable` si se usan nombres con versiones (hash futuro).

## Flujo de Actualización
1. Optimizar externamente nueva versión móvil y desktop (mantener nombres).
2. Reemplazar `fachade-mobile.webp` y `fachada.webp`.
3. Verificar pesos y apariencia (nitidez en bordes, ausencia de banding en cielos).
4. Commit.

## Futuras Mejoras (Opcionales)
- Añadir tercera imagen retina (ej. `fachada-retina.webp`).
- Soporte AVIF experimental para desktop (progressive enhancement).
- Validación de tamaño en CI (script que falle si supera umbrales).
- Incluír hash en nombres para cacheo inmudable.

## Troubleshooting
| Problema | Posible causa | Solución |
|----------|---------------|----------|
| Artefactos en zonas lisas | Calidad demasiado baja | Incrementar calidad +2 en esa variante |
| Colores lavados | Perfil ICC removido | Mantener ICC si difiere de sRGB |
| Imagen se ve estirada | CSS del contenedor | Ajustar `object-fit: cover` y proporción |
| Variante grande >150 KB | Foto fuente muy pesada / poco optimizada | Recortar, ajustar exposición antes de generar |

## Métricas a Seguir
- LCP del hero en móvil < 2.5s.
- Peso combinado de imágenes en home <= 40% del total transferido.
- Diferencia de calidad visual aceptable (inspección manual quincenal).

---
Última actualización: Auto-generada por implementación inicial.
