# Feature Plazoletas

## Proposito

Centraliza la logica de API para gestion de plazoletas bajo Clean Architecture.
El objetivo es mantener `pages/api/plazoletas/**` como thin controllers.

## Capas

- `application/use-cases`: casos de uso HTTP para listar, crear, actualizar y eliminar.
- `application/services`: validaciones y normalizacion de payloads.
- `infrastructure/repositories`: acceso a Supabase, cache e integracion de storage.

## Endpoints Cubiertos

- `GET /api/plazoletas/get-all`
- `POST /api/plazoletas/create`
- `PUT /api/plazoletas/:id`
- `DELETE /api/plazoletas/:id`

## Limites

- No colocar queries de Supabase en `pages/api/plazoletas/**`.
- No importar `backend/supabase/**` desde `application`.
- Los controladores solo validan entrada minima, delegan y responden.

## Deuda Tecnica

- Alinear consumos de frontend para usar contratos unificados de error.
- Completar capa `domain/` cuando se migren reglas de negocio de plazoletas.
