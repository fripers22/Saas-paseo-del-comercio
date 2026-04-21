---
name: audit-feature
description: Audita un feature completo de src/features/ para identificar qué capas faltan, qué lógica está mal ubicada y qué debe refactorizarse. Retorna un diagnóstico con prioridades.
argument-hint: "[nombre del feature: products, store, auth, etc.]"
---

Audita el feature `{{FEATURE_NAME}}` del proyecto Paseo del Comercio.

## Instrucciones para el agente

1. **Leer la carpeta completa** de `src/features/{{FEATURE_NAME}}/` y listar todos los archivos existentes.

2. **Verificar qué capas existen** y cuáles faltan:
   - [ ] `domain/entities/` — entidades de dominio puras
   - [ ] `application/use-cases/` — casos de uso
   - [ ] `infrastructure/repositories/` — repositorios de datos
   - [ ] `view/components/` — componentes presentacionales
   - [ ] `view/pages/` — páginas del feature
   - [ ] `viewmodel/` — hooks de estado UI

3. **Buscar lógica mal ubicada** para este feature:
   - Buscar en `pages/api/` cualquier ruta relacionada con el feature y verificar si contiene lógica de negocio
   - Buscar en `backend/supabase/services/` servicios que pertenezcan a este feature
   - Buscar en los componentes existentes si hay llamadas a Supabase o lógica de negocio

4. **Identificar violaciones SOLID**:
   - Componentes con más de una responsabilidad
   - Hooks que acceden a Supabase directamente
   - Imports cruzados entre capas no permitidas

5. **Generar reporte de diagnóstico** con este formato:

```
## Diagnóstico: Feature {{FEATURE_NAME}}

### Capas existentes
- ✅ view/ → [lista archivos]
- ❌ domain/ → FALTA
- ❌ application/ → FALTA
- ❌ infrastructure/ → FALTA
- ⚠️ viewmodel/ → Existe pero [problema]

### Lógica mal ubicada
- [archivo] → [descripción del problema]

### Violaciones SOLID
- [archivo] → [principio violado] → [cómo corregir]

### Plan de acción (priorizado)
1. [Acción más crítica]
2. [Siguiente acción]
3. ...

### Estimado de complejidad
- ⬛ Alta / 🟧 Media / 🟩 Baja
```
