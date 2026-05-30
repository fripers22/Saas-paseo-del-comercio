# Patrón de Arquitectura CSS y Responsive

## Visión General

Este proyecto implementa un patrón consistente de separación de estilos CSS y diseño responsive que prioriza:
- Separación de responsabilidades (lógica vs. estilos)
- Arquitectura escalable y mantenible
- Diseño fluido y adaptativo sin tamaños fijos
- Consistencia en la implementación

## Estructura de Archivos

### Por Vista/Componente

```
[nombre-vista]/
  ├── index.jsx                    # Lógica del componente
  ├── [SubComponente].jsx          # Subcomponentes si aplica
  ├── styles/
  │   ├── desktop.css              # Estilos específicos desktop (>= 1280px)
  │   ├── tablet.css               # Estilos específicos tablet (768-1279px)
  │   └── mobile.css               # Estilos específicos mobile (<= 767px)
  └── utils/                       # Utilidades específicas (opcional)
```

### Escalado Responsive Global

```
src/ui-scale/
  ├── [componente-1]-responsive.css
  ├── [componente-2]-responsive.css
  └── ...
```

## Breakpoints Estándar

| Dispositivo | Media Query |
|------------|-------------|
| Mobile | `@media (max-width: 767px)` |
| Tablet | `@media (min-width: 768px) and (max-width: 1279px)` |
| Desktop Standard | `@media (min-width: 1280px)` |
| Desktop Large | `@media (min-width: 1440px) and (max-width: 1679px)` *(opcional)* |

## Principios de Implementación

### ✅ Hacer

1. **Usar clamp() para dimensiones fluidas:**
   ```css
   font-size: clamp(0.875rem, 2.5vw, 1rem);
   padding: clamp(0.5rem, 3vw, 1rem);
   ```

2. **Unidades relativas:**
   - `rem`, `em` para tipografía
   - `%`, `vw`, `vh` para layouts
   - `max-width`, `min-width` en lugar de `width` fijo

3. **Componentes flexibles:**
   ```css
   display: flex;
   flex-wrap: wrap;
   gap: clamp(0.5rem, 2vw, 1rem);
   ```

### ❌ Evitar

1. **Tamaños fijos sin fallback:**
   ```css
   /* ❌ NO */
   width: 300px;
   
   /* ✅ SÍ */
   max-width: clamp(18rem, 50vw, 25rem);
   ```

2. **Posicionamiento absoluto innecesario:**
   ```css
   /* ❌ NO (a menos que sea estrictamente necesario) */
   position: absolute;
   top: 20px;
   left: 50px;
   ```

3. **Estilos inline en componentes:**
   ```jsx
   /* ❌ NO */
   <div style={{ padding: '20px', fontSize: '16px' }}>
   
   /* ✅ SÍ */
   <div className="component-class">
   ```

## Ejemplo Completo

### Estructura de archivos

```
components/ProductCard/
  ├── ProductCard.jsx
  ├── styles/
  │   ├── desktop.css
  │   ├── tablet.css
  │   └── mobile.css
```

```
src/ui-scale/
  └── product-card-responsive.css
```

### ProductCard.jsx

```jsx
import './styles/desktop.css';
import './styles/tablet.css';
import './styles/mobile.css';
import '../../src/ui-scale/product-card-responsive.css';

export default function ProductCard({ title, price, image }) {
  return (
    <article className="product-card">
      <img src={image} alt={title} className="product-card__image" />
      <div className="product-card__content">
        <h3 className="product-card__title">{title}</h3>
        <p className="product-card__price">{price}</p>
      </div>
    </article>
  );
}
```

### src/ui-scale/product-card-responsive.css

```css
/* Mobile: <= 767px */
@media (max-width: 767px) {
  .product-card {
    padding: clamp(0.75rem, 4vw, 1rem);
    max-width: 100%;
  }
  
  .product-card__title {
    font-size: clamp(0.875rem, 3vw, 1rem);
  }
  
  .product-card__price {
    font-size: clamp(0.75rem, 2.5vw, 0.875rem);
  }
}

/* Tablet: 768px - 1279px */
@media (min-width: 768px) and (max-width: 1279px) {
  .product-card {
    padding: clamp(1rem, 2.5vw, 1.5rem);
    max-width: clamp(20rem, 50vw, 25rem);
  }
  
  .product-card__title {
    font-size: clamp(1rem, 2vw, 1.125rem);
  }
  
  .product-card__price {
    font-size: clamp(0.875rem, 1.5vw, 1rem);
  }
}

/* Desktop Standard: >= 1280px */
@media (min-width: 1280px) {
  .product-card {
    padding: clamp(1.25rem, 2vw, 1.75rem);
    max-width: clamp(18rem, 20vw, 22rem);
  }
  
  .product-card__title {
    font-size: clamp(1rem, 1.5vw, 1.125rem);
  }
  
  .product-card__price {
    font-size: clamp(0.875rem, 1.2vw, 1rem);
  }
}
```

### styles/desktop.css

```css
/* Estilos base para desktop */
.product-card {
  display: flex;
  flex-direction: column;
  border-radius: 0.5rem;
  background-color: var(--color-surface);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.product-card__image {
  width: 100%;
  height: auto;
  object-fit: cover;
  aspect-ratio: 4 / 3;
}

.product-card__content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
```

### styles/mobile.css

```css
/* Ajustes específicos para mobile */
.product-card {
  border-radius: 0.25rem;
}

.product-card__content {
  gap: 0.25rem;
}
```

## Flujo de Trabajo

Cuando trabajes en una vista o componente:

1. **Identificar estilos inline:** Buscar `style={{ }}`, styled-components, o `<style>` tags
2. **Crear estructura de carpetas:** `styles/` con desktop.css, tablet.css, mobile.css
3. **Extraer estilos:** Mover CSS a archivos según dispositivo
4. **Crear archivo responsive:** En `src/ui-scale/[nombre]-responsive.css`
5. **Implementar media queries:** Con clamp() y unidades relativas
6. **Importar en componente:** Agregar imports correctos
7. **Verificar:** Comprobar renderizado en al menos un breakpoint por tipo

## Checklist de Verificación

- [ ] No hay estilos inline en componentes de lógica
- [ ] Carpeta `styles/` existe con 3 archivos CSS
- [ ] Archivo en `src/ui-scale/` creado con todas las media queries
- [ ] Se usa `clamp()` para valores dimensionales
- [ ] No hay tamaños fijos (px) sin justificación
- [ ] Imports correctos en archivos JSX
- [ ] Patrón consistente con otros componentes del proyecto

## Beneficios

✅ **Mantenibilidad:** Cambios CSS localizados, no dispersos en JSX  
✅ **Escalabilidad:** Patrón replicable en todo el proyecto  
✅ **Responsive:** Diseño fluido que se adapta a cualquier pantalla  
✅ **Performance:** CSS separado permite mejor caching  
✅ **Colaboración:** Estructura clara y predecible para el equipo  
✅ **SOLID:** Separación de responsabilidades (lógica ≠ presentación)

## Referencias

- Skill completa: `.github/skills/pro-responsive-mcp-flow/SKILL.md`
- Configuración del agente: `.github/agents/AgentePRO.agent.md`
