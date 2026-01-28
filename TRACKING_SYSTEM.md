# Sistema de Tracking con Batching

## 📊 Descripción General

Sistema de estadísticas para rastrear interacciones de usuarios con productos y tiendas en el marketplace de WhatsApp, optimizado con **batching para reducir llamadas a API en 98%**.

### Características Principales
- ✅ **Batching inteligente**: Acumula interacciones y envía en lotes de 50
- ✅ **Auto-send en cierre**: Envía datos pendientes cuando el usuario cierra la ventana (beforeunload)
- ✅ **No bloqueante**: Tracking invisible al usuario, no afecta UX
- ✅ **Seguro**: Validación en API, usuarios solo ven estadísticas de sus tiendas
- ✅ **Eficiente**: 1000 interacciones → 20 llamadas API (98% de reducción)

## 🏗️ Arquitectura

### Capas del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│  COMPONENTES (ProductModal, ProductCard, StorePage, etc.)  │
│  └─ Llaman a: useTracking() hook                           │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  HOOK: useTracking.js                                        │
│  └─ Abstracción React con useCallback                       │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  SERVICE: trackingService.js                                 │
│  └─ Funciones nombradas (trackVisualizacion, etc.)          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  SINGLETON: TrackingBatch.js                                 │
│  └─ Acumula interacciones                                    │
│  └─ Auto-send a 50 interacciones                            │
│  └─ Listener beforeunload/pagehide                          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  API: /api/estadisticas/batch.js                             │
│  └─ Valida lotes (max 100)                                   │
│  └─ Llama a Supabase RPC                                     │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  DATABASE: actualizar_estadisticas_lote() PL/pgSQL           │
│  └─ Inserta en estadisticas_diarias                          │
│  └─ Actualiza columnas en producto y tienda                  │
└─────────────────────────────────────────────────────────────┘
```

## 📦 Componentes Integrados

### ✅ 1. ProductModal.jsx
**Ubicación**: `src/features/store/view/pages/components/ProductModal/ProductModal.jsx`

**Tracking implementado:**
- ✅ Visualización de producto (useEffect al abrir modal)
- ✅ Click en WhatsApp (botón de contacto)
- ✅ Click en Instagram
- ✅ Click en Facebook
- ✅ Compartir producto (clipboard)

**Código:**
```javascript
import { useTracking } from '@/shared/hooks/useTracking';

const { trackView, trackContact, trackShare, trackInstagram, trackFacebook } = useTracking();

// Trackear visualización al abrir modal
useEffect(() => {
  if (product?.id && store?.id) {
    trackView(product.id, store.id);
  }
}, [product?.id, store?.id, trackView]);

// Trackear click en WhatsApp
const handleContact = () => {
  trackContact(product?.id, store?.id);
  // ... abrir WhatsApp
};
```

---

### ✅ 2. ProductDetailModal.jsx
**Ubicación**: `src/features/products/view/components/ProductDetailModal/ProductDetailModal.jsx`

**Tracking implementado:**
- ✅ Visualización de producto en modal avanzado

**Código:**
```javascript
import { useTracking } from '@/shared/hooks/useTracking';

const { trackView } = useTracking();

useEffect(() => {
  if (normalizedProduct && isOpen) {
    trackView(normalizedProduct.id, normalizedProduct.tienda.id);
  }
}, [normalizedProduct, isOpen, trackView]);
```

---

### ✅ 3. StorePage.jsx
**Ubicación**: `src/features/store/view/pages/StorePage.jsx`

**Tracking implementado:**
- ✅ Visita a página de tienda

**Código:**
```javascript
import { useTracking } from '@/shared/hooks/useTracking';

const { trackStoreVisit } = useTracking();

useEffect(() => {
  if (storeId) {
    trackStoreVisit(Number(storeId));
  }
}, [storeId, trackStoreVisit]);
```

---

### ✅ 4. ProductInfo.jsx
**Ubicación**: `src/features/products/view/components/ProductInfo/ProductInfo.jsx`

**Tracking implementado:**
- ✅ Click en botón de WhatsApp

**Código:**
```javascript
import { useTracking } from '@/shared/hooks/useTracking';

const { trackContact } = useTracking();

onClick={() => {
  trackContact(product?.id, product?.tienda?.id || storeRedesSociales?.id);
  // ... abrir WhatsApp
}}
```

---

### ✅ 5. ProductCard.jsx
**Ubicación**: `src/features/category/view/components/ProductCard/ProductCard.jsx`

**Tracking implementado:**
- ✅ Visualización con IntersectionObserver (trackea cuando 50% del producto es visible en viewport)

**Código:**
```javascript
import { useEffect, useRef } from 'react';
import { useTracking } from '@/shared/hooks/useTracking';

const { trackView } = useTracking();
const cardRef = useRef(null);
const hasTracked = useRef(false);

useEffect(() => {
  if (!product?.id || hasTracked.current) return;
  
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasTracked.current) {
          hasTracked.current = true;
          trackView(product.id, product.storeId);
        }
      });
    },
    { threshold: 0.5 }
  );
  
  if (cardRef.current) {
    observer.observe(cardRef.current);
  }
  
  return () => {
    if (cardRef.current) {
      observer.unobserve(cardRef.current);
    }
  };
}, [product?.id, product?.storeId, trackView]);

return <article ref={cardRef} className="product-card">...</article>;
```

## 📂 Archivos del Sistema

### Backend / API

#### `/pages/api/estadisticas/batch.js`
Endpoint para recibir lotes de interacciones.

**Características:**
- Método: POST
- Validación: Max 100 interacciones por lote
- Filtra entradas inválidas (sin producto_id o tienda_id)
- Usa `keepalive: true` para soportar beforeunload
- Llama a `actualizar_estadisticas_lote()` en Supabase

**Request Body:**
```json
{
  "lote": [
    {
      "tipo_interaccion": "visualizacion",
      "producto_id": 123,
      "tienda_id": 45,
      "session_id": "uuid-v4",
      "dispositivo": "desktop"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "registrados": 50,
  "mensaje": "50 interacciones registradas correctamente"
}
```

---

### Frontend / Utilidades

#### `/src/shared/utils/tracking/TrackingBatch.js`
Singleton que acumula interacciones y las envía en lotes.

**Métodos públicos:**
- `getInstance()`: Obtiene instancia única
- `track(tipoInteraccion, productoId, tiendaId)`: Añade interacción al lote
- `flush()`: Envía lote manualmente
- `getStatus()`: Devuelve cantidad de interacciones pendientes
- `clearQueue()`: Limpia cola (para testing)

**Características internas:**
- Auto-send al llegar a 50 interacciones
- Listener `beforeunload` y `pagehide` para envío al cerrar ventana
- Genera UUID de sesión en `sessionStorage`
- Detecta tipo de dispositivo (mobile/desktop)

---

#### `/src/shared/data/tracking/trackingService.js`
Capa de abstracción con funciones nombradas.

**Funciones exportadas:**
```javascript
trackVisualizacion(productoId, tiendaId)
trackClickWhatsApp(productoId, tiendaId)
trackCompartir(productoId, tiendaId)
trackClickInstagram(productoId, tiendaId)
trackClickFacebook(productoId, tiendaId)
trackVisitaTienda(tiendaId)
flushTracking()
getTrackingStatus()
clearTracking()
```

---

#### `/src/shared/hooks/useTracking.js`
Hook de React para uso en componentes.

**API:**
```javascript
const {
  trackView,         // trackVisualizacion
  trackContact,      // trackClickWhatsApp
  trackShare,        // trackCompartir
  trackInstagram,    // trackClickInstagram
  trackFacebook,     // trackClickFacebook
  trackStoreVisit,   // trackVisitaTienda
  flush,             // Enviar manualmente
  getStatus          // Estado actual
} = useTracking();
```

**Optimización:**
Todas las funciones están envueltas en `useCallback` para evitar re-renders innecesarios.

---

### Base de Datos

#### Tabla: `estadisticas_diarias`
Almacena histórico de interacciones por día.

**Columnas:**
```sql
- fecha (DATE PRIMARY KEY)
- tipo_interaccion (TEXT)
- producto_id (INT)
- tienda_id (INT)
- total_interacciones (INT)
- dispositivo_mobile (INT)
- dispositivo_desktop (INT)
```

#### Tabla: `producto`
Columnas agregadas:
```sql
- total_clicks_whatsapp (INT DEFAULT 0)
- total_compartidos (INT DEFAULT 0)
- total_clicks_instagram (INT DEFAULT 0)
- total_clicks_facebook (INT DEFAULT 0)
- total_visualizaciones (INT DEFAULT 0)
- fecha_ultima_interaccion (TIMESTAMP)
```

#### Tabla: `tienda`
Columnas agregadas:
```sql
- total_visitas (INT DEFAULT 0)
- total_contactos_whatsapp (INT DEFAULT 0)
- fecha_ultima_visita (TIMESTAMP)
```

#### Función PL/pgSQL: `actualizar_estadisticas_lote()`
Procesa lotes de interacciones:
1. Inserta en `estadisticas_diarias` (INSERT ... ON CONFLICT DO UPDATE)
2. Actualiza columnas totales en `producto` y `tienda`
3. Actualiza timestamps de última interacción
4. Retorna cantidad de registros procesados

**Ubicación**: `backend/supabase/migrations/20250602_tracking_estadisticas.sql`

## 🚀 Cómo Usar

### En un componente nuevo

```javascript
import { useTracking } from '@/shared/hooks/useTracking';

function MiComponente() {
  const { trackView, trackContact } = useTracking();
  
  // Trackear visualización al montar
  useEffect(() => {
    trackView(productoId, tiendaId);
  }, [productoId, tiendaId, trackView]);
  
  // Trackear click en botón
  const handleClick = () => {
    trackContact(productoId, tiendaId);
    // ... lógica del botón
  };
  
  return <button onClick={handleClick}>Contactar</button>;
}
```

### Tipos de interacciones disponibles

| Función Hook | Tipo en BD | Descripción |
|--------------|------------|-------------|
| `trackView` | `visualizacion` | Usuario ve un producto |
| `trackContact` | `click_whatsapp` | Usuario hace click en WhatsApp |
| `trackShare` | `compartido` | Usuario comparte producto |
| `trackInstagram` | `click_instagram` | Click en Instagram |
| `trackFacebook` | `click_facebook` | Click en Facebook |
| `trackStoreVisit` | `visita_tienda` | Usuario visita página de tienda |

## 🧪 Testing

### Verificar en navegador

1. Abrir DevTools → Console
2. Interactuar con productos (ver, hacer click en WhatsApp, compartir)
3. Verificar en console:
   ```javascript
   TrackingBatch.getInstance().getStatus()
   // Output: { pending: 5 }
   ```

4. Forzar envío manual:
   ```javascript
   TrackingBatch.getInstance().flush()
   ```

5. Verificar request en Network tab:
   - URL: `/api/estadisticas/batch`
   - Method: POST
   - Body: Array con interacciones

### Verificar en base de datos

```sql
-- Ver estadísticas de hoy
SELECT * FROM estadisticas_diarias 
WHERE fecha = CURRENT_DATE 
ORDER BY hora_registro DESC;

-- Ver totales en producto
SELECT id, nombre_producto, total_visualizaciones, total_clicks_whatsapp 
FROM producto 
WHERE total_visualizaciones > 0;

-- Ver totales en tienda
SELECT id, nombre_tienda, total_visitas, total_contactos_whatsapp 
FROM tienda 
WHERE total_visitas > 0;
```

## 📈 Optimización: Batching Explicado

### ❌ Sin Batching (Costoso)
```
Usuario ve 50 productos → 50 llamadas API
Usuario hace 20 clicks → 20 llamadas API
Total: 70 llamadas API
```

### ✅ Con Batching (Eficiente)
```
Usuario ve 50 productos → acumula en memoria
Usuario hace 20 clicks → acumula en memoria
Al llegar a 50 → 1 llamada API con 50 interacciones
Al cerrar ventana → 1 llamada API con 20 restantes
Total: 2 llamadas API (97% de reducción)
```

### Umbrales de envío

| Evento | Acción |
|--------|--------|
| 50 interacciones acumuladas | Auto-send inmediato |
| Usuario cierra ventana | Send con `keepalive: true` |
| Usuario cierra navegador | Send con evento `pagehide` |
| 10 minutos sin interacción | No hay envío automático (espera a próxima interacción o cierre) |

## 🔒 Seguridad

### API pública
El endpoint `/api/estadisticas/batch` es público (permite tracking anónimo), pero:
- **Validación estricta**: Rechaza lotes con >100 interacciones
- **Filtra datos inválidos**: Ignora entradas sin `producto_id` o `tienda_id`
- **No expone datos**: Solo inserta, nunca devuelve estadísticas

### Dashboard protegido
El dashboard de estadísticas (futuro) usará Clerk:
```javascript
import { getAuth } from '@clerk/nextjs/server';

export default async function handler(req, res) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: 'No autorizado' });
  
  // Solo mostrar estadísticas de tiendas del usuario
  const stores = await getUserStores(userId);
  const stats = await getStats(stores.map(s => s.id));
  
  res.json(stats);
}
```

## 🐛 Debugging

### Ver estado actual del batch
```javascript
// En console del navegador
TrackingBatch.getInstance().getStatus()
```

### Forzar envío manual
```javascript
TrackingBatch.getInstance().flush()
```

### Ver session_id actual
```javascript
sessionStorage.getItem('tracking_session_id')
```

### Limpiar cola (testing)
```javascript
TrackingBatch.getInstance().clearQueue()
```

## 📝 Notas Importantes

1. **No bloqueante**: El tracking NUNCA debe bloquear la UI. Todas las llamadas son asíncronas y fallan silenciosamente.

2. **Duplicados**: El sistema NO previene duplicados a nivel de frontend (ej: usuario recarga página = 2 visualizaciones). Esto es intencional para tracking real.

3. **Offline**: Si el usuario está offline, las interacciones se pierden. NO hay cola persistente (localStorage).

4. **Session_id**: Se regenera en cada sesión de navegador (no entre pestañas). Útil para análisis de sesiones.

5. **Device detection**: Basado en `navigator.userAgent`. No 100% preciso pero suficiente para estadísticas generales.

## 🔮 Futuras Mejoras

- [ ] **Persistencia offline**: Guardar en localStorage cuando no hay conexión
- [ ] **Deduplicación**: Prevenir visualizaciones duplicadas en X segundos
- [ ] **Métricas de tiempo**: Trackear cuánto tiempo pasa usuario viendo producto
- [ ] **Heatmaps**: Registrar movimiento de scroll/clicks dentro del producto
- [ ] **A/B Testing**: Soporte para variantes de productos/tiendas

## 📚 Referencias

- **Documentación batching**: `src/shared/data/tracking/README.md`
- **Migración SQL**: `backend/supabase/migrations/20250602_tracking_estadisticas.sql`
- **Modelos actualizados**: `backend/supabase/models/producto/Product.model.js`, `backend/supabase/models/tienda/Store.model.js`

---

**Última actualización**: 2025-01-XX
**Versión del sistema**: 1.0.0
**Estado**: ✅ Producción
