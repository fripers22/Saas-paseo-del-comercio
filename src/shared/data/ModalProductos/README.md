# Modal Productos Service

Servicio centralizado para manejar toda la lógica de conexión entre el **ProductDetailModal** y la base de datos Supabase.

## 📁 Estructura

```
ModalProductos/
├── index.js          # Servicios de conexión con cache
└── README.md         # Documentación
```

## 🎯 Funcionalidades

### 1. `getProductDetails(productId)`

Obtiene los detalles completos de un producto por su ID.

**Características:**
- ✅ Incluye todos los campos del producto (descripción, stock, imágenes, etc.)
- ✅ Cache de 15 minutos en localStorage
- ✅ Maneja errores y retorna null si falla

**Uso:**
```javascript
import { getProductDetails } from '@/shared/data/ModalProductos';

const product = await getProductDetails(123);
// Retorna: { id, nombre, descripcion, precio_base, cantidad, ... }
```

### 2. `getRelatedProducts(categoriaId, excludeProductId, limit)`

Obtiene productos relacionados de la misma categoría (para sección "Productos similares").

**Parámetros:**
- `categoriaId`: ID de la categoría del producto actual
- `excludeProductId`: ID del producto actual (para no incluirlo)
- `limit`: Cantidad de productos (default: 4)

**Uso:**
```javascript
import { getRelatedProducts } from '@/shared/data/ModalProductos';

const related = await getRelatedProducts(5, 123, 4);
// Retorna: [{ id: 124, nombre: '...' }, { id: 125, ... }]
```

### 3. `clearProductCache(productId)`

Limpia el cache de un producto específico (útil después de actualizaciones).

**Uso:**
```javascript
import { clearProductCache } from '@/shared/data/ModalProductos';

clearProductCache(123); // Limpia cache del producto 123
```

### 4. `clearAllModalCache()`

Limpia todo el cache del modal.

**Uso:**
```javascript
import { clearAllModalCache } from '@/shared/data/ModalProductos';

clearAllModalCache(); // Limpia todos los productos cacheados
```

## 🔄 Flujo de Datos

```
ProductDetailModal
       ↓
getProductDetails(id)
       ↓
[Check localStorage cache]
       ↓ (cache miss)
[Fetch /api/products/:id]
       ↓
[Save to cache 15min]
       ↓
Return product data
```

## 💾 Cache

- **Duración:** 15 minutos
- **Almacenamiento:** localStorage del navegador
- **Claves:** `modal_product_${id}`, `modal_related_${categoriaId}_${excludeId}`
- **Limpieza:** Automática al expirar

## 📊 Beneficios

| Aspecto | Antes | Ahora |
|---------|-------|-------|
| Centralización | ❌ Fetch directo en modal | ✅ Servicio compartido |
| Cache | ❌ Sin cache | ✅ 15 minutos |
| Reutilización | ❌ Lógica duplicada | ✅ Importar función |
| Mantenimiento | ❌ Cambios en múltiples archivos | ✅ Un solo lugar |

## 🔗 Componentes que lo Usan

- `ProductDetailModal.jsx` - Modal de detalles del producto
- Futuros: QuickView, ProductComparison, etc.

## 🛠️ Mantenimiento

Para modificar la lógica de consulta de productos del modal, editar únicamente:
- `src/shared/data/ModalProductos/index.js`

Los cambios se aplicarán automáticamente a todos los componentes que lo usen.
