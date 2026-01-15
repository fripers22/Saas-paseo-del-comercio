# Modelos de Etiquetas

## Descripción
Gestiona las etiquetas (tags) asociadas a tiendas y productos para mejorar la búsqueda y categorización.

## Modelos Incluidos
- `EtiquetaTienda.model.js` - Etiquetas de tiendas
- `EtiquetaProducto.model.js` - Etiquetas de productos

---

## EtiquetaTienda

### Estructura
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  tienda_id: number,          // FK -> tienda.id
  nombre_etiqueta: string,    // ej: "envío gratis", "nuevo", "promoción"
  color_hex: string           // Color para mostrar la etiqueta
}
```

### Uso en Frontend
```javascript
import { EtiquetaTienda } from '@/backend/models';

// Obtener etiquetas de una tienda
const etiquetas = await EtiquetaTienda.getByStoreId(tiendaId);

// Crear nueva etiqueta
const nuevaEtiqueta = await EtiquetaTienda.create({
  tienda_id: 1,
  nombre_etiqueta: "Envío Gratis",
  color_hex: "#10b981"
});

// Actualizar etiqueta
await EtiquetaTienda.update(etiquetaId, {
  nombre_etiqueta: "Oferta Especial",
  color_hex: "#ef4444"
});

// Eliminar etiqueta
await EtiquetaTienda.delete(etiquetaId);
```

### Ejemplo: Mostrar etiquetas de tienda
```javascript
import { EtiquetaTienda } from '@/backend/models';
import { useState, useEffect } from 'react';

export default function EtiquetasTienda({ tiendaId }) {
  const [etiquetas, setEtiquetas] = useState([]);

  useEffect(() => {
    EtiquetaTienda.getByStoreId(tiendaId).then(setEtiquetas);
  }, [tiendaId]);

  if (etiquetas.length === 0) return null;

  return (
    <div className="flex gap-2 flex-wrap">
      {etiquetas.map(etiqueta => (
        <span
          key={etiqueta.id}
          className="px-3 py-1 rounded-full text-white text-sm"
          style={{ backgroundColor: etiqueta.color_hex }}
        >
          {etiqueta.nombre_etiqueta}
        </span>
      ))}
    </div>
  );
}
```

---

## EtiquetaProducto

### Estructura
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  producto_id: number,        // FK -> producto.id
  nombre_etiqueta: string,    // ej: "oferta", "nuevo", "destacado"
  color_hex: string
}
```

### Uso en Frontend
```javascript
import { EtiquetaProducto } from '@/backend/models';

// Obtener etiquetas de un producto
const etiquetas = await EtiquetaProducto.getByProductId(productoId);

// Crear nueva etiqueta
const nuevaEtiqueta = await EtiquetaProducto.create({
  producto_id: 1,
  nombre_etiqueta: "Nuevo",
  color_hex: "#3b82f6"
});

// Actualizar etiqueta
await EtiquetaProducto.update(etiquetaId, {
  nombre_etiqueta: "Destacado",
  color_hex: "#f59e0b"
});

// Eliminar etiqueta
await EtiquetaProducto.delete(etiquetaId);
```

### Ejemplo: Badge de producto
```javascript
import { EtiquetaProducto } from '@/backend/models';
import { useState, useEffect } from 'react';

export default function BadgesProducto({ productoId }) {
  const [etiquetas, setEtiquetas] = useState([]);

  useEffect(() => {
    EtiquetaProducto.getByProductId(productoId).then(setEtiquetas);
  }, [productoId]);

  if (etiquetas.length === 0) return null;

  return (
    <div className="absolute top-2 right-2 flex flex-col gap-1">
      {etiquetas.map(etiqueta => (
        <span
          key={etiqueta.id}
          className="px-2 py-1 rounded text-white text-xs font-bold shadow"
          style={{ backgroundColor: etiqueta.color_hex }}
        >
          {etiqueta.nombre_etiqueta}
        </span>
      ))}
    </div>
  );
}
```

---

## Ejemplos Avanzados

### Filtrar productos por etiqueta
```javascript
import { Product, EtiquetaProducto } from '@/backend/models';

export default function ProductosPorEtiqueta({ nombreEtiqueta }) {
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    async function cargar() {
      // Obtener todos los productos
      const todosProductos = await Product.getAll();
      
      // Filtrar productos que tienen la etiqueta
      const productosConEtiqueta = [];
      
      for (const producto of todosProductos) {
        const etiquetas = await EtiquetaProducto.getByProductId(producto.id);
        const tieneEtiqueta = etiquetas.some(
          e => e.nombre_etiqueta.toLowerCase() === nombreEtiqueta.toLowerCase()
        );
        
        if (tieneEtiqueta) {
          productosConEtiqueta.push(producto);
        }
      }
      
      setProductos(productosConEtiqueta);
    }
    
    cargar();
  }, [nombreEtiqueta]);

  return (
    <div>
      <h2>Productos "{nombreEtiqueta}"</h2>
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

### Gestionar etiquetas de producto
```javascript
import { EtiquetaProducto } from '@/backend/models';
import { useState } from 'react';

export default function GestionarEtiquetas({ productoId }) {
  const [etiquetas, setEtiquetas] = useState([]);
  const [nueva, setNueva] = useState({ nombre: '', color: '#3b82f6' });

  const agregarEtiqueta = async () => {
    const creada = await EtiquetaProducto.create({
      producto_id: productoId,
      nombre_etiqueta: nueva.nombre,
      color_hex: nueva.color
    });
    
    setEtiquetas([...etiquetas, creada]);
    setNueva({ nombre: '', color: '#3b82f6' });
  };

  const eliminarEtiqueta = async (id) => {
    await EtiquetaProducto.delete(id);
    setEtiquetas(etiquetas.filter(e => e.id !== id));
  };

  return (
    <div>
      <h3>Etiquetas del producto</h3>
      
      {/* Lista de etiquetas */}
      <div className="flex gap-2 mb-4">
        {etiquetas.map(etiqueta => (
          <div
            key={etiqueta.id}
            className="flex items-center gap-2 px-3 py-1 rounded"
            style={{ backgroundColor: etiqueta.color_hex }}
          >
            <span className="text-white">{etiqueta.nombre_etiqueta}</span>
            <button
              onClick={() => eliminarEtiqueta(etiqueta.id)}
              className="text-white hover:text-red-200"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Formulario para agregar */}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Nombre de etiqueta"
          value={nueva.nombre}
          onChange={e => setNueva({ ...nueva, nombre: e.target.value })}
          className="border px-2 py-1"
        />
        <input
          type="color"
          value={nueva.color}
          onChange={e => setNueva({ ...nueva, color: e.target.value })}
        />
        <button
          onClick={agregarEtiqueta}
          className="bg-blue-500 text-white px-4 py-1 rounded"
        >
          Agregar
        </button>
      </div>
    </div>
  );
}
```

### Colores predefinidos comunes
```javascript
export const COLORES_ETIQUETAS = {
  nuevo: '#3b82f6',      // Azul
  oferta: '#ef4444',     // Rojo
  destacado: '#f59e0b',  // Naranja
  agotado: '#6b7280',    // Gris
  popular: '#8b5cf6',    // Púrpura
  envioGratis: '#10b981' // Verde
};

// Usar en el formulario
<select onChange={e => setNueva({ ...nueva, color: COLORES_ETIQUETAS[e.target.value] })}>
  <option value="nuevo">Nuevo</option>
  <option value="oferta">Oferta</option>
  <option value="destacado">Destacado</option>
</select>
```

## Relaciones
- **EtiquetaTienda**: `tienda_id` → [Tienda](../tienda/README.md)
- **EtiquetaProducto**: `producto_id` → [Producto](../producto/README.md)
