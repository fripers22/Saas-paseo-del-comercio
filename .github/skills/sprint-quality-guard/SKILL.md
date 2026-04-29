---
name: sprint-quality-guard
description: 'Guardia de calidad para ejecucion de sprints: enforce SOLID, validaciones por lote, evidencia obligatoria y tope maximo de 350 lineas por archivo intervenido con modularizacion prioritaria.'
argument-hint: 'taskPath=.github/tasks/TAREA-XXX.md sprintId="Sprint N" scope="..."'
user-invocable: true
disable-model-invocation: false
---

# Sprint Quality Guard

## Cuando usar

- En implementacion de sprints con riesgo de crecimiento descontrolado de archivos.
- En revalidaciones de sprints ya marcados.
- En cierres con evidencia estricta y control de deuda tecnica.

## Reglas obligatorias

1. Ningun archivo intervenido puede cerrar el sprint por encima de 350 lineas.
2. Si el archivo excede el limite, modularizar antes de continuar o cerrar.
3. Validar despues de cada lote; no abrir lote nuevo sobre estado roto.
4. Cierre solo con evidencia trazable en la tarea fuente.

## Checklist operativo

### Pre-flight

1. Leer tarea y sprint objetivo.
2. Levantar inventario de archivos en scope.
3. Medir lineas iniciales por archivo.
4. Si hay archivos > 350 lineas, crear plan de modularizacion prioritaria.

### Post-lote

1. Ejecutar validacion rapida del lote.
2. Limpiar residuos del lote (codigo muerto/imports sin uso/ramas obsoletas).
3. Revalidar inmediatamente.
4. Persistir estado del flujo del sprint.

### Pre-cierre

1. Ejecutar pruebas del alcance.
2. Recontar lineas por archivo intervenido.
3. Bloquear cierre si algun archivo queda > 350 lineas.
4. Registrar evidencia completa.

## Formato de auditoria de lineas (requerido)

- Archivo: ruta
- Lineas antes: N
- Lineas despues: N
- Cumple maximo 350: si/no
- Accion tomada: ninguna/modularizacion/extraccion
- Resultado de validacion: ok/fail

## Resultado esperado

- Sprint estable, probado y sin regresiones en el alcance.
- Estructura modular mantenible.
- Evidencia clara y reusable para seguimiento.
