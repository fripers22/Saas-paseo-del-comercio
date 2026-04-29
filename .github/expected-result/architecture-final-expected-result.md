# Resultado Esperado: Arquitectura 100% Lista

## Proposito

Este archivo define el estado final exacto de arquitectura esperado para el proyecto.

Es la referencia unica para decidir si la fase de arquitectura esta realmente cerrada.

Regla de alcance global:

- El objetivo cubre todo el repositorio sin excepciones.
- Ninguna ruta raiz puede quedar fuera por conveniencia.

---

## Arquitectura objetivo final

### 1) Estructura centrada en features en src/features

Cada feature prioritario debe terminar con capas reales (no carpetas vacias):

- domain
- application
- infrastructure
- view
- viewmodel

Features prioritarios que deben quedar completamente alineados:

1. store
2. products
3. dashboard
4. category
5. auth
6. catalog

### 2) API como thin controllers en pages/api

Las API routes solo deben hacer:

1. validacion de entrada
2. delegacion a use-case
3. mapeo de respuesta HTTP

Las API routes NO deben contener:

- reglas de negocio
- queries directas a tablas
- creacion directa de cliente fuera de config autorizada

### 3) Limites de acceso a datos

El acceso a datos debe estar aislado en repositories/infrastructure.

Las capas UI (view/viewmodel) no deben llamar Supabase de forma directa.

### 4) Contencion de legado

Los modulos legacy transicionales no deben importarse directo desde capas UI.

Los archivos backup/deprecated no deben seguir activos en rutas de runtime.

### 5) Ordenamiento integral de rutas raiz (sin excepciones)

Las siguientes rutas deben quedar con estado final definido y ejecutado:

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

Estado final obligatorio por ruta:

1. owner tecnico definido,
2. responsabilidad explicita,
3. limites de capa documentados,
4. deuda pendiente registrada,
5. sin estructuras paralelas activas sin plan aplicado.

---

## Mapa grafico final obligatorio

Este mapa define visualmente el estado final esperado.
Si el estado real no coincide con este mapa, la arquitectura no esta cerrada.

### A) Mapa estructural final (repo)

```text
repo/
|- .github/                    -> gobernanza, tareas, skills, contrato final
|- backend/                    -> infraestructura compartida (supabase, cache,r2)
|- pages/
|  `- api/                 -> thin controllers (sin negocio ni queries directas)
|- src/
|  `- features/
|     `- <feature>/
|        |- domain/            -> entidades y value objects puros
|        |- application/       -> use-cases y servicios de aplicacion
|        |- infrastructure/    -> repositories (acceso a datos)
|        |- view/              -> componentes/paginas de UI
|        `- viewmodel/         -> hooks de estado UI (fetch a /api)
|- components/                 -> solo shared UI transversales
|- lib/                        -> utilidades shared transversales
|- scripts/                    -> scripts con owner y ciclo de vida definido
|- docs/                       -> documentacion vigente consolidada
|- public/                     -> assets activos (sin backups/deprecated)
`- styles/                     -> estilos globales con alcance definido
```

### B) Mapa de flujo final (datos y responsabilidades)

```text
Usuario
	-> View (src/features/*/view)
	-> ViewModel (src/features/*/viewmodel)
	-> API Route (pages/api/*) [thin controller]
	-> UseCase (src/features/*/application/use-cases)
	-> Repository (src/features/*/infrastructure/repositories)
	-> backend/supabase/config
	-> Supabase / R2
```

---

## Condiciones arquitectonicas no negociables

Para declarar arquitectura al 100%, todas las condiciones siguientes deben cumplirse.

### A) Pureza de capas

1. Cero acceso directo a Supabase en capas UI.
2. Cero logica de negocio dentro de handlers API.
3. Cero imports prohibidos desde capa legacy hacia capas UI.

### B) Completitud estructural

1. 6/6 features prioritarios completos con capas reales.
2. Dominios API criticos refactorizados a thin controllers.

### C) Limpieza de legado

1. Archivos backup runtime eliminados de rutas activas.
2. Cero dependencia legacy sin resolver en archivos tocados por las tres tareas.

### D) Cierre medible

1. Cero nuevos hallazgos CRITICAL introducidos por TAREA-01/02/03.
2. Todas las actividades definidas en las tres tareas completadas (12/12 cada una).
3. Cero excepciones abiertas en el alcance de arquitectura al cierre de fase.

### E) Cobertura total del repo

1. 100% de rutas raiz clasificadas y cerradas (target/transicional/eliminar).
2. 0 rutas raiz sin decision arquitectonica.
3. 0 estructuras paralelas activas sin plan de consolidacion ejecutado.

---

## Checklist de verificacion arquitectonica

Usar este checklist para verificar el estado de la arquitectura.

### Completitud estructural

1. Features store/products/dashboard/category/auth/catalog completos por capas.
2. Archivos frontend con cero imports directos legacy en capas UI.
3. Archivos frontend con cero Supabase directo en capas UI.
4. Archivos view con cero fetch de negocio.
5. Bloqueadores en hotspots definidos resueltos.
6. Alcance UI con cero imports prohibidos a shared legacy.
7. Backups runtime eliminados.

### API y backend

1. Rutas criticas users/search/API edge convertidas a thin controllers.
2. Handlers API con cero logica directa de negocio/query.
3. Handlers API sin stack traces en respuestas.
4. Handlers API sin createClient no permitido.

### Cierre integral

1. Todas las rutas raiz del repositorio con estado final aplicado.
2. Cero archivos backup/deprecated activos en runtime en todo el repositorio.
3. Cero excepciones arquitectonicas globales abiertas.

---

## Definicion de terminado arquitectonico

La fase de arquitectura esta COMPLETA solo cuando:

1. todos los gates obligatorios de este archivo se cumplen,
2. no existe ninguna excepcion arquitectonica abierta,
3. todas las rutas raiz del repo quedaron ordenadas con cierre verificable.

Si falla una sola condicion, la fase de arquitectura NO esta cerrada.
