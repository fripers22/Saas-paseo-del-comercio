# TAREA-01: Base De Ejecucion (Bloqueadores Transversales)

Asignada a: Desarrollador 1  
Ventana: Dias 1-2  
Regla de inicio: Empieza primero y debe mergearse antes de TAREA-02  
Agente: refactorizacion-arquitectura  
Skills: service-layer-extraction, dead-code-detector, naming-conventions  
Rama sugerida: refactor/tarea-01-base-ejecucion

---

## Objetivo real de esta tarea

Quitar bloqueadores transversales que hoy impiden modularizar bien.
Tambien ejecuta y cierra el ordenamiento de su alcance directo, sin diferir acciones propias a tareas siguientes.

Esta tarea se aprueba por cambios de codigo en arquitectura y capas.
No se aprueba por "solo documentos".

Contexto obligatorio a leer:

- .github/project-context/architecture-current-state.md
- .github/project-context/architecture-full-audit.md
- .github/project-context/architecture-critical-backlog.md
- .github/expected-result/architecture-final-expected-result.md

Cobertura raiz obligatoria de esta tarea (inventario y clasificacion):

- src/
- pages/
- components/
- lib/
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

### Sprint 1 (Dia 1) - Actividades 1 a 6

#### Actividad 1: src/features/store/view/pages/hooks/useStoreInit.js
Problema actual:
- El hook depende de capa legacy no permitida desde UI.
Solucion exacta:
- Sacar dependencia directa a src/shared/data y mover esa logica a viewmodel/application del feature store.
Hecho cuando:
- El archivo no importa src/shared/data y mantiene el mismo comportamiento funcional.

#### Actividad 2: src/features/dashboard/hooks/useProductsRealtime.js
Problema actual:
- El hook usa Supabase directo en capa UI.
Solucion exacta:
- Mover el acceso realtime a infraestructura del feature o backend y dejar el hook como orquestador de estado.
Hecho cuando:
- El hook no crea cliente Supabase ni consulta tablas directo.

#### Actividad 3: src/features/dashboard/view/components/ProductsSection.jsx
Problema actual:
- Mezcla render + fetch + dependencia legacy.
Solucion exacta:
- Extraer fetch y reglas de negocio a viewmodel/application; dejar componente visual.
Hecho cuando:
- El componente solo renderiza datos y callbacks.

#### Actividad 4: Barrido en src/features/**/view/**
Problema actual:
- Hay imports prohibidos desde UI a src/shared/data.
Solucion exacta:
- Reemplazar esos imports por contratos de feature (viewmodel/application).
Hecho cuando:
- No quedan imports directos a src/shared/data en view dentro del alcance intervenido.

#### Actividad 5: Barrido en src/features/**/viewmodel/** y src/features/**/hooks/**
Problema actual:
- Hooks/viewmodel arrastran dependencias legacy fuera de capa.
Solucion exacta:
- Encapsular dependencias legacy en capa correcta y limpiar imports directos.
Hecho cuando:
- No quedan imports prohibidos en viewmodel/hooks intervenidos.

#### Actividad 6: Barrido en components/** y pages/** (solo frontend)
Problema actual:
- Capa UI con Supabase directo.
Solucion exacta:
- Sustituir acceso directo por llamadas a capa intermedia permitida.
Hecho cuando:
- No hay supabase directo en archivos UI intervenidos.

### Sprint 2 (Dia 2) - Actividades 7 a 12

#### Actividad 7: pages/index.jsx.backup
Problema actual:
- Archivo backup en runtime.
Solucion exacta:
- Validar si se usa; si no, eliminar. Si se usa, migrar referencia y eliminar.
Hecho cuando:
- El archivo ya no existe en runtime.

#### Actividad 8: pages/index-fixed.jsx.backup
Problema actual:
- Archivo backup en runtime.
Solucion exacta:
- Validar uso, migrar si aplica, y eliminar.
Hecho cuando:
- El archivo ya no existe en runtime.

#### Actividad 9: public/favicon.ico.backup
Problema actual:
- Asset backup en ruta publica.
Solucion exacta:
- Eliminar backup y conservar solo archivo activo final.
Hecho cuando:
- El backup desaparece y favicon activo sigue funcionando.

#### Actividad 10: Shared legacy de los 3 hotspots
Problema actual:
- Logica de shared legacy usada desde UI.
Solucion exacta:
- Reubicar logica a viewmodel/application/infrastructure del feature correspondiente.
Hecho cuando:
- El flujo funciona sin imports legacy directos desde UI en esos casos.

#### Actividad 11: Trazabilidad
Problema actual:
- Rutas raiz sin dueno final ni estado arquitectonico cerrado.
Solucion exacta:
- Construir matriz repo-completa por ruta raiz con: owner, estado (target/transicional/eliminar), deuda y accion aplicada en TAREA-01 para su alcance.
Hecho cuando:
- Las 10 rutas raiz obligatorias quedan clasificadas sin huecos y el alcance propio de TAREA-01 queda ejecutado.

#### Actividad 12: Validacion de fase
Problema actual:
- Riesgo de cerrar TAREA-01 sin base para ordenar todo el repo.
Solucion exacta:
- Ejecutar npm run arch:scan:phase1 y validar que no queda ninguna ruta raiz sin decision ni acciones propias de TAREA-01 pendientes.
Hecho cuando:
- Phase1 pasa sin nuevos CRITICAL, la matriz de rutas raiz queda completa y TAREA-01 no difiere pendientes de su alcance.

---

## Resultado final esperado (estado objetivo)

1. Los 3 hotspots corregidos por capas.
2. Cero supabase-in-ui-layer en archivos intervenidos.
3. Cero forbidden-shared-data-import en archivos intervenidos.
4. Sin backups runtime en los 3 archivos listados.
5. Base limpia para que TAREA-02 entre directo a modularizacion por feature.
6. Matriz de rutas raiz completa con cierre ejecutado del alcance TAREA-01, sin diferir su propio trabajo.

---

## Bloques de cierre 100% para esta tarea

### Bloque 1: Cobertura total sin huecos

- 100% de los items del backlog que correspondan a las 12 actividades de TAREA-01 deben quedar con estado resuelto.
- Ningun item del alcance de TAREA-01 puede quedar sin responsable o sin accion aplicada.

### Bloque 2: Meta numerica de salida

- Nuevos CRITICAL introducidos por TAREA-01: 0.
- forbidden-shared-data-import en archivos intervenidos: 0.
- supabase-in-ui-layer en archivos intervenidos: 0.
- backups runtime listados en actividades 7, 8 y 9: 0 pendientes.
- rutas raiz inventariadas y clasificadas: 10/10.

### Bloque 3: Verificacion funcional minima

Ejecutar smoke checks de los flujos tocados:

1. Flujo de inicializacion de store (hook useStoreInit) sin errores de runtime.
2. Flujo de dashboard de productos (ProductsSection) renderiza y opera sin fallos.
3. Flujo realtime de productos no rompe la UI luego del refactor.

### Bloque 4: Excepciones abiertas

- Excepciones abiertas permitidas al cierre de TAREA-01 dentro de su alcance: 0.

### Bloque 5: Cierre formal de tarea

- El PR de cierre debe incluir:
1. Lista 12/12 actividades con estado completado.
2. Lista de archivos intervenidos por actividad.
3. Evidencia de comandos de validacion ejecutados.
4. Confirmacion explicita de que no hay regresiones funcionales en flujos tocados.
5. Matriz de rutas raiz (10/10) con estado y owner tecnico.
6. Evidencia explicita de que no se difirieron pendientes del alcance TAREA-01.

---

## Criterios de aprobacion

- 12/12 actividades completadas.
- Sin regresiones funcionales en archivos intervenidos.
- Escaneo phase1 sin nuevos CRITICAL en alcance de la tarea.

---

## Uso del agente personalizado (ejemplo copy/paste)

### Inicio de sprint

Inicia TAREA-01 Sprint 1. Lee:
- .github/project-context/architecture-current-state.md
- .github/project-context/architecture-critical-backlog.md
- .github/expected-result/architecture-final-expected-result.md
- .github/tasks/TAREA-01-completar-features-mvvm.md
Interven solo actividades 1 a 6 de la tarea. No toques pages/api/**. Devuelve para cada actividad: problema encontrado, cambio aplicado y evidencia de cierre.

### Cierre de sprint

Termine TAREA-01 Sprint 1. Valida solo sobre archivos intervenidos, ejecuta phase1 y reporta pendientes exactos para actividades 7 a 12.

### Cierre de tarea

Termine TAREA-01 completa. Ejecuta validacion final phase1 y confirma 12/12 actividades con estado APROBADO o RECHAZADO.
