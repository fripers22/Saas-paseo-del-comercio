# TAREA-SEC-01: Remediacion Critica De Dependencias (Bloque A)

Asignada a: Squad Seguridad A
Ventana: Paralelo (Sprint Seguridad)
Regla de inicio: Puede iniciar en paralelo con TAREA-SEC-02 y TAREA-SEC-03
Agente: seguridad-integral
Skills obligatorias: api-route-refactoring, dead-code-detector, feature-module-creator, naming-conventions, service-layer-extraction, solid-principles-checker, task-completion-validator
Rama sugerida: security/tarea-sec-01-criticas-deps

---

## Objetivo real de esta tarea

Cerrar 14/45 vulnerabilidades del inventario global, enfocadas en dependencias critical/high de mayor riesgo de explotación y configuración crítica.

Backlog fuente obligatorio:

- .github/project-context/security-exhaustive-scan-2026-04-18.md

IDs asignados a esta tarea (14):

- V-DEP-01
- V-DEP-02
- V-DEP-03
- V-DEP-04
- V-DEP-05
- V-DEP-06
- V-DEP-07
- V-DEP-08
- V-DEP-09
- V-DEP-10
- V-DEP-11
- V-DEP-12
- V-DEP-13
- V-SEC-01

---

## Carga exacta de trabajo

Esta tarea tiene exactamente 13 actividades obligatorias.
Si una actividad no se completa, la tarea queda incompleta.

---

## Sprint plan detallado

### Sprint 1 - Actividades 1 a 6

#### Actividad 1: Baseline y lock de evidencia
Problema actual:
- No hay snapshot firmado del estado de vulnerabilidades antes del fix.
Solucion exacta:
- Exportar baseline (`npm audit --json`) y registrar hash del archivo.
Hecho cuando:
- Existe artefacto de baseline con timestamp UTC y hash verificable.

#### Actividad 2: Remediar GHSA de Clerk
Problema actual:
- Riesgo critical en autenticación (`GHSA-vqx2-fgx2-5wq9`).
Solucion exacta:
- Actualizar `@clerk/nextjs` y dependencias asociadas a versión segura compatible.
Hecho cuando:
- V-DEP-01 queda en estado RESUELTA.

#### Actividad 3: Remediar GHSA de basic-ftp
Problema actual:
- Riesgos critical/high (`GHSA-5rq4-664w-9x2c`, `GHSA-6v7q-wjvx-w8wg`, `GHSA-rp42-5vxx-qpwr`).
Solucion exacta:
- Eliminar dependencia transitiva insegura o elevar a versión parcheada.
Hecho cuando:
- V-DEP-02, V-DEP-04 y V-DEP-05 quedan RESUELTAS.

#### Actividad 4: Remediar fast-xml-parser crítico/alto
Problema actual:
- Vulnerabilidades en parseo XML (`GHSA-m7jm-9gc2-mpf2`, `GHSA-jmr7-xgp7-cmfj`, `GHSA-8gc5-j5rx-235r`).
Solucion exacta:
- Actualizar árbol de dependencias afectado y validar compatibilidad en build.
Hecho cuando:
- V-DEP-03, V-DEP-06 y V-DEP-07 quedan RESUELTAS.

#### Actividad 5: Remediar flatted/happy-dom/lodash-es
Problema actual:
- Paquetes con hallazgos high activos.
Solucion exacta:
- Actualizar versiones seguras o sustituir dependencia si no hay fix estable.
Hecho cuando:
- V-DEP-08, V-DEP-09, V-DEP-10, V-DEP-11 y V-DEP-12 quedan RESUELTAS.

#### Actividad 6: Remediar high en Next
Problema actual:
- `GHSA-q4gf-8mx6-v5v3` activo en `next`.
Solucion exacta:
- Actualizar `next` a release segura compatible con el repo.
Hecho cuando:
- V-DEP-13 queda RESUELTA.

#### Actividad 7: Validar protección Git de archivos .env con secretos
Problema actual:
- Archivos `.env`, `.env.local` y `backend/.env.local` con credenciales reales pueden estar expuestos en Git (V-SEC-01).
Solucion exacta:
- Verificar que `.env*` (excepto `.example` y `.docker`) estén en `.gitignore`.
- Validar que archivos .env NUNCA se hayan subido a Git con datos sensibles (revisar historial de todas las ramas).
- Si se detectan credenciales en historial, documentar en issue de seguridad para limpieza con BFG Repo-Cleaner.
- Documentar en README.md cómo crear `.env.local` desde `.env.example`.
- Los archivos .env locales DEBEN permanecer en el workspace para funcionamiento del sistema.
Hecho cuando:
- `.gitignore` incluye `.env`, `.env.local`, `.env.production`, `backend/.env.local` (sin `.example` ni `.docker`).
- Git history (todas las ramas) NO contiene archivos .env con secretos.
- README.md documenta setup de variables de entorno.
- Archivos .env locales funcionando correctamente para desarrollo.

### Sprint 2 - Actividades 8 a 13

#### Actividad 8: Hardening de dependencia por overrides
Problema actual:
- Dependencias transitivas pueden reintroducir versiones vulnerables.
Solucion exacta:
- Definir `overrides`/resoluciones con versiones mínimas seguras.
Hecho cuando:
- Instalación limpia no reintroduce IDs ya cerrados.

#### Actividad 9: Validar impacto en runtime
Problema actual:
- Riesgo de romper autenticación, rutas o SSR por upgrades.
Solucion exacta:
- Smoke tests sobre login, sesión, pages públicas y privadas.
Hecho cuando:
- No hay regresiones funcionales.

#### Actividad 10: Validar impacto en build
Problema actual:
- Riesgo de incompatibilidad entre dependencias y build toolchain.
Solucion exacta:
- Ejecutar `npm run build` y corregir breaking changes.
Hecho cuando:
- Build exitoso sin errores críticos.

#### Actividad 11: Validar impacto en pruebas
Problema actual:
- Riesgo de ruptura silenciosa de pruebas existentes.
Solucion exacta:
- Ejecutar `npm test` (o subset crítico de regresión) y resolver fallas relevantes.
Hecho cuando:
- Test suite clave verde.

#### Actividad 12: Evidencia de cierre por ID
Problema actual:
- No hay trazabilidad de vulnerabilidad -> fix.
Solucion exacta:
- Crear matriz con cada ID, commit y evidencia del cierre.
Hecho cuando:
- 14/14 IDs de esta tarea tienen evidencia explícita.

#### Actividad 13: Gate final de tarea
Problema actual:
- Riesgo de cierre parcial con deuda oculta.
Solucion exacta:
- Re-ejecutar `npm audit --json` y confirmar que los 14 IDs no reaparecen.
- Verificar que archivos .env están protegidos en .gitignore y NO versionados en Git.
Hecho cuando:
- Estado final: 14/14 RESUELTAS.

---

## Bloques de cierre 100% para esta tarea

### Bloque 1: Cobertura total

- IDs asignados resueltos: 14/14.
- IDs fuera de alcance tocados accidentalmente: 0 sin registrar.
- Archivos .env protegidos en .gitignore: 100%.
- Archivos .env versionados en Git: 0.

### Bloque 2: Meta numerica

- Critical del bloque A pendientes: 0.
- High del bloque A pendientes: 0.
- Reintroducciones tras instalación limpia: 0.

### Bloque 3: Verificacion funcional minima

1. Login con Clerk operativo.
2. Navegación privada/pública sin errores de auth.
3. Build y tests críticos sin regresión.

### Bloque 4: Excepciones abiertas

- Excepciones abiertas permitidas al cierre de TAREA-SEC-01: 0.

### Bloque 5: Regla anti-rotura CRUD

- Está prohibido mergear si se rompe cualquier flujo CRUD existente de tiendas, productos, organizaciones, plazoletas o usuarios.
