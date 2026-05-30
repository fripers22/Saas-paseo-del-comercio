# Análisis End-to-End de Flujo (Arquitectura Senior)

## Propósito

Este proceso garantiza que cada intervención en vistas se realice con visión arquitectónica completa, analizando el flujo desde el frontend hasta los servicios backend para asegurar:
- Organización óptima del código
- Seguridad en todos los niveles
- Escalabilidad y mantenibilidad
- Identificación de carpetas con propósito poco claro

## Cuándo se Aplica

Este análisis se ejecuta automáticamente cuando el usuario solicita trabajo en:
- Vistas o componentes UI
- Funcionalidades que involucran interacción frontend-backend
- Refactorizaciones de flujos existentes
- Nuevas features con múltiples capas

## Proceso de Análisis

### 1. Mapeo Completo del Flujo

**Objetivo:** Trazar el recorrido completo de los datos desde la UI hasta la base de datos.

**Pasos:**
1. Identificar el componente UI inicial (ej: `pages/dashboard/index.jsx`)
2. Seguir las llamadas a APIs (ej: `fetch('/api/users')`)
3. Localizar el endpoint correspondiente (ej: `pages/api/users.js`)
4. Rastrear los servicios backend invocados (ej: `backend/supabase/userService.js`)
5. Identificar repositorios o acceso a datos (ej: consultas SQL, llamadas a Supabase)

**Herramientas:**
- `grep_search` para encontrar importaciones
- `semantic_search` para patrones de uso
- `read_file` para analizar dependencias

**Ejemplo de Documentación del Flujo:**
```
Vista: pages/dashboard/index.jsx
  ↓ llama a
API: pages/api/dashboard/stats.js
  ↓ usa
Servicio: backend/supabase/dashboardService.js
  ↓ consulta
Repositorio: backend/supabase/repositories/statsRepository.js
  ↓ accede a
Base de datos: Supabase (tabla: user_statistics)
```

### 2. Evaluación de Organización y Distribución

**Objetivo:** Identificar problemas estructurales y carpetas sin propósito claro.

**Criterios de evaluación:**
- ✅ Separación clara de responsabilidades (UI / Business Logic / Data Access)
- ✅ Nombres de carpetas y archivos autodescriptivos
- ✅ Lógica de negocio separada de la UI
- ✅ No hay código duplicado entre capas
- ❌ Carpetas con nombres vagos (ej: "utils", "helpers" sin contexto)
- ❌ Mezcla de responsabilidades (UI con lógica de negocio)
- ❌ Archivos muy grandes (>350 líneas)

**Preguntas a responder:**
- ¿Qué hace exactamente la carpeta X?
- ¿Este código debería estar aquí o en otra capa?
- ¿Hay duplicación de lógica?
- ¿Los nombres reflejan la responsabilidad real?

**Salida esperada:**
```markdown
## Problemas identificados:
1. Carpeta `backend/cache/` - propósito poco claro, mezcla Redis y node-cache
2. Archivo `pages/dashboard/index.jsx` - 450 líneas, requiere modularización
3. Lógica de validación duplicada en 3 archivos diferentes

## Propuesta de reorganización:
- Consolidar cache en `backend/infrastructure/cache/`
- Extraer componentes de dashboard a subcarpeta `components/`
- Crear `lib/validation/dashboardValidation.js` centralizado
```

### 3. Análisis de Seguridad

**Objetivo:** Verificar que el flujo completo esté protegido adecuadamente.

**Checklist de seguridad:**

**En Frontend:**
- [ ] No se exponen credenciales o tokens en el código cliente
- [ ] Inputs del usuario son validados antes de enviar
- [ ] No hay lógica de negocio crítica ejecutable en cliente

**En Endpoints (API):**
- [ ] Autenticación verificada al inicio de cada endpoint
- [ ] Autorización: usuario tiene permisos para la acción
- [ ] Validación de inputs (tipo, formato, rango)
- [ ] Sanitización de datos antes de procesarlos
- [ ] Rate limiting implementado
- [ ] Headers de seguridad configurados (CORS, CSP)

**En Backend/Servicios:**
- [ ] Queries parametrizadas (sin interpolación directa)
- [ ] No hay SQL injection posible
- [ ] Errores no exponen información sensible
- [ ] Logs no registran datos sensibles (passwords, tokens)

**En Base de Datos:**
- [ ] Row Level Security (RLS) configurado si aplica
- [ ] Usuario de DB tiene permisos mínimos necesarios
- [ ] No hay acceso directo desde frontend

**Salida esperada:**
```markdown
## Hallazgos de seguridad:

### Crítico:
- Endpoint `/api/users` no valida autenticación
- Query concatena input del usuario directamente (SQL injection)

### Alto:
- No hay rate limiting en `/api/dashboard/stats`
- Errores exponen stack traces en producción

### Medio:
- Falta validación de tipo en parámetro `userId`

### Acción requerida:
BLOQUEO: Remediar hallazgos críticos antes de continuar.
```

### 4. Revisión de Escalabilidad y Mantenibilidad

**Objetivo:** Asegurar que el código pueda crecer sin volverse inmanejable.

**Criterios:**
- **Acoplamiento:** ¿Los módulos están fuertemente acoplados?
- **Cohesión:** ¿Cada archivo/función tiene una responsabilidad clara?
- **Consistencia:** ¿Se siguen los mismos patrones que en el resto del proyecto?
- **Testabilidad:** ¿Es fácil escribir tests para este código?
- **Legibilidad:** ¿Los nombres son claros sin necesidad de comentarios?

**Indicadores de problemas:**
- Imports circulares
- Funciones con más de 5 parámetros
- Archivos con más de 350 líneas
- Lógica duplicada en múltiples lugares
- Nombres genéricos (`handler`, `doStuff`, `temp`)

**Salida esperada:**
```markdown
## Problemas de escalabilidad:

1. **Acoplamiento fuerte:**
   - `dashboardService.js` depende directamente de 8 módulos diferentes
   - Cambio en un módulo requiere cambios en cascada

2. **Inconsistencia de patrones:**
   - Algunos endpoints usan async/await, otros usan .then()
   - Validación de inputs dispersa (no centralizada)

3. **Pobre testabilidad:**
   - Lógica mezclada con efectos secundarios
   - No hay interfaces claras para mocking

## Recomendaciones:
- Aplicar Dependency Injection en servicios
- Crear capa de validación centralizada
- Extraer lógica de negocio a funciones puras
```

### 5. Planificación de Reorganización

**Objetivo:** Si se detectan problemas estructurales, planificar la redistribución SIN romper nada.

**Proceso obligatorio:**

#### Paso 1: Análisis de Puntos de Importación
**CRÍTICO:** Antes de mover cualquier archivo o función, identificar TODOS los lugares donde se importa.

```bash
# Ejemplo: buscar todas las importaciones de userService
grep -r "import.*userService" .
grep -r "require.*userService" .
```

**Herramientas:**
- `grep_search` con patrón de importación
- `vscode_listCodeUsages` para análisis de referencias
- `semantic_search` para usos indirectos

**Salida esperada:**
```markdown
## Análisis de importaciones para `userService.js`:

### Archivos que lo importan (7 total):
1. pages/api/users/[id].js - línea 3
2. pages/api/auth/register.js - línea 5
3. backend/scripts/migrate-users.js - línea 12
4. pages/dashboard/users.jsx - línea 8 (⚠️ NO DEBERÍA: UI importando servicio backend)
5. ...

### Acción requerida:
- Actualizar 7 archivos con nueva ruta
- Refactorizar #4: crear endpoint API intermedio
```

#### Paso 2: Documentar Nueva Estructura

**Estructura actual vs. propuesta:**
```
Actual:
backend/
  ├── supabase/
  │   ├── userService.js       # mezcla servicios y repos
  │   └── productService.js
  └── cache/
      └── index.js             # ¿qué tipo de cache?

Propuesta:
backend/
  ├── services/                # Lógica de negocio pura
  │   ├── userService.js
  │   └── productService.js
  ├── repositories/            # Acceso a datos
  │   ├── userRepository.js
  │   └── productRepository.js
  └── infrastructure/          # Infraestructura técnica
      └── cache/
          ├── redisCache.js
          └── nodeCache.js
```

**Rationale:**
- Separa responsabilidades por capas (service/repository/infrastructure)
- Nombres claros y autodescriptivos
- Facilita testing (mock de repositorios)
- Sigue patrón estándar de arquitectura en capas

#### Paso 3: Plan de Migración Incremental

**Principio:** No romper nada durante el proceso.

**Estrategia:**
1. Crear nuevos archivos en la estructura propuesta
2. Copiar código (no mover todavía)
3. Actualizar imports UNO POR UNO
4. Verificar tests después de cada cambio
5. Solo cuando todo funcione, eliminar archivos antiguos

**Ejemplo de plan:**
```markdown
## Sprint de reorganización:

### Fase 1: Preparación (sin breaking changes)
- [ ] Crear carpeta `backend/services/`
- [ ] Crear carpeta `backend/repositories/`
- [ ] Copiar `userService.js` → `backend/services/userService.js`
- [ ] Extraer lógica de datos → `backend/repositories/userRepository.js`

### Fase 2: Migración gradual
- [ ] Actualizar `pages/api/users/[id].js` para usar nueva ruta
- [ ] Ejecutar tests
- [ ] Actualizar `pages/api/auth/register.js`
- [ ] Ejecutar tests
- [ ] ... (uno por uno)

### Fase 3: Limpieza
- [ ] Verificar que todos los tests pasen
- [ ] Eliminar archivos antiguos
- [ ] Actualizar documentación

### Fase 4: Validación
- [ ] Build exitoso
- [ ] Tests E2E pasando
- [ ] Revisión manual de funcionalidad crítica
```

#### Paso 4: Solicitar Aprobación del Usuario

**IMPORTANTE:** No ejecutar la redistribución sin confirmación explícita.

**Template de aprobación:**
```markdown
## Propuesta de Reorganización

He analizado el flujo completo y detecté los siguientes problemas:
- [lista de problemas]

Propongo la siguiente reorganización:
- [estructura propuesta con rationale]

Plan de migración:
- [pasos específicos]

Archivos afectados: X archivos requieren actualización de imports.

¿Deseas que proceda con esta reorganización? (Sí/No)
Si apruebas, ejecutaré el plan en fases incrementales con validación continua.
```

### 6. Implementación con Evidencia

**Objetivo:** Ejecutar cambios de forma controlada con verificación continua.

**Proceso:**
1. **Implementar en lotes pequeños:**
   - No más de 5 archivos por commit
   - Un cambio lógico a la vez
   
2. **Actualizar imports:**
   - Usar búsqueda y reemplazo cuidadosamente
   - Verificar con linting (`eslint`, `tsc`)
   
3. **Verificar tests:**
   - Ejecutar tests después de cada lote
   - Si fallan, revertir y ajustar
   
4. **Validar no hay breaking changes:**
   - Build exitoso
   - Tests E2E pasando
   - Smoke tests en funcionalidad crítica

**Evidencia requerida:**
```markdown
## Evidencia de cierre:

### Cambios realizados:
- Reorganizados 12 archivos
- Actualizados 23 imports
- Creadas 3 nuevas carpetas con propósito claro

### Validaciones:
✅ Build: exitoso
✅ Tests unitarios: 45/45 passing
✅ Tests E2E: 12/12 passing
✅ Linting: sin errores
✅ TypeScript: sin errores de tipo

### Mejoras logradas:
- Separación clara de capas (service/repository/infrastructure)
- Eliminadas 3 carpetas con propósito poco claro
- Reducido acoplamiento en 40%
- Tests más fáciles de escribir

### Archivos de evidencia:
- build-output.txt
- test-results.json
- [screenshots si aplica]
```

## Activación Contextual

Este análisis **solo se ejecuta cuando el usuario trabaja en vistas o features que involucran múltiples capas**.

**No se ejecuta en:**
- Cambios exclusivos de backend sin UI
- Ajustes de configuración
- Correcciones de typos o documentación
- Tareas que no requieren análisis arquitectónico

**Se ejecuta en:**
- Nuevas vistas o componentes UI con llamadas a API
- Refactorizaciones de flujos completos
- Implementación de features con frontend + backend
- Reorganización estructural del código

## Checklist de Ejecución

Cuando apliques este análisis, verifica:

- [ ] Flujo completo mapeado desde UI hasta DB
- [ ] Identificadas carpetas/archivos con propósito poco claro
- [ ] Evaluada la separación de responsabilidades
- [ ] Análisis de seguridad completado (crítico → bajo)
- [ ] Bloqueados hallazgos críticos/altos si existen
- [ ] Si se requiere reorganización:
  - [ ] Analizados TODOS los puntos de importación
  - [ ] Documentada estructura propuesta con rationale
  - [ ] Creado plan de migración incremental
  - [ ] Solicitada aprobación del usuario
- [ ] Implementación incremental con tests
- [ ] Evidencia de cierre documentada

## Ejemplo Completo

Ver: [Documentación de ejemplo en docs/examples/end-to-end-flow-example.md]

## Referencias

- Configuración del agente: `.github/agents/AgentePRO.agent.md`
- Skill de ingeniería: `.github/skills/pro-software-engineering-core/SKILL.md`
- Patrón CSS: `docs/frontend/css-architecture-pattern.md`
