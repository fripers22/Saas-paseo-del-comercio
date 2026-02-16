# Modelo de Estadísticas Diarias

Este módulo contiene el modelo de datos para la tabla `estadisticas_diarias` que almacena el histórico de interacciones de productos y tiendas.

## 📊 Estructura de Datos

### Tabla: `estadisticas_diarias`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | BIGSERIAL | Identificador único |
| `tienda_id` | BIGINT | ID de la tienda (FK) |
| `producto_id` | BIGINT | ID del producto (FK, nullable) |
| `fecha` | DATE | Fecha de la estadística |
| `visualizaciones` | INTEGER | Visualizaciones del día |
| `clicks_whatsapp` | INTEGER | Clicks en WhatsApp del día |
| `compartidos` | INTEGER | Veces compartido del día |
| `clicks_instagram` | INTEGER | Clicks en Instagram del día |
| `clicks_facebook` | INTEGER | Clicks en Facebook del día |
| `sesiones_unicas` | INTEGER | Sesiones únicas del día |
| `dispositivos_mobile` | INTEGER | Interacciones desde móvil |
| `dispositivos_desktop` | INTEGER | Interacciones desde desktop |
| `creado_en` | TIMESTAMP | Fecha de creación del registro |
| `actualizado_en` | TIMESTAMP | Última actualización |

### Constraint Único
- `(tienda_id, producto_id, fecha)` - Evita duplicados por día

## 🔧 Uso del Modelo

```javascript
import { 
  EstadisticasDiariasModel, 
  getEstadisticasPorRango,
  getEstadisticasAgregadas,
  getProductosTop,
  getKPIsPrincipales
} from './EstadisticasDiarias.model.js';

// Obtener estadísticas por rango de fechas
const stats = await getEstadisticasPorRango(
  tiendaId, 
  '2026-01-01', 
  '2026-01-31'
);

// Obtener KPIs principales
const kpis = await getKPIsPrincipales(
  tiendaId,
  '2026-01-01',
  '2026-01-31'
);

// Obtener productos más vistos
const topProductos = await getProductosTop(
  tiendaId,
  'visualizaciones',
  10
);
```

## 🔄 Actualización Automática

Las estadísticas se actualizan automáticamente mediante:

1. **Función PL/pgSQL**: `actualizar_estadisticas_lote()`
   - Recibe un JSON con lote de interacciones
   - Actualiza contadores en `producto` y `tienda`
   - Registra en `estadisticas_diarias` vía `registrar_estadistica_diaria()`

2. **API de Batching**: `/api/estadisticas/batch`
   - Recibe lotes desde el frontend
   - Llama a la función de Supabase
   - Procesa múltiples interacciones en una sola llamada

## 📈 Métricas Calculadas

### Tasa de Contacto
```
tasa_contacto = (clicks_whatsapp / visualizaciones) * 100
```

### Total de Interacciones
```
total_interacciones = visualizaciones + clicks_whatsapp + compartidos
```

## 🔐 Seguridad

- **RLS habilitado** en la tabla
- Política actual: Permisiva (para desarrollo)
- Seguridad en capa de aplicación (Next.js APIs con Clerk)

## 📝 Notas

- Los datos se agregan por fecha (día completo)
- `producto_id` puede ser NULL (estadísticas a nivel tienda)
- Índices optimizados para consultas por fecha
- Compatible con funciones PL/pgSQL de la migración
