# Guía de Uso del Diccionario de Categorías

Este documento muestra cómo usar el diccionario centralizado de categorías en tu aplicación.

## Importación Básica

```javascript
// Importar funciones helper desde shared/data
import { 
  getCategoryById,
  getCategoryStores,
  getCategoryProducts,
  getAllCategories
} from '@/shared/data';

// O importar directamente desde categories
import { 
  CATEGORIES_DICT,
  CATEGORIES_ARRAY 
} from '@/shared/data/categories';
```

## Ejemplos de Uso

### 1. Obtener una categoría completa por ID

```javascript
import { getCategoryById } from '@/shared/data';

const CategoryPage = ({ categoryId }) => {
  const category = getCategoryById('technology');
  
  console.log(category);
  /* 
  {
    id: 'technology',
    name: 'Tecnología',
    description: 'Productos electrónicos y gadgets',
    icon: '💻',
    backgroundImage: 'https://...',
    stores: [...],
    products: [...],
    color: '#3498db',
    metadata: { position: 1, featured: true, floor: 'Piso 1' }
  }
  */
};
```

### 2. Obtener solo las tiendas de una categoría

```javascript
import { getCategoryStores } from '@/shared/data';

const StoreList = ({ categoryId }) => {
  const stores = getCategoryStores('fashion');
  
  return (
    <div>
      {stores.map(store => (
        <StoreCard key={store.id} store={store} />
      ))}
    </div>
  );
};
```

### 3. Obtener productos de una categoría

```javascript
import { getCategoryProducts } from '@/shared/data';

const ProductGrid = ({ categoryId }) => {
  const products = getCategoryProducts('food');
  
  return (
    <div className="grid">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
```

### 4. Listar todas las categorías

```javascript
import { getAllCategories } from '@/shared/data';

const CategoryNavigation = () => {
  const categories = getAllCategories();
  
  return (
    <nav>
      {categories.map(cat => (
        <Link key={cat.id} to={`/category/${cat.id}`}>
          {cat.icon} {cat.name}
        </Link>
      ))}
    </nav>
  );
};
```

### 5. Obtener solo categorías destacadas

```javascript
import { getFeaturedCategories } from '@/shared/data';

const FeaturedSection = () => {
  const featured = getFeaturedCategories();
  
  return (
    <section>
      <h2>Categorías Destacadas</h2>
      <div className="grid">
        {featured.map(cat => (
          <CategoryCard key={cat.id} category={cat} />
        ))}
      </div>
    </section>
  );
};
```

### 6. Filtrar categorías por piso

```javascript
import { getCategoriesByFloor } from '@/shared/data';

const FloorMap = ({ floor }) => {
  const categories = getCategoriesByFloor('Piso 1');
  
  return (
    <div>
      <h2>Categorías en {floor}</h2>
      {categories.map(cat => (
        <div key={cat.id}>{cat.name}</div>
      ))}
    </div>
  );
};
```

### 7. Buscar categorías

```javascript
import { searchCategories } from '@/shared/data';
import { useState } from 'react';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const results = searchCategories(query);
  
  return (
    <div>
      <input 
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar categorías..."
      />
      <ul>
        {results.map(cat => (
          <li key={cat.id}>{cat.name} - {cat.description}</li>
        ))}
      </ul>
    </div>
  );
};
```

### 8. Verificar si existe una categoría

```javascript
import { categoryExists } from '@/shared/data';

const CategoryRoute = ({ categoryId }) => {
  if (!categoryExists(categoryId)) {
    return <NotFoundPage />;
  }
  
  return <CategoryPage categoryId={categoryId} />;
};
```

### 9. Uso en un Hook personalizado (ViewModel)

```javascript
import { useMemo } from 'react';
import { 
  getCategoryById, 
  getCategoryStores, 
  getCategoryProducts 
} from '@/shared/data';

export const useCategoryViewModel = (categoryId) => {
  // Obtener datos de la categoría
  const category = useMemo(() => 
    getCategoryById(categoryId), 
    [categoryId]
  );
  
  const stores = useMemo(() => 
    getCategoryStores(categoryId), 
    [categoryId]
  );
  
  const products = useMemo(() => 
    getCategoryProducts(categoryId), 
    [categoryId]
  );

  return {
    category,
    stores,
    products,
    isLoading: false,
    error: !category ? 'Categoría no encontrada' : null
  };
};
```

### 10. Uso directo del diccionario (acceso O(1))

```javascript
import { CATEGORIES_DICT } from '@/shared/data/categories';

// Acceso directo extremadamente rápido
const techCategory = CATEGORIES_DICT['technology'];
const foodStores = CATEGORIES_DICT['food'].stores;
const fashionProducts = CATEGORIES_DICT['fashion'].products;
```

## Ventajas de esta Estructura

✅ **Performance**: Acceso O(1) mediante diccionario indexado
✅ **Type-safe**: Estructura consistente y predecible
✅ **DRY**: No duplicar datos en múltiples archivos
✅ **Escalable**: Fácil agregar nuevas categorías
✅ **Mantenible**: Cambios en un solo lugar
✅ **Testeable**: Funciones puras fáciles de testear

## Migración a Supabase (Futuro)

Cuando conectes Supabase, solo necesitas:

1. Cambiar las implementaciones de las funciones helper
2. Mantener la misma API pública
3. Los componentes no necesitan cambios

```javascript
// Ejemplo futuro con Supabase
export const getCategoryById = async (categoryId) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*, stores(*), products(*)')
    .eq('id', categoryId)
    .single();
    
  return data;
};
```
