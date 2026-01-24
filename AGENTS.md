# AGENTS.md - Paseo del Comercio

Este documento proporciona información esencial para agentes de codificación que trabajan en este repositorio.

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
npm run lint         # ESLint via Next.js
```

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
- **Contabo S3** para almacenamiento de imágenes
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

## Comandos GIT Recomendados

```bash
# Flujo de trabajo típico
git checkout development
git pull origin development
git checkout -b feature/nombre-funcionalidad
# Hacer cambios y commits
git push -u origin feature/nombre-funcionalidad
# Crear Pull Request en GitHub
```

## Reglas de Cursor/Copilot
No se encontraron archivos de reglas específicos (.cursorrules, .github/copilot-instructions.md). Seguir las convenciones establecidas en este documento.
