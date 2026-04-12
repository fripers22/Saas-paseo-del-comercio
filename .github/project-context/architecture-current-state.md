# Estado Auditado Del Proyecto

Fecha de auditoria base: 2026-04-11

Este archivo existe para darle al agente y al equipo contexto operativo real del repositorio.
No describe solo la arquitectura objetivo; describe el estado actual verificado, lo que ya esta bien, lo que esta mal, que archivos son hotspots y que tareas deben atacar cada problema.

Inventario detallado de rutas y archivos por arquitectura:

- `.github/project-context/architecture-path-inventory.md`

Auditoria detallada por archivo (sin saltar archivos de las rutas de arquitectura):

- `.github/project-context/architecture-full-audit.md`

Backlog priorizado de fallos severos (CRITICAL/HIGH):

- `.github/project-context/architecture-critical-backlog.md`

## 0. Cobertura de este contexto (que incluye y que no)

Este contexto YA cubre de forma fuerte:

- frontend por features (`src/features/**`), con foco en capas y violaciones SOLID.
- endpoints (`pages/api/**`), con foco en thin controllers y acceso a datos.
- backend de datos (`backend/supabase/**`) y dependencia legacy desde API routes.
- capa transicional (`src/shared/data/**`) y su impacto en la arquitectura.

Este contexto cubre de forma media:

- raiz de `pages/` (paginas no API).
- `components/` y `lib/` en raiz.
- `src/lib`, `src/services`, `src/store` como estructuras paralelas al modelo por features.

Este contexto aun no es inventario archivo por archivo de TODO el repo. Para cierre de brechas debe complementarse con inventario automatizado en TAREA-01.

## 0.1 Matriz de carpetas raiz y estado de control

- `.github/`: bien orientado; falta mantener sincronia continua entre contexto auditado y tareas.
- `backend/`: mezcla partes bien estructuradas (epayco, cache) con capa legacy expuesta (`supabase/models`).
- `components/`: utilidades globales activas; riesgo de fuga de responsabilidad fuera de features.
- `docs/`: volumen alto; riesgo de documentacion desalineada con estado real si no hay owner por carpeta.
- `lib/`: punto de acceso global (`supabaseClient.js`) que puede romper DIP si se usa desde hooks de UI.
- `pages/`: conviven rutas nuevas con archivos backup en raiz (`index.jsx.backup`, `index-fixed.jsx.backup`).
- `pages/api/`: gran superficie con avances y deuda; aun hay controllers con logica de negocio y datos.
- `public/`: contiene assets y backups (`favicon.ico.backup`), sin politica clara de limpieza/versionado.
- `scripts/`: muy amplio y util, pero con riesgo de scripts sin owner ni ciclo de vida definido.
- `src/`: direccion por features existe, pero convive con estructuras paralelas (`src/services`, `src/store`, `src/pages`).
- `styles/`: centralizado, pero sin relacion explicita por feature en el contexto actual.
- `__tests__/`: existe base de pruebas, pero no hay cobertura declarada por feature/capa en este contexto.

## 0.2 Rutas de raiz excluidas por diseno (y por que)

- `.git/`: metadatos de control de versiones, fuera de alcance arquitectonico funcional.
- `.next/`: build generado, fuera de alcance de organizacion de codigo fuente.
- `node_modules/`: dependencias externas, fuera de ownership del proyecto.
- `artifacts/`: salida de pruebas/reportes, se evalua higiene pero no arquitectura de dominio.

## 0.3 Archivos de raiz con impacto en buenas practicas

- `package.json`: scripts y dependencias (incluye tooling de arquitectura por fases).
- `docker-compose*.yml`, `Dockerfile*`: estrategia de despliegue y consistencia de entornos.
- `.env.example` y derivados: contrato de configuracion.
- `README.md`, `AGENTS.md`, `.github/**`: gobernanza de proyecto y flujo de equipo.

## 1. Lo que ya esta bien

- El proyecto ya tiene una direccion arquitectonica clara: Clean Architecture + MVVM por feature.
- El agente `refactorizacion-arquitectura` ya tiene skills, reglas y ejecucion por fases.
- El tooling arquitectonico ya esta integrado en `package.json`:
  - `arch:scan:phase1`
  - `arch:scan:phase2`
  - `arch:scan:phase3`
- La carpeta `.github/agent-tooling/` ya centraliza configuracion de `dependency-cruiser`, `knip`, `madge`, `jscpd` y `semgrep`.
- El dominio de pagos `backend/epayco/` tiene una estructura mejor que el resto del proyecto y sirve como referencia positiva.
- El subsistema de imagenes y cache (`backend/cache/`, `pages/api/images/`) esta mas evolucionado que el promedio del repositorio.

## 2. Problemas estructurales reales verificados

### 2.0 Desalineacion de arquitectura en niveles superiores

Aunque el objetivo oficial es por feature, la raiz aun mantiene arquitectura hibrida:

- existe logica global en `components/` y `lib/` que deberia migrarse o justificarse como shared estable.
- existen rutas y estructura legacy en `pages/` junto a features de `src/`.
- existen estructuras paralelas en `src/` (`services/`, `store/`, `pages/`) que compiten con `src/features/`.

Consecuencia: el equipo puede seguir agregando codigo fuera de las capas target sin darse cuenta.

### 2.1 Frontend con arquitectura incompleta

La mayoria de los features no tienen sus capas core completas.

Estado verificado por feature:

- `src/features/store/`: tiene `view/`, `viewmodel/`, `services/`; faltan `domain/`, `application/`, `infrastructure/`.
- `src/features/products/`: tiene `view/`, `viewmodel/`, `data/`, `constants/`; faltan `domain/`, `application/`, `infrastructure/`.
- `src/features/dashboard/`: tiene `view/`, `hooks/`; faltan `viewmodel/`, `domain/`, `application/`, `infrastructure/`.
- `src/features/category/`: tiene `view/`, `viewmodel/`; faltan `domain/`, `application/`, `infrastructure/`.
- `src/features/auth/`: sigue incompleto a nivel de capas.
- `src/features/catalog/`: sigue practicamente vacio.

Conclusión: el frontend no esta realmente modularizado por feature; esta parcialmente organizado por carpetas, pero no por responsabilidades.

### 2.2 `src/shared/data/` sigue siendo una pseudo-capa activa

`src/shared/data/` no esta actuando como transicion controlada. Sigue funcionando como fuente viva de servicios, datos, helpers y wrappers de API.

Estado verificado:

- La carpeta contiene decenas de archivos activos.
- Mezcla constantes UI, servicios HTTP, datos de formulario, helpers y modulos sin ownership claro.
- Todavia hay imports desde capas de UI hacia esta carpeta.

Hotspots verificados:

- `src/features/store/view/pages/hooks/useStoreInit.js`
  - importa `@/shared/data/CreateStore/storeData`
  - esto viola la regla de no depender de `src/shared/data/` desde view/viewmodel.

- `src/features/dashboard/view/components/ProductsSection.jsx`
  - importa `../../../../shared/data/ModalProductos`
  - importa `../../../../shared/data/CardsProductos`
  - mezcla imports legacy + UI + fetch.

Conclusión: `src/shared/data/` es uno de los principales bloqueadores de la arquitectura objetivo.

### 2.3 Fetch y logica HTTP dentro de componentes y paginas

Hay componentes y paginas que hacen trabajo de viewmodel y de application al mismo tiempo.

Casos verificados:

- `src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx`
  - hace `fetch('/api/redes-sociales/get-all')`
  - mezcla carga, formulario, upload y manejo de mensajes dentro de una sola pagina.

- `src/features/filtro/index.jsx`
  - hace multiples `fetch()` inline:
    - `/api/search`
    - `/api/cardsproductos`
    - `/api/tiendas`
  - concentra logica de busqueda, mapping y coordinacion de respuestas en un mismo componente.

- `src/features/dashboard/view/components/ProductsSection.jsx`
  - hace `fetch('/api/tiendas/by-user?...')`
  - luego llama servicios legacy para productos.
  - combina permisos, carga de tienda, carga de productos y renderizado.

Conclusión: hay violaciones directas de SRP y de separacion view/viewmodel/application.

### 2.4 Supabase directo fuera de repositories

Hay acceso directo a Supabase fuera del lugar permitido.

Caso verificado:

- `src/features/dashboard/hooks/useProductsRealtime.js`
  - importa `supabase` desde `src/lib/supabaseClient`
  - se suscribe a realtime sobre `producto`
  - esto deberia estar encapsulado en `infrastructure/` y no en un hook de UI.

Conclusión: la regla principal del proyecto sigue rota en frontend.

### 2.5 API routes con logica de negocio y acceso a datos directo

Varias API routes siguen funcionando como controllers gordos y no como thin controllers.

Casos verificados:

- `pages/api/usuarios/buscar.js`
  - usa `supabaseAdmin` directo.
  - consulta `usuario`, `organizacion` y `miembros_organizacion` en el mismo handler.
  - filtra miembros rechazados y propietario dentro del controller.
  - excede claramente el limite de 40 lineas reales.

- `pages/api/usuarios/sync.js`
  - sigue siendo endpoint de alto riesgo por tamano y por coordinacion de modelos.

- `pages/api/search/index.js`
  - sigue siendo endpoint sospechoso por complejidad y tamano.

Conclusión: el borde HTTP todavia carga demasiada logica de negocio.

### 2.6 `backend/supabase/models/` sigue expuesto como servicio global

En vez de entrar por repositories del feature, varias API routes importan modelos del backend legacy.

Patron verificado:

- `pages/api/_lib/auth-helpers.js`
- `pages/api/usuarios/[id].js`
- `pages/api/usuarios/me.js`
- `pages/api/usuarios/sync.js`

Conclusión: `backend/supabase/models/` esta actuando como data layer publico global, y eso rompe el ownership por feature.

### 2.7 Deuda de organizacion fuera de features (raiz y estructuras transversales)

Hallazgos verificables de organizacion y buenas practicas:

- `pages/index.jsx.backup` y `pages/index-fixed.jsx.backup` siguen en raiz.
- `public/favicon.ico.backup` sigue en assets publicos.
- `components/` y `lib/` en raiz mantienen piezas activas que no estan claramente gobernadas por feature.
- `src/services/` y `src/store/` siguen coexistiendo con `src/features/`, lo que dificulta ownership.

Conclusión: hay deuda de higiene de repo (archivos backup, estructuras paralelas, ownership difuso).

## 3. Problemas SOLID mas graves

### SRP roto

Archivos que mezclan demasiadas responsabilidades:

- `src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx`
- `src/features/administracionBD/view/pages/GestionarContactosPage.jsx`
- `src/features/filtro/index.jsx`
- `src/features/dashboard/view/components/ProductsSection.jsx`
- `pages/api/usuarios/buscar.js`

### DIP roto

- `src/features/dashboard/hooks/useProductsRealtime.js` depende de Supabase directo.
- multiples API routes dependen de `backend/supabase/models/` en vez de repositories del feature.

### ISP roto

- componentes monoliticos en dashboard y administracion reciben y gestionan demasiados estados internos.

### OCP fragil

- varias paginas administrativas siguen creciendo via condicionales y handlers inline en lugar de extraer servicios o casos de uso.

### LSP en riesgo

- no hay contratos explicitos y consistentes por repository/use-case en varios features incompletos.
- coexisten rutas de datos legacy y nuevas sin interfaz de dominio estable.

Consecuencia: el reemplazo de implementaciones rompe expectativas de retorno en capas superiores.

## 4. Duplicacion y archivos sospechosos

Hotspots de duplicacion detectados por `jscpd`:

- `src/features/store/view/pages/components/SummarySection1.jsx`
- `pages/api/estadisticas/productos/top.js`
- `pages/api/imagenes/index.js`
- `src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx`
- `src/features/administracionBD/view/pages/GestionarContactosPage.jsx`
- `pages/404.jsx`
- `pages/_error.jsx`

Pares redundantes o con ownership dudoso:

- `src/shared/data/Tienda/storeService.js`
- `src/shared/data/CardsProductos/service.js`
- `src/shared/data/Plazoletas/service.js`
- `src/shared/data/RedesSociales/service.js`
- `src/shared/data/ContactoEmpresa/service.js`

Conclusión: la duplicacion no es solo texto repetido; tambien es duplicacion de responsabilidad entre frontend legacy, API y backend legacy.

## 5. Que areas deberian considerarse mas sanas

Estas areas no deben usarse como excusa para ignorar deuda, pero si como referencia de estilo o direccion:

- `backend/epayco/` como referencia de capas mas claras.
- `backend/cache/` y `pages/api/images/` como ejemplo de infraestructura con objetivo tecnico concreto.
- `.github/agent-tooling/` como ejemplo de organizacion y validacion automatizada ya integrada.

## 5.1 Areas con atencion inmediata por buenas practicas

- `public/`: definir politica de backups y limpieza de assets publicados.
- `scripts/`: definir owner y periodicidad de uso por carpeta (`qa/`, `ops/`, `diagnostics/`, etc.).
- `docs/`: consolidar mapa de documentacion viva vs historica.
- `styles/`: documentar estrategia por feature vs global para evitar acoplamiento visual.

## 6. Implicaciones para las tareas

### TAREA-01 debe atacar

- inventario real de `src/shared/data/` por ownership.
- mapeo feature -> capas faltantes.
- lista de imports prohibidos desde view/viewmodel hacia `src/shared/data/`.
- lista de endpoints que aun importan backend legacy directo.
- inventario de carpetas raiz fuera del modelo por features (`components/`, `lib/`, `src/services/`, `src/store/`, `src/pages/`).
- inventario de archivos backup y legado visible en `pages/` y `public/`.

### TAREA-02 debe atacar

- reconstruccion de `store`, `products`, `dashboard`, `category`, `auth`, `catalog`.
- extraccion de fetch fuera de componentes y paginas.
- migracion de hooks legacy a `viewmodel/`.
- eliminacion gradual de dependencia a `src/shared/data/` desde UI.

### TAREA-03 debe atacar

- `pages/api/usuarios/buscar.js`
- `pages/api/usuarios/sync.js`
- `pages/api/search/index.js`
- resto de API routes con acceso directo a modelos/backend legacy.
- consolidacion final de ownership para componentes/lib globales que queden fuera de features.

## 7. Reglas adicionales para cualquier refactor futuro

- No mover archivos solo para que la estructura se vea bonita; mover responsabilidad real.
- No reemplazar un import prohibido por otro helper legacy escondido.
- No dejar `fetch()` dentro de componentes si el objetivo es MVVM.
- No dejar `supabase` dentro de hooks de UI.
- No dejar `backend/supabase/models/` como dependencia publica de API routes nuevas.
- No agregar nuevos archivos `.backup`, `.old`, `.deprecated` en rutas de runtime.
- No crear nuevos servicios en `src/shared/data/` sin owner y fecha de migracion.
- No mezclar componentes de negocio en `components/` global si pertenecen a un feature.

## 8. Resumen operativo para el agente

Si el agente recibe un prompt de reorganizacion arquitectonica, debe partir de estas verdades del repo:

1. El principal problema actual esta en el frontend, no solo en API routes.
2. `src/shared/data/` sigue activo y es deuda arquitectonica central.
3. La estructura por feature existe visualmente, pero no funcionalmente.
4. Los peores puntos SOLID estan en paginas/componentes administrativos, filtro y dashboard.
5. Las tareas deben nombrar archivos concretos y no solo objetivos abstractos.

## 9. Criterio de calidad para este contexto (cuando se considera completo)

Este contexto se considera suficientemente completo cuando, ademas de lo actual, tenga:

- inventario por carpeta raiz con owner tecnico y estado (activo, transicional, legacy).
- inventario de endpoints por dominio con estado (thin, mixed, fat controller).
- inventario de features con capas presentes/ausentes y deuda principal.
- inventario de hotspots SOLID con severidad y plan de mitigacion.
- inventario de backups/deprecated y decision tomada (eliminar, archivar, migrar).

Hasta que ese inventario exista, este archivo debe tratarse como contexto auditado fuerte pero aun incremental.
