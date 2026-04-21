# Escaneo Exhaustivo De Seguridad (2026-04-18)

Fecha: 2026-04-18T00:00:00Z
Repositorio: Paseo del Comercio

## Alcance del escaneo

1. Dependencias NPM (full y prod): `npm audit --json`, `npm audit --omit=dev --json`.
2. Arquitectura y seguridad de API: `error.stack`, `createClient`, `SUPABASE_SERVICE_ROLE_KEY`, `.from(`.
3. Configuración de acceso/auth y conexiones: `proxy.ts`, endpoints `pages/api/debug/**`, `pages/api/images/proxy.js`.
4. Reglas arquitectónicas del proyecto y backlog crítico vigente.
5. Seguridad de configuración e infraestructura: archivos `.env`, CSP, rate limiting, Docker hardening.
6. Validación de entrada y logging en producción.

## Resultado ejecutivo

1. Vulnerabilidades de dependencias (full): 15 (critical: 5, high: 8, moderate: 2).
2. Vulnerabilidades de dependencias (prod): 6 (critical: 4, high: 1, moderate: 1).
3. GHSAs únicos identificados en full: 31.
4. Riesgos estructurales críticos de arquitectura/conexiones identificados: 7.
5. Riesgos de configuración e infraestructura identificados: 7.
6. Inventario total para remediación: 45 vulnerabilidades (31 + 7 + 7).

## Evidencia técnica principal

### Arquitectura y API
- `error.stack` en API: 44 coincidencias en `pages/api/**`.
- `createClient(` dentro de handlers API: 20 coincidencias.
- Uso de `SUPABASE_SERVICE_ROLE_KEY` en `pages/api/**`: 21 coincidencias.
- Queries `.from(` directas en `pages/api/**`: 209 coincidencias.
- Endpoints de debug expuestos: 17 (`pages/api/debug/**` + `pages/api/debug-tiendas.js`).
- CORS wildcard en API: 8 coincidencias de `Access-Control-Allow-Origin` con `*` en `pages/api/**`.

### Configuración e infraestructura
- Archivos `.env` con secretos reales: 3 archivos (`.env`, `.env.local`, `backend/.env.local`).
- Ausencia de Content Security Policy global en `next.config.js`.
- Sin implementación de rate limiting en endpoints API.
- Logging con `console.log`: 100+ coincidencias en backend y features.
- Uso de `eval()` en documentación: 2 coincidencias en `docs/frontend/debug/**`.
- Docker sin hardening completo: faltan health checks, read-only filesystem, capabilities drop.
- Validación de input sin esquema centralizado en API routes.

## Vulnerabilidades inventariadas (45)

### Dependencias (31)

| ID | Tipo | Severidad | Paquetes asociados |
|---|---|---|---|
| V-DEP-01 | GHSA-vqx2-fgx2-5wq9 | critical | @clerk/nextjs, @clerk/shared |
| V-DEP-02 | GHSA-5rq4-664w-9x2c | critical | basic-ftp |
| V-DEP-03 | GHSA-m7jm-9gc2-mpf2 | critical | fast-xml-parser |
| V-DEP-04 | GHSA-6v7q-wjvx-w8wg | high | basic-ftp |
| V-DEP-05 | GHSA-rp42-5vxx-qpwr | high | basic-ftp |
| V-DEP-06 | GHSA-jmr7-xgp7-cmfj | high | fast-xml-parser |
| V-DEP-07 | GHSA-8gc5-j5rx-235r | high | fast-xml-parser |
| V-DEP-08 | GHSA-25h7-pfq9-p65f | high | flatted |
| V-DEP-09 | GHSA-rf6f-7fwh-wjgh | high | flatted |
| V-DEP-10 | GHSA-w4gp-fjgq-3q4g | high | happy-dom |
| V-DEP-11 | GHSA-6q6h-j7hj-3r64 | high | happy-dom |
| V-DEP-12 | GHSA-r5fr-rjxr-66jc | high | lodash-es |
| V-DEP-13 | GHSA-q4gf-8mx6-v5v3 | high | next |
| V-DEP-14 | GHSA-3ppc-4f35-3m26 | high | minimatch |
| V-DEP-15 | GHSA-7r86-cg39-jmmj | high | minimatch |
| V-DEP-16 | GHSA-23c5-xmqv-rm74 | high | minimatch |
| V-DEP-17 | GHSA-c2c7-rcm5-vvqj | high | picomatch |
| V-DEP-18 | GHSA-mw96-cpmx-2vgc | high | rollup |
| V-DEP-19 | GHSA-p9ff-h696-f583 | high | vite |
| V-DEP-20 | GHSA-f886-m6hf-6m8v | moderate | brace-expansion |
| V-DEP-21 | GHSA-jp2q-39xq-3w4g | moderate | fast-xml-parser |
| V-DEP-22 | GHSA-f23m-r3pf-42rh | moderate | lodash-es |
| V-DEP-23 | GHSA-3v7f-55p6-f55p | moderate | picomatch |
| V-DEP-24 | GHSA-4w7w-66w2-5vf9 | moderate | vite |
| V-DEP-25 | GHSA-ggv3-7p47-pfv8 | moderate | next |
| V-DEP-26 | GHSA-3x4c-7xq6-9pq8 | moderate | next |
| V-DEP-27 | GHSA-h27x-g6w4-24gq | moderate | next |
| V-DEP-28 | GHSA-mq59-m269-xvcx | moderate | next |
| V-DEP-29 | GHSA-48c2-rrv3-qjmp | moderate | yaml |
| V-DEP-30 | GHSA-fj3w-jwp8-x2g3 | low | fast-xml-parser |
| V-DEP-31 | GHSA-jcc7-9wpm-mj36 | low | next |

### Arquitectura / conexiones / API (7)

| ID | Tipo | Severidad | Evidencia |
|---|---|---|---|
| V-ARC-01 | Fuga de stack traces en API (`error.stack`) | critical | `pages/api/**` (44 coincidencias), ejemplo: `pages/api/tiendas/by-user.js` |
| V-ARC-02 | Instanciación local `createClient` en handlers | critical | `pages/api/**` (20 coincidencias), ejemplo: `pages/api/admin/productos.js` |
| V-ARC-03 | Uso directo de `SUPABASE_SERVICE_ROLE_KEY` en endpoints | critical | `pages/api/**` (21 coincidencias), ejemplo: `pages/api/search/index.js` |
| V-ARC-04 | Queries `.from(` directas en controllers API (no thin controller) | critical | `pages/api/**` (209 coincidencias), ejemplo: `pages/api/products/[id]/reviews.js` |
| V-ARC-05 | Endpoints debug expuestos en runtime | high | 17 endpoints (`pages/api/debug/**`, `pages/api/debug-tiendas.js`) |
| V-ARC-06 | CORS wildcard en proxy de imágenes | high | `pages/api/**` (8 coincidencias con `Access-Control-Allow-Origin: *`), ejemplo: `pages/api/images/proxy.js` |
| V-ARC-07 | Política de auth permisiva por defecto en `proxy.ts` | high | Rutas no privadas caen en `NextResponse.next()` por defecto |

### Configuración e infraestructura (7)

| ID | Tipo | Severidad | Evidencia |
|---|---|---|---|
| V-SEC-01 | Archivos `.env` con secretos reales en workspace | critical | 3 archivos detectados: `.env`, `.env.local`, `backend/.env.local` (riesgo de exposición en Git) |
| V-SEC-02 | Ausencia de Content Security Policy global | high | `next.config.js` tiene headers de seguridad pero falta CSP completa para prevenir XSS |
| V-SEC-03 | Sin rate limiting en endpoints API | high | 0 coincidencias de `rate-limit` en código; endpoints vulnerables a DoS/brute force |
| V-SEC-04 | Logging excesivo con datos sensibles | moderate | 100+ usos de `console.log` en backend/features; riesgo de exposición en logs de producción |
| V-SEC-05 | Uso de `eval()` en documentación | low | 2 coincidencias en `docs/frontend/debug/**` (no en código de producción) |
| V-SEC-06 | Configuración Docker sin hardening completo | moderate | Faltan: health checks, read-only filesystem, capabilities drop, seccomp/AppArmor profiles |
| V-SEC-07 | Validación de input inconsistente en API | moderate | Falta esquema de validación centralizado para request bodies; riesgo de injection |

## Repartición equitativa para ejecución paralela

- TAREA-SEC-01: 14 vulnerabilidades (V-DEP-01..V-DEP-13 + V-SEC-01)
- TAREA-SEC-02: 16 vulnerabilidades (V-DEP-14..V-DEP-24, V-DEP-30..V-DEP-31 + V-SEC-04, V-SEC-06, V-SEC-07)
- TAREA-SEC-03: 15 vulnerabilidades (V-DEP-25..V-DEP-29, V-ARC-01..V-ARC-07 + V-SEC-02, V-SEC-03, V-SEC-05)

Total asignado: 45/45

## Riesgos de no atenderlo

1. Exposición de datos internos y topología de backend.
2. Escalación de privilegios por manejo indebido de `service_role`.
3. Ruptura de principio de mínimo privilegio en API routes.
4. Riesgos de explotación de dependencias (supply chain).
5. Superficie de ataque ampliada por endpoints debug públicos.
6. Fuga de credenciales por archivos `.env` versionados.
7. Ataques XSS por ausencia de CSP completa.
8. Ataques DoS/brute force por falta de rate limiting.
9. Exposición de datos sensibles en logs de producción.

## Criterio de cierre de seguridad

Solo se considera cerrado cuando:

1. Las 3 tareas SEC estén en estado APROBADA.
2. Las 45 vulnerabilidades estén en estado RESUELTA (0 abiertas).
3. `npm audit --omit=dev --json` reporte 0 critical y 0 high.
4. `pages/api/**` quede en 0 ocurrencias para V-ARC-01, V-ARC-02, V-ARC-03 y V-ARC-04 en archivos intervenidos.
5. Sin regresión funcional en CRUD de store, products, organizaciones, plazoletas y usuarios.
6. Archivos `.env` reales eliminados del workspace y añadidos a `.gitignore`.
7. CSP global implementada en `next.config.js`.
8. Rate limiting activo en endpoints API críticos.
9. Logging sanitizado en producción (sin `console.log` con datos sensibles).
