# Feature: Products

Gestiona catalogo, detalle, sugerencias, reseñas y tracking de visualizaciones para productos.

## Capas

- `domain/`: entidades y reglas puras del producto.
- `application/use-cases/`: orquestacion de casos API (`list`, `create`, `get by id`, `update`, `delete`, `suggestions`, `reviews`, `increment view`).
- `application/services/`: mapeos de contrato API, scoring de sugerencias y validaciones de reseñas.
- `infrastructure/repositories/`: acceso a Supabase, storage de imagenes y cache de productos/reseñas.
- `view/`: componentes y paginas del feature.
- `viewmodel/`: hooks de UI que consumen `/api/products/**`.

## Endpoints relacionados

- `POST /api/products`
- `POST /api/products/create`
- `POST /api/products/increment-view`
- `GET|PUT|DELETE /api/products/[id]`
- `GET /api/products/[id]/suggestions`
- `GET|POST /api/products/[id]/reviews`

## Limites

- No acceder a Supabase fuera de `infrastructure/repositories/`.
- No dejar logica de negocio en `pages/api/products/**`.
- `view/` no debe importar `application` ni `infrastructure` directamente.
- `viewmodel/` no debe usar cliente de Supabase.

## Deuda tecnica pendiente

- Reducir dependencia de servicios legacy en `backend/supabase/services/products.service.js` para `create/update/delete`.
- Migrar adaptadores legacy en `src/shared/data/` que aun consumen contratos antiguos de products.
