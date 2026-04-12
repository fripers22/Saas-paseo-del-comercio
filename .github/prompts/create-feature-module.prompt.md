---
name: create-feature-module
description: Crea un módulo de feature completo desde cero o completa uno existente, siguiendo la estructura Clean Architecture + MVVM definida para el proyecto.
argument-hint: "[nombre del feature] [tabla de BD principal]"
---

Crea o completa el módulo del feature `{{FEATURE_NAME}}` para la tabla de BD `{{TABLE_NAME}}`.

## Instrucciones para el agente

### Fase 1: Diagnóstico previo

1. Verificar si `src/features/{{FEATURE_NAME}}/` ya existe y qué tiene.
2. Buscar si existe lógica relacionada en:
   - `pages/api/{{FEATURE_NAME}}/` o similar
   - `backend/supabase/services/`
   - `backend/supabase/models/`
3. Buscar el esquema de la tabla `{{TABLE_NAME}}` en `backend/supabase/models/` o en cualquier query existente para conocer los campos.

### Fase 2: Crear la estructura de carpetas

Crear la estructura completa si no existe:

```
src/features/{{FEATURE_NAME}}/
├── domain/entities/
├── application/use-cases/
├── infrastructure/repositories/
├── view/components/
├── view/pages/
└── viewmodel/
```

### Fase 3: Implementar cada capa en orden

Seguir el skill `feature-module-creator` para implementar:

1. **Entidad** en `domain/entities/{{FeatureName}}.js`
   - Basada en los campos de la tabla `{{TABLE_NAME}}`
   - Solo propiedades + validaciones + toJSON()

2. **Repositorio** en `infrastructure/repositories/{{feature-name}}.repository.js`
   - Operaciones CRUD básicas para `{{TABLE_NAME}}`
   - Importar cliente de `backend/supabase/config/client.js`

3. **Use-cases** en `application/use-cases/`
   - `get-{{feature-name}}.use-case.js`
   - `create-{{feature-name}}.use-case.js`
   - `update-{{feature-name}}.use-case.js` (si aplica)

4. **Hook** en `viewmodel/use{{FeatureName}}List.js`
   - Llama a `/api/{{feature-name}}` via fetch
   - Gestiona: items, loading, error

5. **Componente** en `view/components/{{FeatureName}}Card.jsx` (si aplica)
   - Solo props y renderizado, sin lógica de negocio

6. **API route** en `pages/api/{{feature-name}}/index.js`
   - Thin controller que delega al use-case

### Fase 4: Reporte final

Al terminar, generar un resumen de:
- Archivos creados (con ruta completa)
- Funcionalidades implementadas
- Lo que queda pendiente (features opcionales, tests, etc.)
