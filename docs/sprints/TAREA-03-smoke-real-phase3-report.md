# TAREA-03 - Evidencia de Smoke Real y Phase3

Fecha UTC: 2026-04-19

## Objetivo

Ejecutar smoke funcional real de endpoints intervenidos (con autenticacion Clerk y datos reales), dejar evidencia en docs y correr el escaneo arquitectonico de phase3.

## Entorno de ejecucion

- SO: Windows
- App local: http://localhost:3001
- Auth smoke: `clerk-session-jwt`
- Script smoke: `node scripts/qa/smoke-endpoints-real-auth.mjs`

## Ajustes tecnicos aplicados antes del rerun

1. Correccion de import roto que causaba 500 en producto por id:
   - `backend/supabase/repositories/products.repository.js`
   - Cambio: `./store.service.js` -> `../services/store.service.js`
2. Fortalecimiento del script de smoke:
   - `scripts/qa/smoke-endpoints-real-auth.mjs`
   - Agregado `usuarios.sync.post` previo a `usuarios.sync.get`
   - Payload tecnico deterministico para evitar colision por email existente
   - Eliminado `plazoletas.by-id` (GET no permitido en ese endpoint)

## Comandos ejecutados

```bash
node scripts/qa/smoke-endpoints-real-auth.mjs
npm run arch:scan:phase3
```

## Resultado Smoke Final (real auth + datos reales)

- Evidencia JSON: `artifacts/smoke-endpoints-real-auth/2026-04-19T18-03-19-400Z/results.json`
- Resultado global: OK 14, FAIL 0
- Contexto auth:
  - `clerkUserId`: `user_3CRr8g7NNCEeQCqmq5bGw0YmMwP`
  - `clerkSessionId`: `sess_3CaRfqlRZTxp2ORbKAgnf2ufIJr`
- IDs dinamicos resueltos:
  - `tiendaId`: 123
  - `productId`: 299
  - `organizationId`: 43
  - `plazoletaId`: 54

### Endpoints validados

| Nombre | Metodo | Endpoint | Status | OK | Duracion ms |
|---|---|---|---:|---|---:|
| usuarios.sync.post | POST | /api/usuarios/sync | 201 | true | 1407 |
| usuarios.sync.get | GET | /api/usuarios/sync | 200 | true | 525 |
| usuarios.buscar | GET | /api/usuarios/buscar?query=ju | 200 | true | 335 |
| search.index | POST | /api/search | 200 | true | 880 |
| tiendas.by-user | GET | /api/tiendas/by-user?clerkUserId=user_3CRr8g7NNCEeQCqmq5bGw0YmMwP | 200 | true | 468 |
| tiendas.index | GET | /api/tiendas?limit=5 | 200 | true | 288 |
| products.index | POST | /api/products | 200 | true | 279 |
| organizaciones.index | GET | /api/organizaciones?limit=5 | 200 | true | 465 |
| organizaciones.search | GET | /api/organizaciones/search?q=centro&limit=5 | 200 | true | 287 |
| plazoletas.get-all | GET | /api/plazoletas/get-all | 200 | true | 68 |
| tiendas.by-id | GET | /api/tiendas/123 | 200 | true | 83 |
| tiendas.product-count | GET | /api/tiendas/123/productos/count | 200 | true | 332 |
| products.by-id | GET | /api/products/299 | 200 | true | 1059 |
| organizaciones.by-id | GET | /api/organizaciones/43 | 200 | true | 657 |

## Resultado Phase3

Comando ejecutado: `npm run arch:scan:phase3`

- Estado general: ejecucion completa
- Madge: sin dependencias circulares
- JSCPD: 62 clones, duplicacion total 1.56%
- Semgrep: 0 findings, 0 blocking
- Knip (no bloqueante por `--no-exit-code`):
  - Unused files: 60
  - Unused dependencies: 4
  - Unused devDependencies: 6
  - Unlisted dependencies: 2
  - Unlisted binaries: 1
  - Unresolved imports: 287

## Validacion tipo task-completion-validator (manual)

Estado: **RECHAZADO**

### Cumplidos

1. Smoke funcional real de endpoints intervenidos: 14/14 OK
2. `pages/api/**` sin queries directas `.from('...')`: 0 matches
3. Archivos legacy tipo `*.backup|*.deprecated|*.old|*.bak` en codigo fuente: 0 (excluyendo `.next/`)
4. Escaneo phase3 ejecutado con salida y evidencia

### Faltantes exactos para aprobar TAREA-03

1. API routes sobre 40 lineas (7 archivos):
   - `pages/api/cache/invalidate-footer.js` (75)
   - `pages/api/contactos-empresa/get-all.js` (63)
   - `pages/api/redes-sociales/get-all.js` (63)
   - `pages/api/usuarios/sync.js` (58)
   - `pages/api/intro-images.js` (57)
   - `pages/api/admin/dashboard.js` (57)
   - `pages/api/usuarios/buscar.js` (51)
2. Deuda de modulos/imports segun knip:
   - Unresolved imports: 287
   - Unused files: 60
3. Deuda de higiene de dependencias segun knip:
   - Unused dependencies: 4
   - Unused devDependencies: 6
   - Unlisted dependencies: 2
   - Unlisted binaries: 1

## Conclusión

La validacion funcional real de endpoints intervenidos quedo **completa y verde** (14/14). Sin embargo, el cierre total de TAREA-03 bajo criterio estricto del validator sigue en **RECHAZADO** por deuda estructural remanente (principalmente limites de API routes y deuda knip).
