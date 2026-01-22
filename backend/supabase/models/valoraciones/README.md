# Modelo de Valoraciones

## Descripción
Gestiona las valoraciones (reviews) que los usuarios hacen sobre productos.

## Modelo: ValoracionProducto

### Estructura de la Tabla
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  producto_id: number,        // FK -> producto.id
  usuario_id: number,         // FK -> usuario.id
  puntuacion: number,         // 1-5 estrellas
  comentario: string,
  estado_valoracion: string   // 'aprobada', 'pendiente', 'rechazada'
}
```

## Uso en el Frontend

### 1. Importar el modelo
```javascript
import { ValoracionProducto } from '@/backend/models';
```

### 2. Obtener valoraciones de un producto
```javascript
const valoraciones = await ValoracionProducto.getByProductId(productoId);
// Retorna array de todas las valoraciones del producto
```

### 3. Obtener valoraciones de un usuario
```javascript
const misValoraciones = await ValoracionProducto.getByUserId(usuarioId);
// Retorna array de todas las valoraciones del usuario
```

### 4. Crear nueva valoración
```javascript
const nuevaValoracion = await ValoracionProducto.create({
  producto_id: 1,
  usuario_id: 1,
  puntuacion: 5,
  comentario: "Excelente producto, muy recomendado",
  estado_valoracion: "pendiente"
});
```

### 5. Actualizar valoración
```javascript
const actualizada = await ValoracionProducto.update(valoracionId, {
  puntuacion: 4,
  comentario: "Buen producto con pequeños detalles a mejorar"
});
```

### 6. Eliminar valoración
```javascript
await ValoracionProducto.delete(valoracionId);
```

## Ejemplos de Componentes React

### Mostrar valoraciones de un producto
```javascript
import { ValoracionProducto, Usuario } from '@/backend/models';
import { useState, useEffect } from 'react';

export default function ValoracionesProducto({ productoId }) {
  const [valoraciones, setValoraciones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargar() {
      try {
        const data = await ValoracionProducto.getByProductId(productoId);
        
        // Filtrar solo aprobadas
        const aprobadas = data.filter(v => v.estado_valoracion === 'aprobada');
        
        // Ordenar por más reciente
        aprobadas.sort((a, b) => 
          new Date(b.fecha_creacion) - new Date(a.fecha_creacion)
        );
        
        // Obtener info de usuarios
        const conUsuarios = await Promise.all(
          aprobadas.map(async (val) => ({
            ...val,
            usuario: await Usuario.getById(val.usuario_id)
          }))
        );
        
        setValoraciones(conUsuarios);
      } catch (error) {
        console.error('Error al cargar valoraciones:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargar();
  }, [productoId]);

  if (loading) return <p>Cargando valoraciones...</p>;

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold">
        Opiniones de clientes ({valoraciones.length})
      </h3>
      
      {valoraciones.map(valoracion => (
        <div key={valoracion.id} className="border-b pb-4">
          {/* Estrellas */}
          <div className="flex items-center gap-2 mb-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map(estrella => (
                <span
                  key={estrella}
                  className={estrella <= valoracion.puntuacion ? 'text-yellow-400' : 'text-gray-300'}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="font-semibold">
              {valoracion.usuario?.nombre_completo}
            </span>
            <span className="text-sm text-gray-500">
              {new Date(valoracion.fecha_creacion).toLocaleDateString()}
            </span>
          </div>
          
          {/* Comentario */}
          <p className="text-gray-700">{valoracion.comentario}</p>
        </div>
      ))}
      
      {valoraciones.length === 0 && (
        <p className="text-gray-500">
          Aún no hay valoraciones para este producto
        </p>
      )}
    </div>
  );
}
```

### Formulario para crear valoración
```javascript
import { ValoracionProducto } from '@/backend/models';
import { useUser } from '@clerk/nextjs';
import { useState } from 'react';

export default function FormularioValoracion({ productoId, onSuccess }) {
  const { user } = useUser();
  const [puntuacion, setPuntuacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviarValoracion = async (e) => {
    e.preventDefault();
    setEnviando(true);
    
    try {
      await ValoracionProducto.create({
        producto_id: productoId,
        usuario_id: user.id,
        puntuacion,
        comentario,
        estado_valoracion: 'pendiente'
      });
      
      alert('¡Gracias por tu valoración! Será revisada pronto.');
      setComentario('');
      setPuntuacion(5);
      onSuccess?.();
    } catch (error) {
      console.error('Error al enviar valoración:', error);
      alert('Error al enviar la valoración');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviarValoracion} className="border p-4 rounded">
      <h3 className="font-bold mb-3">Escribe tu opinión</h3>
      
      {/* Selector de estrellas */}
      <div className="mb-3">
        <label className="block mb-2">Puntuación:</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(estrella => (
            <button
              key={estrella}
              type="button"
              onClick={() => setPuntuacion(estrella)}
              className="text-3xl"
            >
              <span className={estrella <= puntuacion ? 'text-yellow-400' : 'text-gray-300'}>
                ★
              </span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Comentario */}
      <div className="mb-3">
        <label className="block mb-2">Comentario:</label>
        <textarea
          value={comentario}
          onChange={e => setComentario(e.target.value)}
          required
          rows={4}
          className="w-full border rounded px-3 py-2"
          placeholder="Cuéntanos tu experiencia con este producto..."
        />
      </div>
      
      <button
        type="submit"
        disabled={enviando}
        className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
      >
        {enviando ? 'Enviando...' : 'Publicar valoración'}
      </button>
    </form>
  );
}
```

### Calcular promedio y estadísticas
```javascript
import { ValoracionProducto } from '@/backend/models';
import { useState, useEffect } from 'react';

export default function EstadisticasValoraciones({ productoId }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function calcular() {
      const valoraciones = await ValoracionProducto.getByProductId(productoId);
      const aprobadas = valoraciones.filter(v => v.estado_valoracion === 'aprobada');
      
      if (aprobadas.length === 0) {
        setStats(null);
        return;
      }
      
      const total = aprobadas.length;
      const suma = aprobadas.reduce((acc, v) => acc + v.puntuacion, 0);
      const promedio = suma / total;
      
      // Contar por estrellas
      const porEstrellas = {
        5: aprobadas.filter(v => v.puntuacion === 5).length,
        4: aprobadas.filter(v => v.puntuacion === 4).length,
        3: aprobadas.filter(v => v.puntuacion === 3).length,
        2: aprobadas.filter(v => v.puntuacion === 2).length,
        1: aprobadas.filter(v => v.puntuacion === 1).length
      };
      
      setStats({ total, promedio, porEstrellas });
    }
    
    calcular();
  }, [productoId]);

  if (!stats) {
    return <p>Sin valoraciones aún</p>;
  }

  return (
    <div className="border p-4 rounded">
      <h3 className="text-2xl font-bold mb-2">
        {stats.promedio.toFixed(1)} ★
      </h3>
      <p className="text-gray-600 mb-4">
        Basado en {stats.total} {stats.total === 1 ? 'valoración' : 'valoraciones'}
      </p>
      
      {/* Barra de distribución */}
      <div className="space-y-2">
        {[5, 4, 3, 2, 1].map(estrella => {
          const porcentaje = (stats.porEstrellas[estrella] / stats.total) * 100;
          
          return (
            <div key={estrella} className="flex items-center gap-2">
              <span className="w-8">{estrella}★</span>
              <div className="flex-1 bg-gray-200 rounded h-4">
                <div
                  className="bg-yellow-400 h-4 rounded"
                  style={{ width: `${porcentaje}%` }}
                />
              </div>
              <span className="w-12 text-sm text-gray-600">
                {stats.porEstrellas[estrella]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

### Actualizar calificación promedio del producto
```javascript
import { Product, ValoracionProducto } from '@/backend/models';

async function actualizarCalificacion(productoId) {
  const valoraciones = await ValoracionProducto.getByProductId(productoId);
  const aprobadas = valoraciones.filter(v => v.estado_valoracion === 'aprobada');
  
  if (aprobadas.length === 0) {
    await Product.update(productoId, {
      calificacion_promedio: 0,
      total_valoracion: 0
    });
    return;
  }
  
  const suma = aprobadas.reduce((acc, v) => acc + v.puntuacion, 0);
  const promedio = suma / aprobadas.length;
  
  await Product.update(productoId, {
    calificacion_promedio: promedio,
    total_valoracion: aprobadas.length
  });
}
```

## Relaciones
- **Producto**: `producto_id` → [Producto](../producto/README.md)
- **Usuario**: `usuario_id` → [Usuario](../usuario/README.md)
