# lib/ — Utilidades Shared Transversales

Este directorio contiene **solo** utilidades compartidas de infraestructura transversal que no pertenecen a ningún feature específico.

## Reglas de Ownership

### ✅ Permitido en lib/

Solo se permite código que cumpla **todos** estos criterios:

1. **Transversal:** Usado por múltiples features SIN lógica de dominio específica
2. **Sin estado de negocio:** No contiene entidades, reglas de negocio o datos de dominio
3. **Infraestructura:** Logging, navegación, configuración, adaptadores de terceros
4. **Documentado:** Tiene propósito claro y ejemplos de uso

### ❌ Prohibido en lib/

- ❌ Clientes de Supabase (usar `backend/supabase/config/`)
- ❌ Lógica de negocio o dominio (usar `src/features/<nombre>/domain/` o `application/`)
- ❌ Repositorios o acceso a datos (usar `src/features/<nombre>/infrastructure/repositories/`)
- ❌ Componentes React (usar `src/features/<nombre>/view/components/` o `src/shared/components/`)
- ❌ Hooks de negocio (usar `src/features/<nombre>/viewmodel/`)
- ❌ Código sin dueño claro o "temporal"

## Contenido Actual (Auditado)

### ✅ `logger.js`
- **Propósito:** Sistema centralizado de logging por niveles
- **Uso:** `import logger from '@/lib/logger'; logger.info('mensaje');`
- **Estado:** APROBADO - Utilidad transversal válida

### ✅ `navigation.js`
- **Propósito:** Adaptador de compatibilidad Next.js (Link, useNavigate, useLocation)
- **Uso:** `import { Link, useNavigate } from '@/lib/navigation';`
- **Estado:** APROBADO - Adaptador de infraestructura transversal
- **Nota:** Permite migración gradual de código legacy que usaba react-router-dom

### ✅ `storage/`
- **Propósito:** Abstracción de almacenamiento de imágenes (Cloudflare R2, etc.)
- **Archivos:**
  - `config.js` - Configuración centralizada de storage
  - `ImageStorageService.js` - Servicio principal de almacenamiento
  - `adapters/CloudflareR2Adapter.js` - Adaptador específico de R2
- **Uso:** `import ImageStorage from '@/lib/storage/ImageStorageService';`
- **Estado:** APROBADO - Infraestructura de storage transversal

### ❌ ~~`supabaseClient.js`~~ (ELIMINADO)
- **Estado:** ELIMINADO en Activity #9
- **Razón:** Duplicado de `backend/supabase/config/supabase.client.config.js`
- **Migración:** Todos los imports actualizados a usar `backend/supabase/config/`

## Protocolo de Adición

Si necesitas agregar un archivo nuevo a `lib/`:

1. **Pregunta clave:** ¿Este código tiene dueño de feature específico?
   - Si **SÍ** → NO va en lib/, va en `src/features/<nombre>/`
   - Si **NO** → Continúa a paso 2

2. **Clasificación:**
   - ¿Es configuración/adaptador/utilidad de infraestructura? → Puede ir en lib/
   - ¿Es lógica de negocio/dominio? → **NO** va en lib/

3. **Documentación obligatoria:**
   - Agregar entrada en este README explicando propósito y uso
   - Incluir comentario JSDoc en el archivo
   - Justificar por qué es transversal y no de un feature

4. **Validación:**
   - Debe ser importado por al menos 2 features diferentes
   - No debe contener lógica de negocio específica
   - Debe tener propósito de infraestructura claro

## Historia de Cleanup

### Activity #9 (TAREA-02 Sprint 2) - Abril 2026

**Problema:**
- lib/supabaseClient.js duplicado (existía en backend/supabase/config/)
- 6 repositories importando desde lib/ en lugar de backend/
- Ownership difuso

**Solución:**
- ✅ Actualizado 6 repositories para importar desde `backend/supabase/config/supabase.client.config.js`
- ✅ Eliminado `lib/supabaseClient.js`
- ✅ Documentado lib/ raíz con reglas claras

**Archivos actualizados:**
- `src/features/store/infrastructure/repositories/store.repository.js`
- `src/features/products/infrastructure/repositories/product.repository.js`
- `src/features/catalog/infrastructure/repositories/catalog.repository.js`
- `src/features/auth/infrastructure/repositories/auth.repository.js`
- `src/features/category/infrastructure/repositories/category.repository.js`
- `src/features/dashboard/infrastructure/repositories/dashboard.repository.js`

## Mantenimiento

lib/ debe revisarse periódicamente para:

1. Verificar que no se agregue código sin dueño
2. Migrar código que gane ownership específico de feature
3. Consolidar utilidades similares
4. Mantener documentación actualizada

**Última auditoría:** Abril 2026 (Activity #9)
