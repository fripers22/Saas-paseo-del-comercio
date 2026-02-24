# AGENTS.md - Paseo del Comercio

Este documento proporciona información esencial para agentes de codificación que trabajan en este repositorio.

## ⚠️ RESTRICCIÓN IMPORTANTE: No Crear Documentación

**NUNCA crear archivos de documentación (.md, .txt, .json, etc.) sin permiso explícito del usuario.**

Esto incluye:
- Guías de debugging
- Reportes de análisis
- Wikis o tutoriales
- Archivos de configuración educativos
- Scripts de ejemplo con su propia documentación

**Acción correcta:** Si necesitas explicar algo, hacerlo en respuesta de texto directo. Si el usuario pide documentación específica, entonces crearla.

**Antes de crear cualquier archivo:** Preguntar "¿Quieres que documente esto?" o esperar instrucción explícita.

---

## Comandos de Construcción, Linting y Pruebas

### Desarrollo
```bash
npm run dev          # Servidor de desarrollo Next.js
npm run docker:dev   # Docker de desarrollo
```

### Producción
```bash
npm run build        # Construcción de producción
npm run start        # Iniciar servidor de producción
npm run docker:prod  # Docker de producción
```

### Linting
```bash
<<<<<<< HEAD
npm run lint         # ESLint via Next.js (configurado en next.config.js)
```

**Nota**: No hay archivo `.eslintrc` separado; Next.js maneja el linting internamente.


### Pruebas (Vitest)
```bash
npm run test         # Ejecutar todas las pruebas una vez
npm run test:watch   # Modo watch
npm run test:ui      # Interfaz UI de Vitest
npm run test:coverage # Reporte de cobertura

# Ejecutar una prueba específica
npx vitest run __tests__/services.test.js
npx vitest run --reporter=verbose path/to/test.test.js

# Ejecutar tests dentro de Docker
./docker-commands.sh exec npm test
./docker-commands.sh exec npm run test:watch
```

### Docker (Usar Docker Compose)
**Script helper recomendado** (`./docker-commands.sh`):
```bash
./docker-commands.sh dev      # Iniciar desarrollo con hot reload
./docker-commands.sh prod     # Iniciar entorno de producción
./docker-commands.sh build    # Construir todas las imágenes
./docker-commands.sh up       # Iniciar servicios
./docker-commands.sh down     # Detener y eliminar servicios
./docker-commands.sh logs     # Ver logs
./docker-commands.sh logsf    # Ver logs en tiempo real
./docker-commands.sh shell    # Acceder al contenedor
./docker-commands.sh clean    # Limpiar recursos Docker
./docker-commands.sh status   # Ver estado de servicios
./docker-commands.sh help     # Mostrar ayuda

# Ejecutar comandos dentro del contenedor
./docker-commands.sh exec npm test          # Ejecutar tests
./docker-commands.sh exec npm run lint      # Ejecutar linting
./docker-commands.sh exec npm run build     # Ejecutar build
```

**Comandos manuales con Docker Compose**:
```bash
# Desarrollo
docker-compose -f docker-compose.dev.yml up
docker-compose -f docker-compose.dev.yml down

# Producción
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml down

# Construir imágenes
docker-compose -f docker-compose.dev.yml build
docker-compose -f docker-compose.prod.yml build

# Ver logs específicos
docker-compose logs app
docker-compose logs -f --tail=100 app
```

**Comandos npm legacy** (mantenidos por compatibilidad):
```bash
npm run docker:dev:build    # Construir imagen de desarrollo
npm run docker:dev:down     # Detener contenedores de desarrollo
npm run docker:prod:build   # Construir imagen de producción
npm run docker:prod:down    # Detener contenedores de producción
npm run docker:logs         # Ver logs de Docker
npm run docker:shell        # Acceder al shell del contenedor
npm run docker:clean        # Limpiar sistema Docker
npm run docker:setup        # Configurar entorno Docker
```

### Utilidades
```bash
npm run images:optimize     # Optimizar imágenes
npm run images:fallbacks    # Generar fallbacks de imágenes
npm run db:validate         # Validar modelos de base de datos
npm run s3:test            # Probar conexión S3
```

## Guías de Estilo de Código

### Organización de Imports
1. **React imports** primero
2. **Librerías externas** (MUI, Tabler icons, etc.)
3. **Módulos internos** usando alias `@/`
4. **Archivos locales**

Ejemplo:
```javascript
import React, { useState, useEffect } from 'react';
import { IconTag } from '@tabler/icons-react';
import { useTheme } from '@/shared/context/ThemeContext';
import { useProductForm } from '@/features/store/view/pages/hooks/useProductForm';
```

### Convenciones de Nombrado
- **Español** para variables/funciones del dominio (ej: `nombre_producto`, `descripcion`)
- **PascalCase** para componentes (ej: `CreateProductModal`)
- **camelCase** para funciones/variables (ej: `handleSubmit`, `productData`)
- **UPPER_CASE** para constantes (ej: `LIMITS`, `MAX_LENGTH`)
- **kebab-case** para nombres de archivos (ej: `create-product-modal.jsx`)

### Estructura de Componentes
```javascript
'use client'; // Para componentes de cliente

import React, { useState, useEffect } from 'react';

export default function ComponentName({ prop1, prop2 }) {
  const [state, setState] = useState('');
  
  useEffect(() => {
    // Efectos aquí
  }, []);
  
  const handleAction = () => {
    // Lógica aquí
  };
  
  return (
    // JSX aquí
  );
}
```

### Manejo de Errores
- Usar `try-catch` con mensajes descriptivos en español
- Implementar modales de error para errores visibles al usuario
- Usar `console.error` para debugging
- Retornar valores por defecto en caso de error (ej: `[]`, `null`)

### Organización de Archivos
```
src/
├── features/          # Funcionalidades organizadas por dominio
│   ├── store/        # Funcionalidades de tienda
│   └── home/         # Funcionalidades de inicio
├── shared/           # Código compartido entre features
│   ├── context/      # Contextos de React
│   ├── data/         # Datos y servicios
│   └── utils/        # Utilidades compartidas
├── store/            # Vistas específicas de tienda
└── components/       # Componentes reutilizables
```

### Alias de Rutas (jsconfig.json)
```json
{
  "@/*": ["src/*"],
  "@/features/*": ["src/features/*"],
  "@/shared/*": ["src/shared/*"],
  "@/lib/*": ["lib/*"],
  "@/components/*": ["components/*"],
  "@/pages/*": ["pages/*"]
}
```

### Estilos
- **Emotion CSS-in-JS** con componentes MUI
- **Soporte de temas** claro/oscuro via `ThemeContext`
- **Estilos en línea** para propiedades dinámicas
- **Clases CSS** para estilos estáticos
- Usar `OptimizedImage` para imágenes (wrapper de `next/image`)

### Sistema de Diseño Unificado (Inspirado en GTK)

#### Filosofía de Diseño
- **Minimalista y funcional**: Interfaz limpia con enfoque en la usabilidad
- **Consistencia visual**: Elementos reutilizables con comportamientos predecibles
- **Accesibilidad**: Contraste adecuado y tamaño de texto legible
- **Responsive**: Adaptación fluida a diferentes tamaños de pantalla

#### Paleta de Colores (Variables CSS)
```css
/* Colores base - Modo claro (default) */
--color-bg-primary: #ffffff;           /* Fondo principal */
--color-bg-secondary: #f8f9fa;         /* Fondo secundario */
--color-bg-tertiary: #f0f0f0;          /* Fondo terciario */

--color-text-primary: #1a1a1a;         /* Texto principal */
--color-text-secondary: #4a4a4a;       /* Texto secundario */
--color-text-muted: #6b6b6b;           /* Texto atenuado */
--color-text-inverse: #ffffff;         /* Texto sobre fondo oscuro */

/* Acento principal - Azul GTK (#3584e4) */
--color-accent-primary: #3584e4;
--color-accent-primary-light: #5c9ce6;
--color-accent-primary-dark: #1c6bc8;

/* Acento secundario - Dorado (existente) */
--color-accent-gold: #f4c542;
--color-accent-gold-light: #ffd700;
--color-accent-gold-dark: #e6b800;

/* Estados */
--color-success: #26a269;              /* Verde */
--color-warning: #f5a623;              /* Naranja */
--color-error: #e01b24;                /* Rojo */
--color-info: #3584e4;                 /* Azul */

/* Bordes */
--color-border-primary: #e0e0e0;
--color-border-secondary: #d0d0d0;
--color-border-accent: #3584e4;

/* Modo oscuro (se aplica con [data-theme='dark']) */
[data-theme='dark'] {
  --color-bg-primary: #2d2d2d;
  --color-bg-secondary: #2a2a2a;
  --color-bg-tertiary: #2d2d2d;
  --color-text-primary: #ffffff;
  --color-text-secondary: #e0e0e0;
  --color-text-muted: #a0a0a0;
  --color-text-inverse: #1a1a1a;
  --color-border-primary: #2d2d2d;
  --color-border-secondary: #3d3d3d;
  --color-border-accent: #f4d03f;
}
```

#### Tipografía
```css
/* Fuentes */
--font-family-base: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-family-mono: 'JetBrains Mono', 'SF Mono', monospace;

/* Tamaños de fuente (escala modular 1.25) */
--font-size-xs: 0.75rem;    /* 12px */
--font-size-sm: 0.875rem;   /* 14px */
--font-size-base: 1rem;     /* 16px */
--font-size-lg: 1.125rem;   /* 18px */
--font-size-xl: 1.25rem;    /* 20px */
--font-size-2xl: 1.5rem;    /* 24px */
--font-size-3xl: 1.875rem;  /* 30px */
--font-size-4xl: 2.25rem;   /* 36px */

/* Pesos de fuente */
--font-weight-normal: 400;
--font-weight-medium: 500;
--font-weight-semibold: 600;
--font-weight-bold: 700;

/* Alturas de línea */
--line-height-tight: 1.2;
--line-height-normal: 1.5;
--line-height-relaxed: 1.75;
```

#### Espaciado (Escala basada en 8px)
```css
/* Espaciado base: 8px = 0.5rem */
--space-0: 0;           /* 0px */
--space-1: 0.125rem;    /* 2px */
--space-2: 0.25rem;     /* 4px */
--space-3: 0.5rem;      /* 8px */
--space-4: 1rem;        /* 16px */
--space-5: 1.5rem;      /* 24px */
--space-6: 2rem;        /* 32px */
--space-7: 2.5rem;      /* 40px */
--space-8: 3rem;        /* 48px */
--space-9: 4rem;        /* 64px */
--space-10: 5rem;       /* 80px */

/* Border radius (esquinas redondeadas) */
--radius-sm: 4px;
--radius-md: 6px;
--radius-lg: 8px;
--radius-xl: 12px;
--radius-full: 9999px;

/* Sombras (inspiradas en GTK) */
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.15);
--shadow-inner: inset 0 2px 4px rgba(0, 0, 0, 0.06);
```

#### Componentes de Ejemplo

##### Botón Primario (Emotion)
```javascript
import styled from '@emotion/styled';

export const PrimaryButton = styled.button`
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
```

##### Tarjeta (Card)
```javascript
import styled from '@emotion/styled';

export const Card = styled.div`
  background-color: var(--color-bg-primary);
  border: 1px solid var(--color-border-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: var(--shadow-md);
    border-color: var(--color-border-accent);
  }
`;
```

##### Input de Texto
```javascript
import styled from '@emotion/styled';

export const TextInput = styled.input`
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-border-primary);
  border-radius: var(--radius-md);
  background-color: var(--color-bg-primary);
  color: var(--color-text-primary);
  font-size: var(--font-size-base);
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--color-accent-primary);
    box-shadow: 0 0 0 3px rgba(53, 132, 228, 0.1);
  }

  &::placeholder {
    color: var(--color-text-muted);
  }
`;
```

#### Clases de Utilidad (CSS)
```css
/* Texto */
.text-primary { color: var(--color-text-primary); }
.text-secondary { color: var(--color-text-secondary); }
.text-muted { color: var(--color-text-muted); }
.text-accent { color: var(--color-accent-primary); }

/* Fondo */
.bg-primary { background-color: var(--color-bg-primary); }
.bg-secondary { background-color: var(--color-bg-secondary); }
.bg-accent { background-color: var(--color-accent-primary); }

/* Espaciado */
.m-3 { margin: var(--space-3); }
.p-4 { padding: var(--space-4); }
.gap-3 { gap: var(--space-3); }

/* Flexbox */
.flex { display: flex; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }

/* Border radius */
.rounded-md { border-radius: var(--radius-md); }
.rounded-lg { border-radius: var(--radius-lg); }

/* Shadow */
.shadow-sm { box-shadow: var(--shadow-sm); }
.shadow-md { box-shadow: var(--shadow-md); }
```

#### Directrices de Implementación
1. **Usar variables CSS** para todos los valores de diseño
2. **Seguir la escala de espaciado** (múltiplos de 8px)
3. **Mantener consistencia** en border-radius y sombras
4. **Priorizar componentes reutilizables** sobre estilos ad-hoc
5. **Probar en ambos temas** (claro y oscuro)
6. **Usar Emotion para componentes** y clases CSS para utilidades simples

### Tipos (TypeScript/JavaScript)
- Mezcla de `.js`, `.jsx`, `.ts`, `.tsx`
- No hay TypeScript estricto obligatorio
- Usar JSDoc para documentación:
```javascript
/**
 * Obtiene el ID de una categoría por su nombre
 * @param {string} categoryName - Nombre de la categoría
 * @returns {number|null} ID de la categoría o null
 */
```

## Configuración de Pruebas

### Vitest Setup
- Entorno: `jsdom`
- Setup file: `vitest.setup.js`
- Testing Library para pruebas de React
- Mock de `fetch` y `localStorage` en setup

### Patrones de Pruebas
```javascript
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('Nombre del Módulo', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });
  
  it('debe hacer algo', async () => {
    // Arrange
    const mockData = { /* datos mock */ };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    });
    
    // Act
    const result = await funcionATestear();
    
    // Assert
    expect(result).toEqual(valorEsperado);
  });
});
```

### Mocking
- Mock `fetch` global para pruebas de servicios
- Mock `localStorage` para pruebas de cache
- Mock `window.matchMedia` para pruebas responsive
- Usar `vi.fn()` y `vi.mock()` para dependencias

## Flujo de Trabajo con Docker

### Desarrollo con Docker (Recomendado)
```bash
# 1. Iniciar entorno de desarrollo
./docker-commands.sh dev

# 2. En otra terminal, ejecutar tests
./docker-commands.sh exec npm test

# 3. Acceder al contenedor para debugging
./docker-commands.sh shell

# 4. Ver logs en tiempo real
./docker-commands.sh logsf

# 5. Detener servicios
./docker-commands.sh down
```

### Ejecutar comandos dentro del contenedor
```bash
# Linting
./docker-commands.sh exec npm run lint

# Build
./docker-commands.sh exec npm run build

# Tests específicos
./docker-commands.sh exec npx vitest run __tests__/services.test.js

# Instalar dependencias
./docker-commands.sh exec npm install
```

### Producción con Docker
```bash
# Construir y ejecutar entorno de producción
./docker-commands.sh build
./docker-commands.sh prod

# Verificar que funciona
curl http://localhost:3000/api/health
```

## Arquitectura Clave

### Base de Datos
- **Supabase** con soporte WebSocket en tiempo real
- Cliente en `lib/supabaseClient.js`
- Variables de entorno: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Autenticación
- **Clerk** para autenticación de usuarios

### Almacenamiento de Imágenes
- **Storage S3-compatible** para almacenamiento de imágenes
- Optimización automática de imágenes con `next/image`

### Estado
- Contexto de React para temas
- Estado local con hooks de React
- Cache en `localStorage` para datos de API

## Notas Importantes

1. **Idioma**: El código usa principalmente español para nombres de variables y comentarios
2. **Next.js 16**: Usar App Router y características de Next.js 16
3. **React 19**: Usar hooks y características de React 19
4. **ES Modules**: `"type": "module"` en package.json
5. **Node.js**: Versión >=20.9.0 requerida
6. **Docker**: Usar Docker Compose con el script helper `./docker-commands.sh` para desarrollo y producción
7. **Modo Standalone**: Next.js configurado con `output: "standalone"` para optimización de despliegue

## Comandos GIT Recomendados

```bash
# Flujo de trabajo típico
git checkout development
git pull origin development
git checkout -b feature/nombre-funcionalidad
# Hacer cambios y commits
git push -u origin feature/nombre-funcionalidad
# Crear Pull Request en GitHub
## Restricciones de Modificación - Vista Móvil

**IMPORTANTE**: Las siguientes restricciones aplican a modificaciones de UI/UX:

### Alcance de Trabajo Permitido
- ✅ **Vista móvil**: Modificaciones libres sin restricciones
- ⚠️ **Vista de computadoras/desktop**: Requiere notificación y aprobación previa

### Proceso para Modificaciones Desktop
Antes de realizar cualquier cambio que afecte la vista de computadoras (media queries `@media (min-width: 1024px)` o superiores, estilos desktop, etc.):

1. **Notificar al usuario** con:
  - Descripción del cambio propuesto
  - Archivos y líneas que serán modificados
  - Impacto visual esperado
  - Resoluciones afectadas (1920x1080, 2560x1440, etc.)

2. **Esperar aprobación explícita** antes de proceder

3. **Nunca modificar** estilos desktop sin aprobación previa

### Media Queries de Referencia
```css
/* Móvil - Libre */
@media (max-width: 768px) { }
@media (max-aspect-ratio: 1/1.5) { }

/* Desktop - Requiere aprobación */
@media (min-width: 1024px) { }
@media (width: 1920px) and (height: 1080px) { }
@media (width: 2560px) and (height: 1440px) { }
```

### Ejemplos
❌ **NO hacer sin aprobación**:
- Cambiar tamaños de cards en desktop
- Modificar header en resoluciones grandes
- Ajustar espaciado en vistas > 1024px
- Cambiar tipografía en desktop

✅ **Libre para hacer**:
- Cualquier ajuste en móvil (< 768px)
- Mejoras de accesibilidad táctil
- Optimizaciones de performance móvil
- Correcciones de bugs específicos de móvil

```

## Reglas de Cursor/Copilot
No se encontraron archivos de reglas específicos (.cursorrules, .github/copilot-instructions.md). Seguir las convenciones establecidas en este documento.
