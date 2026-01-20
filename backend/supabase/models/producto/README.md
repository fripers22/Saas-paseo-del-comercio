# Modelo de Producto

## Descripción
Gestiona las operaciones CRUD para la tabla `producto` en Supabase.

## Estructura de la Tabla
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  tienda_id: number,            // FK -> tienda.id
  categoria_id: number,         // FK -> categoria.id
  nombre: string,
  descripcion: string,
  precio_base: number,          // Precio del producto
  cantidad: number,             // Stock disponible
  calificacion_promedio: number,
  total_valoracion: number,
  estado_producto: string,      // 'disponible', 'agotado', etc.
  id_caracteristica: number
}
```

## Uso en el Frontend

### 1. Importar el modelo
```javascript
import { Product } from '@/backend/models';
```

### 2. Obtener todos los productos
```javascript
const productos = await Product.getAll();
// Retorna array de todos los productos
```

### 3. Filtrar productos con opciones
```javascript
const filtrados = await Product.getAll({
  tienda_id: 1,              // Productos de una tienda
  categoria_id: 2,           // Productos de una categoría
  estado_producto: 'disponible',
  min_precio: 10000,
  max_precio: 50000
});
```

### 4. Obtener producto por ID
```javascript
const producto = await Product.getById(1);
// Retorna objeto con datos del producto
```

### 5. Obtener productos por tienda
```javascript
const productosTimienda = await Product.getByStoreId(tiendaId);
// Retorna array de productos de la tienda
```

### 6. Crear nuevo producto
```javascript
const nuevoProducto = await Product.create({
  tienda_id: 1,
  categoria_id: 2,
  nombre: "Nombre del Producto",
  descripcion: "Descripción detallada",
  precio_base: 25000,
  cantidad: 100,
  estado_producto: "disponible"
});
```

### 7. Actualizar producto
```javascript
const actualizado = await Product.update(productoId, {
  precio_base: 30000,
  cantidad: 50,
  estado_producto: "disponible"
});
```

### 8. Eliminar producto
```javascript
await Product.delete(productoId);
```

## Ejemplo de Componente React

```javascript
import { useEffect, useState } from 'react';
import { Product } from '@/backend/models';

export default function CatalogoProductos({ tiendaId }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarProductos() {
      try {
        const data = await Product.getAll({
          tienda_id: tiendaId,
          estado_producto: 'disponible'
        });
        setProductos(data);
      } catch (error) {
        console.error('Error al cargar productos:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargarProductos();
  }, [tiendaId]);

  if (loading) return <p>Cargando productos...</p>;

  return (
    <div className="grid grid-cols-3 gap-4">
      {productos.map(producto => (
        <div key={producto.id} className="border p-4">
          <h3>{producto.nombre}</h3>
          <p>{producto.descripcion}</p>
          <p className="font-bold">
            ${producto.precio_base.toLocaleString()}
          </p>
          <p className="text-sm">
            Stock: {producto.cantidad} unidades
          </p>
          <p>⭐ {producto.calificacion_promedio || 0}</p>
        </div>
      ))}
    </div>
  );
}
```

## Relaciones
- **Tienda**: `tienda_id` → [Tienda](../tienda/README.md)
- **Categoría**: `categoria_id` → [Categoría](../categoria/README.md)
- **Tiene muchos**: [Imágenes](../imagenes/README.md), [Valoraciones](../valoraciones/README.md), [Etiquetas](../etiquetas/README.md)
- **Tiene uno**: [Características](./Caracteristicas.model.js)
