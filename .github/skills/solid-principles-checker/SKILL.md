---
name: solid-principles-checker
description: >
  Verifica que un archivo, módulo o feature sigue los cinco principios SOLID.
  Identifica violaciones concretas y propone la corrección mínima necesaria.
  Úsalo para revisar código existente antes de un PR o como auditoría de un
  feature completo.
argument-hint: "[archivo o carpeta a revisar]"
---

# Verificación de Principios SOLID

## Los 5 principios aplicados al proyecto

---

### S — Single Responsibility Principle
> Un archivo/clase/función tiene una sola razón para cambiar.

**Señales de violación:**
- Un componente React que hace fetch de datos Y renderiza UI
- Un hook que valida negocio Y gestiona estado de UI Y llama a Supabase
- Un use-case que hace dos operaciones distintas de negocio
- Un archivo con más de 200 líneas reales

**Ejemplos en el proyecto:**

```javascript
// ❌ VIOLA SRP — el hook tiene 3 responsabilidades
function useProducts() {
  // Responsabilidad 1: Acceso a datos (debería estar en repository)
  const { data } = await supabase.from('producto').select('*');

  // Responsabilidad 2: Lógica de negocio (debería estar en use-case)
  const activos = data.filter(p => p.estado === 'publicado' && p.stock > 0);

  // Responsabilidad 3: Formato de UI (podría estar en el componente)
  const formateados = activos.map(p => ({ ...p, precio: `$${p.precio_base}` }));

  return formateados;
}
```

```javascript
// ✅ RESPETA SRP — cada función tiene una responsabilidad
// Repository: accede a datos
async function getAllProducts() { ... }

// Use-case: filtra y valida con reglas de negocio
async function getAvailableProductsUseCase() { ... }

// Hook: gestiona estado de UI
function useAvailableProducts() {
  const [products, setProducts] = useState([]);
  useEffect(() => { fetch('/api/products').then(...) }, []);
  return { products, loading, error };
}

// Componente: formato y renderizado
function ProductCard({ product }) {
  return <div>${product.precio_base}</div>;
}
```

---

### O — Open/Closed Principle
> El código debe estar abierto para extensión, cerrado para modificación.

**Señales de violación:**
- Agregar un nuevo tipo de pago/estado/categoría requiere modificar múltiples archivos
- Cadenas de `if/else` o `switch` que crecen con cada nueva funcionalidad
- Constantes hardcodeadas que se repiten en múltiples archivos

**Aplicación práctica:**

```javascript
// ❌ VIOLA OCP — agregar un nuevo estado requiere modificar esta función
function getStatusLabel(status) {
  if (status === 'publicado') return 'Publicado';
  if (status === 'borrador') return 'Borrador';
  if (status === 'archivado') return 'Archivado';
  // Si agrego "pendiente", tengo que modificar esta función
}

// ✅ RESPETA OCP — el mapa se extiende sin modificar la función
const PRODUCT_STATUS_LABELS = {
  publicado: 'Publicado',
  borrador: 'Borrador',
  archivado: 'Archivado',
  pendiente: 'Pendiente', // ← agregar aquí, sin tocar la función
};

function getStatusLabel(status) {
  return PRODUCT_STATUS_LABELS[status] ?? 'Desconocido';
}
```

---

### L — Liskov Substitution Principle
> Una implementación puede reemplazar su abstracción sin romper el sistema.

**Aplicación en este proyecto (repositorios):**

```javascript
// Contrato esperado del repositorio
async function getProductById(id) → { id, nombre, precio_base, estado }

// ✅ Implementación para Supabase — respeta el contrato
async function getProductById(id) {
  const { data } = await supabase.from('producto').select(...);
  return data; // Misma forma que el contrato
}

// ❌ Violación — retorna forma diferente
async function getProductById(id) {
  return { product: data, metadata: {...} }; // Forma inesperada
}
```

---

### I — Interface Segregation Principle
> No obligar a implementar o recibir lo que no se necesita.

**Señales de violación:**
- Props de componentes con 10+ propiedades donde la mayoría son opcionales o ignoradas
- Funciones con 5+ parámetros donde la mayoría son opcionales
- Hooks que retornan 8+ valores donde el componente solo usa 2

**Corrección práctica:**

```javascript
// ❌ VIOLA ISP — componente recibe todo aunque solo usa algunas props
function ProductCard({ id, nombre, descripcion, precio, stock, estado,
  categoria, tienda, propietario, imagenes, valoraciones, visible }) {
  // Solo usa: nombre, precio, imagenes[0]
}

// ✅ RESPETA ISP — solo recibe lo que necesita
function ProductCard({ nombre, precio, imagenUrl }) {
  // Usa todo lo que recibe
}
```

---

### D — Dependency Inversion Principle
> Los módulos de alto nivel no deben depender de los de bajo nivel. Ambos deben depender de abstracciones.

**En este proyecto: los use-cases no deben depender directamente de Supabase.**

```javascript
// ❌ VIOLA DIP — use-case depende directamente de Supabase
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(...);

export async function getProductUseCase(id) {
  const { data } = await supabase.from('producto').select('*').eq('id', id);
  return data;
}

// ✅ RESPETA DIP — use-case depende del repositorio (abstracción)
import { getProductById } from '../../infrastructure/repositories/product.repository.js';

export async function getProductUseCase(id) {
  return await getProductById(id); // El repository decide cómo acceder a los datos
}
```

---

## Checklist de revisión SOLID por archivo

Para cada archivo revisado, marcar:

```
[ ] S — ¿Tiene una sola responsabilidad principal?
[ ] S — ¿Tiene menos de 150 líneas de código real?
[ ] O — ¿Agregar un nuevo caso no requiere modificar la función central?
[ ] L — ¿El contrato de retorno es predecible y consistente?
[ ] I — ¿Cada función/componente recibe solo lo que necesita?
[ ] D — ¿Los use-cases importan repositorios, no Supabase directamente?
[ ] D — ¿Los componentes importan hooks, no servicios o repositorios?
```

---

## Orden de revisión recomendado para el proyecto

1. **API Routes** — verificar D (no deben importar Supabase directamente)
2. **Hooks (viewmodel)** — verificar S (solo gestión de estado UI)
3. **Use-cases (application)** — verificar S + D
4. **Componentes (view)** — verificar S + I (solo renderizado)
5. **Repositorios (infrastructure)** — verificar S (solo acceso a datos)
