# CardsProductos - Servicio de Productos con Supabase

Este directorio contiene el servicio centralizado para obtener productos desde Supabase para la vista de plazoletas. Reemplaza los datos estáticos con consultas dinámicas a la base de datos.

## 📁 Estructura

```
CardsProductos/
├── index.js     # Servicio de productos con funciones para Supabase
└── README.md    # Documentación del módulo
```

## 🎯 Uso

### Importar funciones del servicio

```javascript
import { 
  getAllProducts,
  getProductsByCategory, 
  getProductById,
  getProductsByStore,
  getFeaturedProducts,
  searchProducts,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUS
} from '@/shared/data/CardsProductos';
```

### Obtener productos de una categoría

```javascript
// Obtener todos los productos de tecnología
const techProducts = await getProductsByCategory('technology');

// Con opciones adicionales
const products = await getProductsByCategory('food', {
  limit: 20,
  offset: 0,
  orderBy: 'rating',
  orderDirection: 'desc'
});
```

### Buscar un producto por ID

```javascript
const product = await getProductById(123);
if (product) {
  console.log(product.name, product.price);
}
```

### Obtener productos de una tienda

```javascript
const storeProducts = await getProductsByStore(5);
```

### Obtener productos destacados

```javascript
// Top 10 productos con mejor rating
const featured = await getFeaturedProducts(10);

// Top 5 de una categoría específica
const featuredTech = await getFeaturedProducts(5, 'technology');
```

### Buscar productos

```javascript
const results = await searchProducts('laptop', {
  category: 'technology',
  limit: 10
});
```

## 🔧 Integración con Supabase

### Requisitos Previos

1. **API de productos configurada** en `/api/products`
2. **Backend service** en `backend/supabase/services/products.service.js`
3. **Modelo de producto** en `backend/supabase/models/producto/Product.model.js`

### Flujo de Datos

```
Vista (CategoryPage)
    ↓
ViewModel (useCategoryViewModel)
    ↓
Servicio (CardsProductos/index.js)
    ↓
API Route (/api/products)
    ↓
Backend Service (products.service.js)
    ↓
Supabase Database
```

## 📝 Estructura de un Producto (Supabase)

Los productos retornados desde Supabase siguen esta estructura:

```javascript
{
  id: number,                    // ID único del producto
  tienda_id: number,             // ID de la tienda
  categoria_id: string,          // ID de categoría (technology, food, etc.)
  nombre: string,                // Nombre del producto
  descripcion: string,           // Descripción detallada
  precio_base: number,           // Precio en pesos colombianos
  cantidad: number,              // Stock disponible
  calificacion_promedio: number, // Rating (0-5)
  total_valoracion: number,      // Cantidad de valoraciones
  estado_producto: string,       // PUBLICADO | BORRADOR | ARCHIVADO
  fecha_creacion: string,        // Timestamp de creación
  fecha_actualizacion: string,   // Timestamp de última actualización
  
  // Relaciones (si se incluyen)
  tienda: {                      // Datos de la tienda
    id_tienda: number,
    nombre_tienda: string,
    ...
  }
}
```

## 🔄 Migración desde Datos Estáticos

### Estado Actual

- ✅ Archivos de productos estáticos eliminados
- ✅ Funciones de servicio implementadas
- ✅ ViewModel actualizado para usar datos asíncrono
- ⏳ Pendiente: Implementar endpoints de API
- ⏳ Pendiente: Poblar base de datos con productos

### Próximos Pasos

1. **Crear API endpoint** en `/api/products`:
   ```javascript
   // pages/api/products/index.js
   import { fetchAllProducts } from '@/backend/supabase/services/products.service';
   
   export default async function handler(req, res) {
     if (req.method === 'POST') {
       const filters = req.body;
       const products = await fetchAllProducts(filters);
       res.status(200).json({ products });
     }
   }
   ```

2. **Poblar la base de datos** con productos de prueba usando los servicios del backend

3. **Verificar** que las consultas funcionen correctamente

## 📊 Categorías Disponibles

```javascript
PRODUCT_CATEGORIES = {
  AUTOMOTIVE: 'automotive',
  BEAUTY: 'beauty',
  FASHION: 'fashion',
  FOOD: 'food',
  HEALTH: 'health',
  HOME: 'home',
  PROFESSIONAL: 'professional',
  SERVICES: 'services',
  SPORTS: 'sports',
  TECHNOLOGY: 'technology',
  TOYS: 'toys',
}
```

## 🔐 Estados de Producto

```javascript
PRODUCT_STATUS = {
  PUBLISHED: 'PUBLICADO',  // Visible en la plataforma
  DRAFT: 'BORRADOR',       // En edición, no visible
  ARCHIVED: 'ARCHIVADO',   // Archivado, no visible
}
```

## ⚠️ Notas Importantes

- Todas las funciones son **asíncronas** y retornan Promises
- Los filtros se pasan como objetos con propiedades opcionales
- Solo se retornan productos con estado `PUBLICADO` por defecto
- Las imágenes deben estar en URLs públicas o en el storage de Supabase
- El precio se almacena en pesos colombianos sin decimales

## 🐛 Manejo de Errores

Todas las funciones manejan errores internamente y retornan:
- **Arrays vacíos** `[]` en caso de error para funciones que retornan listas
- **null** en caso de error para funciones que retornan un solo objeto

Revisa la consola del navegador para ver logs de errores detallados.

## 🚀 Testing

Para probar las funciones mientras desarrollas:

```javascript
// En la consola del navegador o en un componente
import { getProductsByCategory } from '@/shared/data/CardsProductos';

// Test
(async () => {
  const products = await getProductsByCategory('technology');
  console.log('Productos cargados:', products.length);
})();
```
