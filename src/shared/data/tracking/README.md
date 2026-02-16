# Tracking Service

Servicio centralizado para trackear interacciones de usuarios en la plataforma.

## 🎯 Funciones Disponibles

### `trackVisualizacion(productoId, tiendaId)`
Registra cuando un usuario visualiza un producto.

```javascript
import { trackVisualizacion } from '@/shared/data/tracking/trackingService';

trackVisualizacion(123, 45);
```

### `trackClickWhatsApp(productoId, tiendaId)`
Registra cuando un usuario hace click en el botón de WhatsApp.

```javascript
import { trackClickWhatsApp } from '@/shared/data/tracking/trackingService';

trackClickWhatsApp(123, 45);
```

### `trackCompartir(productoId, tiendaId)`
Registra cuando un usuario comparte un producto.

```javascript
import { trackCompartir } from '@/shared/data/tracking/trackingService';

trackCompartir(123, 45);
```

### `trackClickInstagram(productoId, tiendaId)`
Registra cuando un usuario hace click en Instagram.

```javascript
import { trackClickInstagram } from '@/shared/data/tracking/trackingService';

trackClickInstagram(null, 45); // productoId opcional
```

### `trackClickFacebook(productoId, tiendaId)`
Registra cuando un usuario hace click en Facebook.

```javascript
import { trackClickFacebook } from '@/shared/data/tracking/trackingService';

trackClickFacebook(null, 45); // productoId opcional
```

### `trackVisitaTienda(tiendaId)`
Registra cuando un usuario visita la página de una tienda.

```javascript
import { trackVisitaTienda } from '@/shared/data/tracking/trackingService';

trackVisitaTienda(45);
```

### `flushTracking()`
Fuerza el envío inmediato del lote acumulado.

```javascript
import { flushTracking } from '@/shared/data/tracking/trackingService';

await flushTracking();
```

### `getTrackingStatus()`
Obtiene el estado actual del batch.

```javascript
import { getTrackingStatus } from '@/shared/data/tracking/trackingService';

const status = getTrackingStatus();
console.log(status);
// { size: 23, threshold: 50, percentageFull: "46.0%" }
```

## 📦 Integración en Componentes

### Ejemplo 1: ProductModal con tracking de visualización y contacto

```javascript
import { useEffect } from 'react';
import { trackVisualizacion, trackClickWhatsApp } from '@/shared/data/tracking/trackingService';

export default function ProductModal({ product, store, isOpen }) {
  // Trackear visualización al abrir el modal
  useEffect(() => {
    if (isOpen && product?.id && store?.id) {
      trackVisualizacion(product.id, store.id);
    }
  }, [isOpen, product, store]);

  // Trackear click en WhatsApp
  const handleContact = () => {
    trackClickWhatsApp(product.id, store.id);
    // ... resto del código
  };

  return (
    // ... JSX del modal
  );
}
```

### Ejemplo 2: StorePage con tracking de visita

```javascript
import { useEffect } from 'react';
import { trackVisitaTienda } from '@/shared/data/tracking/trackingService';

export default function StorePage({ storeId }) {
  // Trackear visita a la tienda
  useEffect(() => {
    if (storeId) {
      trackVisitaTienda(storeId);
    }
  }, [storeId]);

  return (
    // ... JSX de la página
  );
}
```

## 🔄 Sistema de Batching

Las interacciones se acumulan en memoria y se envían automáticamente cuando:
- Se alcanzan **50 interacciones**
- El usuario **cierra la ventana**
- Se llama manualmente a `flushTracking()`

Esto reduce las llamadas al API en un **98%**.

## 🛡️ Validaciones

Todas las funciones validan los parámetros requeridos:
- `productoId` y `tiendaId` para interacciones de producto
- Solo `tiendaId` para interacciones de tienda
- Muestra warnings en consola si faltan parámetros

## 🐛 Debugging

```javascript
import { getTrackingStatus } from '@/shared/data/tracking/trackingService';

// Ver cuántas interacciones están acumuladas
console.log(getTrackingStatus());
```

## 📊 Datos que se registran

Cada interacción incluye automáticamente:
- `tipo_interaccion` (visualizacion, click_whatsapp, etc.)
- `producto_id` (si aplica)
- `tienda_id`
- `sesion_id` (UUID único por sesión)
- `dispositivo` (mobile o desktop)
