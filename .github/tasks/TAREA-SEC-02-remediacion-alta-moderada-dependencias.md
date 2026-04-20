# TAREA-SEC-02: Remediacion Alta/Moderada De Dependencias (Bloque B)

Asignada a: Squad Seguridad B
Ventana: Paralelo (Sprint Seguridad)
Regla de inicio: Puede iniciar en paralelo con TAREA-SEC-01 y TAREA-SEC-03
Agente: seguridad-integral
Skills obligatorias: api-route-refactoring, dead-code-detector, feature-module-creator, naming-conventions, service-layer-extraction, solid-principles-checker, task-completion-validator
Rama sugerida: security/tarea-sec-02-high-moderate-deps

---

## Objetivo real de esta tarea

Cerrar 16/45 vulnerabilidades del inventario global, enfocadas en dependencias high/moderate/low restantes, estabilización de toolchain y mejoras de infraestructura.

Backlog fuente obligatorio:

- .github/project-context/security-exhaustive-scan-2026-04-18.md

IDs asignados a esta tarea (16):

- V-DEP-14
- V-DEP-15
- V-DEP-16
- V-DEP-17
- V-DEP-18
- V-DEP-19
- V-DEP-20
- V-DEP-21
- V-DEP-22
- V-DEP-23
- V-DEP-24
- V-DEP-30
- V-DEP-31
- V-SEC-04
- V-SEC-06
- V-SEC-07

---

## Carga exacta de trabajo

Esta tarea tiene exactamente 15 actividades obligatorias.
Si una actividad no se completa, la tarea queda incompleta.

---

## Sprint plan detallado

### Sprint 1 - Actividades 1 a 6

#### Actividad 1: Baseline del bloque B
Problema actual:
- No hay trazabilidad inicial por IDs del bloque B.
Solucion exacta:
- Registrar baseline de advisories y paquete responsable por cada ID.
Hecho cuando:
- Matriz inicial B completa y versionada.

#### Actividad 2: Remediar minimatch/picomatch
Problema actual:
- Riesgos de ReDoS y matching inseguro.
Solucion exacta:
- Actualizar dependencias/fijar versiones seguras y validar compatibilidad.
Hecho cuando:
- V-DEP-14, V-DEP-15, V-DEP-16 y V-DEP-17 RESUELTAS.

#### Actividad 3: Remediar rollup/vite
Problema actual:
- Toolchain vulnerable en build/dev.
Solucion exacta:
- Actualizar a versiones seguras y ajustar configuración si hay breaking changes.
Hecho cuando:
- V-DEP-18, V-DEP-19 y V-DEP-24 RESUELTAS.

#### Actividad 4: Remediar moderadas de parser/libs
Problema actual:
- Moderadas en `brace-expansion`, `fast-xml-parser`, `lodash-es`, `picomatch`.
Solucion exacta:
- Actualizar o reemplazar paquetes transitivos comprometidos.
Hecho cuando:
- V-DEP-20, V-DEP-21, V-DEP-22 y V-DEP-23 RESUELTAS.

#### Actividad 5: Cerrar low pendientes
Problema actual:
- Low abiertos pueden escalar por cadena de suministro.
Solucion exacta:
- Cerrar `V-DEP-30` y `V-DEP-31` con upgrade o mitigación documentada.
Hecho cuando:
- V-DEP-30 y V-DEP-31 RESUELTAS.

#### Actividad 6: Aislar impacto en calidad
Problema actual:
- Cambios de toolchain pueden romper lint/test/hot reload.
Solucion exacta:
- Validar scripts de desarrollo y pruebas tras upgrades.
Hecho cuando:
- Scripts principales ejecutan correctamente.

#### Actividad 7: Sanitizar logging en producción
Problema actual:
- 100+ usos de `console.log` con potencial exposición de datos sensibles (V-SEC-04).
Solucion exacta:
- Implementar logger centralizado que filtre información sensible en producción.
- Reemplazar `console.log` críticos en backend/features con logger.
- Configurar `next.config.js` para eliminar console.log en producción (ya parcialmente implementado).
Hecho cuando:
- Logger centralizado operativo.
- Sin `console.log` con datos sensibles (credenciales, tokens, PII) en producción.

#### Actividad 8: Implementar hardening Docker
Problema actual:
- Dockerfile sin configuraciones de seguridad avanzadas (V-SEC-06).
Solucion exacta:
- Agregar HEALTHCHECK a Dockerfile.
- Implementar read-only filesystem donde sea posible.
- Usar --cap-drop=ALL y agregar solo capabilities necesarias.
- Documentar configuración de seccomp/AppArmor profiles.
Hecho cuando:
- Dockerfile incluye al menos HEALTHCHECK y capabilities reducidas.
- Documentación de hardening disponible en docs/docker/.

#### Actividad 9: Implementar validación de input centralizada
Problema actual:
- Validación de input inconsistente en API routes (V-SEC-07).
Solucion exacta:
- Crear esquema de validación centralizado (con Zod o similar).
- Implementar middleware de validación reutilizable.
- Aplicar validación a al menos 5 endpoints críticos como prueba de concepto.
Hecho cuando:
- Esquema de validación centralizado existe.
- Al menos 5 endpoints críticos validan input con esquema.

### Sprint 2 - Actividades 10 a 15

#### Actividad 10: Control de versiones mínimas seguras
Problema actual:
- Riesgo de downgrade en instalaciones futuras.
Solucion exacta:
- Definir mínimos obligatorios y validarlos en CI local.
Hecho cuando:
- Dependencias del bloque B no pueden bajar a versión vulnerable.

#### Actividad 11: Auditoría de lockfile
Problema actual:
- El lockfile puede mantener residuos inseguros.
Solucion exacta:
- Regenerar lockfile de forma controlada y revisar diff de seguridad.
Hecho cuando:
- No hay paquetes del bloque B en versión vulnerable en lockfile.

#### Actividad 12: Validación de compilación y SSR
Problema actual:
- Riesgo de incompatibilidad en compilación de páginas.
Solucion exacta:
- Ejecutar build completa y revisar rutas críticas SSR/CSR.
Hecho cuando:
- Build estable.

#### Actividad 13: Validación de tests y smoke
Problema actual:
- Riesgo de regresión funcional por upgrades.
Solucion exacta:
- Ejecutar pruebas y smoke de navegación base.
Hecho cuando:
- Sin fallas críticas atribuibles al bloque B.

#### Actividad 14: Evidencia de cierre por vulnerabilidad
Problema actual:
- Sin evidencia, no hay cierre verificable.
Solucion exacta:
- Documentar por cada ID: fix aplicado, versión final y comando de verificación.
Hecho cuando:
- 16/16 IDs del bloque B con evidencia completa.

#### Actividad 15: Gate final de tarea
Problema actual:
- Riesgo de cierre prematuro.
Solucion exacta:
- Re-ejecutar auditoría y validar no reaparición de IDs del bloque B.
- Verificar que logger sanitiza logs en producción.
- Validar que Dockerfile tiene hardening básico.
- Confirmar que validación de input está implementada en endpoints críticos.
Hecho cuando:
- Estado final: 16/16 RESUELTAS.

---

## Bloques de cierre 100% para esta tarea

### Bloque 1: Cobertura total

- IDs asignados resueltos: 16/16.
- Hallazgos nuevos introducidos por upgrades: 0 critical / 0 high.
- Logger centralizado implementado: sí.
- Dockerfile con hardening básico: sí.
- Validación de input en endpoints críticos: al menos 5.

### Bloque 2: Meta numerica

- High del bloque B pendientes: 0.
- Moderate/low del bloque B pendientes: 0.
- Reintroducciones por lockfile: 0.

### Bloque 3: Verificacion funcional minima

1. Flujo de build y arranque dev sin roturas.
2. Pruebas principales sin regresión.
3. Navegación base y render principal operativos.

### Bloque 4: Excepciones abiertas

- Excepciones abiertas permitidas al cierre de TAREA-SEC-02: 0.

### Bloque 5: Regla anti-rotura CRUD

- Está prohibido mergear si se rompe cualquier flujo CRUD existente de tiendas, productos, organizaciones, plazoletas o usuarios.
