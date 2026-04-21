# scripts

## Owner tecnico

- Owner primario: equipo-plataforma
- Owner de soporte: equipo-arquitectura

## Proposito

Contiene scripts operativos y de calidad para:

- diagnostico
- mantenimiento
- validaciones de arquitectura
- verificacion de integraciones
- utilidades de migracion controlada

## Limites explicitos

- No importar capas de UI para logica de runtime.
- No ejecutar scripts desde runtime web del usuario final.
- Todo script debe tener objetivo claro y nombre descriptivo.
- Scripts de validacion deben usar salidas reproducibles.

## Politica de legacy

- No se permiten archivos backup/deprecated/old/bak activos.
- Scripts obsoletos deben archivarse en docs o eliminarse tras validar no uso.

## Estado final actividad 11

- Carpeta con owner y limites definidos.
- Sin artefactos legacy activos por nombre en el alcance auditado.
