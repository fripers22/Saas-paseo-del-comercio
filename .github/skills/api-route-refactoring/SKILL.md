---
name: api-route-refactoring
description: >
  Guía para identificar y refactorizar API routes que contienen lógica de
  negocio, queries directas a Supabase o transformaciones de datos. El objetivo
  es convertirlas en thin controllers que solo validan entrada, delegan a un
  use case y retornan la respuesta. Úsalo sobre cualquier archivo en pages/api/
  que tenga más de 40 líneas de código real.
argument-hint: "[ruta-del-archivo pages/api/...]"
---

# Refactorización de API Routes

## ¿Cuándo usar este skill?

Una API route necesita refactorización si contiene:
- `createClient(...)` de Supabase dentro del archivo
- `.from('tabla').select(...)` directamente en el handler
- Más de 40 líneas de código real (sin contar comentarios y líneas en blanco)
- Lógica condicional de negocio (`if (condicion) { aplicarRegla() }`)
- Transformaciones de datos complejas antes de responder
- Comentarios que dicen `// DEPRECADO` pero el archivo sigue activo

---

## Antes de empezar: mapear el archivo

```
1. Leer el archivo completo
2. Identificar las secciones:
   a. Configuración del cliente Supabase     → mover a backend/supabase/config/
   b. Queries a la base de datos             → mover a infrastructure/repository
   c. Transformaciones / lógica de negocio   → mover a application/use-case
   d. Validación de entrada                  → queda en la API route
   e. Construcción de respuesta HTTP         → queda en la API route
3. Identificar el feature al que pertenece este endpoint
4. Verificar si ese feature ya tiene infrastructure/ y application/
```

---

## Diagnóstico rápido: qué muevo a dónde

| Código en la API route | Se mueve a |
|------------------------|------------|
| `createClient(url, key)` | `backend/supabase/config/client.js` |
| `.from('tabla').select(*)` | `src/features/<nombre>/infrastructure/repositories/<nombre>.repository.js` |
| `.from('tabla').insert(data)` | `src/features/<nombre>/infrastructure/repositories/<nombre>.repository.js` |
| Transformación de `data` a otro formato | `src/features/<nombre>/application/use-cases/<accion>.use-case.js` |
| Validar reglas de negocio | `src/features/<nombre>/domain/entities/<Nombre>.js` |
| Verificar si usuario tiene permiso (lógica) | `src/features/<nombre>/application/use-cases/<accion>.use-case.js` |
| `if (!req.body.campo)` | Queda en la API route |
| `res.status(400).json(...)` | Queda en la API route |

---

## Proceso paso a paso

### Paso 1: Leer y catalogar el archivo actual

Leer el archivo completo. Anotar en comentarios qué hace cada sección:

```javascript
// [QUERY] — esto va al repository
const { data } = await supabaseAdmin.from('tienda').select('*');

// [TRANSFORM] — esto va al use-case
const tiendas = data.map(t => ({ ...t, imagen: t.imagen_tienda?.[0]?.url_medium }));

// [HTTP] — esto queda en la API route
return res.status(200).json(tiendas);
```

### Paso 2: Crear el repositorio (si no existe)

```javascript
// src/features/<nombre>/infrastructure/repositories/<nombre>.repository.js

import { supabaseAdmin } from '../../../../backend/supabase/config/client.js';

export async function getAll<Nombre>s(filters = {}) {
  let query = supabaseAdmin
    .from('<tabla>')
    .select(`
      id,
      nombre,
      descripcion
    `);

  // Aplicar filtros solo si se pasan
  if (filters.propietarioId) {
    query = query.eq('id_propietario', filters.propietarioId);
  }

  const { data, error } = await query;
  if (error) throw new Error(`Error al obtener <nombre>s: ${error.message}`);
  return data ?? [];
}
```

### Paso 3: Crear el use case (si no existe)

```javascript
// src/features/<nombre>/application/use-cases/get-all-<nombre>s.use-case.js

import { getAll<Nombre>s } from '../../infrastructure/repositories/<nombre>.repository.js';

export async function getAll<Nombre>sUseCase(filters) {
  const data = await getAll<Nombre>s(filters);

  // Transformaciones que antes estaban en la API route
  return data.map(item => ({
    ...item,
    imagenPrincipal: item.imagen_<nombre>?.[0]?.url_medium ?? null,
  }));
}
```

### Paso 4: Reescribir la API route como thin controller

```javascript
// pages/api/<nombre>/index.js
// ANTES: 80+ líneas con queries y transformaciones
// DESPUÉS: thin controller

import { getAll<Nombre>sUseCase } from '../../../src/features/<nombre>/application/use-cases/get-all-<nombre>s.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const filters = {
      propietarioId: req.query.id_propietario
        ? parseInt(req.query.id_propietario)
        : undefined,
    };

    const result = await getAll<Nombre>sUseCase(filters);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
```

---

## Caso especial: endpoint DEPRECADO activo

Si el archivo tiene un comentario `// DEPRECADO` pero sigue funcionando:

```
1. Buscar en el proyecto quién llama a este endpoint
   (grep de la ruta en todos los archivos JS/JSX)
2. Si nadie lo llama → eliminar el archivo
3. Si hay callers → primero migrarlos al endpoint nuevo, luego eliminar
4. NUNCA eliminar sin verificar quién lo usa
```

---

## API routes priorizadas para refactorización

Estos archivos tienen lógica de negocio directa y son los primeros a limpiar:

| Archivo | Problema principal |
|---------|--------------------|
| `pages/api/tiendas/index.js` | Query Supabase directa + transformaciones |
| `pages/api/products/index.js` | Marcado DEPRECADO pero activo, query directa |
| `pages/api/cardsproductos/` | Queries directas de productos |
| `pages/api/organizaciones/` | Lógica de negocio en handler |
| `pages/api/plazoletas/` | Queries directas |
| `pages/api/usuarios/` | Lógica de autenticación mezclada |

---

## Checklist de validación

- [ ] La API route NO contiene `createClient`
- [ ] La API route NO contiene `.from('tabla')`
- [ ] La API route tiene MENOS de 40 líneas de código real
- [ ] El use case NO tiene `req`, `res`, ni status codes
- [ ] El repositorio importa el cliente desde `backend/supabase/config/`
- [ ] Todos los archivos que importaban la lógica movida fueron actualizados
- [ ] Se verificó que ningún endpoint DEPRECADO fue eliminado sin verificar callers
