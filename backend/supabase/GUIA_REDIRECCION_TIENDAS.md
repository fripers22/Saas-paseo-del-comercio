# 🏪 Guía de Redirección a Tiendas

> **Documento para compartir**: Guía rápida para implementar redirección a páginas de tiendas en Paseo del Comercio

---

## 📌 ¿Qué necesitas saber?

Ya existe un sistema completo que maneja la visualización de tiendas. **NO necesitas crear nada nuevo**, solo reutilizar lo que ya está hecho.

---

## 🎯 Flujo Completo (Cómo Funciona)

```
Tu Vista/Componente → Rediriges con navigate() → StorePage automáticamente carga todo
```

### ¿Qué hace automáticamente el sistema?

1. ✅ Captura el ID de la tienda desde la URL
2. ✅ Consulta los datos de la tienda en Supabase
3. ✅ Consulta todos los productos de esa tienda
4. ✅ Renderiza la página completa con fachada, productos, contacto, etc.

---

## 🚀 Implementación (Paso a Paso)

### **Paso 1: Importar la función de navegación**

```jsx
import { useNavigate } from '../../../lib/navigation';
// Ajusta el path según donde esté tu componente
```

### **Paso 2: Usar el hook dentro de tu componente**

```jsx
export default function TuComponente() {
  const navigate = useNavigate();
  
  // ... resto de tu código
}
```

### **Paso 3: Crear la función de redirección**

```jsx
const irATienda = (tiendaId) => {
  navigate(`/store/${tiendaId}`);
};

// O también funciona con:
// navigate(`/tienda/${tiendaId}`);
```

### **Paso 4: Llamar la función cuando sea necesario**

```jsx
// Ejemplo en un botón
<button onClick={() => irATienda(123)}>
  Ver Tienda
</button>

// Ejemplo en un card
<div onClick={() => irATienda(tienda.id)}>
  {tienda.nombre}
</div>

// Ejemplo en un enlace
<a onClick={(e) => {
  e.preventDefault();
  irATienda(tienda.id);
}}>
  Ver más
</a>
```

---

## 📦 Datos Necesarios para la Redirección

### ✅ Dato Obligatorio:
- **`tiendaId`** (número): ID único de la tienda en la base de datos

### ✅ Dato Opcional:
- **`category`** (string): Nombre de la categoría de origen (opcional)

```jsx
// Solo con ID (suficiente)
navigate(`/store/${tiendaId}`);

// Con categoría (opcional, para tracking)
navigate(`/store/${tiendaId}?category=tecnologia`);
```

---

## 💡 Ejemplos Completos

### Ejemplo 1: Vista con Lista de Tiendas

```jsx
import { useState, useEffect } from 'react';
import { useNavigate } from '../../lib/navigation';

export default function ListaTiendas() {
  const navigate = useNavigate();
  const [tiendas, setTiendas] = useState([]);

  // Cargar tiendas desde tu API o Supabase
  useEffect(() => {
    async function cargarTiendas() {
      const response = await fetch('/api/tiendas/mi-empalme');
      const data = await response.json();
      setTiendas(data);
    }
    cargarTiendas();
  }, []);

  // Función para ir a una tienda específica
  const verTienda = (tiendaId) => {
    navigate(`/store/${tiendaId}?category=empalme`);
  };

  return (
    <div className="lista-tiendas">
      <h1>Nuestras Tiendas</h1>
      <div className="grid">
        {tiendas.map((tienda) => (
          <div key={tienda.id} className="tienda-card">
            <img src={tienda.logo} alt={tienda.nombre} />
            <h3>{tienda.nombre}</h3>
            <p>{tienda.descripcion}</p>
            <button onClick={() => verTienda(tienda.id)}>
              Ver Tienda
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Ejemplo 2: Redirección desde un Mapa

```jsx
import { useNavigate } from '../../lib/navigation';

export default function MapaTiendas() {
  const navigate = useNavigate();

  const tiendas = [
    { id: 1, nombre: "Tech Store", lat: 7.119, lng: -73.122 },
    { id: 2, nombre: "Fashion Shop", lat: 7.120, lng: -73.123 },
    { id: 3, nombre: "Food Market", lat: 7.121, lng: -73.124 },
  ];

  const alClickearMarcador = (tiendaId) => {
    navigate(`/store/${tiendaId}`);
  };

  return (
    <div className="mapa">
      {tiendas.map((tienda) => (
        <Marcador
          key={tienda.id}
          lat={tienda.lat}
          lng={tienda.lng}
          onClick={() => alClickearMarcador(tienda.id)}
        >
          {tienda.nombre}
        </Marcador>
      ))}
    </div>
  );
}
```

### Ejemplo 3: Carrusel de Tiendas Destacadas

```jsx
import { useNavigate } from '../../lib/navigation';
import Slider from 'react-slick';

export default function TiendasDestacadas() {
  const navigate = useNavigate();

  const tiendasDestacadas = [
    { id: 5, nombre: "Premium Store", imagen: "/stores/store5.jpg" },
    { id: 8, nombre: "Mega Shop", imagen: "/stores/store8.jpg" },
    { id: 12, nombre: "Super Market", imagen: "/stores/store12.jpg" },
  ];

  return (
    <section className="destacadas">
      <h2>Tiendas Destacadas</h2>
      <Slider {...sliderSettings}>
        {tiendasDestacadas.map((tienda) => (
          <div 
            key={tienda.id}
            className="tienda-slide"
            onClick={() => navigate(`/store/${tienda.id}`)}
          >
            <img src={tienda.imagen} alt={tienda.nombre} />
            <h3>{tienda.nombre}</h3>
          </div>
        ))}
      </Slider>
    </section>
  );
}
```

---

## 🔧 Archivos Clave del Sistema

### Rutas importantes:
```
pages/tienda/[storeId].jsx        → Página que captura el ID
pages/store/[storeId].jsx          → Ruta alternativa
src/features/store/view/pages/StorePage.jsx  → Componente principal
src/features/store/viewmodel/useStoreViewModel.js → Lógica de datos
```

---

## 📊 ¿Qué Información Carga Automáticamente?

Cuando rediriges con el ID, el sistema carga:

✅ **Datos de la tienda:**
- Nombre
- Logo/Banner
- Descripción
- Ubicación
- Teléfono/WhatsApp
- Redes sociales
- Horarios
- Etiquetas (delivery, horario, etc.)

✅ **Productos:**
- Todos los productos de la tienda
- Productos destacados
- Imágenes
- Precios
- Descripciones

✅ **Interfaz:**
- Fachada personalizada de la tienda
- Vitrinas con productos
- Modal de detalles de producto
- Botones de contacto
- Footer con información

---

## ⚠️ Requisitos Importantes

### 1. El ID debe ser válido
```jsx
// ✅ BIEN - ID numérico existente
navigate(`/store/123`);

// ❌ MAL - ID undefined o null
navigate(`/store/${undefined}`); // Error!
```

### 2. Validar antes de redirigir
```jsx
const verTienda = (tiendaId) => {
  if (!tiendaId) {
    console.error('ID de tienda no válido');
    return;
  }
  navigate(`/store/${tiendaId}`);
};
```

### 3. La tienda debe existir en Supabase
- El ID debe corresponder a un registro en la tabla `tiendas`
- Si no existe, se mostrará un error

---

## 🎨 Personalización Opcional

### Agregar parámetros adicionales (query params)

```jsx
// Con categoría de origen
navigate(`/store/${tiendaId}?category=tecnologia`);

// Con referencia
navigate(`/store/${tiendaId}?ref=promocion`);

// Con múltiples parámetros
navigate(`/store/${tiendaId}?category=moda&ref=descuento&source=banner`);
```

Estos parámetros no afectan la carga de datos, pero pueden ser útiles para:
- Tracking/Analytics
- Mostrar mensajes personalizados
- Filtros específicos

---

## 🐛 Solución de Problemas

### Problema 1: "La página no carga"
**Causa:** ID incorrecto o tienda no existe
**Solución:** Verificar que el ID sea correcto en la base de datos

### Problema 2: "Error de navegación"
**Causa:** Import incorrecto de `navigate`
**Solución:** 
```jsx
// ✅ CORRECTO
import { useNavigate } from '../../lib/navigation';

// ❌ INCORRECTO
import { useNavigate } from 'react-router-dom';
```

### Problema 3: "No se muestran los productos"
**Causa:** La tienda no tiene productos asociados
**Solución:** Verificar que existan productos con el `storeId` correcto

---

## ✅ Checklist de Implementación

- [ ] Importar `useNavigate` desde `lib/navigation`
- [ ] Obtener el ID de la tienda desde tu fuente de datos
- [ ] Validar que el ID no sea `null` o `undefined`
- [ ] Llamar `navigate(\`/store/${tiendaId}\`)`
- [ ] Probar la redirección en desarrollo
- [ ] Verificar que cargue la información completa

---

## 📞 Contacto y Soporte

Si tienes dudas adicionales:
1. Revisa los ejemplos en `src/features/category/view/components/StoreCard`
2. Consulta el viewmodel en `src/features/store/viewmodel/useStoreViewModel.js`
3. Prueba con IDs de tiendas existentes primero

---

## 🎯 Resumen Rápido

```jsx
// 1. Importar
import { useNavigate } from '../../lib/navigation';

// 2. Usar el hook
const navigate = useNavigate();

// 3. Redirigir (solo necesitas el ID)
navigate(`/store/${tiendaId}`);

// ¡Eso es todo! 🎉
```

---

**Última actualización:** Enero 2026  
**Versión:** 1.0  
**Proyecto:** Paseo del Comercio
