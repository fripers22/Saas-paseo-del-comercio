# INFORME: Sistema de Filtro y Búsqueda - Paseo del Comercio

**Fecha de análisis**: Diciembre 2024  
**Ámbito**: Vista de filtro y barra de búsqueda del header  
**Estado**: Implementado y en producción

## 1. ARQUITECTURA GENERAL

### 1.1 Componentes Principales

#### **Header (`src/shared/components/Header/Header.jsx`)**
- **Función**: Barra de búsqueda principal en el header
- **Comportamiento**: Captura el término de búsqueda y redirige a la página de filtros
- **Redirección**: Navega a `/filtros?q=${queryCodificado}`
- **Código clave**:
  ```javascript
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const queryCodificado = encodeURIComponent(searchQuery.trim());
      navigate(`/filtros?q=${queryCodificado}`);
    }
  };
  ```

#### **Página de Filtros (`src/features/filtro/Filtros.jsx`)**
- **Función**: Página dedicada para búsqueda y filtrado avanzado
- **Componentes incluidos**:
  - `StoresCarousel`: Carrusel de tiendas
  - `FilterSidebar`: Panel lateral de filtros
  - `ProductGrid`: Grid de productos filtrados

## 2. FUENTES DE DATOS

### 2.1 Datos DINÁMICOS (Consultados desde Base de Datos)

#### **Productos** - Consultados desde Supabase
- **API**: `/api/cardsproductos` (método POST)
- **Modelo backend**: `backend/supabase/models/producto/Product.model.js`
- **Función de búsqueda**: `searchProducts(searchTerm, filters)`
- **Consulta Supabase**:
  ```javascript
  let query = supabaseClient
    .from(TABLE_NAME)
    .select('*')
    .or(`${PRODUCT_COLUMNS.NOMBRE}.ilike.%${searchTerm}%,${PRODUCT_COLUMNS.DESCRIPCION}.ilike.%${searchTerm}%`);
  ```
- **Campos consultados**: Solo campos mínimos para cards (id, nombre, precio, rating, imagen, categoría)
- **Filtro por defecto**: Solo productos con estado "publicado"

#### **Tiendas** - Consultadas desde Supabase
- **API**: `/api/tiendas` (método GET)
- **Modelo backend**: `backend/supabase/models/tienda/Store.model.js`
- **Función de búsqueda**: `searchStores(searchTerm)`
- **Consulta Supabase**:
  ```javascript
  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .select('*')
    .ilike(STORE_COLUMNS.NAME, `%${searchTerm}%`);
  ```
- **Servicio**: `backend/supabase/services/stores.service.js` → `searchStoresByTerm()`

#### **Caché implementado**:
- **Duración**: 15 minutos en localStorage
- **Servicio**: `src/shared/data/BannerTienda/service.js`
- **Claves de caché**: `stores_all`, `stores_category_{id}`, `stores_id_{id}`

### 2.2 Datos ESTÁTICOS (Hardcodeados)

#### **Configuración de Filtros** (`src/shared/data/Filtro/index.js`)
```javascript
filtrosData = {
  categorias: [
    { id: 1, nombre: "Electrónica", valor: "electronica" },
    { id: 2, nombre: "Ropa", valor: "ropa" },
    // ... 8 categorías más
  ],
  precios: [
    { id: 1, nombre: "Menos de $50", min: 0, max: 50 },
    // ... 3 rangos más
  ],
  ordenarPor: [
    { id: 1, nombre: "Precio: Menor a Mayor", valor: "precio-asc" },
    // ... 4 opciones más
  ],
  marcas: [
    { id: 1, nombre: "Samsung", valor: "samsung" },
    // ... 4 marcas más
  ]
};
```

#### **Productos de Ejemplo** (Solo para desarrollo/demo)
- **Ubicación**: `src/shared/data/ModalProductos/fallbackData.js`
- **Propósito**: Datos para modales cuando no hay conexión a BD
- **Cantidad**: 3 productos de ejemplo con estructura completa
- **NOTA**: Estos NO se usan en la búsqueda principal

#### **Productos Shein** (Dashboard de vendedor)
- **Ubicación**: `src/store/data/sheinProducts.js`
- **Propósito**: Solo para el dashboard de administración
- **Cantidad**: 10 productos de ejemplo
- **NOTA**: Estos NO se usan en la búsqueda pública

## 3. FLUJO DE BÚSQUEDA COMPLETO

### 3.1 Paso 1: Búsqueda desde el Header
```
Usuario escribe término → Header.handleSearch() → Redirige a /filtros?q=termino
```

### 3.2 Paso 2: Carga de datos en página de Filtros
```javascript
// En Filtros.jsx - useEffect
const cargarDatos = async () => {
  // 1. Cargar productos desde API
  const respProductos = await fetch('/api/cardsproductos', {
    method: 'POST',
    body: JSON.stringify({ limit: 1000, offset: 0 })
  });
  
  // 2. Cargar tiendas desde API  
  const respTiendas = await fetch('/api/tiendas?limit=20');
  
  // 3. Aplicar búsqueda inicial desde parámetro ?q=
  if (q) setBusquedaProducto(decodeURIComponent(q));
}
```

### 3.3 Paso 3: Filtrado en Frontend
```javascript
// En Filtros.jsx - aplicarFiltros()
1. Filtrar por término de búsqueda (nombre del producto)
2. Filtrar por categoría seleccionada
3. Filtrar por tienda seleccionada
4. Filtrar por rango de precio
5. Filtrar por rating mínimo
6. Ordenar según criterio seleccionado
```

## 4. APIS INVOLUCRADAS

### 4.1 `/api/cardsproductos` (POST)
- **Propósito**: Obtener productos optimizados para cards
- **Parámetros**: `{ category, storeId, status, limit, offset }`
- **Consulta Supabase**: Tabla `producto` con joins a `categoria` e `imagen_productos`
- **Filtro automático**: Solo productos con `estado_producto = 'publicado'`
- **Optimización**: Solo retorna campos mínimos necesarios para cards

### 4.2 `/api/tiendas` (GET)
- **Propósito**: Obtener lista de tiendas con filtros
- **Parámetros**: `categoria`, `search`, `destacadas`, `limit`
- **Consulta Supabase**: Tabla `tienda` con join a `imagen_tienda`
- **Búsqueda por texto**: En campos `nombre_tienda` y `descripcion`
- **Filtro por categoría**: Tiendas que tienen productos de esa categoría

### 4.3 Backend Services (No expuestos directamente)
- **`StoreModel.search(searchTerm)`**: Búsqueda de tiendas por nombre
- **`ProductModel.search(searchTerm, filters)`**: Búsqueda de productos por nombre/descripción
- **`stores.service.searchStoresByTerm()`**: Servicio con validación y retry

## 5. LÓGICA DE FILTRADO

### 5.1 Filtros Disponibles
1. **Búsqueda por texto**: En nombre de producto
2. **Categoría**: 10 categorías predefinidas
3. **Tienda**: Filtro por tienda específica
4. **Rango de precio**: Desde $0 hasta $10,000,000
5. **Rating mínimo**: De 0 a 5 estrellas
6. **Ordenamiento**: 5 criterios (precio, nombre, fecha)

### 5.2 Algoritmo de Filtrado
```javascript
// Secuencia de aplicación:
1. Búsqueda por texto → filter(producto.nombre.includes(termino))
2. Filtro por categoría → filter(producto.categoria === categoria)
3. Filtro por tienda → filter(producto.tiendaId === tiendaId)
4. Filtro por precio → filter(producto.precio >= min && <= max)
5. Filtro por rating → filter(producto.rating >= ratingMin)
6. Ordenamiento → sort(según criterio)
```

### 5.3 Características Especiales
- **Búsqueda insensible a mayúsculas**: `toLowerCase()` en comparaciones
- **Productos sin precio**: Se muestran si `precio === 0` o `!precio`
- **Mapeo de categorías**: Convierte nombres a slugs (ej: "Electrónica" → "electronica")
- **Persistencia de búsqueda**: Parámetro `?q=` en URL
- **Validación backend**: Término mínimo de 2 caracteres para búsqueda de tiendas

## 6. ESTRUCTURA DE DATOS SUPABASE

### 6.1 Tablas Involucradas
- **`producto`**: Información principal de productos
- **`tienda`**: Información de tiendas
- **`categoria`**: Categorías de productos
- **`imagen_productos`**: Imágenes de productos
- **`imagen_tienda`**: Imágenes/logos de tiendas

### 6.2 Relaciones Clave
- `producto.tienda_id` → `tienda.id`
- `producto.categoria_id` → `categoria.id`
- `imagen_productos.producto_id` → `producto.id`
- `imagen_tienda.tienda_id` → `tienda.id`

## 7. CONCLUSIONES

### ✅ **Datos DINÁMICOS (Base de Datos)**:
- **Productos**: Consultados desde Supabase via `/api/cardsproductos`
- **Tiendas**: Consultadas desde Supabase via `/api/tiendas`
- **Búsqueda en tiempo real**: Consulta a BD con cada búsqueda

### ✅ **Datos ESTÁTICOS (Hardcodeados)**:
- **Configuración de filtros**: Categorías, rangos de precio, opciones de ordenamiento
- **Datos de ejemplo**: Solo para modales y dashboard (NO para búsqueda principal)

### 🔄 **Flujo Híbrido**:
1. **Frontend**: Captura término y aplica filtros básicos
2. **Backend**: Consulta datos reales desde Supabase
3. **Frontend**: Aplica filtros avanzados y ordenamiento

### 🎯 **Arquitectura Escalable**:
- **Separación clara**: Datos dinámicos (BD) vs configuración estática
- **APIs optimizadas**: Consultas mínimas para cards
- **Caché inteligente**: 15 minutos para datos semi-estáticos
- **Filtrado eficiente**: Combinación de filtros backend + frontend

## 8. RECOMENDACIONES

### 8.1 Mejoras Potenciales
1. **Búsqueda en tiempo real**: Implementar autocompletado en el header
2. **Índices de búsqueda**: Optimizar consultas con índices en Supabase
3. **Búsqueda federada**: Buscar en productos y tiendas simultáneamente
4. **Filtros guardados**: Permitir guardar combinaciones de filtros

### 8.2 Consideraciones de Performance
- **Límite de productos**: Actualmente 1000 productos por consulta
- **Caché de tiendas**: 15 minutos es adecuado para datos semi-estáticos
- **Paginación**: Implementada en APIs pero no siempre utilizada

### 8.3 Mantenimiento
- **Sincronización categorías**: Las categorías en BD deben coincidir con las estáticas
- **Actualización caché**: Limpiar caché cuando se actualicen tiendas/productos
- **Monitoreo APIs**: Verificar tiempos de respuesta de `/api/cardsproductos` y `/api/tiendas`

---

**RESUMEN FINAL**: El sistema utiliza principalmente datos DINÁMICOS desde la base de datos Supabase para productos y tiendas. Los datos estáticos son solo para configuración de la interfaz (opciones de filtros) y ejemplos de desarrollo. La búsqueda es en tiempo real contra la base de datos con soporte para filtros avanzados en el frontend.

**Estado actual**: ✅ **FUNCIONAL Y EN PRODUCCIÓN**