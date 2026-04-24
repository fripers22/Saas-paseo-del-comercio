---
name: Revalidar Sprint Marcado
description: "Revalida un sprint que ya tiene check y confirma si realmente esta cerrado al 100 por ciento"
argument-hint: "taskPath=.github/tasks/TAREA-XXX.md sprintId='Sprint N' scope='rutas'"
agent: "implementacion-sprints"
---
Revalida el sprint indicado.

Parametros de entrada:
- taskPath: {{input}}

Instrucciones obligatorias:
- Usa closureMode=revalidate.
- Confirma tests/checks y gates de compatibilidad backward.
- Si el sprint no esta al 100 por ciento, corrige estado en la tarea (no mantener check incorrecto).
- Actualiza evidencia estandar con estado PASSED o FAILED.
