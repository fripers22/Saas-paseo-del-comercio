# 📊 Referencia de Logs - Verificación de Caché e Imágenes

Esta guía muestra exactamente qué logs verás en la consola del navegador cuando visites una página de tienda.

## 🔵 Flujo Completo de Logs (En Orden)

### 1️⃣ **Servicio Layer (BannerTienda Service)**
```
✅ CACHE HIT - Tienda #5 desde Node-Cache
```
o
```
↓ CACHE MISS - Tienda #5 desde BD
```


### 2️⃣ **ViewModel (useStoreViewModel)**
Aparecerá uno o dos segundos después:
```
💾 CACHE STATUS - SERVIDOR
📍 Tienda #5:
   ✅ DESDE CACHE (Node-Cache)
🛍️ Productos:
   ✅ DESDE CACHE (Node-Cache)
⚡ Tiempo de respuesta: 145ms
📦 8 productos cargados
```

### 3️⃣ **Servicio Products (CardsProductos Service)**
```
✅ CACHE HIT - Productos (8 productos, {"storeId":5}) desde Node-Cache
```

### 4️⃣ **StorePage Component (Análisis de Imágenes)**
```
────────────────────────────────────────────────────────────
🖼️  VERIFICACIÓN DE RESOLUCIONES DE IMAGEN
────────────────────────────────────────────────────────────

📱 TAMAÑOS EN CSS (Responsive):
   Logo: máx 144px (desktop), máx 96px (móvil)
   Showcase: máx 250px (desktop), máx 160px (móvil)
   Featured: máx 250px (desktop), máx 160px (móvil)

✅ RESOLUCIONES USADAS (Correctas):
   Logo: 300px (thumb) - Scale: 0.32 - Retina: ✓
   Showcase: 300px (thumb) - Scale: 0.53 - Retina: ✓
   Featured: 800px (medium) - Scale: 3.2 - Retina: ✓

📊 LÍMITES DE CSS CUMPLIDOS:
   Logo: 144px > 96px ✓
   Showcase: 160px < 250px ✓
   Featured: 160px < 250px ✓

────────────────────────────────────────────────────────────
💾 VERIFICACIÓN DE CACHÉ
────────────────────────────────────────────────────────────

localStorage.cache: VACÍO ✅ (Cache SOLO en servidor)

Endpoint: /api/tiendas/5
   Método: Node-Cache (TTL: 1 hora, MaxKeys: 500)

Endpoint: /api/cardsproductos
   Método: Node-Cache (TTL: 1 hora, MaxKeys: 500)

────────────────────────────────────────────────────────────
```

---

## 📋 Referencia Rápida de Estados de Caché

| Primer Acceso | Accesos Siguientes |
|---|---|
| `↓ CACHE MISS` | `✅ CACHE HIT` |
| Se carga desde BD | Se carga desde RAM |
| Tiempo: ~500ms | Tiempo: ~50ms |

---

## 🔍 Cómo Verificar en tu Navegador

### Paso 1: Abre DevTools
```
Presiona F12 o Ctrl+Shift+I
```

### Paso 2: Ve a la pestaña Console
```
Console tab (puede estar en Developer Tools)
```

### Paso 3: Navega a una página de tienda
```
http://localhost:3000/store/nombre-de-tienda
Deberías ver los logs listados arriba
```

### Paso 4: Recarga la página (F5)
```
Deberías ver "CACHE HIT" en lugar de "CACHE MISS"
Indica que los datos vinieron del servidor cache local
```

---

## ✅ Verificación de Implementación

Cada uno de estos puntos confirma que se está usando NODE-CACHE correctamente:

- ✅ `localStorage.cache` está **VACÍO** → No hay cache en cliente
- ✅ Logs muestran `CACHE HIT/MISS` → Node-Cache está activo
- ✅ Imágenes usan resoluciones correctas → `thumb` (300px) y `medium` (800px)
- ✅ Tiempo respuesta < 200ms en HIT → Cache funciona eficientemente
- ✅ TTL de 1 hora → Datos se refrescan automáticamente

---

## 🚀 Flujo de Caché Detallado

```
Usuario abre: /store/5

1. StorePage carga
   ↓
2. useStoreViewModel se ejecuta
   ↓
3. Fetch /api/tiendas/5
   ├─ Primer acceso → CACHE MISS → Lee BD → Guarda en Node-Cache → Retorna datos
   └─ Accesos siguientes → CACHE HIT → Lee Node-Cache → Retorna datos (rápido)
   ↓
4. Fetch /api/cardsproductos
   ├─ Primer acceso → CACHE MISS → Lee BD → Guarda en Node-Cache → Retorna datos
   └─ Accesos siguientes → CACHE HIT → Lee Node-Cache → Retorna datos (rápido)
   ↓
5. StorePage renderiza imágenes
   ├─ selectBestImageUrl(image, 'thumb') → 300px para logo/showcase
   └─ selectBestImageUrl(image, 'medium') → 800px para featured
   ↓
6. Consola muestra resumen de verificación
```

---

## 📊 Ejemplo de Consola Real

```
✅ CACHE HIT - Tienda #5 desde Node-Cache

💾 CACHE STATUS - SERVIDOR
📍 Tienda #5:
   ✅ DESDE CACHE (Node-Cache)
🛍️ Productos:
   ✅ DESDE CACHE (Node-Cache)
⚡ Tiempo de respuesta: 142ms
📦 8 productos cargados

────────────────────────────────────────────────────────────
🖼️  VERIFICACIÓN DE RESOLUCIONES DE IMAGEN
────────────────────────────────────────────────────────────

📱 TAMAÑOS EN CSS (Responsive):
   Logo: máx 144px (desktop), máx 96px (móvil)
   Showcase: máx 250px (desktop), máx 160px (móvil)
   Featured: máx 250px (desktop), máx 160px (móvil)

✅ RESOLUCIONES USADAS (Correctas):
   Logo: 300px (thumb) - Scale: 0.32 - Retina: ✓
   Showcase: 300px (thumb) - Scale: 0.53 - Retina: ✓
   Featured: 800px (medium) - Scale: 3.2 - Retina: ✓

📊 LÍMITES DE CSS CUMPLIDOS:
   Logo: 144px > 96px ✓
   Showcase: 160px < 250px ✓
   Featured: 160px < 250px ✓

────────────────────────────────────────────────────────────
💾 VERIFICACIÓN DE CACHÉ
────────────────────────────────────────────────────────────

localStorage.cache: VACÍO ✅ (Cache SOLO en servidor)

Endpoint: /api/tiendas/5
   Método: Node-Cache (TTL: 1 hora, MaxKeys: 500)

Endpoint: /api/cardsproductos
   Método: Node-Cache (TTL: 1 hora, MaxKeys: 500)

────────────────────────────────────────────────────────────

✅ CACHE HIT - Productos (8 productos, {"storeId":5}) desde Node-Cache
```

---

## 🔧 Troubleshooting

### Logs no aparecen
- ✅ Verifica que DevTools esté abierto
- ✅ Verifica que la consola no esté filtrada
- ✅ Recarga la página (F5)

### Ves "CACHE MISS" siempre
- ✅ Normal en primer acceso
- ✅ Recarga la página para ver "CACHE HIT"
- ✅ Node-Cache TTL es 1 hora (après de eso se invalida automáticamente)

### Las imágenes se ven borrosas
- ✅ Verifica en los logs que las resoluciones sean correctas
- ✅ Prueba en una pantalla Retina (DPR > 1)
- ✅ Las imágenes de Featured deben usar 800px (medium)

---

## 📚 Resumen de Cambios

| Archivo | Cambios | Propósito |
|---------|---------|-----------|
| `useStoreViewModel.js` | Fetch directo a API + logs de cache | Mostrar HIT/MISS al recargar datos |
| `BannerTienda/service.js` | Logs de _cacheStatus | Mostrar cache status en servicio |
| `CardsProductos/service.js` | Logs de _cacheStatus | Mostrar cache status en servicio |
| `StorePage.jsx` | useEffect con análisis de imágenes | Verificar resoluciones correctas |

---

**Fecha de creación**: 2024
**Versión de Node-Cache**: 5.1.2
**TTL por defecto**: 1 hora (3600 segundos)
