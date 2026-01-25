# Documentación: Módulo de Tienda Centralizado

## 📋 Descripción

Este módulo centraliza todos los datos, tipos, servicios y utilidades relacionados con las tiendas en la aplicación. Siguiendo las mejores prácticas, toda la lógica de negocio y acceso a datos está contenida en `src/shared/data/Tienda`.

## 📁 Estructura

```
src/shared/data/Tienda/
├── index.js           # Punto de entrada, exporta todo
├── storeTypes.js      # Tipos, constantes y estructuras de datos
├── storeService.js    # Servicios de API (fetch)
└── storeHelpers.js    # Funciones auxiliares y helpers
```

## 🚀 Uso Básico

### Importación desde cualquier parte de la app

```javascript
// Forma recomendada: importar desde shared/data
import {
  // Servicios
  getStoresByUser,
  getEtiquetas,
  getHorarios,
  
  // Helpers
  formatDate,
  formatHorario,
  getActiveRedesSociales,
  
  // Constantes
  STORE_FIELDS,
  DIAS_SEMANA,
  SOCIAL_ICONS
} from '@/shared/data';

// O específicamente desde el módulo Tienda
import { getStoresByUser } from '@/shared/data/Tienda';
```

## 📚 Constantes y Tipos

### Campos de Base de Datos

```javascript
import { STORE_FIELDS, ETIQUETA_FIELDS, HORARIO_FIELDS } from '@/shared/data';

// Usar en queries o mapeos
const nombreTienda = storeData[STORE_FIELDS.NOMBRE_TIENDA];
const emailContacto = storeData[STORE_FIELDS.EMAIL_CONTACTO];
```

### Días de la Semana

```javascript
import { DIAS_SEMANA, getNombreDia } from '@/shared/data';

// Array completo
console.log(DIAS_SEMANA); // ['Domingo', 'Lunes', ...]

// Obtener nombre por índice
const nombre = getNombreDia(1); // 'Lunes'
```

### Redes Sociales

```javascript
import { SOCIAL_ICONS, getSocialUrl } from '@/shared/data';

// Configuración de iconos y colores
const whatsappConfig = SOCIAL_ICONS.whatsapp;
// { icon: '/assets/...', color: '#25D366', urlTemplate: '...' }

// Generar URL completa
const url = getSocialUrl('instagram', 'mi_tienda');
// 'https://instagram.com/mi_tienda'
```

## 🔌 Servicios de API

### Obtener Tiendas del Usuario

```javascript
import { getStoresByUser } from '@/shared/data';

const MyComponent = () => {
  const { user } = useUser();
  
  useEffect(() => {
    const loadStores = async () => {
      try {
        const result = await getStoresByUser(user.id);
        
        if (result.success) {
          console.log('Tiendas:', result.data);
        }
      } catch (error) {
        console.error('Error:', error);
      }
    };
    
    loadStores();
  }, [user]);
};
```

### Obtener Datos Relacionados

```javascript
import { getEtiquetas, getHorarios, getImagenes } from '@/shared/data';

const loadStoreDetails = async (storeId) => {
  // Cargar en paralelo
  const [etiquetas, horarios, imagenes] = await Promise.all([
    getEtiquetas(storeId),
    getHorarios(storeId),
    getImagenes(storeId)
  ]);
  
  return { etiquetas, horarios, imagenes };
};
```

### Crear o Actualizar

```javascript
import { createStore, updateStore } from '@/shared/data';

// Crear tienda
const newStore = await createStore({
  nombre_tienda: 'Mi Tienda',
  descripcion: 'Descripción...',
  email_contacto: 'contacto@tienda.com'
});

// Actualizar tienda
const updated = await updateStore(storeId, {
  descripcion: 'Nueva descripción'
});
```

## 🛠️ Helpers y Utilidades

### Formateo de Datos

```javascript
import { formatDate, formatHorario, groupHorarios } from '@/shared/data';

// Formatear fecha
const fecha = formatDate('2024-01-15'); // 'enero 2024'

// Formatear horario individual
const horarioTexto = formatHorario({
  apertura: '09:00',
  cierre: '18:00',
  cerrado: false
}); // '09:00 - 18:00'

// Agrupar horarios consecutivos
const grouped = groupHorarios(horariosArray);
// [{ dias: 'Lunes - Viernes', horario: '09:00 - 18:00' }, ...]
```

### Redes Sociales

```javascript
import { 
  hasRedesSociales, 
  getActiveRedesSociales 
} from '@/shared/data';

// Verificar si tiene redes sociales
const tieneRedes = hasRedesSociales(storeData.redes_sociales);

// Obtener array de redes activas
const redesActivas = getActiveRedesSociales(storeData.redes_sociales);
// [
//   { 
//     network: 'whatsapp', 
//     handle: '573001234567',
//     url: 'https://wa.me/573001234567',
//     icon: '/assets/...',
//     color: '#25D366'
//   }
// ]
```

### Validaciones

```javascript
import { isValidEmail, isValidPhone, isValidTime } from '@/shared/data';

// Validar email
const emailValido = isValidEmail('test@example.com'); // true

// Validar teléfono colombiano
const phoneValido = isValidPhone('+573001234567'); // true

// Validar formato de hora
const timeValido = isValidTime('09:30'); // true
```

### Transformaciones

```javascript
import { mapStoreForFrontend, mapStoreForDatabase } from '@/shared/data';

// Mapear desde BD para mostrar en UI
const storeForUI = mapStoreForFrontend(rawStoreData);
// Agrega: fechaCreacionFormateada, tieneContacto, redesSocialesActivas, etc.

// Mapear desde formulario para enviar a BD
const dataForDB = mapStoreForDatabase(formData);
// Solo campos necesarios, con valores null apropiados
```

## 📝 Ejemplo Completo: Componente de Información

```javascript
import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import {
  // Servicios
  getStoresByUser,
  getEtiquetas,
  getHorarios,
  
  // Helpers
  formatDate,
  getNombreDia,
  formatHorario,
  getActiveRedesSociales,
  
  // Constantes
  SOCIAL_ICONS
} from '@/shared/data';

function StoreInfo() {
  const { user } = useUser();
  const [storeData, setStoreData] = useState(null);
  const [etiquetas, setEtiquetas] = useState([]);
  const [horarios, setHorarios] = useState([]);
  
  useEffect(() => {
    const loadData = async () => {
      // Obtener tienda
      const result = await getStoresByUser(user.id);
      
      if (result.success && result.data.length > 0) {
        const store = result.data[0];
        setStoreData(store);
        
        // Cargar datos relacionados
        const [etiquetasData, horariosData] = await Promise.all([
          getEtiquetas(store.id),
          getHorarios(store.id)
        ]);
        
        setEtiquetas(etiquetasData);
        setHorarios(horariosData);
      }
    };
    
    if (user?.id) loadData();
  }, [user]);
  
  if (!storeData) return <div>Cargando...</div>;
  
  const redesActivas = getActiveRedesSociales(storeData.redes_sociales);
  
  return (
    <div>
      <h1>{storeData.nombre_tienda}</h1>
      <p>{storeData.descripcion}</p>
      <p>Creada: {formatDate(storeData.fecha_creacion)}</p>
      
      {/* Etiquetas */}
      {etiquetas.map(tag => (
        <span key={tag.id} style={{ backgroundColor: tag.color }}>
          {tag.icono} {tag.nombre}
        </span>
      ))}
      
      {/* Horarios */}
      {horarios.map(h => (
        <div key={h.id_horario}>
          {getNombreDia(h.dia_semana)}: {formatHorario(h)}
        </div>
      ))}
      
      {/* Redes Sociales */}
      {redesActivas.map(red => (
        <a key={red.network} href={red.url}>
          <img src={red.icon} alt={red.network} />
        </a>
      ))}
    </div>
  );
}
```

## ✅ Beneficios

1. **Centralización**: Un solo lugar para todos los datos de tienda
2. **Consistencia**: Mismos helpers y validaciones en toda la app
3. **Mantenibilidad**: Cambios en un solo lugar
4. **Reutilización**: Fácil importar desde cualquier componente
5. **Tipado**: Constantes para evitar errores de escritura
6. **Testing**: Fácil de testear funciones aisladas

## 🔄 Migración de Código Existente

### Antes (sin centralización):
```javascript
// Cada componente hacía su propio fetch
const response = await fetch('/api/tiendas/by-user?clerkUserId=' + userId);
const result = await response.json();

// Cada uno formateaba las fechas diferente
const date = new Date(store.fecha_creacion);
const formatted = date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
```

### Después (con centralización):
```javascript
// Usar servicio centralizado
const result = await getStoresByUser(userId);

// Usar helper centralizado
const formatted = formatDate(store.fecha_creacion);
```

---

**Nota**: Este módulo sigue el patrón establecido en `src/shared/data` similar a Plazoletas y CrearOrganizacion.
