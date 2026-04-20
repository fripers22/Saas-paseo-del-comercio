# Feature: Store

Gestiona el ciclo de vida de tiendas y la integracion API para `pages/api/tiendas/**`.

## Proposito

Centralizar la logica de tiendas con Clean Architecture + MVVM para evitar queries directas en API routes.

## Responsabilidades por capa

- `domain/`: entidades y reglas puras de tienda.
- `application/use-cases/`: orquesta operaciones de listar, crear, actualizar, eliminar y consultar tienda.
- `application/services/`: validaciones, mapeos y normalizacion (social links, payloads, errores).
- `infrastructure/repositories/`: acceso a Supabase, cache de datos/imagenes y storage.
- `view/`: componentes/paginas del feature.
- `viewmodel/`: hooks de estado UI y consumo de `/api/`.

## Contratos publicos (API)

Rutas consumidoras principales:

- `GET /api/tiendas`
- `GET /api/tiendas/by-user`
- `GET /api/tiendas/check-limit`
- `POST /api/tiendas/crear`
- `GET /api/tiendas/[id]`
- `POST /api/tiendas/[id]?invalidate=true`
- `PUT /api/tiendas/[id]/update`
- `DELETE /api/tiendas/[id]/delete`
- `GET /api/tiendas/[id]/productos/count`

## Limites explicitos

- No usar Supabase directo fuera de `infrastructure/repositories/`.
- No dejar logica de negocio en `pages/api/tiendas/**`.
- `view/` no debe importar repositorios ni `backend/supabase`.
- `viewmodel/` no debe importar infraestructura directa.

## Deuda tecnica pendiente

- Migrar consumidores legacy de `src/shared/data/Tienda/*` hacia `src/features/store/viewmodel/`.
- Reducir dependencia de `src/shared/data/CreateStore/storeData.js` como adapter transicional.
- Continuar eliminando imports legacy desde `src/shared/data/` en pantallas nuevas.
