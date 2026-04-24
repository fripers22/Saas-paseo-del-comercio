---
name: Cerrar Sprint Con Evidencia
description: "Cierra un sprint con checklist actualizado, evidencia estandar y resumen de validaciones ejecutadas"
argument-hint: "taskPath=.github/tasks/TAREA-XXX.md sprintId='Sprint N'"
agent: "implementacion-sprints"
---
Cierra formalmente el sprint indicado en la tarea fuente.

Parametros de entrada:
- taskPath: {{input}}

Instrucciones obligatorias:
- Solo marcar check si estado final es PASSED.
- Registrar bloque de evidencia estandar completo.
- Incluir validaciones ejecutadas, limpieza de logica muerta y estado de flujo persistido.
- Si hay pendientes o bloqueos, dejar estado FAILED sin check y con nextAction claro.
