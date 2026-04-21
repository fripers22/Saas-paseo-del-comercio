---
name: refactor-api-route
description: Guía interactiva para refactorizar una API route específica. Lee el archivo actual, identifica las capas, y crea el repositorio + use-case + thin controller equivalente.
argument-hint: "[ruta del archivo pages/api/... a refactorizar]"
---

Refactoriza la API route `{{API_ROUTE_PATH}}` siguiendo Clean Architecture.

## Instrucciones para el agente

### Fase 1: Análisis (LEER ANTES DE MODIFICAR)

1. Leer el archivo `{{API_ROUTE_PATH}}` completo.
2. Identificar y anotar:
   - **Feature al que pertenece** (tienda, producto, organización, etc.)
   - **Tabla(s) de Supabase** que se consultan
   - **Método HTTP** que acepta (GET, POST, PUT, DELETE)
   - **Transformaciones** que hace sobre los datos
   - **Validaciones de entrada** que hace
   - **Número de líneas reales** de código

3. Verificar si el feature correspondiente ya tiene:
   - `src/features/<nombre>/infrastructure/repositories/<nombre>.repository.js`
   - `src/features/<nombre>/application/use-cases/`

### Fase 2: Crear repositorio

Crear o actualizar `src/features/<nombre>/infrastructure/repositories/<nombre>.repository.js` con:
- Las queries que estaban en la API route
- Solo acceso a datos, sin lógica de negocio
- Importar el cliente desde `backend/supabase/config/client.js`

### Fase 3: Crear use-case

Crear `src/features/<nombre>/application/use-cases/<accion>.use-case.js` con:
- Las transformaciones y validaciones de negocio que estaban en la API route
- Import del repositorio creado en Fase 2
- Sin código HTTP (sin req, res, status codes)

### Fase 4: Reescribir la API route

Reescribir `{{API_ROUTE_PATH}}` como thin controller:
- Solo validar entrada (query params, body)
- Llamar al use-case de Fase 3
- Retornar respuesta HTTP

### Fase 5: Validar

- Verificar que ningún archivo externo importaba lógica específica del handler
- Verificar que la funcionalidad es equivalente (misma respuesta, mismos filtros)
- Reportar: archivos creados, archivos modificados, líneas eliminadas del handler

### Resultado esperado

La API route de `{{API_ROUTE_PATH}}` debe quedar con MENOS de 40 líneas de código real.
