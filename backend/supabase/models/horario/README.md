# Modelo de Horario

## Descripción
Gestiona las operaciones CRUD para la tabla `horario` en Supabase. Almacena los horarios de atención de cada tienda.

## Estructura de la Tabla
```javascript
{
  id: number,
  fecha_creacion: timestamp,
  tienda_id: number,           // FK -> tienda.id
  dia_semana: string,          // 'lunes', 'martes', etc.
  hora_apertura: time,
  hora_cierre: time,
  esta_cerrado: boolean,
  notas: string
}
```

## Uso en el Frontend

### 1. Importar el modelo
```javascript
import { Horario } from '@/backend/models';
```

### 2. Obtener todos los horarios
```javascript
const horarios = await Horario.getAll();
```

### 3. Obtener horarios de una tienda
```javascript
const horariosTienda = await Horario.getByStoreId(tiendaId);
// Retorna array con todos los horarios de la tienda
```

### 4. Obtener horario por ID
```javascript
const horario = await Horario.getById(1);
```

### 5. Crear nuevo horario
```javascript
const nuevoHorario = await Horario.create({
  tienda_id: 1,
  dia_semana: "lunes",
  hora_apertura: "09:00:00",
  hora_cierre: "18:00:00",
  esta_cerrado: false,
  notas: "Horario regular"
});
```

### 6. Actualizar horario
```javascript
const actualizado = await Horario.update(horarioId, {
  hora_apertura: "10:00:00",
  hora_cierre: "19:00:00"
});
```

### 7. Eliminar horario
```javascript
await Horario.delete(horarioId);
```

## Ejemplo de Componente React

```javascript
import { useEffect, useState } from 'react';
import { Horario } from '@/backend/models';

const diasOrdenados = [
  'lunes', 'martes', 'miércoles', 
  'jueves', 'viernes', 'sábado', 'domingo'
];

export default function HorariosTienda({ tiendaId }) {
  const [horarios, setHorarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarHorarios() {
      try {
        const data = await Horario.getByStoreId(tiendaId);
        
        // Ordenar por día de la semana
        const ordenados = diasOrdenados.map(dia => 
          data.find(h => h.dia_semana.toLowerCase() === dia)
        ).filter(Boolean);
        
        setHorarios(ordenados);
      } catch (error) {
        console.error('Error al cargar horarios:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargarHorarios();
  }, [tiendaId]);

  if (loading) return <p>Cargando horarios...</p>;

  return (
    <div className="border rounded p-4">
      <h3 className="font-bold mb-3">Horarios de Atención</h3>
      
      {horarios.map(horario => (
        <div 
          key={horario.id} 
          className="flex justify-between py-2 border-b"
        >
          <span className="font-medium capitalize">
            {horario.dia_semana}
          </span>
          
          {horario.esta_cerrado ? (
            <span className="text-red-600">Cerrado</span>
          ) : (
            <span>
              {horario.hora_apertura.slice(0, 5)} - {horario.hora_cierre.slice(0, 5)}
            </span>
          )}
        </div>
      ))}
      
      {horarios.length === 0 && (
        <p className="text-gray-500">
          No hay horarios registrados
        </p>
      )}
    </div>
  );
}
```

## Ejemplo: Verificar si está abierto ahora

```javascript
import { Horario } from '@/backend/models';

export function useEstadoTienda(tiendaId) {
  const [estaAbierto, setEstaAbierto] = useState(false);
  
  useEffect(() => {
    async function verificar() {
      const ahora = new Date();
      const diaActual = ahora.toLocaleLowerCase('es-ES', { weekday: 'long' });
      const horaActual = ahora.toTimeString().slice(0, 5);
      
      const horarios = await Horario.getByStoreId(tiendaId);
      const horarioHoy = horarios.find(
        h => h.dia_semana.toLowerCase() === diaActual
      );
      
      if (!horarioHoy || horarioHoy.esta_cerrado) {
        setEstaAbierto(false);
        return;
      }
      
      const apertura = horarioHoy.hora_apertura.slice(0, 5);
      const cierre = horarioHoy.hora_cierre.slice(0, 5);
      
      setEstaAbierto(horaActual >= apertura && horaActual <= cierre);
    }
    
    verificar();
  }, [tiendaId]);
  
  return estaAbierto;
}
```

## Relaciones
- **Tienda**: `tienda_id` → [Tienda](../tienda/README.md)
