# Plan de Acción: Fix Responsive iOS Safari

**Basado en:** [responsive-css-analysis.md](./responsive-css-analysis.md)  
**Fecha:** 2026-05-20  
**Tiempo estimado:** 3-5 días  

---

## Resumen del Problema

La doble barra de navegación en iPhone Safari (que incluye Dynamic Island/notch y la barra de herramientas colapsable) causa que contenido fijo se oculte o que el viewport no se calcule correctamente.

### Síntomas observados
- Contenido solapado con la barra de Safari
- `100vh` muestra más contenido del visible (scroll extra)
- Headers fixed que quedan debajo de la barra de herramientas
- Bottom nav que queda sobre el home indicator

---

## Fase 1: Fix Inmediato (Días 1-2)

### 1.1 Crear archivo de fix de viewport

**Archivo:** `styles/viewport-fix.css`

```css
/* ============================================
   VIEWPORT FIX PARA iOS SAFARI
   Resuelve problema de doble barra de navegación
   ============================================ */

/* 
 * viewport units en iOS Safari con toolbar dinámica
 * 100dvh = dynamic viewport height (área visible real)
 * 100svh = small viewport height (área sin toolbar expandida)
 * 100lvh = large viewport height (área con toolbar expandida)
 */
:root {
  /* Viewport heights - usar 100dvh como default para iOS */
  --vh: 100dvh;
  --vh-sm: 100svh;
  --vh-lg: 100lvh;
  
  /* Safe area insets para iPhone X+ (notch, home indicator) */
  --safe-area-inset-top: env(safe-area-inset-top, 0px);
  --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
  --safe-area-inset-left: env(safe-area-inset-left, 0px);
  --safe-area-inset-right: env(safe-area-inset-right, 0px);
}

/* ============================================
   UTILIDADES DE VIEWPORT
   ============================================ */

/* Contenedor principal que ocupa viewport completo */
.viewport-full {
  height: var(--vh);
  min-height: var(--vh);
  height: 100dvh; /* Fallback para navegadores sin var() */
}

/* Para contenedores que necesitan scroll interno */
.viewport-scroll {
  height: var(--vh);
  overflow-y: auto;
  overflow-x: hidden;
  /* Importante: overscroll-behavior para iOS */
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

/* ============================================
   UTILIDADES DE SAFE AREA (Headers/Footers fixed)
   ============================================ */

/* Header fixed con safe area */
.header-fixed-safe {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  padding-top: var(--safe-area-inset-top);
  /* O usar top directo si el navegador soporta env() */
  top: env(safe-area-inset-top);
}

/* Footer fixed con safe area */
.footer-fixed-safe {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  padding-bottom: var(--safe-area-inset-bottom);
  bottom: env(safe-area-inset-bottom);
}

/* ============================================
   UTILIDADES PARA CONTENIDO DENTRO DE SAFE AREAS
   ============================================ */

/* Padding para evitar que contenido quede bajo notch */
.content-with-top-safe {
  padding-top: max(var(--safe-area-inset-top), env(safe-area-inset-top));
}

/* Padding bottom para contenido sobre home indicator */
.content-with-bottom-safe {
  padding-bottom: max(var(--safe-area-inset-bottom), env(safe-area-inset-bottom));
}

/* ============================================
   UTILIDADES DE MIN-HEIGHT PARA FLEX/GRID
   ============================================ */

/* Para containers flex que necesitan min-height */
.min-height-vh {
  min-height: var(--vh);
  min-height: 100dvh; /* Fallback */
}

/* Para páginas completas (body > #__next > .page) */
.page-full {
  min-height: 100dvh;
  min-height: 100vh; /* Fallback legacy */
  display: flex;
  flex-direction: column;
}

/* ============================================
   FALLBACK JAVASCRIPT (Opcional - para browsers antiguos)
   ============================================ */

/*
 * Si necesitas soporte para browsers que no soportan dvh,
 * puedes añadir este script en tu _app.js o componente:
 * 
 * if (typeof window !== 'undefined') {
 *   const setVh = () => {
 *     document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
 *   };
 *   setVh();
 *   window.addEventListener('resize', setVh);
 * }
 */
```

### 1.2 Importar en globals.css

**Archivo:** `styles/globals.css`

Añadir al inicio (después de los @import existentes):

```css
@import "./viewport-fix.css";

/* ... resto del archivo existente ... */
```

---

## Fase 2: Identificar Componentes Problemáticos (Día 2)

### Lista de componentes a revisar

Buscar en el proyecto por `position: fixed` y `100vh`:

```bash
# Buscar fixed con vh problemáticos
grep -r "position: fixed" --include="*.css" src/ | head -20
grep -r "height: 100vh" --include="*.css" src/ | head -20
grep -r "min-height: 100vh" --include="*.css" src/ | head -20
```

### Componentes típicos con problemas

| Componente | Selector a buscar | Fix a aplicar |
|------------|------------------|--------------|
| App shell / Layout | `.app-container`, `#__next` | `viewport-scroll` |
| Header principal | `.header`, `.site-header` | `header-fixed-safe` |
| Footer principal | `.footer` | `footer-fixed-safe` |
| Sidebar | `.sidebar`, `.nav-sidebar` | Safe area en padding |
| Modal overlay | `.modal-overlay` | `viewport-full` |
| Home page container | `.home-page` | `page-full` |

---

## Fase 3: Aplicar Fixes por Componente (Días 3-4)

### 3.1 Layout principal (估计)

**Archivo típico:** `src/features/home/view/pages/HomePage/...`

El layout que envuelve toda la app típicamente está en `_app.js` o un componente Layout.

```jsx
// Antes
<div className={styles.appContainer} style={{ height: '100vh' }}>

// Después  
<div className={`${styles.appContainer} viewport-scroll`}>
```

### 3.2 Headers fixed

```css
/* ANTES (HomePage.module.css) */
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  z-index: 100;
}

/* DESPUÉS - Usar clase utilitaria + override mínimo */
.header {
  /* Mantener estilos existentes que no conflicted */
  height: 60px;
  z-index: 100;
  /* position fixed con safe area - NO SE OVERWRITEA, SE USA CLASE */
}
```

```jsx
// En el JSX
<header className={`${styles.header} header-fixed-safe`}>
```

### 3.3 Contenedores principales

```css
/* En globals.css o el módulo de la página */
.page-container {
  /* En lugar de min-height: 100vh; usar: */
  min-height: 100dvh;
  min-height: 100vh; /* Fallback */
}
```

---

## Fase 4: Testing en iOS (Día 4-5)

### Dispositivos a probar

| Dispositivo | Viewport | OS/Safari |
|-------------|----------|------------|
| iPhone SE | 375x667 | Safari |
| iPhone 14 | 390x844 | Safari (notch) |
| iPhone 14 Pro Max | 430x932 | Safari (dynamic island) |
| iPad Mini | 744x1133 | Safari |

### Checklist de testing

- [ ] Header fixed visible y no solapado con notch/toolbar
- [ ] Contenido scrolleable que no queda bajo toolbar
- [ ] Bottom nav visible y no solapado con home indicator
- [ ] Modal overlays que ocupan viewport correcto
- [ ] No hay scroll extra innecesario (viewport completo visible)

### Testing con DevTools iOS

1. Abrir Safari en Mac
2. Menú Develop > Enter Device Name
3. Conectar iPhone
4. Usar Responsive Design Mode
5. Seleccionar dispositivo iOS

---

## Fase 5: Scripts de QA Existentes (Opcional)

El proyecto ya tiene scripts de responsive testing:

```bash
# Ver scripts disponibles
npm run | grep responsive

# Ejecutar matrix de responsive
npm run qa:responsive-matrix
```

Si no existe, se puede crear un script simple:

```javascript
// scripts/qa/viewport-test.js
const VIEWPORT_TESTS = [
  { name: 'iPhone SE', width: 375, height: 667 },
  { name: 'iPhone 14', width: 390, height: 844 },
  { name: 'iPhone 14 Pro', width: 393, height: 852 },
  { name: 'iPad', width: 820, height: 1180 },
];

// Para cada viewport:
// 1. Cargar página
// 2. Verificar que .viewport-full === window.innerHeight
// 3. Verificar que headers fixed tienen padding-top correcto
```

---

## Archivos a Modificar

### Nuevos
- `styles/viewport-fix.css` (~80 líneas)

### Modificados (mínimo)
- `styles/globals.css` (1 línea @import)
- `_app.js` o layout principal (si aplica)
- 3-5 componentes con problemas identificados

### No modificar
- Los 157 archivos CSS module individuales
- Arquitectura de features

---

## Estimación de Tiempo

| Fase | Actividad | Tiempo |
|------|-----------|--------|
| 1 | Crear viewport-fix.css | 1-2 horas |
| 2 | Identificar componentes | 2-3 horas |
| 3 | Aplicar fixes | 1-2 días |
| 4 | Testing iOS | 4-8 horas |
| **Total** | | **3-5 días** |

---

## Riesgos y Mitigaciones

| Riesgo | Probabilidad | Mitigación |
|--------|--------------|------------|
| Fix no funciona en algún dispositivo | Baja | CSS tiene fallbacks con vh normal |
| Componentes existing se rompen | Muy baja | Solo se añaden clases, no se modifica CSS existente |
| Safe area no reconocida | Media | Fallback de 0px es seguro |

---

## Métricas de Éxito

- [ ] No hay scroll extra en iPhone (100dvh = viewport real)
- [ ] Headers fixed visibles desde el primer pixel
- [ ] No hay contenido oculto bajo notch o home indicator
- [ ] Testing en 3+ dispositivos iOS pasa sin artifacts

---

*Documento de implementación: 2026-05-20*
*Revisar: [responsive-css-analysis.md](./responsive-css-analysis.md)*