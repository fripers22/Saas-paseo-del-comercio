---
name: naming-conventions
description: >
  Referencia de convenciones de nombres para todos los tipos de archivo del
  proyecto. Úsalo cuando tengas duda sobre cómo nombrar un archivo, función,
  variable, hook, componente, use-case o repositorio. Incluye ejemplos reales
  del proyecto.
argument-hint: "[tipo de entidad a nombrar]"
---

# Convenciones de Nombres — Paseo del Comercio

## Archivos por tipo

| Tipo | Patrón | Ejemplo correcto | Ejemplo incorrecto |
|------|--------|------------------|--------------------|
| Componente React | `PascalCase.jsx` | `ProductCard.jsx` | `product-card.jsx`, `productCard.jsx` |
| Página de feature | `PascalCase + Page.jsx` | `ProductListPage.jsx` | `ProductList.jsx`, `product_list_page.jsx` |
| Hook (viewmodel) | `use + PascalCase.js` | `useProductList.js` | `ProductListHook.js`, `use_product_list.js` |
| Use case | `kebab-case.use-case.js` | `get-products.use-case.js` | `getProducts.js`, `GetProductsUseCase.js` |
| Repositorio | `kebab-case.repository.js` | `product.repository.js` | `ProductRepository.js`, `productRepo.js` |
| Servicio de aplicación | `kebab-case.service.js` | `product.service.js` | `ProductService.js` |
| Entidad de dominio | `PascalCase.js` | `Product.js` | `product.js`, `product-entity.js` |
| Value object | `PascalCase.js` | `ProductStatus.js` | `product-status.js` |
| Constantes | `UPPER_SNAKE_CASE.js` | `PAYMENT_STATES.js` | `paymentStates.js` |
| Utilidades | `kebab-case.js` | `format-currency.js` | `formatCurrency.js` |
| Estilos CSS Modules | `kebab-case.module.css` | `product-card.module.css` | `ProductCard.module.css` |

---

## Variables y funciones por capa

### Domain (entidades)
```javascript
// Clases: PascalCase
class Product { ... }
class ProductStatus { ... }

// Métodos: camelCase, verbos descriptivos
isActive()
canBeUpdated()
calculateDiscount()
toJSON()
```

### Application (use cases, services)
```javascript
// Funciones exportadas: camelCase, verbo + dominio + UseCase
async function getProductByIdUseCase(id) { ... }
async function createProductUseCase(payload) { ... }
async function updateProductStatusUseCase(id, status) { ... }
async function deleteProductUseCase(id) { ... }
```

### Infrastructure (repositories)
```javascript
// Funciones exportadas: camelCase, verbo CRUD + entidad
async function getProductById(id) { ... }
async function getAllProducts(filters) { ... }
async function createProduct(payload) { ... }
async function updateProduct(id, changes) { ... }
async function deleteProduct(id) { ... }
```

### ViewModel (hooks)
```javascript
// Hook: use + PascalCase
function useProductList() { ... }
function useProductDetail(id) { ... }
function useCreateProduct() { ... }

// Estado interno: sustantivos descriptivos
const [products, setProducts] = useState([]);
const [isLoading, setIsLoading] = useState(false);
const [errorMessage, setErrorMessage] = useState(null);

// Handlers: handle + Acción
const handleSubmit = () => { ... }
const handleDelete = (id) => { ... }
const handleFilterChange = (filter) => { ... }
```

### View (componentes)
```javascript
// Componentes: PascalCase
function ProductCard({ product, onDelete }) { ... }
function ProductFilters({ filters, onChange }) { ... }
function ProductListPage() { ... }

// Props: camelCase, descriptivas
onDelete, onUpdate, isVisible, className, defaultValue

// CSS classes: kebab-case (CSS Modules)
styles['product-card']
styles['is-active']
```

---

## Nombres de carpetas

```
src/features/<nombre>/          → kebab-case: products, store, equipo-marketing
src/features/<nombre>/view/     → siempre "view" (no "views", no "Views")
src/features/<nombre>/viewmodel/→ siempre "viewmodel" (no "hooks", no "ViewModels")
src/features/<nombre>/domain/   → siempre "domain"
src/features/<nombre>/application/ → siempre "application"
src/features/<nombre>/infrastructure/ → siempre "infrastructure"
```

---

## Nombres de API routes

```
pages/api/<dominio>/index.js        → GET /api/<dominio>    (listar)
pages/api/<dominio>/[id].js         → GET /api/<dominio>/:id (detalle)
pages/api/<dominio>/create.js       → POST /api/<dominio>/create
pages/api/<dominio>/update/[id].js  → PUT /api/<dominio>/update/:id
pages/api/<dominio>/delete/[id].js  → DELETE /api/<dominio>/delete/:id
```

---

## Casos especiales del proyecto

```javascript
// Tablas de Supabase: snake_case (no cambiar — definido por la BD)
'tienda', 'producto', 'imagen_tienda', 'id_propietario'

// Variables que mapean campos de BD: mantener snake_case solo en el repositorio
const { id_propietario, nombre_tienda } = data; // ✅ en repository

// En use-cases y layers superiores: convertir a camelCase
return { idPropietario: data.id_propietario, nombreTienda: data.nombre_tienda }; // ✅
```

---

## Errores de nombres comunes a corregir en este proyecto

| Incorrecto (existe hoy) | Correcto |
|-------------------------|----------|
| `backend/supabase/services/store.service.js` | `src/features/store/application/use-cases/get-store.use-case.js` |
| `backend/supabase/services/stores.service.js` | Fusionar con store.service y mover al feature |
| `src/services/organizationService.js` | `src/features/organization/application/services/organization.service.js` |
| `useEquipoMarketing.js` (en carpeta hooks/) | `src/features/equipo_marketing/viewmodel/useEquipoMarketing.js` |
