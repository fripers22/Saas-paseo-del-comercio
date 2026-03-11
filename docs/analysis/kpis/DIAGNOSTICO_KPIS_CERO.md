# 🔧 GUÍA DE DIAGNÓSTICO FINAL - KPIs en Cero

## El Problema
El dashboard muestra **0** en todos los KPIs, pero la BD tiene **486 visualizaciones** registradas.

---

## 📋 Plan de Diagnóstico (Paso a Paso)

### **Paso 1: Verificar si los datos están en la BD**
```
GET http://localhost:3001/api/debug/estadisticas-status
```

**Esperado:**
```json
{
  "productos": {
    "totals_globales": {
      "total_visualizaciones": 486,
      "total_clicks_whatsapp": 32,
      "total_compartidos": 21
    }
  }
}
```

✅ Si ves estos números → **Los datos están en la BD** (Paso 2)  
❌ Si ves ceros → El problema es el tracking (revisar antes)

---

### **Paso 2: Verificar si el endpoint de KPIs retorna dato**
```
GET http://localhost:3001/api/debug/test-kpis
```

**Esperado:**
```json
{
  "success": true,
  "test": {
    "tienda": {
      "nombre": "Tu Tienda"
    },
    "totales": {
      "total_visualizaciones": 486,  // NO CEROS
      "total_clicks_whatsapp": 32,
      "total_compartidos": 21,
      "tasa_contacto": 6.58
    }
  }
}
```

✅ Si ves números > 0 → **El endpoint funciona** Go to Step 3  
❌ Si ves ceros → El problema es el query a la BD (revisar endpoint)

---

### **Paso 3: Verificar los logs del navegador**
1. Abre DevTools (F12)
2. Ve a la pestaña **Console**
3. Navega al dashboard: http://localhost:3001/dashboard/estadisticas
4. Busca logs que digan `[getKPIsPrincipales]`

**Esperado:**
```
📊 [getKPIsPrincipales] Respuesta del API: {success: true, data: {...}, fuente: 'productos'}
📊 [getKPIsPrincipales] rawData: {total_visualizaciones: 486, total_clicks_whatsapp: 32, ...}
📊 [getKPIsPrincipales] KPIs calculados: {visualizaciones: 486, contactos: 32, tasaContacto: "6.58"}
```

✅ Si ves estos logs → **El problema es el renderizado** (Paso 4)  
❌ Si NO ves logs → El endpoint no está siendo llamado (revisar Network tab)

---

### **Paso 4: Verificar Network Tab**
1. DevTools → **Network** tab
2. Refresca la página (Ctrl+R)
3. Busca request a `/api/estadisticas/kpis`
4. Abre la respuesta en el Network tab

**Esperado:**
```json
{
  "success": true,
  "data": {
    "total_visualizaciones": 486,
    "total_clicks_whatsapp": 32,
    ...
  }
}
```

---

## 🚨 Posibles Causas

| Síntoma | Causa Probable | Solución |
|---------|---|---|
| status-endpoint ✅ pero dashboard ❌ | El endpoint de KPIs falla silenciosamente | Revisar logs del servidor |
| test-kpis retorna ceros | `tiendaId` no se está enviando correctamente | Verificar que usuario abre SU tienda |
| Network muestra error 401 | Usuario no autenticado con Clerk | Verificar sesión en login |
| Network muestra 500 | Error en el endpoint | Ver terminal del servidor |

---

## 🔧 Comandos Útiles

**Ver logs del servidor (terminal donde corre npm run dev):**
```
Busca líneas que digan [KPIs] o [getKPIsPrincipales]
```

**Verificar base de datos (Supabase):**
```sql
SELECT tienda_id, COUNT(*) as total_interacciones
FROM interaccion
WHERE tienda_id IN (
  SELECT id FROM tienda WHERE id_propietario = (
    SELECT id FROM usuario WHERE clerk_user_id = 'YOUR_CLERK_ID'
  )
)
GROUP BY tienda_id;
```

---

## ✨ Plan de Ejecución

1. **Prueba el endpoint de test:**
   ```
   http://localhost:3001/api/debug/test-kpis
   ```
   Captura la respuesta completa

2. **Si test-kpis retorna datos > 0:**
   → Abre DevTools en el dashboard y comparte los logs consola

3. **Envía:**
   - Respuesta de `test-kpis`
   - Logs de consola (buscar `[getKPIsPrincipales]`)
   - Screenshot del Network tab

Con eso podré identificar exactamente dónde está el problema.
