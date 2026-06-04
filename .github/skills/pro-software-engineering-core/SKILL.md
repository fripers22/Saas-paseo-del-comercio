---
name: pro-software-engineering-core
description: "Use when a task requires strict professional software engineering execution with architecture-first analysis, SOLID, separation of concerns, layered design, risk precheck, and evidence-based closure."
---

# Pro Software Engineering Core

## Para que se usa
- Definir el metodo obligatorio de ejecucion profesional antes de cualquier implementacion.
- Evitar cambios improvisados que rompan arquitectura, seguridad o mantenibilidad.

## Por que es importante
- Reducir deuda tecnica y regresiones.
- Asegurar coherencia de responsabilidades por capa.
- Garantizar decisiones auditables con evidencia.

## Cuando se debe aplicar
- Siempre que se toque codigo de negocio, UI, API, servicios, repositorios o integraciones.
- Siempre que haya potencial impacto en flujos existentes.

## Cuando no se debe aplicar
- Cambios triviales de texto sin impacto tecnico.
- Tareas exclusivamente informativas sin modificacion de codigo.

## Como se debe aplicar (flujo obligatorio)
1. Entender objetivo funcional y contexto tecnico.
2. Mapear impacto: flujo, vista, componente, endpoint, capa de datos.
3. Detectar riesgos arquitectonicos y de seguridad existentes.
4. Seleccionar skills y MCP flow requeridos por contexto.
5. Reportar bloqueos criticos/altos antes de implementar.
6. Implementar de forma minima y compatible.
7. Validar con pruebas/reportes.
8. Cerrar con evidencia y riesgos residuales.

## Que se debe evitar
- Implementar sin diagnostico previo.
- Mezclar responsabilidades entre capas.
- Resolver sintomas sin atacar causa raiz.
- Declarar cierre sin evidencia verificable.

## Senales de riesgo
- Archivos con logica de negocio + acceso a datos + capa HTTP en el mismo modulo.
- Componentes de UI con fetch/queries complejas sin viewmodel.
- Acoplamiento fuerte entre modulos no relacionados.

## Checklist minimo
- Analisis previo ejecutado.
- Arquitectura y responsabilidades respetadas.
- Riesgos criticos/altos evaluados.
- Validacion ejecutada.
- Evidencia generada.

## Evidencia obligatoria de cierre
- Resumen de riesgos detectados y mitigados.
- Decisiones tecnicas tomadas.
- Rutas de artefactos, pruebas o reportes.
- Estado final: cerrado o bloqueado con causa.
