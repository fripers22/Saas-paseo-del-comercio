# TAREA-03: Cierre De API Y Consolidacion Final

Asignada a: Desarrollador 3  
Ventana: Dias 5-6  
Regla de inicio: Solo inicia cuando TAREA-02 este mergeada  
Agente: refactorizacion-arquitectura  
Skills: api-route-refactoring, dead-code-detector, solid-principles-checker, task-completion-validator  
Rama sugerida: refactor/tarea-03-api-cierre

---

## Objetivo real de esta tarea

Cerrar deuda critica de API/backend edge y dejar la arquitectura lista para fase de bug fixing.
Ademas cerrar el ordenamiento del resto del repo raiz para terminar sin excepciones.

Esta tarea se aprueba por cierre real en handlers, capas y dependencias.

Contexto obligatorio a leer:

- .github/project-context/architecture-current-state.md
- .github/project-context/architecture-full-audit.md
- .github/project-context/architecture-critical-backlog.md
- .github/expected-result/architecture-final-expected-result.md

Cobertura raiz obligatoria de esta tarea (cierre global):

- backend/
- scripts/
- docs/
- public/
- styles/
- .github/

---

## Carga exacta de trabajo

Esta tarea tiene exactamente 12 actividades obligatorias.
Si una actividad no se completa, la tarea queda incompleta.

---

## Sprint plan detallado

### Sprint 1 (Dia 5) - Actividades 1 a 6

#### Actividad 1: pages/api/usuarios/buscar.js
Problema actual:
- Handler grande con mezcla de validacion, negocio y datos.
Solucion exacta:
- Dejar thin controller y mover reglas/query a application/infrastructure.
Hecho cuando:
- El handler valida entrada, delega y responde; no contiene negocio pesada.

#### Actividad 2: pages/api/usuarios/sync.js
Problema actual:
- Endpoint complejo con alto acoplamiento.
Solucion exacta:
- Separar responsabilidades por capas y reducir complejidad del handler.
Hecho cuando:
- El endpoint mantiene funcionalidad y cumple rol de controlador delgado.

#### Actividad 3: pages/api/search/index.js
Problema actual:
- Concentracion de reglas y transformaciones en route.
Solucion exacta:
- Extraer logica de negocio a use-case y query a repository.
Hecho cuando:
- Search route solo orquesta validacion/delegacion/respuesta.

#### Actividad 4: pages/api/_lib/auth-helpers.js
Problema actual:
- Dependencias y responsabilidades fuera del modelo objetivo.
Solucion exacta:
- Reubicar o simplificar helpers para que no rompan la arquitectura por feature.
Hecho cuando:
- Auth helpers no fuerzan acoplamiento indebido en controllers.

#### Actividad 5: resto de pages/api/usuarios/**
Problema actual:
- Endpoints con dependencia legacy directa.
Solucion exacta:
- Refactorizar endpoints para pasar por capas permitidas.
Hecho cuando:
- Usuarios API deja de depender de acceso legacy directo en handlers.

#### Actividad 6: error.stack en respuestas API
Problema actual:
- Exposicion de detalles internos.
Solucion exacta:
- Eliminar stack del response y unificar mensajes seguros.
Hecho cuando:
- En archivos intervenidos no aparece error.stack en respuestas.

### Sprint 2 (Dia 6) - Actividades 7 a 12

#### Actividad 7: pages/api/tiendas/** (CRITICAL/HIGH)
Problema actual:
- Handlers sobredimensionados y/o con query directa.
Solucion exacta:
- Aplicar thin controller + extraccion por capas en endpoints criticos.
Hecho cuando:
- Endpoints intervenidos de tiendas cumplen separacion de responsabilidades.

#### Actividad 8: pages/api/products/** (CRITICAL/HIGH)
Problema actual:
- Acoplamiento de negocio/datos en route.
Solucion exacta:
- Llevar negocio a application y datos a infrastructure.
Hecho cuando:
- Endpoints intervenidos de products quedan desacoplados.

#### Actividad 9: pages/api/organizaciones/** (CRITICAL/HIGH)
Problema actual:
- Complejidad alta y responsabilidades mezcladas.
Solucion exacta:
- Refactor por capas para reducir peso del controlador.
Hecho cuando:
- Endpoints intervenidos de organizaciones quedan con flujo limpio.

#### Actividad 10: pages/api/plazoletas/** (CRITICAL/HIGH)
Problema actual:
- Controladores con logica no correspondiente a route.
Solucion exacta:
- Reubicar reglas y acceso a datos a capas objetivo.
Hecho cuando:
- Endpoints intervenidos de plazoletas cumplen thin controller.

#### Actividad 11: createClient y queries directas en handlers
Problema actual:
- Rutas raiz no frontend con ownership difuso, legacy activo o estructura paralela sin cierre.
Solucion exacta:
- Consolidar backend/scripts/docs/public/styles/.github con estado final por carpeta, eliminando legacy activo y dejando limites explicitos.
Hecho cuando:
- Las 6 rutas raiz del alcance quedan cerradas con owner, limites y sin artefactos legacy activos.

#### Actividad 12: Validacion final
Problema actual:
- Riesgo de cerrar con deuda nueva.
Solucion exacta:
- Ejecutar npm run arch:scan:phase3 + task-completion-validator y confirmar cierre global de rutas raiz sin excepciones.
Hecho cuando:
- Phase3 pasa, validator aprueba y no queda ninguna ruta raiz sin decision final.

---

## Resultado final esperado (estado objetivo)

1. Handlers API delgados y con responsabilidad unica.
2. Logica de negocio en application.
3. Acceso a datos en infrastructure/repositories.
4. Cero error.stack en respuestas API del alcance intervenido.
5. Cero createClient fuera de ubicaciones permitidas en alcance intervenido.
6. Reduccion maxima real de over-limit(40) en pages/api dentro del alcance intervenido.
7. Cierre repo-total de rutas raiz restantes (backend/scripts/docs/public/styles/.github).

---

## Bloques de cierre 100% para esta tarea

### Bloque 1: Cobertura total sin huecos

- 100% de los endpoints CRITICAL/HIGH del alcance de TAREA-03 deben quedar con estado resuelto.
- Ningun endpoint del alcance puede quedar sin decision de cierre.

### Bloque 2: Meta numerica de salida

- Endpoints CRITICAL/HIGH del alcance TAREA-03 pendientes: 0.
- error.stack en respuestas API del alcance intervenido: 0.
- createClient fuera de ubicaciones permitidas en alcance intervenido: 0.
- queries directas en handlers intervenidos: 0.
- Nuevos CRITICAL introducidos por TAREA-03: 0.
- rutas raiz de cierre global resueltas: 6/6.

### Bloque 3: Verificacion funcional minima

Ejecutar smoke checks de endpoints intervenidos:

1. Usuarios: buscar/sync responden correctamente sin ruptura de contrato.
2. Search: endpoint responde segun contrato esperado tras refactor.
3. Dominios tiendas/products/organizaciones/plazoletas mantienen respuestas funcionales en rutas intervenidas.

### Bloque 4: Excepciones abiertas

- Excepciones abiertas permitidas al cierre de TAREA-03 en su alcance: 0.

### Bloque 5: Cierre formal de fase de mejora 100%

Al cerrar TAREA-03 se considera cerrada la fase de mejora arquitectonica solo si:

1. TAREA-01: 12/12 completada y aprobada.
2. TAREA-02: 12/12 completada y aprobada.
3. TAREA-03: 12/12 completada y aprobada.
4. phase1, phase2 y phase3 ejecutados sin nuevos CRITICAL.
5. task-completion-validator en estado APROBADO final.
6. cobertura repo-total cerrada: 10/10 rutas raiz con estado final ejecutado.

---

## Criterios de aprobacion

- 12/12 actividades completadas.
- Cero endpoints CRITICAL/HIGH del alcance pendientes.
- task-completion-validator en estado APROBADO.

---

## Uso del agente personalizado (ejemplo copy/paste)

### Inicio de sprint

Inicia TAREA-03 Sprint 1. Lee:
- .github/project-context/architecture-current-state.md
- .github/project-context/architecture-critical-backlog.md
- .github/expected-result/architecture-final-expected-result.md
- .github/tasks/TAREA-03-consolidar-capa-datos.md
Interven solo actividades 1 a 6. No toques frontend de src/features/** salvo impacto directo de contratos API. Devuelve por actividad: problema actual, solucion aplicada y evidencia de cierre.

### Cierre de sprint

Termine TAREA-03 Sprint 1. Ejecuta validacion sobre actividades 1 a 6 y lista archivos pendientes para 7 a 12.

### Cierre de tarea

Termine TAREA-03 completa. Ejecuta phase3, task-completion-validator y devuelve estado APROBADO o RECHAZADO con faltantes exactos.
