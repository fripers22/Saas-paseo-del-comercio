---
applyTo: "src/features/**"
---

# Reglas para archivos de features

Estás trabajando en un módulo de feature de `src/features/`. Sigue estas reglas obligatorias:

## Reglas de capas

- **`domain/entities/`** → Solo propiedades, validaciones y métodos de negocio puros. NO importar Supabase, fetch, React ni nada externo.
- **`application/use-cases/`** → Orquestar repositorio + entidad. NO importar Supabase directamente ni usar `req`/`res`.
- **`infrastructure/repositories/`** → Única capa que accede a Supabase. Importar SOLO desde `backend/supabase/config/client.js`.
- **`view/components/`** → Solo JSX y props. NO llamar a Supabase ni a use-cases directamente.
- **`view/pages/`** → Solo composición de componentes y uso del hook del viewmodel.
- **`viewmodel/`** → Hooks de React que gestionan estado de UI. Solo llaman a `/api/...` via `fetch`, NO a Supabase directamente.
- **`src/shared/data/`** → Capa transicional legacy. NO importarla desde `view/components/` ni `view/pages/`. Si aún se usa, encapsularla temporalmente desde `viewmodel/` y planear su migración al feature correcto.

## Convenciones de nombres

- Componentes: `PascalCase.jsx`
- Hooks: `use + PascalCase.js`
- Use cases: `kebab-case.use-case.js`
- Repositorios: `kebab-case.repository.js`
- Entidades: `PascalCase.js`

## Antes de modificar cualquier archivo aquí

1. Verificar en qué capa estás (`domain`, `application`, `infrastructure`, `view`, `viewmodel`)
2. Confirmar que los imports respetan las reglas de capas definidas arriba
3. Si necesitas mover lógica, leer primero el archivo destino para no duplicar
4. Si el archivo supera su límite de tamaño, dividirlo antes de agregar más lógica

## Límites máximos obligatorios

- Entidades / value objects: 120 líneas reales
- Use-cases: 120 líneas reales
- Repositories: 150 líneas reales
- Hooks / viewmodels: 120 líneas reales
- Componentes React: 150 líneas reales
- Páginas React: 180 líneas reales

Si un archivo supera el límite, extraer submódulos por responsabilidad.

## Documentación mínima obligatoria

Si una tarea crea o reorganiza un feature, ese feature debe terminar con un `README.md` conciso que explique:

1. Propósito
2. Estructura de capas
3. Dependencias
4. API pública del feature
5. Qué no debe ir en ese feature

## Señal de alerta

Si estás a punto de escribir `createClient(...)` o `.from('tabla').select(...)` fuera de `infrastructure/repositories/`, STOP — estás violando la arquitectura.
