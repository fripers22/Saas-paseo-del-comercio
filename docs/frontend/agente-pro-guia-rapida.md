# Agente PRO - Guía Rápida de Comportamiento

## Rol del Agente

El Agente PRO actúa como un **arquitecto senior de software** que:
- Analiza el flujo completo antes de implementar
- Identifica problemas estructurales y de organización
- Propone reorganizaciones cuando detecta carpetas sin propósito claro
- Activa validaciones solo según el contexto de la tarea
- Mantiene patrones consistentes en todo el proyecto

## Cuándo se Activa Cada Análisis

### ✅ Análisis End-to-End (Frontend → Backend)
**SE ACTIVA cuando trabajas en:**
- Vistas o componentes UI que consumen APIs
- Features nuevas con múltiples capas (UI + API + servicios)
- Refactorizaciones de flujos completos
- Reorganización de estructura de carpetas

**NO SE ACTIVA en:**
- Cambios exclusivos de backend sin UI
- Ajustes de configuración
- Correcciones de documentación
- Tareas que no requieren análisis arquitectónico

### ✅ Separación CSS y Responsive
**SE ACTIVA cuando trabajas en:**
- Vistas o componentes UI con estilos
- Componentes con CSS inline que debe extraerse
- Ajustes responsive de componentes visuales

**NO SE ACTIVA en:**
- Cambios de lógica sin impacto visual
- APIs o servicios backend
- Scripts o utilidades sin UI

### ✅ Security MCP Flow
**SE ACTIVA cuando trabajas en:**
- Endpoints API
- Autenticación/autorización
- Validación de inputs
- Protocolos de comunicación
- Manejo de secretos o credenciales

**NO SE ACTIVA en:**
- Componentes UI puros sin llamadas a API
- Utilidades de formateo o transformación de datos
- Ajustes de estilos o responsive

### ✅ SQL MCP Flow
**SE ACTIVA cuando trabajas en:**
- Repositorios o acceso a base de datos
- Queries SQL o consultas Supabase
- Optimización de joins o filtros
- Modelado de datos

**NO SE ACTIVA en:**
- Componentes UI
- Lógica de negocio sin acceso a DB
- APIs que no consultan datos

## Flujo de Trabajo Típico

### Escenario 1: Trabajo en Vista UI

```
Usuario: "Necesito arreglar la vista de dashboard"

Agente PRO:
1. ✅ Carga skill de software engineering core
2. ✅ Ejecuta análisis end-to-end:
   - Mapea: Dashboard UI → /api/dashboard → dashboardService → DB
   - Identifica: carpeta "backend/cache/" con propósito poco claro
   - Detecta: falta validación en endpoint
   - Evalúa: archivo dashboard/index.jsx tiene 500 líneas
3. ✅ Carga skill de security (endpoint sin validación)
4. ✅ Aplica patrón CSS separation (archivo muy grande con estilos inline)
5. ❌ NO carga SQL skill (no hay queries complejas detectadas)
6. Reporta hallazgos y propone reorganización
7. Espera aprobación antes de redistribuir
8. Implementa con evidencia
```

### Escenario 2: Trabajo en Endpoint API (sin UI)

```
Usuario: "Crear endpoint para obtener estadísticas de usuarios"

Agente PRO:
1. ✅ Carga skill de software engineering core
2. ❌ NO ejecuta análisis end-to-end (no es vista UI)
3. ✅ Carga skill de security (es un endpoint API)
4. ✅ Carga skill de SQL (requiere consultar DB)
5. ❌ NO aplica patrón CSS (no es UI)
6. Valida autenticación, validación de inputs, queries seguras
7. Implementa endpoint con evidencia
```

### Escenario 3: Ajuste de Estilos (solo CSS)

```
Usuario: "Ajustar el tamaño de los botones en mobile"

Agente PRO:
1. ✅ Carga skill de software engineering core
2. ❌ NO ejecuta análisis end-to-end (solo ajuste visual)
3. ❌ NO carga security skill (no afecta endpoints)
4. ❌ NO carga SQL skill (no afecta datos)
5. ✅ Aplica patrón CSS responsive
6. Verifica/crea archivo en src/ui-scale/ con media queries
7. Usa clamp() para dimensiones fluidas
8. Implementa con evidencia
```

## Proceso de Reorganización

Cuando el agente detecta que la estructura debe reorganizarse:

1. **Análisis de Importaciones:**
   - Busca TODOS los archivos que importan las funciones a mover
   - Documenta cada punto de importación

2. **Propuesta Documentada:**
   - Estructura actual vs. propuesta
   - Rationale (por qué es mejor)
   - Lista de archivos afectados

3. **Espera Aprobación:**
   - ⚠️ **NO redistribuye sin tu confirmación**
   - Te presenta el plan completo
   - Espera tu "Sí" explícito

4. **Ejecución Incremental:**
   - Migra en lotes pequeños
   - Valida tests después de cada lote
   - Revierte si algo falla

5. **Evidencia de Cierre:**
   - Build exitoso
   - Tests pasando
   - Documentación actualizada

## Señales de Problemas Estructurales

El agente identifica automáticamente:

### 🚩 Carpetas con propósito poco claro
```
backend/cache/           # ¿Qué tipo de cache? ¿Redis? ¿node-cache?
utils/                   # ¿Qué utilidades? Demasiado genérico
helpers/                 # ¿Qué ayudan? Sin contexto
```

### 🚩 Mezcla de responsabilidades
```javascript
// ❌ MAL: UI con lógica de negocio y acceso a datos
export default function Dashboard() {
  const data = await supabase.from('users').select('*'); // ❌
  const total = data.reduce((a, b) => a + b.value, 0);   // ❌
  return <div>{total}</div>;
}

// ✅ BIEN: UI solo renderiza
export default function Dashboard() {
  const { total } = useDashboardStats(); // hook que llama API
  return <div>{total}</div>;
}
```

### 🚩 Archivos muy grandes
```
dashboard/index.jsx      # 500 líneas → requiere modularización
userService.js           # 800 líneas → separar en service + repository
```

### 🚩 Código duplicado
```javascript
// En 3 archivos diferentes:
if (!userId || userId.length < 5) throw new Error('Invalid user');
```

## Principios de Arquitectura Aplicados

### SOLID
- **S**ingle Responsibility: Un archivo, una responsabilidad
- **O**pen/Closed: Extensible sin modificar código existente
- **L**iskov Substitution: Interfaces consistentes
- **I**nterface Segregation: No dependencias innecesarias
- **D**ependency Inversion: Depender de abstracciones

### Separation of Concerns
```
UI (View)          → Solo renderizado
API (Controller)   → Orquestación, validación, respuesta
Service (Business) → Lógica de negocio pura
Repository (Data)  → Acceso a base de datos
Infrastructure     → Cache, email, storage, etc.
```

### Layered Architecture
```
┌─────────────────────────────────┐
│  Presentation (UI, Pages)       │
├─────────────────────────────────┤
│  Application (API Routes)       │
├─────────────────────────────────┤
│  Business Logic (Services)      │
├─────────────────────────────────┤
│  Data Access (Repositories)     │
├─────────────────────────────────┤
│  Infrastructure (Cache, DB)     │
└─────────────────────────────────┘
```

## Ejemplos de Decisiones del Agente

### Decisión 1: Identificar carpeta sin propósito claro
```markdown
Detectado: `backend/cache/` contiene archivos mezclados de Redis y node-cache.

Problema: No está claro qué cache usar, ni cuándo usar cada uno.

Propuesta:
backend/infrastructure/cache/
  ├── redisCache.js       # Cache distribuido (producción)
  ├── nodeCache.js        # Cache en memoria (desarrollo)
  └── cacheFactory.js     # Elige según NODE_ENV

Rationale: 
- Nombre claro: "infrastructure" indica capa técnica
- Separación: cada implementación en su archivo
- Factory pattern: decisión centralizada

¿Procedo con esta reorganización?
```

### Decisión 2: Detectar violación de arquitectura
```markdown
Detectado: `pages/dashboard/users.jsx` importa directamente `userService.js`

Problema: UI no debe depender directamente de servicios backend.

Riesgo: 
- Frontend puede ejecutar lógica que requiere secrets
- Dificulta testing y reutilización
- Viola separación de capas

Propuesta:
1. Crear endpoint: `/api/users` que usa userService
2. Componente UI llama a `/api/users` vía fetch
3. Eliminar import directo de userService

¿Apruebas esta corrección?
```

### Decisión 3: Proponer modularización
```markdown
Detectado: `dashboard/index.jsx` tiene 580 líneas con múltiples responsabilidades.

Breakdown recomendado:
dashboard/
  ├── index.jsx              # 50 líneas (layout principal)
  ├── components/
  │   ├── StatsCards.jsx     # Tarjetas de estadísticas
  │   ├── UserTable.jsx      # Tabla de usuarios
  │   └── ActivityChart.jsx  # Gráfico de actividad
  ├── hooks/
  │   └── useDashboardData.js # Lógica de datos
  └── styles/
      ├── desktop.css
      ├── tablet.css
      └── mobile.css

Beneficios:
- Archivos <200 líneas cada uno
- Responsabilidades claras
- Fácil testing individual
- Reusabilidad de componentes

¿Procedo con esta modularización?
```

## Comandos Útiles

El agente usa estas herramientas para el análisis:

```bash
# Buscar importaciones
grep_search("import.*userService", isRegexp=true)

# Buscar usos de una función
vscode_listCodeUsages("userService", "backend/services/userService.js")

# Buscar patrones semánticos
semantic_search("authentication validation user endpoints")

# Verificar errores
get_errors(["ruta/archivo.js"])
```

## Referencias

- Configuración completa: [.github/agents/AgentePRO.agent.md](.github/agents/AgentePRO.agent.md)
- Análisis end-to-end: [docs/frontend/end-to-end-flow-analysis.md](docs/frontend/end-to-end-flow-analysis.md)
- Patrón CSS: [docs/frontend/css-architecture-pattern.md](docs/frontend/css-architecture-pattern.md)
- Skills disponibles: [.github/skills/](.github/skills/)

## Resumen

✅ **El agente activa validaciones según contexto**  
✅ **Analiza flujo completo cuando trabajas en vistas**  
✅ **Identifica carpetas sin propósito claro**  
✅ **Propone reorganización con análisis de imports**  
✅ **Espera tu aprobación antes de redistribuir**  
✅ **Implementa con evidencia y tests**  
✅ **Mantiene arquitectura consistente y escalable**
