# backend/supabase/repositories

## Proposito

Concentrar acceso a datos de Supabase para servicios backend legacy que aun requieren compatibilidad.

## Responsabilidades

- Ejecutar queries y RPCs de Supabase desde una capa de repositorio explicita.
- Exponer funciones reutilizables para `backend/supabase/services/**` y modelos legacy envueltos.
- Mantener contratos existentes sin volver a introducir queries en capas superiores.

## Dependencias

- Entrada: llamadas desde `backend/supabase/services/**` y wrappers de modelos.
- Salida: datos normalizados para servicios backend y APIs consumidoras.
- Cliente permitido: `backend/supabase/config/supabase.client.config.js`.

## Limites explicitos

- No mezclar logica de presentacion ni HTTP en esta carpeta.
- No importar React, hooks ni componentes.
- No exponer secretos en logs o respuestas.

## Deuda tecnica pendiente

- Dividir repositorios grandes por agregado para quedar bajo limites de tamano.
- Migrar progresivamente servicios legacy a features de `src/features/**` cuando aplique.
