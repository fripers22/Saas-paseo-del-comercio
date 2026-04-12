---
name: feature-module-creator
description: >
  Guía completa para crear o completar un módulo de feature con la estructura
  Clean Architecture + MVVM correcta. Úsalo cuando un feature esté incompleto,
  vacío, o no tenga las capas definidas (domain, application, infrastructure,
  viewmodel). También aplica cuando hay un feature nuevo que hay que crear
  desde cero.
argument-hint: "[nombre-del-feature]"
---

# Creador de Módulos de Feature

## ¿Cuándo usar este skill?

- Un feature en `src/features/` tiene solo `view/` pero le faltan `domain/`, `application/`, `infrastructure/` o `viewmodel/`
- Un feature está vacío (solo tiene README.md)
- Se va a crear un feature nuevo
- Hay lógica del feature dispersa en API routes o `backend/supabase/services/`

---

## Paso 1: Auditar el estado actual

Antes de crear nada, verificar exactamente qué existe:

```
src/features/<nombre>/        ← listar contenido completo
pages/api/<nombre-api>/       ← buscar lógica de negocio ahí
backend/supabase/services/    ← buscar servicios relacionados
backend/supabase/models/      ← buscar modelos existentes
```

Preguntas de diagnóstico:
- [ ] ¿Hay lógica de este dominio en API routes?
- [ ] ¿Hay un servicio en `backend/supabase/services/` para este dominio?
- [ ] ¿Existen componentes que hacen fetch directamente?
- [ ] ¿Existen hooks que llaman a Supabase directamente?
- [ ] ¿Existe código relacionado en `src/shared/data/` que deba absorber este feature?

---

## Paso 2: Estructura mínima a crear

```
src/features/<nombre>/
├── domain/
│   └── entities/
│       └── <Nombre>.js
├── application/
│   └── use-cases/
│       ├── get-<nombre>.use-case.js
│       ├── create-<nombre>.use-case.js
│       └── update-<nombre>.use-case.js
├── infrastructure/
│   └── repositories/
│       └── <nombre>.repository.js
├── view/
│   ├── components/
│   │   └── <Nombre>Card.jsx
│   └── pages/
│       └── <Nombre>ListPage.jsx
└── viewmodel/
    └── use<Nombre>List.js
```

Además, el feature debe tener un `README.md` conciso al terminar la tarea.

### Plantilla mínima de `README.md`

```
# <FeatureName>

## Propósito

## Estructura
- domain/
- application/
- infrastructure/
- view/
- viewmodel/

## Dependencias

## API pública del feature

## Límites del módulo

## Deuda técnica pendiente
```

---

## Paso 3: Entidad de dominio

La entidad vive en `domain/entities/` y NO tiene dependencias externas.

```javascript
// src/features/<nombre>/domain/entities/<Nombre>.js

export class <Nombre> {
  constructor({ id, nombre, descripcion, activo = true }) {
    if (!id) throw new Error('<Nombre>: id es requerido');
    if (!nombre) throw new Error('<Nombre>: nombre es requerido');

    this.id = id;
    this.nombre = nombre;
    this.descripcion = descripcion ?? '';
    this.activo = activo;
  }

  isValid() {
    return Boolean(this.id && this.nombre);
  }

  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      descripcion: this.descripcion,
      activo: this.activo,
    };
  }
}
```

**Reglas de la entidad:**
- Solo propiedades y validaciones puras
- No importa nada de Supabase, fetch, ni React
- Puede tener métodos de negocio (`isActive()`, `canBeDeleted()`, etc.)

---

## Paso 4: Repositorio (infrastructure)

El repositorio es el único lugar que accede a Supabase para este feature.

```javascript
// src/features/<nombre>/infrastructure/repositories/<nombre>.repository.js

import { supabaseAdmin } from '../../../../backend/supabase/config/client.js';

export async function get<Nombre>ById(id) {
  const { data, error } = await supabaseAdmin
    .from('<tabla_en_bd>')
    .select('id, nombre, descripcion, activo')
    .eq('id', id)
    .single();

  if (error) throw new Error(`Error al obtener <nombre>: ${error.message}`);
  return data;
}

export async function getAll<Nombre>s({ limit = 50, offset = 0 } = {}) {
  const { data, error } = await supabaseAdmin
    .from('<tabla_en_bd>')
    .select('id, nombre, descripcion, activo')
    .eq('activo', true)
    .range(offset, offset + limit - 1);

  if (error) throw new Error(`Error al listar <nombre>s: ${error.message}`);
  return data ?? [];
}

export async function create<Nombre>(payload) {
  const { data, error } = await supabaseAdmin
    .from('<tabla_en_bd>')
    .insert(payload)
    .select()
    .single();

  if (error) throw new Error(`Error al crear <nombre>: ${error.message}`);
  return data;
}
```

**Reglas del repositorio:**
- Solo accede a datos, sin lógica de negocio
- Siempre lanza errores con mensajes descriptivos (sin exponer detalles de BD al usuario final)
- Recibe y retorna datos planos (objetos JS), no entidades

---

## Paso 5: Use cases (application)

Un use case por operación. Orquesta repositorio + entidad + reglas.

```javascript
// src/features/<nombre>/application/use-cases/get-<nombre>.use-case.js

import { get<Nombre>ById } from '../../infrastructure/repositories/<nombre>.repository.js';
import { <Nombre> } from '../../domain/entities/<Nombre>.js';

export async function get<Nombre>UseCase(id) {
  if (!id) throw new Error('El id es requerido');

  const data = await get<Nombre>ById(id);
  return new <Nombre>(data);
}
```

```javascript
// src/features/<nombre>/application/use-cases/create-<nombre>.use-case.js

import { create<Nombre> } from '../../infrastructure/repositories/<nombre>.repository.js';
import { <Nombre> } from '../../domain/entities/<Nombre>.js';

export async function create<Nombre>UseCase(payload) {
  // Validar con la entidad antes de persistir
  const entity = new <Nombre>(payload);
  if (!entity.isValid()) throw new Error('Datos de <nombre> inválidos');

  const created = await create<Nombre>(entity.toJSON());
  return new <Nombre>(created);
}
```

**Reglas del use case:**
- No contiene lógica HTTP (sin req, res, status codes)
- No importa nada de Next.js o React
- Es testeable de forma aislada (sin mocks complejos)

---

## Paso 6: API Route (thin controller)

```javascript
// pages/api/<nombre>/[id].js

import { get<Nombre>UseCase } from '../../../src/features/<nombre>/application/use-cases/get-<nombre>.use-case.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'El id es requerido' });

  try {
    const result = await get<Nombre>UseCase(id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
```

---

## Paso 7: ViewModel (hook)

```javascript
// src/features/<nombre>/viewmodel/use<Nombre>List.js

import { useState, useEffect, useCallback } from 'react';

export function use<Nombre>List() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/<nombre>');
      if (!res.ok) throw new Error('Error al cargar los datos');
      const data = await res.json();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  return { items, loading, error, reload: fetchItems };
}
```

**Reglas del viewmodel:**
- Solo llama a la API Route (fetch a `/api/...`)
- No importa de Supabase ni de los use cases directamente
- Gestiona el estado de UI (loading, error, data)
- No debe importar `src/shared/data/` directamente desde una vista; si `src/shared/data/` sigue existiendo, su absorción debe planearse dentro del feature

---

## Límites máximos obligatorios

- Entidad: 120 líneas reales
- Use-case: 120 líneas reales
- Repository: 150 líneas reales
- Hook / ViewModel: 120 líneas reales
- Componente: 150 líneas reales
- Página: 180 líneas reales

Si se supera el límite, dividir por responsabilidad antes de continuar.

---

## Checklist de validación final

- [ ] La entidad NO importa nada externo (Supabase, fetch, React)
- [ ] El repositorio importa SOLO el cliente de `backend/supabase/config/`
- [ ] El use case NO tiene lógica HTTP (sin req, res, statusCode)
- [ ] El hook NO llama a Supabase directamente
- [ ] La API route tiene MENOS de 40 líneas de código real
- [ ] No hay imports circulares entre capas
- [ ] Los archivos siguen las convenciones de nombres del proyecto
- [ ] Los archivos existentes que referenciaban la lógica movida fueron actualizados
- [ ] El feature tiene un `README.md` actualizado y conciso
- [ ] Cualquier módulo previo en `src/shared/data/` relacionado con este feature quedó migrado o inventariado

---

## Features priorizados para aplicar este skill

Ver tabla de estados en el agente `refactorizacion-arquitectura`. Features con prioridad Alta:
- `src/features/auth/` — solo tiene `view/`, faltan todas las demás capas
- `src/features/catalog/` — completamente vacío
- `src/features/products/` — tiene MVVM parcial, faltan domain y application
- `src/features/store/` — tiene MVVM parcial, faltan domain y application
- `src/features/organization/` — tiene MVVM parcial, faltan domain y application
