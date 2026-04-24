---
name: Ejecutar Sprint Quirurgico
description: "Ejecuta un sprint completo con implementacion, tests, limpieza de logica muerta, compatibilidad backward y evidencia estandar"
argument-hint: "taskPath=.github/tasks/TAREA-XXX.md sprintId='Sprint N' scope='rutas'"
agent: "implementacion-sprints"
---
Ejecuta el sprint indicado con modo implementacion completa.

Parametros de entrada:
- taskPath: {{input}}

Instrucciones obligatorias:
- Usa closureMode=implement.
- Usa qualityLevel=strict, rollbackMode=repair-or-revert y flowStateMode=persistent.
- No cierres el sprint sin evidencia estandar en la tarea fuente.
- Si falla validacion por lote, repara o revierte antes de continuar.
- Aplica politica backward cuando convivan campos legacy y nuevos.
