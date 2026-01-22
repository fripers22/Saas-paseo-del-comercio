# Modelo de Tienda

## Descripción
Gestiona las operaciones CRUD para la tabla `tienda` en Supabase.

## Estructura de la Tabla
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  id_propietario: number,      // FK -> usuario.id
  id_ubicacion: number,         // FK -> plazoleta.id
  nombre_tienda: string,
  descripcion: string,
  redes_sociales: json
}
```

## Uso en el Frontend

### 1. Importar el modelo
```javascript
import { Store } from '@/backend/models';
```

### 2. Obtener todas las tiendas
```javascript
const tiendas = await Store.getAll();
// Retorna array de todas las tiendas
```

### 3. Obtener tienda por ID
```javascript
const tienda = await Store.getById(1);
// Retorna objeto con datos de la tienda
```

### 4. Obtener tiendas por propietario
```javascript
const misTiendas = await Store.getByOwnerId(userId);
// Retorna array de tiendas del propietario
```

### 5. Crear nueva tienda
```javascript
const nuevaTienda = await Store.create({
  id_propietario: userId,
  id_ubicacion: plazaId,
  nombre_tienda: "Mi Tienda",
  descripcion: "Descripción de la tienda",
  redes_sociales: {
    facebook: "url",
    instagram: "url"
  }
});
```

### 6. Actualizar tienda
```javascript
const actualizada = await Store.update(tiendaId, {
  nombre_tienda: "Nuevo Nombre",
  descripcion: "Nueva descripción"
});
```

### 7. Eliminar tienda
```javascript
await Store.delete(tiendaId);
```

## Ejemplo de Componente React

```javascript
import { useEffect, useState } from 'react';
import { Store } from '@/backend/models';

export default function ListaTiendas() {
  const [tiendas, setTiendas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarTiendas() {
      try {
        const data = await Store.getAll();
        setTiendas(data);
      } catch (error) {
        console.error('Error al cargar tiendas:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargarTiendas();
  }, []);

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      {tiendas.map(tienda => (
        <div key={tienda.id}>
          <h3>{tienda.nombre_tienda}</h3>
          <p>{tienda.descripcion}</p>
        </div>
      ))}
    </div>
  );
}
```

## Relaciones
- **Propietario**: `id_propietario` → [Usuario](../usuario/README.md)
- **Ubicación**: `id_ubicacion` → [Plazoleta](../plazoleta/README.md)
- **Tiene muchos**: [Productos](../producto/README.md), [Horarios](../horario/README.md), [Imágenes](../imagenes/README.md), [Etiquetas](../etiquetas/README.md)
