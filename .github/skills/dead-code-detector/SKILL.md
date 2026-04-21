---
name: dead-code-detector
description: >
  Guía para identificar y eliminar de forma segura código muerto, archivos
  deprecated que siguen activos, lógica duplicada y archivos sin uso real en
  el proyecto. SIEMPRE verificar quién usa el código antes de eliminar.
argument-hint: "[carpeta o archivo a auditar]"
---

# Detector de Código Muerto

## ¿Cuándo usar este skill?

- Hay archivos con comentario `// DEPRECADO` o `// TODO: eliminar`
- Hay archivos `.backup` en el proyecto
- Hay servicios en `backend/supabase/services/` que duplican lógica de otro lugar
- Hay imports que apuntan a archivos que ya no existen
- Hay rutas API que ya no se llaman desde el frontend

---

## Categorías de código muerto en este proyecto

### 1. Archivos `.backup` detectados

```
pages/index.jsx.backup
pages/index-fixed.jsx.backup
```

**Proceso:**
1. Verificar si el contenido difiere del archivo actual (`index.jsx`)
2. Si el contenido ya está integrado en el archivo actual → eliminar
3. Si tiene algo que no está en el actual → revisar con el equipo antes de eliminar
4. Nunca eliminar sin confirmación del equipo

### 2. Endpoints deprecated activos

```
pages/api/products/index.js   → marcado como DEPRECADO, redirige a /api/cardsproductos
```

**Proceso:**
```
1. Buscar en todo el proyecto quién llama a '/api/products'
   (buscar la ruta en archivos .js, .jsx, .ts, .tsx)
2. Si nadie lo llama → anotar para eliminar
3. Si hay callers → primero actualizar los callers al endpoint nuevo
4. Eliminar solo después de verificar que los callers fueron migrados
```

### 3. Servicios duplicados

```
backend/supabase/services/store.service.js   ← ¿duplica lógica de stores.service.js?
backend/supabase/services/stores.service.js  ← ¿cuál es el correcto?
```

**Proceso:**
```
1. Leer ambos archivos
2. Identificar funciones duplicadas o solapadas
3. Determinar cuál tiene la versión más completa/correcta
4. Consolidar en un solo archivo (en el feature correspondiente)
5. Actualizar todos los imports
6. Eliminar el archivo redundante
```

### 4. Archivos README y documentación de migración anticuada

```
src/features/organization/IMPLEMENTACION_COMPLETADA.md
src/features/organization/MIGRACION_CSS_MODULES.md
src/features/organization/ESTRUCTURA_VISUAL.js
src/features/organization/EJEMPLOS.md
src/features/organization/GUIA_PRUEBA.md
src/features/organization/PREVIEW_VISUAL.js
src/features/organization/REFERENCIA_RAPIDA.md
REFACTORING_COMPLETE.md (raíz del proyecto)
```

Estos archivos son documentación temporal de migraciones ya completadas. Evaluar con el equipo si aún son útiles o pueden archivarse.

---

## Proceso de verificación antes de eliminar

### Nunca eliminar sin verificar. Siempre hacer:

```bash
# 1. Buscar quién importa el archivo
grep -r "nombre-del-archivo" src/ pages/ --include="*.js" --include="*.jsx"

# 2. Buscar quién llama al endpoint
grep -r "'/api/ruta'" src/ pages/ --include="*.js" --include="*.jsx"

# 3. Verificar si hay tests que lo usan
grep -r "nombre-del-archivo" __tests__/ --include="*.js"
```

### Regla de oro:
```
Si el resultado del grep está vacío → seguro para eliminar (con confirmación del equipo)
Si el resultado tiene matches → primero actualizar los callers, luego eliminar
```

---

## Proceso para limpiar importaciones rotas

Después de mover o eliminar un archivo:

```
1. Buscar el nombre del archivo eliminado en todo el proyecto
2. Para cada match encontrado:
   a. Actualizar el import al nuevo path
   b. O eliminar el import si ya no se necesita
3. Verificar que la aplicación compila sin errores
```

---

## Señales de código duplicado

```javascript
// Señal 1: Dos funciones con nombres similares que hacen lo mismo
export async function getStore(id) { ... }        // en store.service.js
export async function fetchStoreById(id) { ... }  // en stores.service.js

// Señal 2: Mismo createClient en múltiples archivos
const supabaseAdmin = createClient(url, key);     // en products.js
const supabaseAdmin = createClient(url, key);     // en tiendas.js → duplicación
// Solución: usar backend/supabase/config/client.js una sola vez

// Señal 3: La misma query SQL duplicada en varios archivos
.from('producto').select('id, nombre, precio_base') // en 3 archivos distintos
```

---

## Inventario de código muerto conocido

| Archivo / Patrón | Tipo | Acción recomendada |
|-----------------|------|-------------------|
| `pages/index.jsx.backup` | Archivo backup | Verificar, luego eliminar |
| `pages/index-fixed.jsx.backup` | Archivo backup | Verificar, luego eliminar |
| `pages/api/products/index.js` | Endpoint deprecated activo | Migrar callers, luego eliminar |
| `backend/supabase/services/store.service.js` | Posible duplicado | Comparar con stores.service.js |
| `backend/supabase/services/stores.service.js` | Posible duplicado | Consolidar en feature store/ |
| `src/services/organizationService.js` | Servicio sin hogar | Mover al feature organization/ |
| `src/features/catalog/` | Feature vacío (solo README) | Implementar o eliminar README |

---

## Checklist de validación

- [ ] Cada archivo eliminado fue buscado por imports antes de borrarlo
- [ ] Los archivos `.backup` fueron revisados con el equipo
- [ ] Los endpoints deprecated ya no tienen callers activos
- [ ] Los servicios duplicados fueron consolidados en un solo lugar
- [ ] No hay `createClient` de Supabase duplicado fuera de `backend/supabase/config/`
