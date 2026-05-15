# 🔍 SCRIPT DE DEBUGGING PARA ESPACIOS DROPDOWN-HEADER

Creé 3 archivos de debugging riguroso para descubrir exactamente dónde está el espacio en 375x667px:

## 📄 Archivos creados:

1. **debug-dropdown-spacing.js** - Script completo de diagnóstico
2. **dropdown-debug-injector.js** - Inyectable en _app.jsx para debug automático
3. **DEBUG-DROPDOWN-SPACING.md** - Guía de uso paso a paso

## ⚡ USO RÁPIDO:


### Opción 1: En la Consola del Navegador (más fácil)

1. Abre DevTools en 375x667px: `F12`
2. Ve a Console: `Ctrl+Shift+J`
3. Pega esto:

```javascript
fetch('/debug-dropdown-spacing.js')
  .then(r => r.text())
   .then(code => {
      const script = document.createElement('script');
      script.textContent = code;
      document.body.appendChild(script);
   })
```

O copia directamente el contenido de `debug-dropdown-spacing.js` y pégalo.

### Opción 2: Debug Automático Contínuo

Si quieres monitor en tiempo real mientras abres y cierras el dropdown:

```javascript
window.debugDropdownSpacing(); // Una vez
window.startDropdownDebug();   // Monitoreo automático cada 1s
window.stopDropdownDebug();    // Detener
```

### Opción 3: Inyectable en el Código

Si quieres que esté siempre disponible en desarrollo, añade en `pages/_app.jsx`:

```javascript
// Al inicio del useEffect o dentro del componente
import '../dropdown-debug-injector.js';
```

## 🎯 QUÉ BUSCAR:

El script te reportará:

```
✅ RESULTADO FINAL:
   ❌ HAY 16px DE ESPACIO ENTRE HEADER Y DROPDOWN!
```

O si está bien:

```
✅ RESULTADO FINAL:
   ✅ PERFECTAMENTE PEGADO (0px de espacio)
```

## 🔧 MÉTRICAS QUE VERÁS:

- **Header offsetHeight** - Altura real calculada
- **CSS --header-height** - Valor en la variable CSS
- **Mega-menu top** - Dónde comienza el dropdown
- **Header bottom** - Dónde termina el header
- **ESPACIO** - La diferencia (el culpable)

## 💡 CAUSAS COMUNES:

Si encuentras espacio, probablemente sea:

1. **padding-top del .category-dropdown-mega-menu** > 0
2. **padding-top del .mega-menu-header** > 0
3. **margin-top del .mega-menu-header** > 0
4. **--header-height** variable no actualizada en tiempo real
5. **Gap en el contenedor padre** del dropdown

El script identifica exactamente cuál es.

---

**✨ Ejecuta ahora y comparte qué número te reporta para "ESPACIO ENTRE ELLOS"**
