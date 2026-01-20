# Modelos de Imágenes

## Descripción
Gestiona las imágenes asociadas a tiendas, productos y plazoletas.

## Modelos Incluidos
- `ImagenTienda.model.js` - Imágenes de tiendas
- `ImagenProductos.model.js` - Imágenes de productos
- `ImagenPlazoleta.model.js` - Imágenes de plazoletas

---

## ImagenTienda

### Estructura
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  tienda_id: number,          // FK -> tienda.id
  url_imagen: string,
  alt_text: string,
  orden: number,              // Para ordenar imágenes
  es_principal: boolean       // Imagen destacada
}
```

### Uso en Frontend
```javascript
import { ImagenTienda } from '@/backend/models';

// Obtener imágenes de una tienda
const imagenes = await ImagenTienda.getByStoreId(tiendaId);

// Obtener solo la imagen principal
const imagenPrincipal = imagenes.find(img => img.es_principal);

// Crear nueva imagen
const nuevaImagen = await ImagenTienda.create({
  tienda_id: 1,
  url_imagen: "https://...",
  alt_text: "Fachada de la tienda",
  orden: 1,
  es_principal: true
});
```

### Ejemplo: Galería de tienda
```javascript
import { ImagenTienda } from '@/backend/models';
import { useState, useEffect } from 'react';

export default function GaleriaTienda({ tiendaId }) {
  const [imagenes, setImagenes] = useState([]);

  useEffect(() => {
    ImagenTienda.getByStoreId(tiendaId).then(data => {
      const ordenadas = data.sort((a, b) => a.orden - b.orden);
      setImagenes(ordenadas);
    });
  }, [tiendaId]);

  return (
    <div className="grid grid-cols-4 gap-2">
      {imagenes.map(img => (
        <img
          key={img.id}
          src={img.url_imagen}
          alt={img.alt_text}
          className={img.es_principal ? 'col-span-2 row-span-2' : ''}
        />
      ))}
    </div>
  );
}
```

---

## ImagenProductos

### Estructura
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  producto_id: number,        // FK -> producto.id
  url_imagen: string,
  alt_text: string,
  orden: number,
  es_principal: boolean
}
```

### Uso en Frontend
```javascript
import { ImagenProductos } from '@/backend/models';

// Obtener imágenes de un producto
const imagenes = await ImagenProductos.getByProductId(productoId);

// Crear nueva imagen
const nuevaImagen = await ImagenProductos.create({
  producto_id: 1,
  url_imagen: "https://...",
  alt_text: "Vista frontal del producto",
  orden: 1,
  es_principal: false
});
```

### Ejemplo: Carrusel de producto
```javascript
import { ImagenProductos } from '@/backend/models';
import { useState, useEffect } from 'react';

export default function CarruselProducto({ productoId }) {
  const [imagenes, setImagenes] = useState([]);
  const [actual, setActual] = useState(0);

  useEffect(() => {
    ImagenProductos.getByProductId(productoId).then(data => {
      const ordenadas = data.sort((a, b) => a.orden - b.orden);
      setImagenes(ordenadas);
    });
  }, [productoId]);

  if (imagenes.length === 0) return null;

  return (
    <div className="relative">
      <img
        src={imagenes[actual].url_imagen}
        alt={imagenes[actual].alt_text}
        className="w-full h-96 object-cover"
      />
      
      <div className="flex gap-2 mt-4">
        {imagenes.map((img, idx) => (
          <button
            key={img.id}
            onClick={() => setActual(idx)}
            className={actual === idx ? 'border-2 border-blue-500' : ''}
          >
            <img
              src={img.url_imagen}
              alt={img.alt_text}
              className="w-16 h-16 object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
```

---

## ImagenPlazoleta

### Estructura
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  plazoleta_id: number,       // FK -> plazoleta.id
  url_imagen: string,
  alt_text: string,
  orden: number,
  es_principal: boolean
}
```

### Uso en Frontend
```javascript
import { ImagenPlazoleta } from '@/backend/models';

// Obtener imágenes de una plazoleta
const imagenes = await ImagenPlazoleta.getByPlazoletaId(plazoletaId);

// Crear nueva imagen
const nuevaImagen = await ImagenPlazoleta.create({
  plazoleta_id: 1,
  url_imagen: "https://...",
  alt_text: "Vista exterior de la plazoleta",
  orden: 1,
  es_principal: true
});
```

### Ejemplo: Banner de plazoleta
```javascript
import { ImagenPlazoleta } from '@/backend/models';
import { useState, useEffect } from 'react';

export default function BannerPlazoleta({ plazoletaId }) {
  const [imagenPrincipal, setImagenPrincipal] = useState(null);

  useEffect(() => {
    ImagenPlazoleta.getByPlazoletaId(plazoletaId).then(data => {
      const principal = data.find(img => img.es_principal);
      setImagenPrincipal(principal || data[0]);
    });
  }, [plazoletaId]);

  if (!imagenPrincipal) return null;

  return (
    <div className="w-full h-64 relative">
      <img
        src={imagenPrincipal.url_imagen}
        alt={imagenPrincipal.alt_text}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
```

---

## Tips para optimización de imágenes

### 1. Usar Next.js Image Component
```javascript
import Image from 'next/image';
import { ImagenProductos } from '@/backend/models';

export default function ProductoImagen({ productoId }) {
  const [imagen, setImagen] = useState(null);

  useEffect(() => {
    ImagenProductos.getByProductId(productoId).then(data => {
      setImagen(data.find(img => img.es_principal));
    });
  }, [productoId]);

  if (!imagen) return null;

  return (
    <Image
      src={imagen.url_imagen}
      alt={imagen.alt_text}
      width={500}
      height={500}
      priority={imagen.es_principal}
    />
  );
}
```

### 2. Lazy loading para galerías
```javascript
import { ImagenTienda } from '@/backend/models';

export default function GaleriaLazy({ tiendaId }) {
  const [imagenes, setImagenes] = useState([]);

  useEffect(() => {
    ImagenTienda.getByStoreId(tiendaId).then(setImagenes);
  }, [tiendaId]);

  return (
    <div>
      {imagenes.map(img => (
        <img
          key={img.id}
          src={img.url_imagen}
          alt={img.alt_text}
          loading="lazy"
        />
      ))}
    </div>
  );
}
```

## Relaciones
- **ImagenTienda**: `tienda_id` → [Tienda](../tienda/README.md)
- **ImagenProductos**: `producto_id` → [Producto](../producto/README.md)
- **ImagenPlazoleta**: `plazoleta_id` → [Plazoleta](../plazoleta/README.md)
