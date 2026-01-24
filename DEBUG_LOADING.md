# 🐛 Depuración de Pantallas de Carga

Este documento describe cómo diagnosticar y resolver problemas con las pantallas de carga en la aplicación.

## 🎯 Comandos de Consola Disponibles

Se han expuesto las siguientes funciones globales en la consola del navegador:

### `bypassLoadingScreen()`
**Propósito:** Forzar el bypass de la pantalla de carga actual.
**Uso:** Ejecuta esta función cuando estés atascado en una pantalla de carga.
```javascript
bypassLoadingScreen();
```

### `getLoadingState()`
**Propósito:** Obtener el estado actual del sistema de carga.
**Uso:** Diagnóstico del estado interno.
```javascript
getLoadingState();
// Retorna: { isLoading: boolean, isLoadingDisabled: boolean, localStorageState: string }
```

### `disableAllLoading()`
**Propósito:** Desactivar TODAS las pantallas de carga permanentemente.
**Uso:** Para testing o cuando quieras deshabilitar completamente las pantallas de carga.
```javascript
disableAllLoading();
```

### `enableAllLoading()`
**Propósito:** Reactivar todas las pantallas de carga.
**Uso:** Para volver al comportamiento normal después de testing.
```javascript
enableAllLoading();
```

## 🔧 Pasos de Diagnóstico

Si el botón "Saltar Carga" no funciona, sigue estos pasos:

### Paso 1: Verifica que las funciones estén disponibles
1. Abre la consola del navegador (F12 o Ctrl+Shift+I)
2. Ejecuta: `getLoadingState()`
3. Deberías ver el estado actual del sistema

### Paso 2: Prueba el bypass desde consola
1. Mientras estés en la pantalla de carga, ejecuta: `bypassLoadingScreen()`
2. Revisa la consola para logs:
   - `"🚀 Bypassing loading screen - aggressive mode"`
   - `"🎯 Hiding loading element:"` (si encuentra elementos)

### Paso 3: Desactiva todas las pantallas de carga
1. Ejecuta: `disableAllLoading()`
2. Ahora ninguna pantalla de carga debería aparecer
3. Si el problema desaparece, el error está en el sistema de carga

### Paso 4: Inspecciona el DOM
1. Usa el inspector de elementos (F12 > Elements)
2. Busca elementos que puedan ser la pantalla de carga:
   - Elementos con `position: fixed` o `position: absolute`
   - Elementos con `z-index: 999` o mayor
   - Elementos con clase que contenga "loading", "Loading", "spinner"
   - Elementos que cubran toda la pantalla

## 🐛 Problemas Comunes y Soluciones

### Problema: El botón aparece pero no funciona
**Posibles causas:**
1. El estado `isLoading` no está siendo actualizado correctamente
2. La pantalla de carga no está usando el `LoadingContext`
3. Hay múltiples pantallas de carga superpuestas

**Soluciones:**
1. Ejecuta `getLoadingState()` para ver si `isLoading` es `true`
2. Usa `disableAllLoading()` para desactivar todo
3. Inspecciona el DOM para encontrar elementos ocultos

### Problema: La pantalla de carga se vuelve a mostrar
**Posibles causas:**
1. Hay múltiples componentes que inician carga
2. El estado no se está sincronizando correctamente

**Soluciones:**
1. Usa `disableAllLoading()` para un bypass permanente
2. Revisa logs de `routeChangeStart` y `routeChangeComplete`

### Problema: No hay logs en consola
**Posibles causas:**
1. El `LoadingContext` no está montado correctamente
2. Hay errores de JavaScript previniendo la ejecución

**Soluciones:**
1. Verifica que no haya errores en la consola
2. Revisa la pila de llamadas (call stack)

## 📊 Logs Esperados

Cuando el sistema funciona correctamente, deberías ver estos logs:

### Al hacer clic en "Saltar Carga":
```
🔄 Bypass button clicked
🚀 Bypassing loading screen - aggressive mode
🎯 Hiding loading element: [elemento encontrado]
```

### Al navegar entre páginas:
```
🔄 AppContent: routeChangeStart, isLoadingDisabled: false
🚀 AppContent: Calling startLoading
🔄 LoadingTransition render: { isVisible: true, isLoadingDisabled: false }
🎬 LoadingTransition: Rendering loading screen
✅ AppContent: routeChangeComplete, calling stopLoading
🔄 LoadingTransition render: { isVisible: false, isLoadingDisabled: false }
🚫 LoadingTransition: isVisible is false, returning null
```

## 🔍 Diagnóstico Avanzado

### 1. Verifica el estado de React
```javascript
// En la consola
getLoadingState();
// Si isLoading es false pero aún ves la pantalla, el problema es en el DOM
```

### 2. Busca elementos de carga manualmente
```javascript
// Comandos útiles para la consola
document.querySelectorAll('[class*="loading"]');
document.querySelectorAll('[style*="z-index: 999"]');
document.querySelectorAll('div[style*="position: fixed"]');
```

### 3. Fuerza la eliminación de elementos
```javascript
// Elimina todos los elementos que parezcan pantallas de carga
document.querySelectorAll('div').forEach(el => {
  const style = window.getComputedStyle(el);
  if (style.position === 'fixed' && 
      style.top === '0px' && 
      style.left === '0px' &&
      parseInt(style.zIndex) > 1000) {
    el.style.display = 'none';
    console.log('Ocultado:', el);
  }
});
```

## 🚨 Solución de Emergencia

Si nada funciona, usa este código en la consola:

```javascript
// Solución nuclear - elimina todo lo que parezca pantalla de carga
function nuclearBypass() {
  console.log('💣 Activando bypass nuclear');
  
  // 1. Detén cualquier estado de carga
  if (window.bypassLoadingScreen) window.bypassLoadingScreen();
  
  // 2. Oculta todos los elementos fijos/absolutos
  document.querySelectorAll('*').forEach(el => {
    try {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      
      const isFullScreen = (
        (style.position === 'fixed' || style.position === 'absolute') &&
        rect.width >= window.innerWidth * 0.8 &&
        rect.height >= window.innerHeight * 0.8
      );
      
      if (isFullScreen) {
        el.style.display = 'none';
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        console.log('💣 Eliminado:', el);
      }
    } catch(e) {}
  });
  
  // 3. Habilita scrolling
  document.body.style.overflow = 'auto';
  document.documentElement.style.overflow = 'auto';
  
  console.log('✅ Bypass nuclear completado');
}

// Ejecuta:
nuclearBypass();
```

## 📞 Soporte

Si después de seguir estos pasos el problema persiste:

1. **Captura todos los logs** de la consola
2. **Toma screenshot** de la pantalla de carga
3. **Comparte el output** de `getLoadingState()`
4. **Describe los pasos** que reproducen el problema

**Información útil para debugging:**
- Navegador y versión
- URL donde ocurre el problema
- Pasos específicos para reproducir
- Logs completos de la consola