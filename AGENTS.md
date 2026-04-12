# AGENTS.md — Puente De Compatibilidad

Este archivo permanece en la raiz para compatibilidad con herramientas que buscan `AGENTS.md` en el nivel superior.

La version canonica y organizada de esta guia ahora vive en:

- `.github/agents/AGENTS.md`

Contexto arquitectonico obligatorio del proyecto (lectura previa):

- `.github/project-context/architecture-current-state.md`
- `.github/project-context/architecture-path-inventory.md`
- `.github/project-context/architecture-full-audit.md`
- `.github/project-context/architecture-critical-backlog.md`

Contrato de cierre arquitectonico al 100%:

- `.github/expected-result/architecture-final-expected-result.md`

Si haces cambios en reglas de agentes, tareas o criterios de cierre:

1. Edita primero `.github/agents/AGENTS.md`.
2. Mantén consistencia con `.github/agents/refactorizacion-arquitectura.agent.md`.
3. Verifica referencias en `.github/tasks/TAREA-01-completar-features-mvvm.md`.
4. Verifica referencias en `.github/tasks/TAREA-02-refactorizar-api-routes.md`.
5. Verifica referencias en `.github/tasks/TAREA-03-consolidar-capa-datos.md`.

