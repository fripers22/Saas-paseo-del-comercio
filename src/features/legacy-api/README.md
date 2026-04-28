# Feature: Legacy API

Feature transicional para encapsular implementaciones legacy de endpoints movidas desde pages/api.

## Proposito

Reducir deuda arquitectonica en `pages/api/**` manteniendo compatibilidad de contratos existentes.

## Responsabilidades por capa

- `infrastructure/repositories/pages-api/`: implementaciones legacy por dominio (admin, estadisticas, notificaciones, etc.).
- `pages/api/**`: wrappers delgados que reexportan la implementacion desde este feature.

## Dependencias de entrada y salida

- Entrada: wrappers de `pages/api/**` y consumidores existentes de esos endpoints.
- Salida: respuestas JSON compatibles con contratos legacy actuales.

## Limites explicitos

- No importar este feature desde `view/` ni `viewmodel/`.
- No introducir nueva logica de producto en esta capa legacy.
- Toda query nueva debe permanecer en repositorios, no en wrappers de `pages/api/**`.

## Deuda tecnica pendiente

- Migrar gradualmente cada endpoint legacy a features de dominio definitivo.
- Reducir archivos sobredimensionados heredados dentro de `infrastructure/repositories/pages-api/`.
