# Reporte De Pendientes Tecnicos

Fecha UTC: 2026-05-07
Tarea: TAREA-SEC-03
Fuente: analisis de codigo runtime y comandos ejecutados en el repo (sin basarse en comentarios/documentacion)

## Veredicto actual

TAREA-SEC-03 NO esta al 100% implementada.

## Resultado por ID (estado real)

### IDs cerrados por implementacion real

1. V-DEP-25..V-DEP-29: cerradas en este bloque (no hay moderadas activas de next/yaml en audit actual).
2. V-ARC-05: debug bloqueado por entorno/flag/auth en proxy.
3. V-ARC-06: proxy de imagenes sin wildcard CORS.
4. V-SEC-02: CSP global activa.
5. V-SEC-03: rate limiting implementado en 4 endpoints criticos.
6. V-SEC-05: sin coincidencias de eval( en docs revisadas.

### IDs pendientes por corregir en codigo

1. V-ARC-01 (error.stack en respuestas/logica API): PENDIENTE.
2. V-ARC-02 (createClient en handlers): PENDIENTE.
3. V-ARC-03 (uso directo de SUPABASE_SERVICE_ROLE_KEY): PENDIENTE.
4. V-ARC-04 (.from( directo en handlers): PENDIENTE.
5. V-ARC-07 (auth deny-by-default real en proxy): PENDIENTE PARCIAL.

## Hallazgos tecnicos concretos (runtime)

### 1) Fugas de stack y detalles internos (V-ARC-01)

Conteo encontrado en handlers reales: 10 ocurrencias.

Ejemplos:
1. [src/features/legacy-api/infrastructure/repositories/pages-api/admin/productos.js](src/features/legacy-api/infrastructure/repositories/pages-api/admin/productos.js#L320)
2. [src/features/legacy-api/infrastructure/repositories/pages-api/debug/simular-dashboard.js](src/features/legacy-api/infrastructure/repositories/pages-api/debug/simular-dashboard.js#L95)

### 2) createClient en handlers (V-ARC-02)

Conteo encontrado en handlers reales: 4 ocurrencias.

Archivos:
1. [src/features/legacy-api/infrastructure/repositories/pages-api/stats-kpis.js](src/features/legacy-api/infrastructure/repositories/pages-api/stats-kpis.js#L9)
2. [src/features/legacy-api/infrastructure/repositories/pages-api/admin/productos.js](src/features/legacy-api/infrastructure/repositories/pages-api/admin/productos.js#L16)
3. [src/features/legacy-api/infrastructure/repositories/pages-api/cardsproductos/index.js](src/features/legacy-api/infrastructure/repositories/pages-api/cardsproductos/index.js#L18)
4. [src/features/legacy-api/infrastructure/repositories/pages-api/lib/getUsuarioByClerkId.js](src/features/legacy-api/infrastructure/repositories/pages-api/lib/getUsuarioByClerkId.js#L4)

### 3) Uso directo de SUPABASE_SERVICE_ROLE_KEY (V-ARC-03)

Conteo encontrado en handlers reales: 3 ocurrencias.

Archivos:
1. [src/features/legacy-api/infrastructure/repositories/pages-api/admin/productos.js](src/features/legacy-api/infrastructure/repositories/pages-api/admin/productos.js#L18)
2. [src/features/legacy-api/infrastructure/repositories/pages-api/cardsproductos/index.js](src/features/legacy-api/infrastructure/repositories/pages-api/cardsproductos/index.js#L20)
3. [src/features/legacy-api/infrastructure/repositories/pages-api/lib/getUsuarioByClerkId.js](src/features/legacy-api/infrastructure/repositories/pages-api/lib/getUsuarioByClerkId.js#L6)

### 4) Queries directas .from( en handlers (V-ARC-04)

Conteo encontrado en handlers reales: 38 ocurrencias.

Muestras representativas:
1. [src/features/legacy-api/infrastructure/repositories/pages-api/admin/productos.js](src/features/legacy-api/infrastructure/repositories/pages-api/admin/productos.js#L151)
2. [src/features/legacy-api/infrastructure/repositories/pages-api/estadisticas/kpis.js](src/features/legacy-api/infrastructure/repositories/pages-api/estadisticas/kpis.js#L130)
3. [src/features/legacy-api/infrastructure/repositories/pages-api/lib/getUsuarioByClerkId.js](src/features/legacy-api/infrastructure/repositories/pages-api/lib/getUsuarioByClerkId.js#L20)

### 5) Auth por defecto permisiva en proxy (V-ARC-07)

Hallazgo:
1. El flujo deja paso por defecto para rutas no listadas (fallback publico).
2. Esto impide afirmar deny-by-default real para APIs sensibles.

Referencia:
1. [proxy.ts](proxy.ts#L138)

### 6) Dependencias de produccion fuera de TAREA-SEC-03 (riesgo residual global)

Resultado actual de audit prod:
1. critical: 0
2. high: 4

Nota:
1. Estas 4 high son de Clerk y no corresponden al bloque V-DEP-25..29 de SEC-03, pero afectan el cierre global de seguridad del sistema.

## Lo que si esta implementado

1. CSP activa en [next.config.js](next.config.js#L194)
2. Bloqueo debug por entorno/flag/auth en [proxy.ts](proxy.ts#L106)
3. CORS con allowlist en [src/features/legacy-api/infrastructure/repositories/pages-api/images/proxy.js](src/features/legacy-api/infrastructure/repositories/pages-api/images/proxy.js#L10)
4. Rate limiting aplicado en:
1. [pages/api/usuarios/sync.js](pages/api/usuarios/sync.js#L17)
2. [pages/api/search/index.js](pages/api/search/index.js#L13)
3. [src/features/legacy-api/infrastructure/repositories/pages-api/upload/image.js](src/features/legacy-api/infrastructure/repositories/pages-api/upload/image.js#L58)
4. [src/features/legacy-api/infrastructure/repositories/pages-api/upload/producto-imagen.js](src/features/legacy-api/infrastructure/repositories/pages-api/upload/producto-imagen.js#L33)

## Trabajo real que falta para cerrar TAREA-SEC-03

1. Eliminar las 10 exposiciones de error.stack/details en handlers reales.
2. Sacar createClient de los 4 handlers detectados y mover a capa permitida.
3. Eliminar uso directo de SUPABASE_SERVICE_ROLE_KEY en los 3 archivos detectados.
4. Refactorizar los handlers con .from( directo (38 ocurrencias) a flujo thin-controller + use-case + repository.
5. Cambiar proxy a deny-by-default real para APIs sensibles (eliminar fallback publico para rutas no permitidas).

## Estado final de esta revision

1. Estado recomendado: INCOMPLETA.
2. Cierre estimado del bloque tecnico: 10/15 implementado, 5/15 pendiente (V-ARC-01, V-ARC-02, V-ARC-03, V-ARC-04, V-ARC-07).
