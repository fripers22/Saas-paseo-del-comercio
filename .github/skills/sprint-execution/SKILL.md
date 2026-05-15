---
name: sprint-execution
description: 'Ejecucion quirurgica de sprints con cierre por evidencia, rollback por lote, validacion de tests, compatibilidad backward y limpieza de logica legacy. Usar para implementar o revalidar sprints en tareas de .github/tasks.'
argument-hint: 'taskPath=.github/tasks/TAREA-XXX.md sprintId="Sprint N" scope="..." closureMode=implement|revalidate'
user-invocable: true
disable-model-invocation: false
---

# Sprint Execution Skill

## Cuando usar

- Cuando se va a ejecutar un sprint completo de una tarea tecnica.
- Cuando se necesita revalidar un sprint marcado y confirmar cierre real.
- Cuando hay convivencia de datos legacy y nuevos durante una migracion.

## Procedimiento

1. Cargar la tarea fuente y ubicar el sprint objetivo.
2. Desglosar el sprint en lotes pequenos y validar despues de cada lote.
3. Si falla una validacion, aplicar repair-or-revert antes de continuar.
4. Detectar y eliminar logica muerta dentro del alcance tocado.
5. Ejecutar pruebas o checks del alcance y registrar resultado.
6. Actualizar la tarea con check solo si el sprint queda en PASSED.
7. Escribir evidencia usando el formato estandar del agente.

## Gates minimos

- Gate de validacion por lote: no se permite abrir lote nuevo sobre estado roto.
- Gate de compatibilidad backward: lectura legacy activa hasta migrar todos los consumers del scope.
- Gate de cierre: evidencia estandar + pruebas ejecutadas + limpieza completada.

## Resultado esperado

- Sprint cerrado con evidencia trazable, sin logica legacy innecesaria y sin regresiones en el alcance intervenido.
