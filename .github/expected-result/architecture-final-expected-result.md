# Resultado Esperado: Arquitectura 100% Lista

## Proposito

Este archivo define el estado final exacto de arquitectura esperado al completar:

1. TAREA-01
2. TAREA-02
3. TAREA-03

Es la referencia unica para decidir si la fase de arquitectura esta realmente cerrada.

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

---

## Checklist de verificacion (solo arquitectura)

Usar este checklist al cierre de cada tarea y al cierre de fase.

### Checklist de cierre TAREA-01

1. Bloqueadores en hotspots definidos resueltos.
2. Alcance UI tocado con cero imports prohibidos a shared legacy.
3. Alcance UI tocado con cero uso directo de Supabase.
4. Backups runtime listados en la tarea eliminados.

### Checklist de cierre TAREA-02

1. Features store/products/dashboard/category/auth/catalog completos por capas.
2. Archivos frontend intervenidos con cero imports directos legacy en capas UI.
3. Archivos frontend intervenidos con cero Supabase directo en capas UI.
4. Archivos view intervenidos con cero fetch de negocio.

### Checklist de cierre TAREA-03

1. Rutas criticas users/search/API edge convertidas a thin controllers.
2. Handlers API intervenidos con cero logica directa de negocio/query.
3. Handlers API intervenidos sin stack traces en respuestas.
4. Handlers API intervenidos sin createClient no permitido.

### Checklist de cierre de fase (TAREA-01 + TAREA-02 + TAREA-03)

1. TAREA-01 aprobada.
2. TAREA-02 aprobada.
3. TAREA-03 aprobada.
4. phase1/phase2/phase3 ejecutados sin nuevos CRITICAL.
5. Estado final de task-completion-validator: APROBADO.

---

## Definicion de terminado arquitectonico

La fase de arquitectura esta COMPLETA solo cuando:

1. las tres tareas estan aprobadas al 100%,
2. todos los gates obligatorios de este archivo se cumplen,
3. no existe ninguna excepcion arquitectonica abierta.

Si falla una sola condicion, la fase de arquitectura NO esta cerrada.

---

## Como debe usar este archivo el agente personalizado

En cada sprint y tarea, el agente debe:

1. leer este archivo antes de intervenir,
2. usarlo como contrato de cierre,
3. reportar cumplimiento/no cumplimiento contra estos gates exactos,
4. rechazar el cierre si un gate no se cumple.
