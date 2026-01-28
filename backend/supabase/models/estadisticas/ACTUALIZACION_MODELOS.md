# Resumen de Actualización de Modelos para Estadísticas

**Fecha:** 2026-01-25  
**Migración SQL asociada:** `20260125_add_estadisticas_columns.sql`

## ✅ Cambios Realizados

### 1. Modelo de Producto (`Product.model.js`)

#### Campos Agregados a `PRODUCT_COLUMNS`:
```javascript
TOTAL_CLICKS_WHATSAPP: 'total_clicks_whatsapp',
TOTAL_COMPARTIDOS: 'total_compartidos',
TOTAL_CLICKS_INSTAGRAM: 'total_clicks_instagram',
TOTAL_CLICKS_FACEBOOK: 'total_clicks_facebook',
TOTAL_VISUALIZACIONES: 'total_visualizaciones',
FECHA_ULTIMA_INTERACCION: 'fecha_ultima_interaccion',
```

#### Campos Agregados al Constructor:
```javascript
this.total_clicks_whatsapp = data.total_clicks_whatsapp || 0;
this.total_compartidos = data.total_compartidos || 0;
this.total_clicks_instagram = data.total_clicks_instagram || 0;
this.total_clicks_facebook = data.total_clicks_facebook || 0;
this.total_visualizaciones = data.total_visualizaciones || 0;
this.fecha_ultima_interaccion = data.fecha_ultima_interaccion || null;
```

---

### 2. Modelo de Tienda (`Store.model.js`)

#### Campos Agregados a `STORE_COLUMNS`:
```javascript
TOTAL_VISITAS: 'total_visitas',
TOTAL_CONTACTOS_WHATSAPP: 'total_contactos_whatsapp',
FECHA_ULTIMA_VISITA: 'fecha_ultima_visita',
```

#### Campos Agregados al Constructor:
```javascript
this.total_visitas = data.total_visitas || 0;
this.total_contactos_whatsapp = data.total_contactos_whatsapp || 0;
this.fecha_ultima_visita = data.fecha_ultima_visita || null;
```

---

### 3. Nuevo Modelo: EstadisticasDiarias

**Ruta:** `backend/supabase/models/estadisticas/EstadisticasDiarias.model.js`

#### Campos de la Tabla:
- `id` (BIGSERIAL)
- `tienda_id` (BIGINT FK)
- `producto_id` (BIGINT FK, nullable)
- `fecha` (DATE)
- **Contadores:**
  - `visualizaciones` (INTEGER)
  - `clicks_whatsapp` (INTEGER)
  - `compartidos` (INTEGER)
  - `clicks_instagram` (INTEGER)
  - `clicks_facebook` (INTEGER)
- **Metadata:**
  - `sesiones_unicas` (INTEGER)
  - `dispositivos_mobile` (INTEGER)
  - `dispositivos_desktop` (INTEGER)
- **Timestamps:**
  - `creado_en` (TIMESTAMP)
  - `actualizado_en` (TIMESTAMP)

#### Funciones Exportadas:
```javascript
export async function getEstadisticasPorRango(tiendaId, fechaInicio, fechaFin, productoId)
export async function getEstadisticasAgregadas(tiendaId, fechaInicio, fechaFin)
export async function getProductosTop(tiendaId, metrica, limite)
export async function getKPIsPrincipales(tiendaId, fechaInicio, fechaFin)
```

---

### 4. Índice de Modelos (`index.js`)

#### Exportaciones Agregadas:
```javascript
export { default as EstadisticasDiariasModel } from "./estadisticas/EstadisticasDiarias.model.js";
export { 
  getEstadisticasPorRango,
  getEstadisticasAgregadas,
  getProductosTop,
  getKPIsPrincipales
} from "./estadisticas/EstadisticasDiarias.model.js";
```

---

### 5. Documentación Creada

- **README.md** en `backend/supabase/models/estadisticas/`
  - Estructura de datos completa
  - Ejemplos de uso
  - Explicación de métricas calculadas
  - Notas de seguridad

---

## 🔄 Compatibilidad con la Migración SQL

### ✅ Verificación de Alineación:

| Elemento SQL | Modelo JavaScript | Estado |
|--------------|-------------------|--------|
| `producto.total_clicks_whatsapp` | `ProductModel.total_clicks_whatsapp` | ✅ |
| `producto.total_compartidos` | `ProductModel.total_compartidos` | ✅ |
| `producto.total_clicks_instagram` | `ProductModel.total_clicks_instagram` | ✅ |
| `producto.total_clicks_facebook` | `ProductModel.total_clicks_facebook` | ✅ |
| `producto.total_visualizaciones` | `ProductModel.total_visualizaciones` | ✅ |
| `producto.fecha_ultima_interaccion` | `ProductModel.fecha_ultima_interaccion` | ✅ |
| `tienda.total_visitas` | `StoreModel.total_visitas` | ✅ |
| `tienda.total_contactos_whatsapp` | `StoreModel.total_contactos_whatsapp` | ✅ |
| `tienda.fecha_ultima_visita` | `StoreModel.fecha_ultima_visita` | ✅ |
| `estadisticas_diarias` (tabla) | `EstadisticasDiariasModel` | ✅ |
| `actualizar_estadisticas_lote()` (función SQL) | Backend API `/api/estadisticas/batch` | ✅ |
| `obtener_estadisticas_por_rango()` (función SQL) | `getEstadisticasAgregadas()` | ✅ |

---

## 📦 Próximos Pasos

1. **Fase 5 - Sistema de Tracking:**
   - Crear utilidad de batching en cliente
   - API endpoint `/api/estadisticas/batch`
   - Integración con componentes de producto

2. **Fase 6 - Captura de Interacciones:**
   - Hook `useTracking` para React
   - Eventos en ProductModal, ProductInfo
   - Envío automático de lotes

---

## 🧪 Testing

Para probar que los modelos funcionan correctamente:

```javascript
// Crear instancia de producto con estadísticas
const producto = new ProductModel({
  nombre: 'Test',
  tienda_id: 1,
  categoria_id: 1,
  total_visualizaciones: 100,
  total_clicks_whatsapp: 20
});

// Crear instancia de tienda con estadísticas
const tienda = new StoreModel({
  nombre_tienda: 'Mi Tienda',
  total_visitas: 500,
  total_contactos_whatsapp: 50
});

// Obtener estadísticas diarias
const stats = await getEstadisticasPorRango(1, '2026-01-01', '2026-01-31');
console.log('Estadísticas:', stats);
```

---

## 📝 Notas

- Todos los campos de estadísticas tienen valores por defecto (0 o null)
- Los modelos son compatibles con la estructura real de Supabase
- Se mantiene retrocompatibilidad con código existente
- Los nombres de columnas siguen la convención snake_case de PostgreSQL
