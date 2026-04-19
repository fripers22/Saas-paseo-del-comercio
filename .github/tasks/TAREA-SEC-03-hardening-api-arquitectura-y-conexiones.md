# TAREA-SEC-03: Hardening API, Arquitectura Y Conexiones (Bloque C)

Asignada a: Squad Seguridad C
Ventana: Paralelo (Sprint Seguridad)
Regla de inicio: Puede iniciar en paralelo con TAREA-SEC-01 y TAREA-SEC-02
Agente: seguridad-integral
Skills obligatorias: api-route-refactoring, dead-code-detector, feature-module-creator, naming-conventions, service-layer-extraction, solid-principles-checker, task-completion-validator
Rama sugerida: security/tarea-sec-03-api-connections-hardening

---

## Objetivo real de esta tarea

Cerrar 12/38 vulnerabilidades del inventario global:

1. 5 advisories moderadas de `next`/`yaml`.
2. 7 vulnerabilidades estructurales críticas de API, arquitectura y conexiones.

Backlog fuente obligatorio:

- .github/project-context/security-exhaustive-scan-2026-04-18.md

IDs asignados a esta tarea (12):

- V-DEP-25
- V-DEP-26
- V-DEP-27
- V-DEP-28
- V-DEP-29
- V-ARC-01
- V-ARC-02
- V-ARC-03
- V-ARC-04
- V-ARC-05
- V-ARC-06
- V-ARC-07

---

## Carga exacta de trabajo

Esta tarea tiene exactamente 12 actividades obligatorias.
Si una actividad no se completa, la tarea queda incompleta.

---

## Sprint plan detallado

### Sprint 1 - Actividades 1 a 6

#### Actividad 1: Remediar advisories moderadas de `next`/`yaml`
Problema actual:
- `next` y `yaml` mantienen advisories abiertos (V-DEP-25..29).
Solucion exacta:
- Actualizar versiones seguras compatibles y validar build.
Hecho cuando:
- V-DEP-25..29 RESUELTAS.

#### Actividad 2: Eliminar `error.stack` en respuestas API
Problema actual:
- Fuga de detalles internos (V-ARC-01).
Solucion exacta:
- Reemplazar respuestas con mensajes seguros y logs controlados.
Hecho cuando:
- 0 ocurrencias de `error.stack` en responses del alcance intervenido.

#### Actividad 3: Eliminar `createClient` en handlers
Problema actual:
- Cliente Supabase instanciado fuera de capa permitida (V-ARC-02).
Solucion exacta:
- Centralizar cliente y mover acceso a repositories.
Hecho cuando:
- 0 `createClient(` en handlers intervenidos.

#### Actividad 4: Encapsular `SUPABASE_SERVICE_ROLE_KEY`
Problema actual:
- Uso directo de service role en endpoints (V-ARC-03).
Solucion exacta:
- Encapsular uso en infraestructura backend/repositories y minimizar privilegios.
Hecho cuando:
- 0 exposición directa de `SUPABASE_SERVICE_ROLE_KEY` en handlers intervenidos.

#### Actividad 5: Convertir handlers con `.from(` a thin controllers
Problema actual:
- Queries en controller y lógica mezclada (V-ARC-04).
Solucion exacta:
- Extraer a `application/use-cases` + `infrastructure/repositories`.
Hecho cuando:
- 0 `.from(` en handlers intervenidos.

#### Actividad 6: Blindar endpoints debug
Problema actual:
- Endpoints debug expuestos en runtime (V-ARC-05).
Solucion exacta:
- Bloquear por entorno + auth + feature flag; retirar exposición pública.
Hecho cuando:
- Debug queda inaccesible en producción y bajo control en desarrollo.

### Sprint 2 - Actividades 7 a 12

#### Actividad 7: Endurecer CORS y proxy de imágenes
Problema actual:
- CORS wildcard en proxy (`Access-Control-Allow-Origin: *`) (V-ARC-06).
Solucion exacta:
- Implementar allowlist de orígenes y validación estricta de host/ruta.
Hecho cuando:
- Sin wildcard en producción y con política explícita por entorno.

#### Actividad 8: Reforzar política de auth en `proxy.ts`
Problema actual:
- Ruta por defecto permisiva y matcher amplio (V-ARC-07).
Solucion exacta:
- Cambiar estrategia a deny-by-default en APIs sensibles y whitelists explícitas.
Hecho cuando:
- Endpoints sensibles requieren autenticación/autorización verificable.

#### Actividad 9: Validación de input obligatoria en APIs críticas
Problema actual:
- Riesgo de procesamiento sin validación estricta.
Solucion exacta:
- Aplicar validaciones de parámetros/body antes de procesar.
Hecho cuando:
- Endpoints críticos rechazan entradas inválidas con 400/422.

#### Actividad 10: No-regresión CRUD
Problema actual:
- Refactor de seguridad puede romper operaciones de negocio.
Solucion exacta:
- Smoke tests CRUD en tiendas, productos, organizaciones, plazoletas, usuarios.
Hecho cuando:
- CRUD funcional sin degradación.

#### Actividad 11: Evidencia de cierre por ID
Problema actual:
- Falta trazabilidad fix -> vulnerabilidad.
Solucion exacta:
- Documentar cada ID del bloque C con evidencia de cierre.
Hecho cuando:
- 12/12 IDs del bloque C con evidencia verificable.

#### Actividad 12: Gate final de tarea
Problema actual:
- Riesgo de cierre parcial.
Solucion exacta:
- Ejecutar validación final (audit + búsquedas de patrones) y bloquear si queda 1 hallazgo.
Hecho cuando:
- 12/12 RESUELTAS, 0 excepciones.

---

## Bloques de cierre 100% para esta tarea

### Bloque 1: Cobertura total

- IDs asignados resueltos: 12/12.
- Vulnerabilidades estructurales del bloque C pendientes: 0.

### Bloque 2: Meta numerica

- `error.stack` en responses (alcance intervenido): 0.
- `createClient(` en handlers intervenidos: 0.
- `.from(` en handlers intervenidos: 0.
- Endpoints debug públicos en producción: 0.
- Wildcard CORS en producción: 0.

### Bloque 3: Verificacion funcional minima

1. CRUD usuarios.
2. CRUD tiendas.
3. CRUD productos.
4. CRUD organizaciones/plazoletas.

### Bloque 4: Excepciones abiertas

- Excepciones abiertas permitidas al cierre de TAREA-SEC-03: 0.

### Bloque 5: Regla anti-rotura CRUD

- Está prohibido mergear cualquier cambio de esta tarea si rompe contratos funcionales o procesos CRUD existentes.
