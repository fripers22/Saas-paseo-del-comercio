# Guía de Debugging: Espacio entre Header y Dropdown

## Pasos para ejecutar el diagnóstico:

### 1. Abre el navegador en vista mobile (375x667px)
- En Chrome DevTools, presiona `F12`
- Ve a la pestaña "Device" (ícono de móvil)
- Selecciona dimensiones **375x667** (o similar)
- Asegúrate de que la página esté cargada

### 2. Abre la Consola
- Presiona `Ctrl+Shift+J` (o `Cmd+Shift+J` en Mac)
- O ve a DevTools > Pestaña "Console"

### 3. Copia y pega el script en la consola

```javascript
// Pega el contenido completo de debug-dropdown-spacing.js aquí
```

O si quieres hacerlo más fácil, copia esto en la consola:

```javascript
fetch('/debug-dropdown-spacing.js')
  .then(r => r.text())
  .then(code => {
    const script = document.createElement('script');
    script.textContent = code;
    document.body.appendChild(script);
  })
  .catch(e => console.error('Script no encontrado:', e));
```

### 4. Interpreta los resultados

El script te mostrará:

- **HEADER METRICS**: Altura real del header
- **CSS Variable --header-height**: Valor calculado de la variable
- **BACKDROP METRICS**: Posición del fondo oscuro
- **MEGA-MENU METRICS**: Posición del menú desplegable
- **MEGA-MENU-HEADER METRICS**: Posición del encabezado (título + botón cerrar)
- **CÁLCULO DE ESPACIOS**: El número más importante:
  - Si es **> 0**: Hay espacio visible (problema)
  - Si es **= 0**: Está perfectamente pegado (ok)
  - Si es **< 0**: Se superponen

### 5. Busca el culpable

Si hay espacio (> 0), busca cuál de estos tiene valor:

1. `padding-top` del mega-menu
2. `padding-top` del mega-menu-header
3. `margin-top` del mega-menu-header
4. `padding` del mega-menu-container
5. `--header-height` variable no actualizada

### 6. Monitorea cambios en tiempo real

Para ver cómo cambian los valores en vivo cuando redimensionas:

```javascript
monitorDropdownChanges();
```

Luego redimensiona la ventana y verás los reportes actualizados en la consola.

## Qué esperar en 375x667px:

**Resultado ideal:**
```
✅ CÁLCULO DE ESPACIOS:
   Header termina en: 140px
   Mega-menu comienza en: 140px
   ⚠️ ESPACIO ENTRE ELLOS: 0px
   ✅ Sin espacio (perfectamente pegado)
```

**Resultado problemático:**
```
❌ CÁLCULO DE ESPACIOS:
   Header termina en: 100px
   Mega-menu comienza en: 116px
   ⚠️ ESPACIO ENTRE ELLOS: 16px
   ❌ PROBLEMA ENCONTRADO: Hay 16px de espacio!
```

## Soluciones rápidas según el problema:

Si hay espacio en `padding-top` del mega-menu:
- Ve a CategoryDropdown.css línea ~276
- Cambia `padding: 0px 16px 24px 16px;` a `padding: 0px 16px 24px 16px;`

Si hay espacio en `padding-top` del mega-menu-header:
- Ve a CategoryDropdown.css línea ~305
- Cambia `padding: 1rem 0;` a `padding: 0 0 0.5rem 0;`

Si `--header-height` está incorrecto:
- Revisa que Header.jsx esté actualizando la variable
- La variable se calcula en línea 47 de Header.jsx

---

**¡Ejecuta el script ahora mismo y comparte el resultado!**
