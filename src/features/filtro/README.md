# Feature: Filtro

Busqueda y filtrado de productos/tiendas para la pagina de filtros.

## Capas

- `domain/`: constantes y reglas puras de filtros.
- `application/use-cases/`: casos de uso cliente (`/api/search`, `/api/cardsproductos`) y backend para orquestar busqueda.
- `application/services/`: transformaciones y scoring de resultados.
- `infrastructure/repositories/`: acceso a datos de busqueda para API route.
- `viewmodel/`: estado de UI y coordinacion de filtros.

## Endpoint relacionado

- `POST /api/search`: valida entrada, delega a `searchApiUseCase` y retorna resultados.

## Limites

- No usar Supabase directo en `view/` ni `viewmodel/`.
- No dejar reglas de relevancia ni mapeos en `pages/api/search`.
- `pages/api/search` debe ser thin controller.
