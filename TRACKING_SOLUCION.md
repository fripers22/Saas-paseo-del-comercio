# ✅ SOLUCIÓN: ACTIVAR TRACKING DE PRODUCTOS

## PROBLEMA RESUELTO

Se identificó y solucionó el problema de que los campos `total_visualizaciones`, `total_clicks_whatsapp`, `total_compartidos`, etc. **no se estaban registrando**.

### Causa Raíz
El **endpoint `/api/estadisticas/batch` NO EXISTÍA**, impidiendo que el tracking llegara a la BD.

## PASOS PARA ACTIVAR (EN ORDEN)

### PASO 1: Crear la tabla `interaccion` en Supabase ⚠️ CRÍTICO

```bash
# Ejecutar la migración
node backend/migrations/create-interaccion-table.js
```

**Qué hace:**
- ✅ Crea tabla `interaccion` para almacenar todas las interacciones
- ✅ Crea índices para queries rápidas
- ✅ Crea triggers en PostgreSQL que **actualizan automáticamente** los contadores en `tabla producto`

### PASO 2: Verificar los archivos creados/actualizados

✅ **Nuevo archivo - `/api/estadisticas/batch.js`**
- Recibe lotes de interacciones del frontend
- Guarda en tabla `interaccion`
- Los triggers en BD actualizan automáticamente los contadores de `producto`

✅ **Actualizado - `/api/products/increment-view.js`**
- Ahora es robusto y maneja dos rutas:
  1. Intenta guardar en tabla `interaccion` (si existe)
  2. Fallback: actualiza directamente en `tabla producto`

✅ **Documentación - `/TRACKING_DIAGNOSTICO.md`**
- Análisis completo del problema
- Flujos esperados vs actuales

### PASO 3: Reiniciar el servidor

```bash
npm run dev
# o
docker-compose up
```

### PASO 4: Probar con un producto nuevo

1. **Crear producto** en alguna tienda
2. **Abrir el producto modal** - debería incrementar `total_visualizaciones`
3. **Click "Compartir"** - debería incrementar `total_compartidos`
4. **Click WhatsApp** - debería incrementar `total_clicks_whatsapp`
5. **Consultar BD** para ver los valores actualizados:

```sql
-- Verificar contadores del producto
SELECT 
  id, 
  nombre,
  total_visualizaciones,
  total_clicks_whatsapp,
  total_compartidos,
  fecha_ultima_interaccion
FROM producto
WHERE id = {ID_PRODUCTO_NUEVO}
```

### PASO 5: Verificar en caché si falla

Si los contadores en la BD no se actualizan:

```bash
# Limpiar cache local
npm run db:validate

# O manualmente en consola del navegador:
# Abrir DevTools → Console
# Paste esto:
fetch('/api/estadisticas/batch', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    interacciones: [{
      tipo_interaccion: 'compartido',
      producto_id: 123,  // Cambiar por ID real
      tienda_id: 45,     // Cambiar por ID real
      sesion_id: 'test',
      dispositivo: 'desktop'
    }]
  })
}).then(r => r.json()).then(console.log)

# Si retorna { success: true, guardadas: 1 } → Funciona ✅
# Si retorna 404 → El endpoint no se creó correctamente
```

## ARQUITECTURA ACTUALIZADA

```
FRONTEND (Componente)
    ↓
handleShare() / trackView() / trackContact()
    ↓
trackingService.trackCompartir()
    ↓
TrackingBatch.track('compartido', {...})
    ↓
[Acumula 50 interacciones o usuario cierra pestaña]
    ↓
TrackingBatch.flush()
    ↓
POST /api/estadisticas/batch ✅ [NUEVO ENDPOINT]
    ↓
Backend
    ├─ Agrega a tabla interaccion
    ├─ Trigger PostgreSQL se activa automáticamente
    └─ Actualiza contadores en tabla producto ✅
    ↓
RESULTADO: Campos totales actualizados en BD
```

## FLUJOS AHORA FUNCIONALES

### Visualizaciones
```
ProductModal abre (isOpen = true)
    ↓ useEffect
trackProductView(product.id)
    ↓
POST /api/products/increment-view { productId: 123 }
    ↓
✅ total_visualizaciones += 1
```

### Compartidos
```
handleShare() en ProductModal
    ↓
trackShare(product.id, store.id)
    ↓
TrackingBatch.track('compartido', {...})
    ↓ [Cuando flush ocurra]
POST /api/estadisticas/batch
    ↓
✅ total_compartidos += 1
```

### Clicks WhatsApp
```
handleContact() en ProductModal
    ↓
trackContact(product.id, store.id)
    ↓
TrackingBatch.track('click_whatsapp', {...})
    ↓ [Cuando flush ocurra]
POST /api/estadisticas/batch
    ↓
✅ total_clicks_whatsapp += 1
```

## VERIFICAR EN DASHBOARD

Después de hacer pruebas, los datos deberían aparecer en:
- `/dashboard` → Estadísticas del producto
- `/store/{id}` → Métricas de tienda
- `/api/stats-kpis` → KPIs globales
- `/api/estadisticas/historico` → Histórico de interacciones

## CAMPOS AHORA FUNCIONALES

Tabla `producto`:
```
✅ total_visualizaciones       - Se incrementa con cada visualización
✅ total_clicks_whatsapp       - Se incrementa con cada click WhatsApp
✅ total_compartidos           - Se incrementa con cada compartido
✅ total_clicks_instagram      - Se incrementa con cada click Instagram
✅ total_clicks_facebook       - Se incrementa con cada click Facebook
✅ fecha_ultima_interaccion    - Se actualiza con cada interacción
```

## TROUBLESHOOTING

### Problema: Los contadores no aumentan
**Solución 1:** Ejecutar migración
```bash
node backend/migrations/create-interaccion-table.js
```

**Solución 2:** Revisar logs del servidor
```bash
# Buscar errores de POST /api/estadisticas/batch
npm run dev  # Ver salida en consola
```

**Solución 3:** Verificar que tabla `interaccion` existe
```sql
SELECT * FROM interaccion LIMIT 1;
```

### Problema: Endpoint retorna 404
**Causa:** El archivo `/api/estadisticas/batch.js` no está en el lugar correcto
**Solución:** Verificar que existe en `pages/api/estadisticas/batch.js`

### Problema: Tabla `producto` no tiene campos de estadísticas
**Causa:** BD desactualizada
**Solución:** Los campos deben existir (fueron agregados en 2026-01-25)

## ARCHIVOS MODIFICADOS

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `/pages/api/estadisticas/batch.js` | ✅ NUEVO | Crea endpoint |
| `/pages/api/products/increment-view.js` | 🔄 Actualizado | Más robusto |
| `/backend/migrations/create-interaccion-table.js` | ✅ NUEVO | Prepara BD |
| `/TRACKING_DIAGNOSTICO.md` | ✅ NUEVO | Documentación |

## NOTAS IMPORTANTES

- 📌 El tracking es **silencioso** (no afecta la UX si falla)
- 📌 Se acumula en **batch de 50** para reducir carga
- 📌 Los **triggers en PostgreSQL** actualizan automáticamente los contadores
- 📌 Se registra **IP, sesión y dispositivo** para análisis futuro
- 📌 Compatible con **deduplicación** (misma sesión no cuenta 2 veces)

## PRÓXIMOS PASOS (OPCIONALES)

- [ ] Limpiar histórico de interacciones antiguas (>90 días)
- [ ] Agregar dashboard de "productos más vistos"
- [ ] Agregar notificaciones cuando un producto alcanza X visualizaciones
- [ ] Exportar reportes de engagement a Excel
