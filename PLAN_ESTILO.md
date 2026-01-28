# PLAN_ESTILO.md - Implementación del Sistema de Diseño Unificado GTK

## 📋 **Contexto y Objetivo**

Este documento detalla el plan para implementar un **Sistema de Diseño Unificado** inspirado en GTK en todo el proyecto **Paseo del Comercio**. El objetivo es establecer una base visual coherente, profesional y accesible que cualquier desarrollador o agente pueda seguir para mantener la consistencia en toda la aplicación.

**Relación con AGENTS.md**: Este plan complementa la sección *"Sistema de Diseño Unificado"* definida en AGENTS.md, proporcionando la guía de implementación paso a paso.

## 🎯 **Filosofía de Diseño GTK**

### **Principios Fundamentales:**
- **Minimalista y funcional**: Interfaz limpia con enfoque en la usabilidad
- **Consistencia visual**: Elementos reutilizables con comportamientos predecibles
- **Accesibilidad**: Contraste adecuado y tamaño de texto legible
- **Responsive**: Adaptación fluida a diferentes tamaños de pantalla

### **Paleta GTK Principal:**
- **Acento primario**: Azul GTK `#3584e4` (consistente con interfaces GTK modernas)
- **Acento secundario**: Dorado existente `#f4c542` (manteniendo identidad visual)
- **Sistema completo**: Colores base, estados, bordes, sombras unificados

## 🔍 **Análisis del Estado Actual**

### **Hallazgos Clave:**

1. **Sistema de variables CSS fragmentado** - Múltiples archivos con definiciones inconsistentes:
   - `styles/themes.css` (178 líneas) - Sistema principal con dorado/negro
   - `src/shared/styles/variables.css` (96 líneas) - Sistema alternativo con amarillo
   - `styles/theme-variables.css` (45 líneas) - Variables básicas
   - `src/shared/styles/themes.css` - Duplicado

2. **Patrones de estilos inconsistentes**:
   - Mezcla de archivos `.css`, módulos CSS, y estilos en línea
   - Colores hardcodeados en componentes (ej: `AddProductButton.css`)
   - Algunos usan variables CSS, otros no
   - Gradientes y sombras definidas localmente

3. **Arquitectura existente**:
   - `ThemeContext` funcional para claro/oscuro
   - Emotion instalado pero poco usado
   - MUI como biblioteca de componentes
   - Estructura feature-based bien definida

## 📊 **Plan de Implementación (4 Fases)**

### **FASE 1: Consolidación y Fundación (Semanas 1-3)**

#### **1.1. Auditoría y Documentación**
- [ ] Inventariar todos los componentes y sus estilos actuales
- [ ] Identificar patrones comunes y puntos de dolor
- [ ] Documentar casos de uso específicos por feature
- [ ] Crear mapa de dependencias de estilos

#### **1.2. Sistema Unificado de Variables CSS**
- [ ] Crear `src/shared/styles/design-system.css` con:
  - Variables GTK completas (colores, tipografía, espaciado)
  - Sistema de temas claro/oscuro coherente
  - Clases de utilidad tipo Tailwind
- [ ] Deprecar archivos duplicados gradualmente:
  - `styles/theme-variables.css` → migrar a sistema unificado
  - `src/shared/styles/themes.css` → eliminar duplicado
- [ ] Actualizar imports en `styles/globals.css` para usar nuevo sistema
- [ ] Crear documentación de uso de variables CSS

#### **1.3. Componentes Base con Emotion**
- [ ] Crear directorio `src/shared/components/design-system/` con:
  - `Button/` (primario, secundario, outline, ghost)
  - `Card/` (con variantes: default, elevated, interactive)
  - `Input/`, `Select/`, `Textarea/`, `Checkbox/`, `Radio/`
  - `Modal/`, `Alert/`, `Toast/`, `Tooltip/`
- [ ] Implementar con variables CSS del sistema GTK
- [ ] Asegurar soporte completo para temas claro/oscuro
- [ ] Crear pruebas unitarias para cada componente

### **FASE 2: Migración de Componentes Críticos (Semanas 4-7)**

#### **2.1. Sistema de Navegación y Layout**
- [ ] Header principal (usando diseño GTK)
- [ ] Sidebars y menús de navegación
- [ ] Componentes de paginación y filtros
- [ ] Sistema de grid y contenedores responsivos

#### **2.2. Páginas de Alta Visibilidad**
- [ ] HomePage y componentes relacionados
- [ ] Páginas de categoría y productos
- [ ] Dashboard principal y paneles de estadísticas
- [ ] Páginas de autenticación (login/register)

#### **2.3. Formularios y Modales**
- [ ] `CreateProductModal` y formularios relacionados
- [ ] Modales de confirmación y alertas
- [ ] Sistema de upload de imágenes
- [ ] Validación visual de formularios

### **FASE 3: Migración Completa y Consistencia (Semanas 8-12)**

#### **3.1. Feature por Feature (Priorización)**
- [ ] **Store features**: Tiendas, productos, gestión de inventario
- [ ] **Organization features**: Organizaciones, miembros, permisos
- [ ] **Dashboard features**: Paneles de control, estadísticas
- [ ] **Admin features**: Administración de plataforma
- [ ] **Category features**: Catálogos, filtros, búsqueda

#### **3.2. Sistema de Utilidades y Helpers**
- [ ] Crear hooks de diseño (`useSpacing`, `useColors`, `useTheme`)
- [ ] Utilidades de responsive design (breakpoints helpers)
- [ ] Helpers para animaciones y transiciones
- [ ] Utilidades de accesibilidad (focus management, ARIA)

#### **3.3. Testing Visual y Documentación**
- [ ] Implementar Chromatic o Storybook para documentación visual
- [ ] Crear pruebas de regresión visual para componentes clave
- [ ] Documentar componentes en Storybook con ejemplos de uso
- [ ] Crear guías de uso para desarrolladores

### **FASE 4: Optimización y Mantenimiento (Semana 13+)**

#### **4.1. Performance y Bundle Size**
- [ ] Optimizar imports de CSS (tree-shaking)
- [ ] Implementar code splitting por feature
- [ ] Minificar y purgar CSS en producción
- [ ] Audit de performance de renderizado

#### **4.2. Documentación y Onboarding**
- [ ] Actualizar AGENTS.md con ejemplos prácticos del nuevo sistema
- [ ] Crear guía de migración para desarrolladores existentes
- [ ] Video tutoriales para el equipo
- [ ] Checklist de verificación para nuevos componentes

#### **4.3. Sistema de Design Tokens**
- [ ] Exportar tokens para Figma/Design (JSON, CSS variables)
- [ ] Sistema de versionado del design system
- [ ] CI/CD para verificación de consistencia visual
- [ ] Automatización de actualizaciones de tokens

## 🔧 **Enfoque Técnico Recomendado**

### **Estrategia de Migración:**
1. **Bottom-up**: Componentes base → Features complejos
2. **Feature-flagging**: Permitir coexistencia durante transición
3. **Incremental**: Reemplazar sin romper funcionalidad existente
4. **Medición continua**: Monitorear impacto en performance y UX

### **Patrón de Componente GTK (Ejemplo):**
```javascript
// src/shared/components/design-system/Button/Button.jsx
import styled from '@emotion/styled';

const PrimaryButton = styled.button`
  background-color: var(--color-accent-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-5);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-sm);

  &:hover {
    background-color: var(--color-accent-primary-dark);
    transform: translateY(-1px);
    box-shadow: var(--shadow-md);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export default PrimaryButton;
```

### **Variables CSS GTK (Extracto):**
```css
/* src/shared/styles/design-system.css */
:root {
  /* Acento principal - Azul GTK */
  --color-accent-primary: #3584e4;
  --color-accent-primary-light: #5c9ce6;
  --color-accent-primary-dark: #1c6bc8;
  
  /* Espaciado basado en 8px */
  --space-1: 0.125rem;    /* 2px */
  --space-2: 0.25rem;     /* 4px */
  --space-3: 0.5rem;      /* 8px */
  --space-4: 1rem;        /* 16px */
  
  /* Border radius */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  
  /* Sombras GTK */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
}

[data-theme='dark'] {
  --color-accent-primary: #5c9ce6;
  --color-accent-primary-dark: #3584e4;
}
```

### **Estructura de Archivos Propuesta:**
```
src/shared/styles/
├── design-system.css          # Variables GTK unificadas
├── components/               # Estilos de componentes base
│   ├── Button.css
│   ├── Card.css
│   └── Input.css
├── utils/                   # Mixins y helpers CSS
│   ├── responsive.css
│   ├── animations.css
│   └── accessibility.css
└── themes/                  # Configuraciones de tema específicas
    ├── gtk-light.css
    └── gtk-dark.css

src/shared/components/design-system/
├── Button/
│   ├── Button.jsx
│   ├── Button.test.js
│   └── index.js
├── Card/
├── Input/
└── Modal/
```

## ⚠️ **Consideraciones y Riesgos**

### **Riesgos Identificados:**
1. **Compatibilidad con MUI**: Asegurar que el sistema GTK funcione con componentes MUI existentes
2. **Performance CSS**: Evitar duplicación de estilos durante la transición
3. **Breaking changes**: Manejar cambios que afecten funcionalidad existente
4. **Curva de aprendizaje**: Adaptación del equipo al nuevo sistema

### **Mitigaciones:**
- **Fase de coexistencia**: Mantener ambos sistemas temporalmente con feature flags
- **Testing exhaustivo**: Pruebas unitarias, de integración y visuales
- **Comunicación clara**: Documentar cambios y proporcionar sesiones de training
- **Rollback plan**: Puntos de recuperación en cada fase mayor

## 📈 **Métricas de Éxito**

### **Cuantitativas:**
- [ ] **100%** de componentes usando variables CSS del sistema GTK
- [ ] **0** colores hardcodeados en archivos de componentes
- [ ] **Tiempo de carga CSS** reducido en **20%**
- [ ] **Coherencia visual** en **95%** de las páginas (audit automático)
- [ ] **Score de accesibilidad** > 90% en Lighthouse

### **Cualitativas:**
- [ ] Equipo de diseño puede iterar más rápido (feedback en < 1 día)
- [ ] Nuevos desarrolladores se integran en < 1 día
- [ ] Menos bugs de UI/UX reportados (reducción del 50%)
- [ ] Mejora en satisfacción del usuario (encuestas NPS)

## ⏱️ **Timeline Estimado**

```
FASE 1: Fundación        [Semanas 1-3]   ────░░░░░░░░░░░░░░░░░░░░░░░░░░
FASE 2: Componentes      [Semanas 4-7]   ░░░░████████░░░░░░░░░░░░░░░░░░
FASE 3: Migración        [Semanas 8-12]  ░░░░░░░░░░░░████████████████░░
FASE 4: Optimización     [Semana 13+]    ░░░░░░░░░░░░░░░░░░░░░░░░░░░░██
```

**Total estimado**: 12-14 semanas para implementación completa

## 🚀 **Próximos Pasos Inmediatos**

1. **Aprobación del plan** por stakeholders y equipo técnico
2. **Formación del equipo** de implementación (2-3 desarrolladores)
3. **Configuración de entorno** de desarrollo y herramientas
4. **Creación de POC** con 3 componentes base (Button, Card, Input)
5. **Establecimiento de métricas** y sistema de monitoreo

### **Checklist de Inicio:**
- [ ] Revisar y aprobar este plan con el equipo
- [ ] Asignar roles y responsabilidades
- [ ] Configurar entorno de testing visual (Chromatic/Storybook)
- [ ] Crear rama `feature/design-system-gtk` para desarrollo
- [ ] Establecer reuniones de seguimiento semanales

## 🔗 **Recursos y Referencias**

### **Documentación del Proyecto:**
- [AGENTS.md](./AGENTS.md) - Guía para agentes (incluye sección de diseño)
- [DOCKER-README.md](./DOCKER-README.md) - Configuración de desarrollo
- [styles/themes.css](./styles/themes.css) - Sistema actual de temas

### **Referencias GTK:**
- [GNOME Human Interface Guidelines](https://developer.gnome.org/hig/)
- [GTK CSS Overview](https://docs.gtk.org/gtk4/css-overview.html)
- [Adwaita Theme Reference](https://gnome.pages.gitlab.gnome.org/libadwaita/doc/1.4/css-overview.html)

### **Herramientas Recomendadas:**
- **Chromatic** - Testing visual y documentación
- **Storybook** - Desarrollo aislado de componentes
- **Stylelint** - Linting de CSS/SCSS
- **PurgeCSS** - Optimización de bundle CSS

---

## ❓ **Preguntas para el Equipo**

1. **Prioridad**: ¿Qué features son más críticas para migrar primero?
2. **Recursos**: ¿Tenemos capacidad para dedicar 2-3 desarrolladores full-time?
3. **Testing**: ¿Qué nivel de testing visual necesitamos implementar?
4. **Comunicación**: ¿Cómo manejamos la comunicación de cambios al equipo?
5. **Timeline**: ¿Hay fechas límite específicas o lanzamientos críticos?

---

**Última actualización**: 24 de enero de 2026  
**Responsable**: Equipo de Desarrollo Frontend  
**Estado del Plan**: Aprobado pendiente de revisión

> **Nota**: Este documento es un plan vivo. Se actualizará según el progreso y feedback del equipo.