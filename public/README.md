# public

## Owner tecnico

- Owner primario: equipo-frontend-platform
- Owner de soporte: equipo-arquitectura

## Proposito

Almacena assets publicos consumidos por la aplicacion en runtime:

- imagenes y recursos estaticos
- favicones
- archivos publicos requeridos por UX

## Limites explicitos

- No almacenar archivos backup/deprecated/old/bak.
- No incluir archivos temporales de desarrollo.
- Todo asset debe tener uso real en runtime o documentarse para eliminacion.

## Politica de legacy

- Si un asset queda sin uso, debe verificarse su consumo antes de eliminar.
- Mantener solo recursos vigentes para produccion.

## Estado final actividad 11

- Carpeta con owner y limites definidos.
- Sin artefactos legacy activos por nombre en el alcance auditado.
