# 📁 Data - Stores & Products

Esta carpeta contiene **todos los datos quemados (mock data)** de tiendas y productos organizados por categorías.

## 📂 Estructura

```
data/
├── index.js                    # ⭐ Exportación consolidada
│
├── automotiveStores.js         # 🚗 Tiendas de automotriz
├── automotiveProducts.js       # 🚗 Productos automotrices
│
├── beautyStores.js             # 💄 Tiendas de belleza
├── beautyProducts.js           # 💄 Productos de belleza
│
├── fashionStores.js            # 👗 Tiendas de moda
├── fashionProducts.js          # 👗 Productos de moda
│
├── foodStores.js               # 🍔 Tiendas de comida
├── foodProducts.js             # 🍔 Productos alimenticios
│
├── healthStores.js             # 💊 Tiendas de salud
├── healthProducts.js           # 💊 Productos de salud
│
├── homeStores.js               # 🏠 Tiendas de hogar
├── homeProducts.js             # 🏠 Productos para el hogar
│
├── professionalStores.js       # 💼 Servicios profesionales
├── professionalProducts.js     # 💼 Productos profesionales
│
├── servicesStores.js           # 🔧 Tiendas de servicios
├── servicesProducts.js         # 🔧 Productos de servicios
│
├── sportsStores.js             # ⚽ Tiendas deportivas
├── sportsProducts.js           # ⚽ Productos deportivos
│
├── techStores.js               # 💻 Tiendas de tecnología
├── techProducts.js             # 💻 Productos tecnológicos
│
├── toysStores.js               # 🧸 Tiendas de juguetes
└── toysProducts.js             # 🧸 Juguetes

```

---

## 🎯 Propósito

Esta carpeta centraliza **todos los datos mock** que se usaban originalmente en `src/features/category/data/`.

### ¿Por qué esta refactorización?

1. **Preparación para backend**: Estos datos serán reemplazados por llamadas a API
2. **Centralización**: Un solo lugar para todos los datos mock
3. **Reutilización**: Fácil acceso desde cualquier parte de la app
4. **Mantenibilidad**: Más fácil de mantener y actualizar

---

## 📖 Cómo usar

### ✅ Importación RECOMENDADA (desde index.js):

```javascript
// Importar tiendas
import { techStores, foodStores, allStores } from '@/shared/data/data';

// Importar productos
import { techProducts, foodProducts, allProducts } from '@/shared/data/data';

// Importar funciones helper
import { 
  getStoreById, 
  getStoresByCategory,
  searchStores 
} from '@/shared/data/data';
```

### ❌ Evitar (importación directa):

```javascript
// ❌ NO HACER ESTO
import { techStores } from '@/shared/data/data/techStores';
```

---

## 🛠️ Funciones Helper Disponibles

El archivo [`index.js`](index.js ) exporta funciones útiles:

### **getStoreById(storeId)**
```javascript
const store = getStoreById('apple-tech');
console.log(store.name); // "Apple"
```

### **getStoresByCategory(category)**
```javascript
const techStores = getStoresByCategory('tech');
console.log(techStores.length); // Cantidad de tiendas tech
```

### **getProductById(productId)**
```javascript
const product = getProductById('iphone-15');
console.log(product.name);
```

### **getProductsByCategory(category)**
```javascript
const techProducts = getProductsByCategory('tech');
```

### **getProductsByStoreId(storeId)**
```javascript
const appleProducts = getProductsByStoreId('apple-tech');
```

### **searchStores(searchTerm)**
```javascript
const results = searchStores('apple');
// Busca en nombre y descripción
```

### **searchProducts(searchTerm)**
```javascript
const results = searchProducts('iphone');
// Busca en nombre, título y descripción
```

---

## 📝 Estructura de una Store

```javascript
{
  id: 'store-id',                              // ✅ Identificador único
  name: 'Store Name',                          // ✅ Nombre de la tienda
  logo: '/assets/StoreLogos/logo.svg',         // ⚠️ DEPRECATED - Se eliminará
  image: 'https://images.unsplash.com/...',    // ✅ Imagen principal (URL)
  category: 'category-name',                   // ✅ Categoría
  description: 'Description',                  // ✅ Descripción breve
  rating: 4.5,                                 // ✅ Calificación (0-5)
  reviewCount: 234,                            // ✅ Número de reseñas
  
  // Campos opcionales (según tipo de tienda)
  banner: null,                                // Banner opcional
  displayIcons: ['icon1', 'icon2', 'icon3'],  // Iconos a mostrar
  whatsapp: '573001234567',                    // WhatsApp
  instagram: '@storename',                     // Instagram
  facebook: 'https://facebook.com/store',      // Facebook
}
```

---

## 📝 Estructura de un Product

```javascript
{
  id: 'product-id',                // ✅ Identificador único
  name: 'Product Name',            // ✅ Nombre del producto
  title: 'Product Title',          // Título alternativo
  price: 299.99,                   // ✅ Precio
  originalPrice: 399.99,           // Precio original (si hay descuento)
  discount: 25,                    // Porcentaje de descuento
  image: 'https://...',            // ✅ Imagen principal
  images: ['url1', 'url2'],        // Galería de imágenes
  category: 'tech',                // ✅ Categoría
  description: 'Description...',   // ✅ Descripción
  rating: 4.5,                     // Calificación
  reviews: 120,                    // Número de reviews
  stock: true,                     // Disponibilidad
  storeId: 'store-id',             // ID de la tienda
  
  // Campos específicos según categoría
  brand: 'Brand Name',             // Marca
  warranty: '12 meses',            // Garantía
  features: ['feature1', ...],     // Características
  // ... más campos
}
```

---

## 🔄 Migración al Backend

Cuando se implemente el backend, estos archivos serán reemplazados por:

```javascript
// services/storeService.js
export const storeService = {
  getAllStores: async () => {
    const response = await fetch('/api/stores');
    return response.json();
  },
  
  getStoreById: async (id) => {
    const response = await fetch(`/api/stores/${id}`);
    return response.json();
  },
  
  // ... más métodos
};
```

**Los componentes NO necesitarán cambios**, solo cambiar el import:

```javascript
// ❌ Antes
import { allStores } from '@/shared/data/data';

// ✅ Después
import { storeService } from '@/services/storeService';
const allStores = await storeService.getAllStores();
```

---

## ⚠️ Notas importantes

1. **Campo `logo` DEPRECATED**: Se mantendrá por compatibilidad pero eventualmente se eliminará
2. **Campo `image` es OBLIGATORIO**: Este es el campo que usará el backend
3. **Usar siempre `index.js`**: No importar archivos individuales directamente
4. **Mantener consistencia**: Al agregar datos, seguir la estructura existente

---

## 📊 Estadísticas actuales

- **Total de categorías**: 11
- **Total de archivos**: 22 (11 stores + 11 products)
- **Exportaciones consolidadas**: ✅ Disponibles en `index.js`
- **Helper functions**: ✅ 7 funciones disponibles

---

## 🔗 Archivos relacionados

- [`src/shared/data/categories.js`](../categories.js) - Diccionario maestro de categorías
- [`src/shared/data/stores.js`](../stores.js) - Configuración de tiendas (si existe)
- [`src/shared/data/products.js`](../products.js) - Configuración de productos (si existe)
- [`src/shared/data/users.js`](../users.js) - Datos de usuarios mock

---

## 📚 Documentación adicional

Para más información sobre el uso de estos datos en componentes específicos, ver:
- `GUIA_CONFIGURACION_TIENDAS.md` (raíz del proyecto)
- `NOTAS_INTEGRACION_TIENDAS.md` (raíz del proyecto)

---

**Última actualización**: Enero 7, 2026  
**Mantenedor**: Equipo de Desarrollo Paseo del Comercio
