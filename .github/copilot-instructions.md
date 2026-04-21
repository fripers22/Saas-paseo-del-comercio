---
applyTo: "**"
---

# Proyecto: Paseo del Comercio

Centro comercial virtual Next.js + Supabase + Cloudflare R2. El equipo está en proceso de reorganización arquitectónica activa.

## Stack

- **Frontend:** Next.js 14 (pages router), React, CSS Modules
- **Backend:** Next.js API routes (Node.js), Supabase (PostgreSQL + Auth), Cloudflare R2
- **Testing:** Vitest
- **Infra:** Docker Compose

## Arquitectura activa

El proyecto sigue **Clean Architecture + MVVM** por feature:

```
src/features/<nombre>/
├── domain/        → Entidades puras (CERO dependencias externas)
├── application/   → Use-cases (sin HTTP, sin Supabase directo)
├── infrastructure/→ Repositorios (única capa con Supabase)
├── view/          → Componentes y páginas React (sin lógica de negocio)
└── viewmodel/     → Hooks de estado UI (solo fetch a /api/, sin Supabase)

pages/api/<dominio>/ → Thin controllers (< 40 líneas reales)
backend/             → Infraestructura compartida (cliente Supabase, caché, R2)
```

## Contexto operativo obligatorio

La arquitectura anterior es el objetivo, no el estado real completo del repo.
Antes de reorganizar modulos importantes, consultar tambien:

- `.github/project-context/architecture-current-state.md`

Ese archivo documenta el estado auditado actual, incluyendo:

- features incompletos por capa
- imports prohibidos desde `src/shared/data/`
- hooks con Supabase directo
- componentes y paginas con `fetch()` inline
- API routes con logica de negocio y acceso a datos directo

## Regla fundamental

**Nunca mover datos de Supabase en capas que no sean `infrastructure/repositories/`.**

Si estás escribiendo `.from('tabla')` en una página, componente, hook o use-case → es una violación arquitectónica. Mueve esa query a un repositorio.

`src/shared/data/` es una capa transicional legacy. No debe ser importada directamente por vistas o páginas; debe migrarse a features y quedar encapsulada en viewmodel o servicios del feature.

## Límites máximos obligatorios

- API routes: 40 líneas reales
- Entidades / value objects: 120 líneas reales
- Use-cases: 120 líneas reales
- Repositories: 150 líneas reales
- Hooks / viewmodels: 120 líneas reales
- Componentes React: 150 líneas reales
- Páginas React: 180 líneas reales

Si un archivo supera su límite, dividirlo por responsabilidad antes de seguir agregando lógica.

## Convenciones de nombres

| Tipo | Patrón |
|------|--------|
| Componente | `PascalCase.jsx` |
| Hook | `use + PascalCase.js` |
| Use case | `kebab-case.use-case.js` |
| Repositorio | `kebab-case.repository.js` |
| Entidad | `PascalCase.js` |

## Idioma

- Código: inglés (variables, funciones, clases)
- Mensajes de error al usuario: español
- Comentarios en código: español
- Documentación y README: español

## Estándares globales

- Contratos JSON, nombres de funciones, nombres de archivos y ramas técnicas: inglés
- Fechas y timestamps: ISO-8601
- Tiempo de referencia: UTC
- DB legacy puede permanecer en `snake_case` solo dentro de repositories o mappers
- Evitar formato dependiente de región en `domain/` y `application/`

## Documentación obligatoria

- Toda carpeta estratégica o feature reorganizado debe terminar con un `README.md` conciso
- La documentación obsoleta, duplicada o de migraciones históricas debe inventariarse, consolidarse y eliminarse si ya no aplica

## Configuración y Docker

- `.env.example` es el contrato global único de variables
- `.env.local`, `.env.docker` y `.env.production*` son derivados por entorno
- No agregar variables nuevas fuera de `.env.example`
- La estructura Docker debe tender a ser explícita y ordenada, reduciendo duplicación de archivos compose en raíz cuando sea seguro hacerlo

## Seguridad (obligatorio)

- Nunca exponer `SUPABASE_SERVICE_ROLE_KEY` ni `EPAYCO_PRIVATE_KEY` en respuestas de API ni en logs
- Nunca retornar `error.stack` en respuestas de producción
- Siempre validar los parámetros de entrada en las API routes antes de procesarlos

## Agente disponible

Para tareas de reorganización arquitectónica, usar el agente `refactorizacion-arquitectura`.
