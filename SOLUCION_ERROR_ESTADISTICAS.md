# Solución al Error 404 en Estadísticas

## Problema
Los endpoints de estadísticas retornan 404 porque las funciones RPC necesarias no existen en Supabase.

## Solución

### Paso 1: Ejecutar Migración SQL en Supabase

1. Ve a tu dashboard de Supabase: https://supabase.com/dashboard
2. Selecciona tu proyecto
3. Ve a **SQL Editor** en el menú lateral
4. Crea una nueva query
5. Copia y pega el contenido del archivo:
   ```
   backend/supabase/migrations/20260125_add_estadisticas_rpc_functions.sql
   ```
6. Ejecuta la query (botón **RUN** o Ctrl+Enter)

Esta migración crea 4 funciones RPC:
- `obtener_estadisticas_historico()` - Agrupa estadísticas por fecha
- `obtener_kpis_tienda()` - Calcula totales de KPIs
- `obtener_productos_top()` - Obtiene productos más vistos/contactados/compartidos
- `obtener_comparativa_periodos()` - Compara dos períodos de tiempo

### Paso 2: Verificar que las Funciones se Crearon

En el SQL Editor de Supabase, ejecuta:

```sql
SELECT proname FROM pg_proc 
WHERE proname IN (
  'obtener_estadisticas_historico',
  'obtener_kpis_tienda',
  'obtener_productos_top',
  'obtener_comparativa_periodos'
);
```

Deberías ver las 4 funciones listadas.

### Paso 3: Reiniciar Servidor de Desarrollo

```bash
# Detener el servidor actual
Ctrl + C

# Iniciar nuevamente
npm run dev
```

### Paso 4: Verificar que Funciona

1. Ve a http://localhost:3000/dashboard
2. Navega a la sección de **Estadísticas**
3. Verifica que ya no hay error 404
4. Si aún hay error, abre DevTools → Console para ver detalles

## Archivos Modificados

### APIs actualizadas:
- ✅ `/pages/api/estadisticas/kpis.js` - Usa `obtener_kpis_tienda()` RPC
- ✅ `/pages/api/estadisticas/historico.js` - Usa `obtener_estadisticas_historico()` RPC
- ⏳ `/pages/api/estadisticas/productos/top.js` - Ya usa directamente tabla `producto`

### Migración SQL:
- ✅ `/backend/supabase/migrations/20260125_add_estadisticas_rpc_functions.sql`

## ¿Por qué era necesario?

La tabla `estadisticas_diarias` tiene registros **por producto + tienda + fecha**:

```
| id | tienda_id | producto_id | fecha      | visualizaciones | clicks_whatsapp |
|----|-----------|-------------|------------|-----------------|-----------------|
| 1  | 43        | 101         | 2026-01-25 | 15              | 3               |
| 2  | 43        | 102         | 2026-01-25 | 23              | 7               |
| 3  | 43        | 101         | 2026-01-24 | 18              | 5               |
```

Pero los endpoints necesitan **datos agregados por tienda**:

```
| fecha      | total_visualizaciones | total_clicks_whatsapp |
|------------|----------------------|----------------------|
| 2026-01-25 | 38 (15+23)           | 10 (3+7)             |
| 2026-01-24 | 18                   | 5                    |
```

Las funciones RPC hacen este `GROUP BY` y `SUM()` automáticamente.

## Testing

Una vez ejecutada la migración, prueba con estos comandos en consola del navegador:

```javascript
// Test 1: Verificar KPIs
fetch('/api/estadisticas/kpis?tiendaId=43&periodo=30d')
  .then(r => r.json())
  .then(console.log);

// Test 2: Verificar histórico
fetch('/api/estadisticas/historico?tiendaId=43&fechaInicio=2026-01-01&fechaFin=2026-01-25')
  .then(r => r.json())
  .then(console.log);

// Test 3: Verificar productos top
fetch('/api/estadisticas/productos/top?tiendaId=43&metrica=visualizaciones&limit=5')
  .then(r => r.json())
  .then(console.log);
```

Todos deberían retornar `{ success: true, data: [...] }` en lugar de 404.

## Próximos Pasos

Una vez funcionando:
1. Verifica que los gráficos muestren datos
2. Prueba cambiar el rango de fechas
3. Verifica que la comparativa de períodos funciona
4. Confirma que los productos top se ordenan correctamente

---

**Nota importante**: Estas funciones RPC son **STABLE** (no modifican datos) y están protegidas con autenticación Clerk en los endpoints de Next.js.
