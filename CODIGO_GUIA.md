# Guía de Código - Paseo del Comercio

## 📚 Índice
- [Arquitectura del Proyecto](#arquitectura-del-proyecto)
- [Módulos de Datos](#módulos-de-datos)
- [ViewModels](#viewmodels)
- [Componentes](#componentes)
- [Sistema de Personalización](#sistema-de-personalización)
- [Convenciones de Código](#convenciones-de-código)

---

## 🏗️ Arquitectura del Proyecto

El proyecto sigue el patrón **MVVM (Model-View-ViewModel)** para separar la lógica de negocio de la interfaz de usuario.

```
src/features/
├── category/           # Funcionalidad de categorías (Tecnología, Comida)
│   ├── data/          # Módulos de datos (stores, products)
│   ├── viewmodel/     # Lógica de negocio y estado
│   └── view/          # Componentes visuales
│       ├── pages/     # Páginas completas
│       └── components/# Componentes reutilizables
│
├── store/             # Funcionalidad de tiendas individuales
│   └── view/
│       ├── pages/     # StorePage
│       └── components/# StoreStand, StoreProducts, ProductModal
│
└── home/              # Página principal
    ├── viewmodel/
    └── view/
```

---

## 📦 Módulos de Datos

Los datos están separados en módulos independientes para facilitar mantenimiento y escalabilidad.

### Ubicación
`src/features/category/data/`

### Archivos de Datos

#### 1. **techStores.js** - Tiendas de Tecnología
```javascript
// Estructura de cada tienda:
{
  id: 1,                              // ID único
  name: 'Apple',                      // Nombre comercial
  banner: null,                       // URL del banner (opcional)
  logo: '/assets/StoreLogos/apple.svg', // Logo de la tienda
  rating: 4.9,                        // Calificación (0-5)
  reviewCount: 1280,                  // Cantidad de reseñas
  description: 'Tecnología premium',  // Descripción breve
  displayIcons: ['smartphone', 'laptop', 'watch'], // Iconos del stand
  whatsapp: '573001234567',           // Número WhatsApp (formato: 57 + número)
  instagram: '@applestore',           // Handle de Instagram
  facebook: 'https://facebook.com/apple' // URL de Facebook
}
```

**Iconos disponibles para tecnología:**
- `smartphone`, `laptop`, `headphones`, `camera`, `gaming`, `watch`, `tv`, `printer`

#### 2. **techProducts.js** - Productos Tecnológicos
```javascript
// Estructura de cada producto:
{
  id: 1,
  name: 'MacBook Pro 14"',
  description: 'Chip M3 Pro, 18GB RAM, 512GB SSD...', // Descripción detallada
  price: 8499000,                     // Precio en pesos colombianos (sin decimales)
  image: 'https://images.unsplash.com/...', // Imagen optimizada
  rating: 4.9,                        // Calificación del producto
  reviewCount: 245,                   // Cantidad de reseñas
  storeId: 1                          // ID de la tienda que vende el producto
}
```

**Optimización de imágenes:**
- URL de Unsplash con parámetros: `w=400&h=300&fit=crop&q=80&auto=format`
- Formato automático según navegador (WebP/AVIF si es soportado)

#### 3. **foodStores.js** - Tiendas de Comida
```javascript
// Misma estructura que techStores
// displayIcons opciones: burger, pizza, coffee, icecream, soda, cake, fire, star, heart
```

#### 4. **foodProducts.js** - Productos de Comida
```javascript
// Misma estructura que techProducts
// Precios en pesos colombianos (COP)
```

### Cómo Agregar Nuevos Datos

**Para agregar una nueva tienda:**
```javascript
// 1. Abre el archivo correspondiente (techStores.js o foodStores.js)
// 2. Agrega un nuevo objeto al array:
{
  id: 11,  // Siguiente ID disponible
  name: 'Nueva Tienda',
  banner: null,
  logo: '/assets/StoreLogos/nueva-tienda.svg',
  rating: 4.5,
  reviewCount: 100,
  description: 'Descripción de la tienda',
  displayIcons: ['smartphone', 'laptop'],  // Máximo 3 iconos
  whatsapp: '5730XXXXXXX',  // Formato: 57 (Colombia) + número
  instagram: '@nuevatienda',
  facebook: 'https://facebook.com/nuevatienda'
}
```

**Para agregar un nuevo producto:**
```javascript
// 1. Abre el archivo correspondiente (techProducts.js o foodProducts.js)
// 2. Agrega un nuevo objeto al array:
{
  id: 28,  // Siguiente ID disponible
  name: 'Nuevo Producto',
  description: 'Descripción detallada con especificaciones...',
  price: 999000,  // Sin decimales
  image: 'https://images.unsplash.com/photo-...?w=400&h=300&fit=crop&q=80&auto=format',
  rating: 4.7,
  reviewCount: 50,
  storeId: 1  // IMPORTANTE: Debe coincidir con un ID de tienda existente
}
```

---

## 🧠 ViewModels

### useCategoryViewModel.js

**Propósito:** Maneja toda la lógica de negocio para páginas de categoría.

**Funcionalidades:**
1. **Detección automática de categoría** - Determina si es tecnología o comida
2. **Carga de datos** - Importa los datos apropiados según categoría
3. **Filtrado** - Filtra productos por tienda seleccionada
4. **Formateo** - Formatea precios en pesos colombianos

**Parámetros:**
```javascript
useCategoryViewModel(categoryName, categoryIcon)
// categoryName: 'Tecnología' | 'Comida' | etc.
// categoryIcon: '💻' | '🍔' | etc.
```

**Retorna:**
```javascript
{
  categoryName,       // Nombre de categoría
  categoryIcon,       // Icono emoji
  stores,            // Array de tiendas
  products,          // Array de productos (filtrados si hay tienda seleccionada)
  featuredProducts,  // Primeros 8 productos para slider
  selectedStore,     // Tienda actualmente seleccionada (null si ninguna)
  isLoading,        // Estado de carga
  isFood,           // Boolean: true si es categoría de comida
  handleStoreSelect, // fn(store) - Toggle selección de tienda
  handleProductClick,// fn(product) - Handler de clic en producto
  handleStoreClick, // fn(store) - Handler de clic en tienda
  handleBack,       // fn() - Deseleccionar tienda
  formatPrice       // fn(price) - Formatear precio en COP
}
```

**Función Helper: isFoodCategory**
```javascript
// Detecta si una categoría es de comida basándose en palabras clave
const foodKeywords = ['comida', 'food', 'restaurant', 'plazoleta', 'comidas'];
// Retorna true si el nombre contiene alguna palabra clave
```

---

## 🎨 Componentes

### CategoryPage (Página Principal de Categoría)

**Ubicación:** `src/features/category/view/pages/CategoryPage.jsx`

**Funcionalidades:**
- Muestra header con título y emoji de categoría
- Catálogo horizontal de tiendas con scroll
- Grid de productos con paginación
- Modal de producto para detalles
- Navegación entre pisos/categorías

**Estado interno:**
```javascript
const [visibleProducts, setVisibleProducts] = useState(12); // Paginación
const [selectedProduct, setSelectedProduct] = useState(null); // Producto en modal
const [isModalOpen, setIsModalOpen] = useState(false); // Estado del modal
```

**Paginación:**
- Muestra 12 productos por página
- Botón "Cargar más" para ver productos adicionales
- Se resetea al cambiar de categoría

### CategoryHeader

**Propósito:** Muestra título de categoría con icono y botón de retroceso.

**Props:**
```javascript
<CategoryHeader 
  categoryName="Tecnología"  // Nombre a mostrar
  categoryIcon="💻"          // Emoji (se renderiza como texto, no imagen)
  onBack={() => {}}          // Callback opcional para botón de retroceso
/>
```

**Nota importante:** Los emojis se renderizan como `<span>{emoji}</span>` para evitar problemas de renderizado como `<img>`.

### StoresCatalog

**Propósito:** Catálogo horizontal scrolleable de fachadas de tiendas.

**Características:**
- Scroll horizontal suave
- Fade effects de 100px en los bordes (izquierda y derecha)
- Botones de navegación para scroll
- Resalta tienda seleccionada
- Diseño full-width

**Props:**
```javascript
<StoresCatalog 
  stores={stores}              // Array de tiendas
  selectedStore={store}        // Tienda seleccionada (null si ninguna)
  onStoreSelect={(store) => {}} // Callback al hacer clic en tienda
  categoryType="technology"    // 'technology' | 'food'
/>
```

**Efectos visuales:**
- Gradientes CSS con `::before` y `::after` pseudo-elementos
- Fondo: `linear-gradient(to right/left, #2a2a2a 0%, transparent 100%)`
- `pointer-events: none` para no interferir con clics

### ProductsGrid

**Propósito:** Grid responsive de tarjetas de productos.

**Layout responsive:**
- **Mobile:** 2 columnas
- **Tablet:** 3 columnas
- **Desktop:** 4-5 columnas

**Props:**
```javascript
<ProductsGrid 
  products={products}           // Array de productos a mostrar
  formatPrice={formatPrice}     // Función para formatear precios
  onProductClick={(product) => {}} // Callback al hacer clic en producto
  title="Productos destacados"  // Título opcional de la sección
/>
```

### CategoryNavigation

**Propósito:** Navegación entre diferentes pisos/categorías.

**Características:**
- Título: "Explorar Otros Pisos"
- Cards clicables para cada categoría
- Indicador visual de categoría activa
- Scroll automático al top al cambiar de categoría

**Categorías disponibles:**
```javascript
const categories = [
  { id: 'technology', name: 'Tecnología', icon: '💻', description: 'Electrónica y gadgets' },
  { id: 'food', name: 'Comida', icon: '🍔', description: 'Restaurantes y bebidas' },
];
```

### StorePage

**Ubicación:** `src/features/store/view/pages/StorePage.jsx`

**Propósito:** Página individual de una tienda específica.

**Obtiene datos de:**
- **URL params:** `storeId` (ID de la tienda)
- **Query string:** `category` (tipo de categoría)

**Componentes que renderiza:**
- `StoreStand` - Fachada personalizada de la tienda
- `StoreProducts` - Grid de productos de la tienda
- `ProductModal` - Modal compartido para detalles de producto

### StoreStand

**Propósito:** Renderiza el stand/fachada personalizable de la tienda.

**Sistema de personalización:**

#### 10 Paletas de Color
```javascript
STAND_COLOR_PALETTES = {
  turquoise: { primary: '#7ECFC0', secondary: '#FFFFFF' },  // Verde agua
  red: { primary: '#E63946', secondary: '#FFFFFF' },        // Rojo vibrante
  blue: { primary: '#457B9D', secondary: '#FFFFFF' },       // Azul corporativo
  gold: { primary: '#C9A227', secondary: '#1a1a1a' },       // Dorado premium
  purple: { primary: '#7B2D8E', secondary: '#FFFFFF' },     // Morado elegante
  orange: { primary: '#F4A261', secondary: '#FFFFFF' },     // Naranja cálido
  green: { primary: '#2D6A4F', secondary: '#FFFFFF' },      // Verde natural
  pink: { primary: '#E91E8C', secondary: '#FFFFFF' },       // Rosa vibrante
  navy: { primary: '#1D3557', secondary: '#FFFFFF' },       // Azul marino
  brown: { primary: '#8B4513', secondary: '#F5DEB3' },      // Marrón rústico
}
```

#### Iconos de Display
Los dueños de tienda pueden elegir hasta 3 iconos para mostrar en recuadros:

**Tecnología:**
`smartphone`, `laptop`, `headphones`, `camera`, `gaming`, `watch`, `tv`, `printer`

**Comida:**
`burger`, `pizza`, `coffee`, `icecream`, `soda`, `cake`, `fire`, `star`, `heart`

**Uso en datos de tienda:**
```javascript
displayIcons: ['smartphone', 'laptop', 'watch'] // Máximo 3
```

### ProductModal

**Propósito:** Modal compartido para mostrar detalles de producto con opciones de contacto.

**Usado en:**
- `CategoryPage` - Al hacer clic en producto del catálogo
- `StorePage` - Al hacer clic en producto de tienda específica

**Características:**
1. **Navegación de imágenes** - Gallery con thumbnails (actualmente soporta 1 imagen)
2. **Información del producto** - Nombre, descripción, precio, rating
3. **Información de la tienda** - Nombre y rating del vendedor
4. **Opciones de contacto:**
   - **WhatsApp** - Abre chat con mensaje pre-llenado
   - **Instagram** - Navega al perfil de la tienda
   - **Facebook** - Navega a la página de Facebook
   - **Compartir** - Copia URL del producto al portapapeles

**Funciones de contacto:**

```javascript
// WhatsApp - Mensaje pre-llenado con nombre y precio
handleContact() {
  const message = `Hola! Estoy interesado en el producto: ${product.name} (${price})`;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`);
}

// Instagram - Remueve @ del handle
handleInstagram() {
  window.open(`https://instagram.com/${instagram.replace('@', '')}`);
}

// Facebook - Maneja URLs completas y usernames
handleFacebook() {
  const url = facebook.startsWith('http') 
    ? facebook 
    : `https://facebook.com/${facebook}`;
  window.open(url);
}

// Compartir - Clipboard API con fallback
handleShare() {
  // Intenta Clipboard API moderna
  await navigator.clipboard.writeText(productUrl);
  // Fallback a execCommand para navegadores antiguos
}
```

**Navegación por teclado:**
- `Escape` - Cierra el modal
- Clic en backdrop oscuro - Cierra el modal

---

## 🎨 Sistema de Personalización

### Paleta de Colores del Sitio

```javascript
// Colores principales del proyecto
const COLORS = {
  background: '#2a2a2a',      // Fondo principal (gris oscuro)
  cardBg: '#ffffff',          // Fondo de tarjetas (blanco)
  titleBox: '#1a1a1a',        // Cajas de título (negro)
  accent: '#c9a227',          // Acento dorado
  text: '#ffffff',            // Texto principal
  textDark: '#1a1a1a',        // Texto oscuro para fondos claros
};
```

### Responsividad

**Breakpoints:**
```css
/* Mobile */
@media (max-width: 768px) {
  .products-grid { grid-template-columns: repeat(2, 1fr); }
}

/* Tablet */
@media (min-width: 769px) and (max-width: 1024px) {
  .products-grid { grid-template-columns: repeat(3, 1fr); }
}

/* Desktop */
@media (min-width: 1025px) {
  .products-grid { grid-template-columns: repeat(4, 1fr); }
}

/* Large Desktop */
@media (min-width: 1440px) {
  .products-grid { grid-template-columns: repeat(5, 1fr); }
}
```

---

## 💡 Convenciones de Código

### Comentarios

**En archivos de datos:**
```javascript
// Comentario de línea para explicar propiedades específicas
const store = {
  id: 1,
  whatsapp: '573001234567', // Formato: 57 (código país) + número
};
```

**En componentes:**
```javascript
/**
 * Descripción breve del componente
 * 
 * Detalles adicionales sobre funcionalidad
 * 
 * @param {Object} props - Props del componente
 * @param {string} props.name - Descripción del prop
 */
```

**En funciones:**
```javascript
/**
 * Descripción de lo que hace la función
 * @param {type} param - Descripción del parámetro
 * @returns {type} Descripción del retorno
 */
const functionName = (param) => {
  // Implementación
};
```

### Nomenclatura

**Componentes:** PascalCase
```javascript
CategoryPage, ProductModal, StoresCatalog
```

**Funciones/Variables:** camelCase
```javascript
handleProductClick, formatPrice, selectedStore
```

**Constantes:** UPPER_SNAKE_CASE
```javascript
STAND_COLOR_PALETTES, DISPLAY_ICONS, PRODUCTS_PER_PAGE
```

**Archivos de datos:** camelCase
```javascript
techStores.js, foodProducts.js
```

### Estructura de Imports

```javascript
// 1. Imports de React y hooks
import { useState, useMemo } from 'react';

// 2. Imports de routing
import { useParams, useNavigate } from 'react-router-dom';

// 3. Imports de datos/viewmodels
import { techStores } from '../data/techStores';
import { useCategoryViewModel } from '../viewmodel';

// 4. Imports de componentes
import CategoryHeader from '../components/CategoryHeader';
import ProductModal from '../components/ProductModal';

// 5. Imports de estilos
import './Component.css';
```

### Manejo de Estado

**useState para estado local:**
```javascript
const [selectedProduct, setSelectedProduct] = useState(null);
const [isModalOpen, setIsModalOpen] = useState(false);
```

**useMemo para valores computados:**
```javascript
const products = useMemo(() => {
  return allProducts.filter(p => p.storeId === selectedStore.id);
}, [selectedStore, allProducts]);
```

**useEffect para efectos secundarios:**
```javascript
useEffect(() => {
  // Lógica de efecto
  return () => {
    // Cleanup
  };
}, [dependencies]);
```

---

## 🚀 Próximos Pasos para Nuevos Desarrolladores

1. **Familiarízate con la estructura MVVM** - Revisa cómo se separan datos, lógica y vista
2. **Explora los módulos de datos** - Entiende la estructura de stores y products
3. **Revisa el viewModel principal** - `useCategoryViewModel.js` es el corazón de la lógica
4. **Experimenta con personalización** - Prueba agregar nuevas paletas de color o iconos
5. **Agrega nuevos datos** - Practica agregando tiendas y productos siguiendo la estructura

---

## 📞 Soporte

Para preguntas sobre el código, revisa:
1. Este archivo de documentación
2. Los comentarios JSDoc en cada archivo
3. El archivo `MODULARIZATION_SUMMARY.md` para detalles de refactorización

---

**Última actualización:** Diciembre 2024  
**Versión:** 1.0.0
