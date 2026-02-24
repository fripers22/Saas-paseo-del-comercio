# 🚀 Monitor de Cache en Tiempo Real

Script para monitorear el cache de imágenes mientras navegas por el sitio.

## 📋 Requisitos

- Servidor Next.js en ejecución
- Node.js >= 20.9.0

## 🎯 Uso

### Paso 1: Inicia el servidor (Terminal 1)
```bash
npm run dev
```

### Paso 2: Inicia el monitor (Terminal 2)
```bash
npm run cache:monitor
```

### Paso 3: Navega por el sitio
Abre tu navegador en `http://localhost:3000` y navega por:
- Home
- Categorías
- Productos
- Tiendas
- Dashboard

## 📊 Qué muestra el monitor

### ✅ Cache HIT (Verde)
```
✓ 5 HITs (imagen servida desde cache)
```
La imagen ya estaba en cache del servidor. **Respuesta instantánea** sin descarga remota.

### ❌ Cache MISS (Rojo)
```
✗ 2 MISSes (imagen descargada del storage remoto)
```
La imagen NO estaba en cache. Se descargó desde storage S3-compatible y **se guardó en cache** para futuras consultas.

### 📦 Imágenes en cache
```
Imágenes en cache: 245 / 1500
```
Cantidad actual de imágenes cacheadas vs límite máximo.

### 💾 Barra de progreso
```
[████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░] 16.3%
```
Visualización del uso del cache:
- **Verde**: < 80% (normal)
- **Amarillo**: 80-95% (advertencia)
- **Rojo**: > 95% (casi lleno)

### 📈 Hit Rate
```
Hit Rate: 92.5%
```
Porcentaje de imágenes servidas desde cache:
- **> 80%**: Excelente ✅
- **50-80%**: Bueno
- **< 50%**: Revisar configuración

## 🧪 Escenarios de prueba

### Test 1: Primera carga
1. Inicia el monitor
2. Ve al Home
3. **Esperado**: Varios MISS (rojo) - primeras descargas

### Test 2: Recarga
1. Recarga la página (F5)
2. **Esperado**: Todos HIT (verde) - desde cache

### Test 3: Navegación
1. Ve a diferentes categorías
2. **Esperado**: Mix HIT/MISS - algunas nuevas, algunas cacheadas

### Test 4: Productos populares
1. Ve a productos destacados
2. Vuelve al Home
3. Ve de nuevo a los mismos productos
4. **Esperado**: Segunda vez todo HIT

## 🐛 Troubleshooting

### Error: "No se pudo conectar al servidor"
**Solución**: Asegúrate de que el servidor esté corriendo en puerto 3000:
```bash
npm run dev
```

### El monitor no muestra cambios
**Solución**: Verifica que estás navegando activamente por el sitio. El monitor actualiza cada 500ms.

### Hit Rate muy bajo (< 30%)
**Posibles causas**:
- Cache muy pequeño (aumentar `maxKeys` en `imageCache.js`)
- Muchas imágenes diferentes siendo accedidas
- TTL muy corto (1 hora es el estándar)

## 🔧 Configuración

### Cambiar intervalo de actualización
Edita `scripts/monitor-cache.js`:
```javascript
const POLL_INTERVAL = 500; // ms (500 = 0.5 segundos)
```

### Cambiar puerto del servidor
Si tu servidor NO está en puerto 3000:
```javascript
const API_URL = 'http://localhost:XXXX/api/cache/stats';
```

## 📝 Interpretar resultados

### Ejemplo de sesión típica:
```
Inicio (0 imágenes):
✗ 12 MISSes - Descargando iconos del home

Después de navegar (45 imágenes):
✓ 8 HITs - Reutilizando imágenes
✗ 3 MISSes - Nuevas imágenes de productos

5 minutos después (150 imágenes):
✓ 25 HITs - La mayoría desde cache
✗ 1 MISS - Nueva tienda descubierta

Hit Rate: 88.5% ✅
```

**Interpretación**: Cache funcionando correctamente. El 88.5% de requests se sirven desde RAM.

## 🎨 Colores del monitor

- 🟢 **Verde**: HITs, buenos resultados
- 🔴 **Rojo**: MISSes, descargas remotas
- 🟡 **Amarillo**: Advertencias, cache casi lleno
- 🔵 **Azul**: Información general
- 🟣 **Magenta**: Métricas (Hit Rate)
- ⚪ **Gris**: Texto secundario

## 🚪 Salir del monitor

Presiona `Ctrl + C` para detener el monitor.

---

**Tip**: Usa el monitor durante desarrollo para validar que el cache funciona antes de subir a producción. Un Hit Rate > 85% es ideal.
