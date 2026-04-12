---
name: service-layer-extraction
description: >
  Guía para identificar lógica de negocio dispersa en el proyecto (en
  componentes, páginas, hooks o backend/supabase/services/) y consolidarla
  correctamente en la capa de aplicación (use-cases) de cada feature.
  Úsalo cuando hay lógica duplicada, servicios sin dueño claro, o cuando
  un hook o componente hace demasiado.
argument-hint: "[archivo o feature con lógica a extraer]"
---

# Extracción de Capa de Servicios

## ¿Cuándo usar este skill?

- Un hook (viewmodel) hace fetch a Supabase directamente en lugar de llamar a la API
- Un componente React tiene lógica de negocio (`calcularDescuento`, `validarStock`, etc.)
- `backend/supabase/services/` tiene servicios que deberían estar en `src/features/*/application/`
- `src/shared/data/` tiene services o adapters importados directamente por vistas o páginas
- Hay lógica duplicada entre dos o más archivos del proyecto
- Un archivo tiene más de una responsabilidad clara

---

## Mapa de responsabilidades

```
¿DÓNDE está la lógica?          → ¿DÓNDE debería estar?
────────────────────────────────────────────────────────────
Componente React                 → viewmodel/ (hook) o application/ (use-case)
Página Next.js (pages/)          → viewmodel/ (hook)
Hook con fetch a Supabase        → application/use-case + infrastructure/repository
backend/supabase/services/       → src/features/<nombre>/application/use-cases/
pages/api/ (handler directamente)→ application/use-cases/ + infrastructure/repository
src/shared/data/                 → viewmodel/ (si solo hace fetch) o application/services/ (si orquesta)
```

### Regla importante sobre `src/shared/data/`

`src/shared/data/` **no debe integrarse directo con las vistas**. Si una vista o página lo importa hoy, eso se considera deuda técnica activa.

La dirección correcta es:

```text
view → viewmodel hook → adapter/service temporal → /api
```

Y luego, cuando sea posible:

```text
view → viewmodel hook → feature-local service → /api
```

---

## Identificar lógica mal ubicada

### Señales en un componente o página:

```jsx
// ❌ INCORRECTO — lógica de negocio en componente
function ProductCard({ id }) {
  const [product, setProduct] = useState(null);

  useEffect(() => {
    // Esto pertenece al viewmodel, no al componente
    supabase.from('producto').select('*').eq('id', id).then(({ data }) => {
      setProduct(data);
    });
  }, [id]);

  // Transformación que pertenece al use-case
  const precioConIva = product ? product.precio_base * 1.19 : 0;
  ...
}
```

```jsx
// ✅ CORRECTO — componente solo renderiza
function ProductCard({ id }) {
  const { product, loading } = useProduct(id); // hook en viewmodel/
  const precioConIva = product?.precioConIva ?? 0; // ya viene calculado del use-case
  ...
}
```

### Señales en un hook (viewmodel):

```javascript
// ❌ INCORRECTO — hook accede a Supabase directamente
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(...);

export function useProducts() {
  useEffect(() => {
    supabase.from('producto').select('*').then(...); // ❌ Supabase directo
  }, []);
}
```

```javascript
// ✅ CORRECTO — hook solo llama a la API route
export function useProducts() {
  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(...); // ✅ API route
  }, []);
}
```

---

## Proceso de extracción

### Caso 1: Lógica en `backend/supabase/services/`

`backend/supabase/services/` contiene servicios globales. Si un servicio pertenece claramente a un dominio:

```
1. Leer el servicio y entender a qué feature pertenece
2. Crear el use-case correspondiente en src/features/<nombre>/application/use-cases/
3. Mover la lógica de negocio al use-case
4. Mover las queries al repository del feature (infrastructure/)
5. Actualizar los imports en todos los archivos que usaban el servicio antiguo
6. Solo eliminar el servicio antiguo después de verificar que nada lo importa
```

### Caso 2: Lógica en API routes

Ver skill `api-route-refactoring` para el proceso completo.

### Caso 3: Lógica en hooks o componentes

```
1. Identificar qué parte es lógica de UI (estado, show/hide, etc.) → queda en viewmodel
2. Identificar qué parte es lógica de negocio (calcular, validar, transformar) → mover al use-case
3. Identificar qué parte es acceso a datos → mover al repository
4. El hook re-estructurado solo llama a fetch('/api/...') y maneja estado local

### Caso 4: Lógica en `src/shared/data/`

```
1. Identificar si el módulo hace solo fetch a `/api` o si mezcla transformación/reglas
2. Si solo hace fetch → migrarlo a `src/features/<nombre>/viewmodel/` o `application/services/`
3. Si mezcla reglas → dividir: reglas al use-case, fetch al adapter del feature
4. Reemplazar imports directos desde vistas por hooks del viewmodel
5. Mantener un wrapper temporal solo si es necesario para compatibilidad
```
```

---

## Plantilla: extraer servicio a use-case

```javascript
// ANTES — en backend/supabase/services/store.service.js
export async function getStoreWithProducts(storeId) {
  const { data: store } = await supabaseAdmin.from('tienda').select('*').eq('id', storeId).single();
  const { data: products } = await supabaseAdmin.from('producto').select('*').eq('tienda_id', storeId);

  // Lógica de negocio mezclada con acceso a datos
  return {
    ...store,
    productos: products.filter(p => p.estado === 'publicado'),
    totalProductos: products.length,
  };
}
```

```javascript
// DESPUÉS — separado en capas

// 1. src/features/store/infrastructure/repositories/store.repository.js
export async function getStoreById(storeId) {
  const { data, error } = await supabaseAdmin
    .from('tienda').select('id, nombre_tienda, descripcion, organizacion_id')
    .eq('id', storeId).single();
  if (error) throw new Error(`Tienda no encontrada: ${error.message}`);
  return data;
}

// 2. src/features/products/infrastructure/repositories/product.repository.js
export async function getProductsByStoreId(storeId) {
  const { data, error } = await supabaseAdmin
    .from('producto').select('id, nombre, precio_base, estado')
    .eq('tienda_id', storeId);
  if (error) throw new Error(`Error al cargar productos: ${error.message}`);
  return data ?? [];
}

// 3. src/features/store/application/use-cases/get-store-with-products.use-case.js
import { getStoreById } from '../../infrastructure/repositories/store.repository.js';
import { getProductsByStoreId } from '../../../products/infrastructure/repositories/product.repository.js';

export async function getStoreWithProductsUseCase(storeId) {
  const store = await getStoreById(storeId);
  const allProducts = await getProductsByStoreId(storeId);

  // Lógica de negocio en el use-case
  const productosPublicados = allProducts.filter(p => p.estado === 'publicado');

  return {
    ...store,
    productos: productosPublicados,
    totalProductos: allProducts.length,
  };
}
```

---

## Checklist de validación

- [ ] No hay lógica de negocio en componentes React
- [ ] No hay imports de Supabase fuera de `infrastructure/repositories/` y `backend/supabase/`
- [ ] Los hooks solo gestionan estado UI y llaman a la API via fetch
- [ ] `src/shared/data/` no es importado directamente desde componentes o páginas
- [ ] Los use cases son testables sin mocks de HTTP
- [ ] No hay lógica duplicada entre `backend/supabase/services/` y `src/features/*/application/`
- [ ] Todos los callers del código movido fueron actualizados
