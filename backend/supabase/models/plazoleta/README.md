# Modelo de Plazoleta

## Descripción
Gestiona las operaciones CRUD para la tabla `plazoleta` en Supabase. Representa las ubicaciones físicas donde se encuentran las tiendas.

## Estructura de la Tabla
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  nombre_plazoleta: string,
  descripcion: string,
  direccion: string
}
```

## Uso en el Frontend

### 1. Importar el modelo
```javascript
import { Plazoleta } from '@/backend/models';
```

### 2. Obtener todas las plazoletas
```javascript
const plazoletas = await Plazoleta.getAll();
// Retorna array de todas las plazoletas
```

### 3. Obtener plazoleta por ID
```javascript
const plazoleta = await Plazoleta.getById(1);
// Retorna objeto con datos de la plazoleta
```

### 4. Crear nueva plazoleta
```javascript
const nuevaPlazoleta = await Plazoleta.create({
  nombre_plazoleta: "Centro Comercial Norte",
  descripcion: "Plaza comercial en el norte de la ciudad",
  direccion: "Calle 123 #45-67"
});
```

### 5. Actualizar plazoleta
```javascript
const actualizada = await Plazoleta.update(plazoletaId, {
  nombre_plazoleta: "Nuevo Nombre",
  descripcion: "Nueva descripción"
});
```

### 6. Eliminar plazoleta
```javascript
await Plazoleta.delete(plazoletaId);
```

## Ejemplo de Componente React

```javascript
import { useEffect, useState } from 'react';
import { Plazoleta, Store } from '@/backend/models';
import Link from 'next/link';

export default function SelectorPlazoleta() {
  const [plazoletas, setPlazoletas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarPlazoletas() {
      try {
        const data = await Plazoleta.getAll();
        setPlazoletas(data);
      } catch (error) {
        console.error('Error al cargar plazoletas:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargarPlazoletas();
  }, []);

  if (loading) return <p>Cargando ubicaciones...</p>;

  return (
    <div className="grid grid-cols-2 gap-4">
      {plazoletas.map(plazoleta => (
        <Link 
          key={plazoleta.id}
          href={`/plazoleta/${plazoleta.id}`}
          className="border rounded p-4 hover:shadow-lg"
        >
          <h3 className="font-bold text-lg">
            {plazoleta.nombre_plazoleta}
          </h3>
          <p className="text-gray-600">
            {plazoleta.descripcion}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            📍 {plazoleta.direccion}
          </p>
        </Link>
      ))}
    </div>
  );
}
```

## Ejemplo: Vista de plazoleta con sus tiendas

```javascript
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Plazoleta, Store } from '@/backend/models';

export default function VistaPlazoleta() {
  const router = useRouter();
  const { plazoletaId } = router.query;
  const [plazoleta, setPlazoleta] = useState(null);
  const [tiendas, setTiendas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarDatos() {
      if (!plazoletaId) return;
      
      try {
        const plazoletaData = await Plazoleta.getById(plazoletaId);
        setPlazoleta(plazoletaData);
        
        // Obtener tiendas de esta plazoleta
        const todasTiendas = await Store.getAll();
        const tiendasFiltradas = todasTiendas.filter(
          t => t.id_ubicacion === parseInt(plazoletaId)
        );
        setTiendas(tiendasFiltradas);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargarDatos();
  }, [plazoletaId]);

  if (loading) return <p>Cargando...</p>;
  if (!plazoleta) return <p>Plazoleta no encontrada</p>;

  return (
    <div>
      <h1>{plazoleta.nombre_plazoleta}</h1>
      <p>{plazoleta.descripcion}</p>
      <p>📍 {plazoleta.direccion}</p>
      
      <h2 className="mt-6 mb-4 text-xl font-bold">
        Tiendas en esta ubicación ({tiendas.length})
      </h2>
      
      <div className="grid grid-cols-3 gap-4">
        {tiendas.map(tienda => (
          <Link key={tienda.id} href={`/tienda/${tienda.id}`}>
            <div className="border p-4">
              <h3>{tienda.nombre_tienda}</h3>
              <p>{tienda.descripcion}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

## Relaciones
- **Tiene muchas**: [Tiendas](../tienda/README.md) ubicadas en la plazoleta
- **Tiene muchas**: [Imágenes](../imagenes/README.md) de la plazoleta
