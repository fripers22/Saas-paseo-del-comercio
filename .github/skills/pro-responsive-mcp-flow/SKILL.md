---
name: pro-responsive-mcp-flow
description: "CSS separation and responsive architecture pattern. Extracts inline styles to organized CSS files with device-specific separation and fluid responsive scaling using clamp() and media queries."
---

# CSS Architecture & Responsive Separation Pattern

## Para que se usa
- Separar estilos CSS de la lógica de programación
- Organizar CSS por dispositivo (desktop, tablet, mobile)
- Implementar diseño responsive fluido y adaptativo
- Mantener arquitectura escalable y mantenible

## Por que es importante
- Mejora la separación de responsabilidades (separation of concerns)
- Facilita el mantenimiento y escalabilidad del proyecto
- Permite ajustes responsive precisos por componente
- Elimina estilos inline que dificultan el mantenimiento

## Cuando se debe aplicar
- Cuando el usuario solicita trabajo en una vista o componente específico
- Al detectar estilos CSS embebidos en archivos de lógica
- Al crear nuevos componentes con requisitos responsive
- Durante refactorización de componentes visuales

## Cuando no se debe aplicar
- Cambios exclusivos de backend sin componentes UI
- Ajustes mínimos de lógica sin impacto visual

## Como se debe aplicar

### Paso 1: Análisis de Separación CSS
1. Identificar todos los estilos CSS dentro de archivos de lógica (JSX/JS/TS)
2. Localizar:
   - Objetos de estilo inline: `style={{ ... }}`
   - Styled components embebidos
   - Clases CSS definidas en el mismo archivo
   - Estilos en etiquetas `<style>` dentro de componentes

### Paso 2: Crear Estructura de Carpetas
Dentro del directorio de la vista/componente, crear:
```
[nombre-vista]/
  ├── styles/
  │   ├── desktop.css
  │   ├── mobile.css
  │   └── tablet.css
  ├── [componente].jsx
  └── ...
```

### Paso 3: Distribuir Estilos por Dispositivo
- **desktop.css**: Estilos para pantallas >= 1280px
- **tablet.css**: Estilos para pantallas 768px - 1279px
- **mobile.css**: Estilos para pantallas <= 767px

### Paso 4: Configuración Responsive en src/ui-scale
Para cada componente, crear archivo CSS con nombre descriptivo:
```
src/ui-scale/
  ├── [nombre-componente]-responsive.css
```

Cada archivo debe incluir media queries obligatorias:
```css
/* Mobile */
@media (max-width: 767px) {
  .component-class {
    /* Usar clamp() para dimensiones fluidas */
    font-size: clamp(0.875rem, 2.5vw, 1rem);
    padding: clamp(0.5rem, 3vw, 1rem);
    /* NO usar tamaños fijos */
  }
}

/* Tablet */
@media (min-width: 768px) and (max-width: 1279px) {
  .component-class {
    font-size: clamp(1rem, 2vw, 1.125rem);
    padding: clamp(0.75rem, 2vw, 1.25rem);
  }
}

/* Desktop Standard */
@media (min-width: 1280px) {
  .component-class {
    font-size: clamp(1.125rem, 1.5vw, 1.25rem);
    padding: clamp(1rem, 1.5vw, 1.5rem);
  }
}

/* Desktop Large (opcional, solo si es necesario) */
@media (min-width: 1440px) and (max-width: 1679px) {
  .component-class {
    font-size: clamp(1.25rem, 1.2vw, 1.375rem);
  }
}
```

### Paso 5: Referencia en Archivos de Lógica
Importar los estilos apropiados en los componentes:
```jsx
import './styles/desktop.css';
import './styles/tablet.css';
import './styles/mobile.css';
import '../../src/ui-scale/[nombre-componente]-responsive.css';
```

## Buenas Prácticas Responsive

### ✅ SÍ hacer:
- Usar clamp() para todos los valores dimensionales: `clamp(min, preferred, max)`
- Usar unidades relativas: rem, em, %, vw, vh
- Diseñar componentes flexibles con flexbox/grid
- Usar max-width y min-width en lugar de width fijo
- Priorizar mobile-first cuando sea apropiado
- Mantener consistencia en breakpoints

### ❌ NO hacer:
- NO usar tamaños fijos (px absolutos sin fallback)
- NO posicionar componentes de forma absoluta innecesariamente
- NO usar overflow: hidden sin justificación
- NO mezclar estilos inline con archivos CSS
- NO duplicar media queries entre archivos
- NO variar la lógica de implementación entre componentes

## Arquitectura Senior: Consistencia

### Principios de Arquitectura:
1. **Patrón único**: Mantener la misma estructura para todos los componentes
2. **Separación de responsabilidades**: Lógica ≠ Estilos
3. **Escalabilidad**: Estructura que crece sin complejidad técnica
4. **Mantenibilidad**: Cambios localizados, sin efectos colaterales
5. **SOLID aplicado a componentes**: Single Responsibility en archivos

### Estructura Consistente:
```
Componente/
├── index.jsx              # Lógica del componente
├── [Componente].jsx       # Subcomponentes si aplica
├── styles/
│   ├── desktop.css        # Estilos desktop
│   ├── tablet.css         # Estilos tablet
│   └── mobile.css         # Estilos mobile
└── utils/                 # Utilidades específicas (opcional)
```

## Checklist de Implementación

- [ ] Estilos inline identificados y extraídos
- [ ] Carpeta `styles/` creada con 3 archivos CSS
- [ ] Clases distribuidas por dispositivo correctamente
- [ ] Archivo en `src/ui-scale/` creado con media queries
- [ ] clamp() usado para dimensiones fluidas
- [ ] NO hay tamaños fijos sin justificación
- [ ] Imports correctos en archivos de lógica
- [ ] Verificación de renderizado en al menos un breakpoint por tipo
- [ ] Documentación actualizada si aplica

## Evidencia de Cierre

- Rutas de archivos CSS creados
- Lista de componentes refactorizados
- Confirmación de imports correctos
- Verificación visual básica (opcional: screenshot de un breakpoint)

## Ejemplo Completo

**Antes (inline styles):**
```jsx
// ProductCard.jsx
export default function ProductCard() {
  return (
    <div style={{
      padding: '20px',
      fontSize: '16px',
      width: '300px'
    }}>
      Contenido
    </div>
  );
}
```

**Después (separación arquitectónica):**
```jsx
// ProductCard.jsx
import './styles/desktop.css';
import './styles/tablet.css';
import './styles/mobile.css';
import '../../src/ui-scale/product-card-responsive.css';

export default function ProductCard() {
  return (
    <div className="product-card">
      Contenido
    </div>
  );
}
```

```css
/* src/ui-scale/product-card-responsive.css */
@media (max-width: 767px) {
  .product-card {
    padding: clamp(0.75rem, 4vw, 1rem);
    font-size: clamp(0.875rem, 3vw, 1rem);
    max-width: 100%;
  }
}

@media (min-width: 768px) and (max-width: 1279px) {
  .product-card {
    padding: clamp(1rem, 2.5vw, 1.5rem);
    font-size: clamp(1rem, 2vw, 1.125rem);
    max-width: clamp(20rem, 50vw, 25rem);
  }
}

@media (min-width: 1280px) {
  .product-card {
    padding: clamp(1.25rem, 2vw, 1.75rem);
    font-size: clamp(1rem, 1.5vw, 1.125rem);
    max-width: clamp(18rem, 20vw, 22rem);
  }
}
```
