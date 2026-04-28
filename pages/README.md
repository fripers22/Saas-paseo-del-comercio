# pages/

## Proposito

Esta carpeta contiene las rutas de Next.js del proyecto.

## Responsabilidades

- Definir paginas de entrada y composicion por ruta.
- Exponer API routes delgadas en `pages/api/**`.
- Mantener compatibilidad de routing durante la migracion por features.

## Limites explicitos

- `pages/api/**` no debe contener reglas de negocio ni queries directas.
- Las vistas no deben consultar Supabase directo.
- No introducir estructuras paralelas fuera de `src/features/**` sin plan de migracion.

## Deuda tecnica pendiente

- Reducir endpoints legacy restantes que aun delegan a implementaciones transicionales.
- Completar migracion de paginas antiguas hacia capas `view` + `viewmodel` por feature.
