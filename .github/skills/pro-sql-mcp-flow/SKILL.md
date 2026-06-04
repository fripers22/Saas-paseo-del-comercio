---
name: pro-sql-mcp-flow
description: "Use when database access, repository logic, joins, filtering, or query shaping may be affected. Provides a strict SQL MCP flow for query safety, efficiency, and maintainability."
---

# Pro SQL MCP Flow

## Para que se usa
- Auditar seguridad y eficiencia de consultas.
- Detectar riesgos de inyeccion y cuellos de botella de query.

## Por que es importante
- Mejora rendimiento y estabilidad.
- Reduce costo de consultas y riesgo de abuso de datos.

## Cuando se debe aplicar
- Cambios en modelos, repositorios, endpoints de datos o reportes.
- Cambios que impliquen joins, filtros o agregaciones.

## Cuando no se debe aplicar
- Cambios puramente visuales sin lectura/escritura de datos.

## Como se debe aplicar
1. Identificar rutas de datos afectadas.
2. Revisar patrones de query:
   - wildcard select
   - joins no optimizados
   - filtros dinamicos riesgosos
   - SQL dinamico vulnerable
3. Ejecutar auditoria:
   - npm run qa:sql-audit
4. Clasificar impacto:
   - Seguridad (inyeccion/escape)
   - Performance (sobrelectura, joins pesados)
   - Mantenibilidad (queries fragiles)
5. Bloquear implementacion si hay hallazgos criticos/altos no mitigados.

## Que se debe evitar
- Construir SQL por concatenacion insegura.
- Consultas con sobrelectura sin necesidad.
- Joins sin estrategia clara.

## Checklist minimo
- Auditoria ejecutada.
- Hallazgos clasificados por severidad.
- Recomendacion por hallazgo.
- Verificacion posterior a correccion.

## Evidencia obligatoria
- Reporte bajo artifacts/sql-audit.
- Lista de hallazgos y mitigaciones aplicadas.
- Estado final de riesgo residual.
