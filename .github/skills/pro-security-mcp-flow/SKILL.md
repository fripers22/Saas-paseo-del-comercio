---
name: pro-security-mcp-flow
description: "Use when the task impacts API routes, auth, communications, input validation, secrets, or abuse vectors. Provides a strict security MCP flow: endpoint validation, protocol checks, SQL injection review, brute-force analysis, and hardening decisions."
---

# Pro Security MCP Flow

## Para que se usa
- Auditar seguridad tecnica antes de implementar cambios.
- Detectar fallos explotables en APIs, auth y validaciones.

## Por que es importante
- Evita exponer endpoints vulnerables en produccion.
- Reduce riesgo de inyeccion, abuso y fugas de informacion sensible.

## Cuando se debe aplicar
- Cambios en endpoints, auth, middleware, uploads, inputs o secretos.
- Cambios que alteran comunicacion cliente-servidor o proveedores externos.

## Cuando no se debe aplicar
- Cambios puramente visuales sin flujo API.

## Como se debe aplicar
1. Inventariar superficies de entrada y trust boundaries.
2. Validar endpoint por endpoint: metodo, authn/authz, validacion de input, errores.
3. Revisar protocolos y cabeceras de seguridad.
4. Revisar vectores de inyeccion y brute-force.
5. Ejecutar controles disponibles:
   - npm run arch:semgrep
   - node scripts/qa/smoke-endpoints-real-auth.mjs
6. Clasificar hallazgos por severidad.
7. Bloquear implementacion si hay riesgo critico/alto no mitigado.

## Que se debe evitar
- Exponer detalles internos en respuestas.
- Validaciones parciales o inconsistentes.
- Asumir seguridad por defecto sin prueba.

## Checklist minimo
- Endpoints y metodos validados.
- Authn/Authz validadas.
- Input validation validada.
- Riesgo de inyeccion evaluado.
- Riesgo de abuso/brute-force evaluado.
- Evidencia de escaneo almacenada.

## Formato de salida
- Hallazgos por severidad.
- Vector, impacto, evidencia.
- Remediacion accionable.
- Riesgo residual.
