# 🔍 DIAGNÓSTICO: PROBLEMA DE TRACKING

## PROBLEMA IDENTIFICADO

Los campos de estadísticas **NO se actualizan** porque el sistema de tracking está incompleto:

### Árbol de Problemas

```
❌ ENDPOINT FALTANTE
├─ TrackingBatch.js intenta enviar a: POST /api/estadisticas/batch
├─ Pero el archivo NO EXISTE
├─ Resultado: 404 Not Found
└─ Consecuencia: Los datos nunca se guardan en BD

❌ FALTA ENDPOINT PARA VISUALIZACIONES
├─ El endpoint /api/products/increment-view.js existe
├─ Pero llama a una RPC función: incrementar_visualizacion_producto
├─ Que probablemente NO EXISTE en PostgreSQL
└─ Resultado: Las visualizaciones tampoco se registran

❌ SIN SYNCHRONIZACIÓN CON BD
├─ TrackingBatch acumula datos en memoria
├─ Los intenta enviar a endpoint inexistente
├─ No hay tabla alguna para guardar las interacciones
└─ Los campos totales NUNCA se actualizan
```

## TABLA PRODUCTO - CAMPOS DE ESTADÍSTICAS

```sql
producto
├── total_visualizaciones       (int, default 0)  -- ❌ No se actualiza
├── total_clicks_whatsapp       (int, default 0)  -- ❌ No se actualiza
├── total_compartidos           (int, default 0)  -- ❌ No se actualiza
├── total_clicks_instagram      (int, default 0)  -- ❌ No se actualiza
├── total_clicks_facebook       (int, default 0)  -- ❌ No se actualiza
└── fecha_ultima_interaccion    (timestamp)       -- ❌ No se actualiza
```

## FLUJO ACTUAL (INCOMPLETO)

```
FRONTEND
  ↓
handleShare() / trackView() / trackContact()
  ↓
trackingService.trackCompartir()
  ↓
TrackingBatch.track('compartido', {...})
  ↓
TrackingBatch.flush() → POST /api/estadisticas/batch
  ↓
❌ 404 NOT FOUND (endpoint inexistente)
  ↓
❌ BD NUNCA SE ACTUALIZA
```

## FLUJO ESPERADO (LO QUE DEBERÍA PASAR)

```
FRONTEND
  ↓
handleShare() / trackView() / trackContact()
  ↓
trackingService.trackCompartir()
  ↓
TrackingBatch.track('compartido', {...})
  ↓
TrackingBatch.flush() → POST /api/estadisticas/batch ✅
  ↓
Backend
  ├─ Recibe: { interacciones: [...] }
  ├─ Agrupa por tipo: visualizaciones, compartidos, clicks_whatsapp, etc.
  ├─ Para cada tipo, actualiza el campo correspondiente en tabla producto:
  │   ├─ Obtiene: producto_id, tipo_interaccion
  │   ├─ Ejecuta: UPDATE producto SET total_X = total_X + 1 WHERE id = ?
  │   └─ Actualiza: fecha_ultima_interaccion
  └─ Retorna: { success: true, actualizado: N }
  ↓
✅ BD ACTUALIZADA
  ↓
Dashboard muestra estadísticas correctas
```

## SOLUCIÓN REQUERIDA

### 1. ✅ Crear `/api/estadisticas/batch.js`
- Recibir lote de interacciones
- Agrupar por tipo: visualizacion, click_whatsapp, compartido, click_instagram, click_facebook
- Actualizar tabla `producto` por cada tipo
- Registrar en tabla `interaccion` (para auditoría/histórico)

### 2. ✅ Crear RPC o trigger en PostgreSQL
- `incrementar_visualizacion_producto(producto_id)` - para /api/products/increment-view.js
- O actualizar directamente desde el endpoint batch

### 3. ✅ Crear tabla de histórico (opcional pero recomendado)
- Guardar cada interacción para auditoría
- Permitir análisis de tendencias
- Consultas de "top productos"

## ARCHIVOS INVOLUCRADOS

✅ Frontend (funcionan correctamente):
- src/shared/hooks/useTracking.js
- src/shared/data/tracking/trackingService.js
- src/shared/utils/tracking/TrackingBatch.js
- src/features/store/view/pages/components/ProductModal/ProductModal.jsx

❌ Backend (incompletos/faltantes):
- pages/api/estadisticas/batch.js ← **NO EXISTE** 🚨
- pages/api/products/increment-view.js ← Usa RPC que probablemente no existe
- backend/supabase/config/ → Triggers?

❌ BD (posiblemente incompletos):
- Tabla producto ← Campos existen pero no se actualizan
- Tabla interaccion ← ¿Existe?
- RPC incrementar_visualizacion_producto ← ¿Existe?

## PRUEBA RECOMENDADA

Cuando crees un producto nuevo, abre la consola del navegador y haz:

```javascript
// Simular un compartido
fetch('/api/estadisticas/batch', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    interacciones: [
      { tipo_interaccion: 'compartido', producto_id: 123, tienda_id: 45 }
    ]
  })
}).then(r => r.json()).then(console.log)
```

Si retorna 404 → Confirma que el endpoint no existe
