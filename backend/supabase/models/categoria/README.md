# Modelo de Categoría

## Descripción
Gestiona las operaciones CRUD para la tabla `categoria` en Supabase.

## Estructura de la Tabla
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  nombre_categoria: string,
  descripcion: string,
  icono_url: string
}
```

## Uso en el Frontend

### 1. Importar el modelo
```javascript
import { Categoria } from '@/backend/models';
```

### 2. Obtener todas las categorías
```javascript
const categorias = await Categoria.getAll();
// Retorna array de todas las categorías
```

### 3. Obtener categoría por ID
```javascript
const categoria = await Categoria.getById(1);
// Retorna objeto con datos de la categoría
```

### 4. Crear nueva categoría
```javascript
const nuevaCategoria = await Categoria.create({
  nombre_categoria: "Electrónica",
  descripcion: "Productos electrónicos",
  icono_url: "/assets/categories/electronica.avif"
});
```

### 5. Actualizar categoría
```javascript
const actualizada = await Categoria.update(categoriaId, {
  nombre_categoria: "Tecnología",
  descripcion: "Nueva descripción"
});
```

### 6. Eliminar categoría
```javascript
await Categoria.delete(categoriaId);
```

## Ejemplo de Componente React

```javascript
import { useEffect, useState } from 'react';
import { Categoria } from '@/backend/models';
import Link from 'next/link';

export default function MenuCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarCategorias() {
      try {
        const data = await Categoria.getAll();
        setCategorias(data);
      } catch (error) {
        console.error('Error al cargar categorías:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargarCategorias();
  }, []);

  if (loading) return <p>Cargando...</p>;

  return (
    <nav className="flex gap-4">
      {categorias.map(categoria => (
        <Link 
          key={categoria.id} 
          href={`/category/${categoria.id}`}
          className="flex flex-col items-center"
        >
          <img 
            src={categoria.icono_url} 
            alt={categoria.nombre_categoria}
            className="w-12 h-12"
          />
          <span>{categoria.nombre_categoria}</span>
        </Link>
      ))}
    </nav>
  );
}
```

## Ejemplo: Filtrar productos por categoría

```javascript
import { Product, Categoria } from '@/backend/models';
import { useRouter } from 'next/router';

export default function PaginaCategoria() {
  const router = useRouter();
  const { categoryId } = router.query;
  const [categoria, setCategoria] = useState(null);
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    async function cargarDatos() {
      if (!categoryId) return;
      
      const [catData, prodsData] = await Promise.all([
        Categoria.getById(categoryId),
        Product.getAll({ categoria_id: categoryId })
      ]);
      
      setCategoria(catData);
      setProductos(prodsData);
    }
    
    cargarDatos();
  }, [categoryId]);

  return (
    <div>
      <h1>{categoria?.nombre_categoria}</h1>
      <p>{categoria?.descripcion}</p>
      
      <div className="grid grid-cols-4 gap-4">
        {productos.map(prod => (
          <div key={prod.id}>
            <h3>{prod.nombre}</h3>
            <p>${prod.precio_base}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Relaciones
- **Tiene muchos**: [Productos](../producto/README.md)
