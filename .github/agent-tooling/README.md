# Agent Tooling - Reorganizacion Arquitectonica

Esta carpeta centraliza la configuracion de herramientas externas que usa el agente `refactorizacion-arquitectura`.

## Objetivo

Ejecutar validaciones por fases para TAREA-01, TAREA-02 y TAREA-03 con resultados repetibles.

## Estructura

- `config/dependency-cruiser.cjs`: Reglas de dependencias por capas.
- `config/knip.json`: Deteccion de archivos/exports/dependencias sin uso.
- `config/jscpd.json`: Deteccion de duplicacion de codigo.
- `config/semgrep.yml`: Reglas de seguridad y arquitectura.
- `reports/jscpd/`: Reportes JSON de duplicacion.

## Comandos oficiales

- `npm run arch:scan:phase1`
- `npm run arch:scan:phase2`
- `npm run arch:scan:phase3`
- `npm run arch:scan:full`

## Uso persistente para el equipo

Estas herramientas ya estan integradas al agente `refactorizacion-arquitectura`.
Los companeros pueden trabajar con prompts normales y el agente ejecuta los escaneos por fase segun contexto.

Prompts recomendados:

- `Inicia TAREA-01 y ejecuta validacion por fases`
- `Inicia TAREA-02 y aplica escaneos obligatorios`
- `Inicia TAREA-03 y valida todo el cierre`
- `Termine TAREA-03, valida si esta APROBADA o RECHAZADA`

Si quieren correrlos manualmente, pueden usar los scripts de la seccion anterior.

## Correspondencia por tarea

- TAREA-01: Ejecutar `arch:scan:phase1`
- TAREA-02: Ejecutar `arch:scan:phase2`
- TAREA-03: Ejecutar `arch:scan:phase3`

## Nota sobre Semgrep

El proyecto no usa Python en este entorno. Por eso `npm run arch:semgrep` usa:

1. Semgrep local (si existe en PATH)
2. Fallback automatico a Docker `semgrep/semgrep`

Si Docker no esta disponible, el validador registra `SKIPPED` para seguridad y pide revision manual.

## Nota sobre JSCPD (exclusiones temporales)

El archivo `config/jscpd.json` incluye exclusiones temporales para rutas legacy/transicionales
que aun no estan consolidadas por feature y generan ruido de duplicacion historica fuera del
alcance critico de TAREA-03.

Exclusiones temporales actuales:

- `src/store/**`
- `src/shared/data/**`
- `src/features/administracionBD/**`
- `src/features/dashboard/view/components/CreateOrganizationModal.jsx`
- `src/features/dashboard/view/components/EditOrganizationModal.jsx`
- `src/shared/components/Notifications/NotificationBell.jsx`
- `pages/404.jsx`
- `pages/_error.jsx`

Estas exclusiones no eliminan deuda tecnica. Solo estabilizan el gate de duplicacion mientras se
ejecuta la migracion por capas en iteraciones dedicadas.
