# TAREA-02: Modularizacion Frontend Por Feature

Asignada a: Desarrollador 2  
Ventana: Dias 3-4  
Regla de inicio: Solo inicia cuando TAREA-01 este mergeada  
Agente: refactorizacion-arquitectura  
Skills: feature-module-creator, service-layer-extraction, solid-principles-checker  
Rama sugerida: refactor/tarea-02-frontend-features

---

## Objetivo real de esta tarea

Convertir el frontend a estructura por feature real, con responsabilidades separadas por capa.

Esta tarea se aprueba por modularizacion en codigo, no por mover carpetas vacias.

Contexto obligatorio a leer:

- .github/project-context/architecture-current-state.md
- .github/project-context/architecture-full-audit.md
- .github/project-context/architecture-critical-backlog.md
- .github/expected-result/architecture-final-expected-result.md

---

## Carga exacta de trabajo

Esta tarea tiene exactamente 12 actividades obligatorias.
Si una actividad no se completa, la tarea queda incompleta.

---

## Sprint plan detallado

### Sprint 1 (Dia 3) - Actividades 1 a 6

#### Actividad 1: Completar feature store
Problema actual:
- Feature incompleto por capas y con mezcla de responsabilidades.
Solucion exacta:
- Dejar store con domain/application/infrastructure/view/viewmodel reales y conectadas.
Hecho cuando:
- El feature funciona sin depender de atajos legacy en UI.

#### Actividad 2: Completar feature products
Problema actual:
- Feature incompleto y logica dispersa.
Solucion exacta:
- Completar capas y ubicar cada responsabilidad en su capa correcta.
Hecho cuando:
- Productos opera con arquitectura por capas sin acoplamiento indebido.

#### Actividad 3: Completar feature dashboard
Problema actual:
- Dashboard mezcla UI con datos/reglas.
Solucion exacta:
- Separar en capas y sacar logica de negocio fuera de view.
Hecho cuando:
- View de dashboard queda visual y reglas quedan en application/infrastructure.

#### Actividad 4: Completar feature category
Problema actual:
- Feature sin capas completas y posibles dependencias cruzadas.
Solucion exacta:
- Completar capas y limpiar dependencias no permitidas.
Hecho cuando:
- Category cumple estructura objetivo y sin imports prohibidos.

#### Actividad 5: Completar feature auth
Problema actual:
- Feature parcial con acoplamientos posibles en UI.
Solucion exacta:
- Completar capas y mantener flujo de autenticacion sin logica de negocio en view.
Hecho cuando:
- Auth queda modularizado y estable.

#### Actividad 6: Completar feature catalog
Problema actual:
- Feature incompleto para uso real.
Solucion exacta:
- Completar capas minimas funcionales segun arquitectura objetivo.
Hecho cuando:
- Catalog queda operativo dentro del modelo por feature.

### Sprint 2 (Dia 4) - Actividades 7 a 12

#### Actividad 7: src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx
Problema actual:
- Pagina monolitica con responsabilidades mezcladas.
Solucion exacta:
- Extraer fetch/reglas y dejar pagina de composicion UI.
Hecho cuando:
- La pagina no concentra negocio ni acceso a datos directo.

#### Actividad 8: src/features/administracionBD/view/pages/GestionarContactosPage.jsx
Problema actual:
- Pagina monolitica y acoplada.
Solucion exacta:
- Separar logica en viewmodel/application segun corresponda.
Hecho cuando:
- View queda limpia y testable.

#### Actividad 9: src/features/filtro/index.jsx
Problema actual:
- Multiples fetch y coordinacion de negocio dentro de view.
Solucion exacta:
- Mover orquestacion a capa correcta y simplificar componente.
Hecho cuando:
- El componente no ejecuta logica de negocio pesada ni fetch de negocio.

#### Actividad 10: src/features/store/view/pages/hooks/useProductForm.js
Problema actual:
- Hook grande con demasiadas responsabilidades.
Solucion exacta:
- Dividir por responsabilidades y mover reglas a application.
Hecho cuando:
- Hook queda acotado y claro; reglas pesadas fuera de UI.

#### Actividad 11: Fetch de negocio en view
Problema actual:
- Fetch de negocio en componentes/paginas visuales.
Solucion exacta:
- Migrar fetch de negocio a viewmodel/application en archivos intervenidos.
Hecho cuando:
- Cero fetch de negocio en view dentro del alcance de esta tarea.

#### Actividad 12: Validacion de fase
Problema actual:
- Riesgo de deuda nueva o ciclos.
Solucion exacta:
- Ejecutar npm run arch:scan:phase2 y corregir hallazgos nuevos de la tarea.
Hecho cuando:
- Phase2 pasa sin nuevos ciclos criticos en alcance intervenido.

---

## Resultado final esperado (estado objetivo)

1. Los 6 features priorizados con capas reales y funcionando.
2. Cero imports directos a src/shared/data en view/viewmodel de archivos intervenidos.
3. Cero acceso directo a Supabase en UI de archivos intervenidos.
4. Cero fetch de negocio en view de archivos intervenidos.
5. Componentes y hooks grandes divididos por responsabilidad.

---

## Bloques de cierre 100% para esta tarea

### Bloque 1: Cobertura total sin huecos

- 100% de los items del backlog asignados a frontend (alcance TAREA-02) deben quedar resueltos.
- Los 6 features priorizados deben quedar cubiertos sin pendientes de capa.

### Bloque 2: Meta numerica de salida

- Features priorizados completados por capas: 6/6.
- forbidden-shared-data-import en view/viewmodel del alcance intervenido: 0.
- supabase-in-ui-layer en alcance intervenido: 0.
- fetch de negocio en view dentro del alcance intervenido: 0.
- Nuevos CRITICAL introducidos por TAREA-02: 0.

### Bloque 3: Verificacion funcional minima

Ejecutar smoke checks de flujos frontend intervenidos:

1. Login/Auth basico funcional en feature auth.
2. Render de dashboard principal sin errores de runtime.
3. Flujo de store/product form sin romper guardado/edicion.
4. Flujo de filtro/categoria sin errores de carga ni render.

### Bloque 4: Excepciones abiertas

- Excepciones abiertas permitidas al cierre de TAREA-02 dentro de su alcance: 0.

### Bloque 5: Cierre formal de tarea

- El PR de cierre debe incluir:
1. Lista 12/12 actividades con estado completado.
2. Mapeo actividad -> archivos modificados.
3. Evidencia de phase2 y resultado final.
4. Confirmacion de flujos smoke validados.

---

## Criterios de aprobacion

- 12/12 actividades completadas.
- Reduccion comprobable de CRITICAL/HIGH frontend en alcance intervenido.
- Escaneo phase2 sin nuevos ciclos criticos provocados por la tarea.

---

## Uso del agente personalizado (ejemplo copy/paste)

### Inicio de sprint

Inicia TAREA-02 Sprint 1. Lee:
- .github/project-context/architecture-current-state.md
- .github/project-context/architecture-critical-backlog.md
- .github/expected-result/architecture-final-expected-result.md
- .github/tasks/TAREA-02-refactorizar-api-routes.md
Interven solo actividades 1 a 6. No toques pages/api/** en este sprint. Devuelve por actividad: problema actual, solucion aplicada y evidencia de cierre.

### Cierre de sprint

Termine TAREA-02 Sprint 1. Valida avance contra actividades 1 a 6 y lista bloqueos tecnicos antes de iniciar 7 a 12.

### Cierre de tarea

Termine TAREA-02 completa. Ejecuta phase2 y valida 12/12 actividades con estado APROBADO o RECHAZADO.
