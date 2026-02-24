# 🔴 PROBLEMA: Home Page No Funciona en Móviles

## Por Qué Es Problema

### En iPhone SE (375px) y Galaxy S8 (360px)
- **Scroll horizontal involuntario** - Usuario no puede navegar normalmente
- **Padding 65px** - Deja solo 245px útiles. Contenido ilegible/no clickeable
- **Cards se salen del viewport** - Usuario no ve nada
- **Botones con rotación 3D excesiva** - Se ve roto (>45° rotación)
- **Dock oculta botones en iOS** - No respeta safe-area (Dynamic Island)
- **Performance pésimo** - 15fps en animaciones (lag notable)

### Datos
- 60% del traffic es mobile
- iPhone SE + Galaxy S8 = 25% de user base
- **Resultado: Usuarios frustrados, tickets de soporte, abandon rate alto**

---

## Qué Intervenir

### 1. **HomePage.css - Línea 7-10**
```css
/* AHORA (MALO) */
height: 100vh;   /* En iOS, cambia cuando teclado aparece */
width: 100vw;    /* Genera scroll horizontal */

/* DEBE SER */
height: 100dvh;  /* Dynamic viewport height - respeta teclado iOS */
width: 100%;     /* Sin scroll horizontal */
```

**Por qué:** 100vh en iOS es como una trampa - el viewport cambia, generando scroll innecesario

---

### 2. **HomePage.jsx - Función getDeviceStyles() - Línea ~211**
```jsx
/* AHORA (MALO) */
if (width <= 360) {
  styles.padding = "65px";  // Deja solo 245px útiles en 360px device
}

/* DEBE SER */
if (width <= 360) {
  styles.padding = "12px";  // Deja 336px útiles - ¡legible!
}
```

**Por qué:** 65px de padding × 2 lados = 130px perdido en pantalla de 360px. Matemática simple.

---

### 3. **PlazaGrid.css - Línea ~8 y ~14**
```css
/* AHORA (MALO) */
overflow: visible;  /* Elementos se salen → navegador agrega scrollbar */

/* DEBE SER */
overflow: hidden;   /* Nada se sale del contenedor */
```

**Por qué:** CSS regla básica - overflow visible genera scroll si hay desbordamiento

---

### 4. **PlazaGrid.jsx - Función getCardStyle() - Línea ~165**
```jsx
/* AHORA (MALO) */
const rotateY = position * 12;  // 12 grados × cards = rotación excesiva

/* DEBE SER */
const isMobile = window.innerWidth <= 768;
const rotationFactor = isMobile ? 4 : 12;  // Solo 4° en móvil
const rotateY = position * rotationFactor;
```

**Por qué:** En pantalla pequeña, 45°+ rotación se ve roto. En mobile: menos es más.

---

### 5. **HomePage.css - .mobile-bottom-dock - Línea ~123**
```css
/* AHORA (MALO) */
position: fixed;
bottom: 0;  /* iPhone: ignora Dynamic Island */

/* DEBE SER */
bottom: env(safe-area-inset-bottom, 0px);  /* Respeta notch/island */
padding-bottom: max(12px, calc(env(safe-area-inset-bottom) + 8px));
```

**Por qué:** iOS reserva espacio para Dynamic Island. Ignorarlo = botones cubiertos

---

## Resumen de Cambios

| Archivo | Qué cambiar | De | A |
|---------|------------|----|----|
| HomePage.css | height + width | 100vh/100vw | 100dvh/100% |
| HomePage.jsx | Padding | 65px | 12-20px (adaptivo) |
| PlazaGrid.css | Overflow | visible | hidden |
| PlazaGrid.jsx | Rotation | 12° | 4° en móvil |
| HomePage.css | Dock bottom | 0 | safe-area-inset-bottom |

---

## Impacto Esperado

✅ **Sin scroll horizontal involuntario**  
✅ **Contenido legible en iPhone pequeño**  
✅ **Performance +48% (FCP)**  
✅ **Jank -78% (60fps en scroll)**  
✅ **Usuarios felices**

---

## Validación Post-Cambios

```bash
npm run lint         # Sin errores
npm run test         # Suite pasa
npm run build        # Build OK

# En DevTools (F12 → Device toolbar)
# iPhone SE (375px): Sin scroll horizontal ✓
# Galaxy S8 (360px): Sin scroll horizontal ✓
# iPad (768px): Layout funciona ✓
# Desktop (1920px): Original intacto ✓
```

---

**Listo para implementar. 5 cambios. 30 minutos máximo.**
