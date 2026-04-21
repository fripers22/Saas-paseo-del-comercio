# backend/node-cache/repositories

## Proposito

Centralizar queries de soporte para scripts de cache en una capa de repositorios backend.

## Responsabilidades

- Proveer acceso de lectura a datos usados por scripts de verificacion y medicion de cache.
- Evitar queries directas en `backend/scripts/node-cache/**`.

## Dependencias

- Entrada: scripts de cache en `backend/scripts/node-cache/**`.
- Salida: colecciones de datos listas para diagnostico y pruebas operativas.
- Cliente permitido: `backend/supabase/config/supabase.client.config.js`.

## Limites explicitos

- No incluir logica de negocio de dominio en esta carpeta.
- No incluir handlers HTTP ni codigo de UI.
- Mantener funciones pequenas y orientadas a intencion de consulta.

## Deuda tecnica pendiente

- Revisar si estos repositorios deben migrarse a features backend dedicadas.
- Completar cobertura de scripts restantes que aun consulten datos fuera de repositorios.
