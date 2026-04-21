# Skill: Task Completion Validator

## Propósito

Cuando un equipo miembro dice **"Terminé TAREA-X"**, esta skill ejecuta un análisis **exhaustivo y autónomo** del código entregado para:

1. ✅ Verificar que se completó el checklist de la tarea
2. ✅ Validar arquitectura (capas, imports, separación)
3. ✅ Validar convenciones (nombres, formatos, idioma)
4. ✅ Validar tamaños de archivos contra límites obligatorios
5. ✅ Validar SOLID principles
6. ✅ Detectar código muerto o deprecated
7. ✅ Confirmar documentación

**Salida:** APROBADO ✅ o RECHAZADO ❌ con lista exacta de qué falta.

---

## Checklist de Validación por Tarea

### TAREA-01: Cimentación (Days 1-2)

Compañero 1 started. Cuando diga "TAREA-01 terminada", valida:

#### Checklist
- [ ] Supabase client centralizado en `backend/supabase/config/client.js`
  - Validar: archivo existe, exporta singleton, zero duplication en `pages/api/`
  - Comando: `grep -r "createClient" pages/api/ | wc -l` → debe ser 0
- [ ] Archivo `.env.example` actualizado como contrato global
  - Validar: contiene todas las variables de `.env.docker`, `.env.production`, etc.
  - PROHIBIDO: variables nuevas fuera de `.env.example`
- [ ] Inventario de `src/shared/data/` completo
  - Validar: existe `.github/docs/src-shared-data-inventory.md`
  - Debe listar: cada módulo, su propósito, clasificación (adapter/migrate-to-viewmodel/migrate-to-service/obsolete), destino
- [ ] Plan de migración de `src/shared/data/`
  - Validar: archivo `.github/docs/src-shared-data-migration-plan.md` con pseudocódigo o diagrama
- [ ] Docker consolidation roadmap definido
  - Validar: archivo `.github/docs/docker-consolidation-roadmap.md` con opciones (sin forcing changes)
- [ ] README base creado para carpetas tocadas
  - Validar: `backend/README.md`, `src/shared/README.md` existan con propósito, estructura, límites

#### Validaciones Arquitectónicas
```
grep -r "from('tabla')" backend/supabase/ | grep -v repositories/ 
  → debe retornar 0 resultados (Supabase queries solo en repositories)

grep -r "\.env" pages/api/ 
  → debe retornar solo imports de process.env, no direct usage

ls -la backend/supabase/config/client.js 
  → debe existir un único archivo exporting createClient
```

#### Validaciones de Convencion
- `.env.example` variables: `UPPER_SNAKE_CASE` ✅
- Comentarios técnicos en código: Spanish ✅
- Timestamps en archivos nuevos: ISO-8601 ✅
- Archivos backend creados: `kebab-case.js` or `.js`

---

### TAREA-02: Features Completadas (Days 3-4)

Compañero 2 started. Cuando diga "TAREA-02 terminada", valida:

#### Checklist
- [ ] Todas las features tienen capas del MVVM completas
  - Validar: `src/features/<name>/` contiene `domain/`, `application/`, `infrastructure/`, `view/`, `viewmodel/`
  - Por cada feature: existencia de carpetas, no están vacías
- [ ] `src/shared/data/` módulos absorbidos en features
  - Validar: cada módulo está encapsulado en un hook viewmodel o feature service (NOT imported by view directly)
  - Comando: `grep -r "from.*src/shared/data" src/features/*/view/` → debe ser 0
- [ ] Schemas normalizados
  - Validar: no hay `.schema.js` legacy duplicados o contradictorios
  - Archivos schema deben estar en `domain/` de su feature
- [ ] README actualizado por feature tocada
  - Validar: cada feature con cambios tiene `src/features/<name>/README.md` documentando propósito, capas, límites, deuda
- [ ] Tamaños de archivos dentro de límites
  - Validar: ningún archivo supera su límite máximo (API: 40, entities: 120, use-cases: 120, repos: 150, hooks: 120, components: 150, pages: 180)
  - Si algo supera: debe estar modularizado (responsbilidades separadas)
- [ ] SOLID compliance validado
  - Ejecutar skill: `solid-principles-checker` en al menos 3 features críticas

#### Validaciones Arquitectónicas
```
find src/features -type d -name "domain" -o -name "application" -o -name "infrastructure" 
  → cada feature debe tener al menos estos 3

grep -r "\.from('tabla')" src/features/*/view/ 
  → debe retornar 0 (no Supabase en views)

grep -r "\.from('tabla')" src/features/*/viewmodel/ 
  → debe retornar 0 (no Supabase en viewmodels, solo llaman a /api/)
```

#### Validaciones de Convención
- Nombres de archivos: `camelCase` (hooks), `PascalCase` (componentes), `kebab-case` (servicios/repositories)
- Funciones/variables: `camelCase`
- Use-cases: `kebab-case.use-case.js`
- Repositorios: `kebab-case.repository.js`
- Entidades: `PascalCase.js`

---

### TAREA-03: Refactorización Final (Days 5-6)

Compañero 3 started. Cuando diga "TAREA-03 terminada", valida:

#### Checklist
- [ ] API routes refactorizadas a thin controllers
  - Validar: ningún `pages/api/` supera 40 líneas reales
  - Validar: no hay queries directas `.from('')` en routes (delegado a repositories)
  - Validar: no hay transformaciones de datos en routes (delegado a use-cases)
- [ ] Código muerto eliminado
  - Validar: no existen archivos `*.backup`, `*.deprecated`, `*.old`, `*.bak`
  - Validar: no hay imports a archivos no-existentes
  - Validar: cero dead-code detectado (usar `dead-code-detector` skill)
- [ ] Documentación consolidada
  - Validar: legacy docs inventariado en `.github/docs/legacy-docs-audit.md`
  - Validar: docs obsoletas eliminadas o archivadas
  - Validar: READMEs consolidados para carpetas estratégicas (`pages/`, `backend/`, `src/features/`)
- [ ] Validación final SOLID
  - Ejecutar skill: `solid-principles-checker` en todas las features + API routes
  - Debe retornar: 0 critical violations

#### Validaciones Arquitectónicas
```
find pages/api -name "*.js" -exec wc -l {} \; 
  → ninguno debe superar 40 líneas reales (sin comentarios/blanks)

grep -r "\.from('tabla')" pages/api/ 
  → debe retornar 0 (queries solo en repositories)

find . -name "*.backup" -o -name "*.deprecated" -o -name "*.old" -o -name "*.bak" 
  → debe retornar 0 resultados
```

#### Validaciones de Convención
- Nuevos archivos API: inglés, `camelCase.js`
- Nuevas entidades/services: inglés, convenciones aplicadas

---

### TAREA-SEC-01: Remediación Crítica de Dependencias (14 vulnerabilidades)

Cuando se diga "TAREA-SEC-01 terminada", valida:

#### Checklist
- [ ] Baseline de vulnerabilidades guardado con timestamp UTC
  - Validar: existe archivo con output de `npm audit --json` antes del fix
  - Comando: `ls artifacts/security-baseline-*.json`
- [ ] V-DEP-01 a V-DEP-13 cerradas (13 dependencias)
  - Validar: `npm audit --json` no muestra estos GHSAs
  - Comando: `npm audit --json | grep -E "GHSA-vqx2-fgx2-5wq9|GHSA-5rq4-664w-9x2c|..."`
- [ ] V-SEC-01 cerrada (archivos .env reales eliminados)
  - Validar: 0 archivos `.env` reales en workspace
  - Comando: `Get-ChildItem -Filter ".env*" -File -Recurse | Where-Object { $_.Name -notmatch "example|docker" } | Measure-Object`
  - Validar: `.gitignore` incluye `.env`, `.env.local`, etc.
  - Comando: `grep -E "^\.env$|^\.env\.local$" .gitignore`
- [ ] README.md documenta cómo crear .env.local desde .env.example
  - Validar: README.md contiene instrucciones de setup de variables de entorno
- [ ] Overrides/resoluciones definidos para prevenir reintroducción
  - Validar: `package.json` contiene sección `overrides` o `resolutions`
- [ ] Build exitoso sin errores críticos
  - Comando: `npm run build`
  - Debe completar sin errores
- [ ] Tests sin regresión
  - Comando: `npm test` o subset crítico
  - 0 fallas atribuibles a upgrades de dependencias
- [ ] Login con Clerk operativo
  - Smoke test: navegar a `/login` y autenticarse
- [ ] Evidencia de cierre por cada ID (14/14)
  - Validar: existe matriz con ID → versión final → comando de verificación

#### Validaciones de Seguridad
```powershell
# Vulnerabilidades críticas/high deben estar cerradas
npm audit --json | ConvertFrom-Json | Select-Object -ExpandProperty metadata | Select-Object -ExpandProperty vulnerabilities | Where-Object { $_.severity -eq "critical" -or $_.severity -eq "high" }
  → debe retornar 0 resultados del bloque A (V-DEP-01..13)

# Archivos .env reales no deben existir
Get-ChildItem -Filter ".env*" -File -Recurse | Where-Object { $_.Name -notmatch "example|docker" }
  → debe retornar 0 archivos

# .gitignore debe proteger .env
grep "^\.env$" .gitignore
  → debe retornar al menos 1 coincidencia
```

#### Validaciones Funcionales
- Login con Clerk: operativo
- Navegación privada/pública: sin errores
- Build: exitoso
- Tests críticos: sin regresión

---

### TAREA-SEC-02: Remediación Alta/Moderada + Infraestructura (16 vulnerabilidades)

Cuando se diga "TAREA-SEC-02 terminada", valida:

#### Checklist
- [ ] Baseline del bloque B guardado
  - Validar: matriz inicial con advisories y paquetes por ID
- [ ] V-DEP-14 a V-DEP-24, V-DEP-30, V-DEP-31 cerradas (13 dependencias)
  - Comando: `npm audit --json | grep -E "GHSA-3ppc-4f35-3m26|GHSA-7r86-cg39-jmmj|..."`
- [ ] V-SEC-04 cerrada (logging sanitizado)
  - Validar: existe `lib/logger.js` con función `sanitize()`
  - Comando: `ls lib/logger.js && grep "sanitize" lib/logger.js`
  - Validar: sin console.log con datos sensibles
  - Comando: `grep -r "console.log.*password\|console.log.*token" src/ backend/`
  - Debe retornar 0 coincidencias
- [ ] V-SEC-06 cerrada (Docker hardening)
  - Validar: Dockerfile contiene HEALTHCHECK
  - Comando: `grep "HEALTHCHECK" Dockerfile`
  - Validar: Dockerfile usa USER nextjs
  - Comando: `grep "USER nextjs" Dockerfile`
  - Validar: docker-compose.yml tiene capabilities reducidas
  - Comando: `grep -A5 "cap_drop" docker-compose.yml`
- [ ] V-SEC-07 cerrada (validación de input)
  - Validar: Zod instalado
  - Comando: `npm list zod`
  - Validar: esquemas de validación creados
  - Comando: `ls lib/validation/schemas.js`
  - Validar: al menos 5 endpoints usan validación
  - Comando: `grep -r "schema.parse" pages/api/ | wc -l`
  - Debe retornar >= 5
- [ ] Lockfile regenerado sin residuos inseguros
  - Validar: `package-lock.json` actualizado
- [ ] Build completa exitosa
  - Comando: `npm run build`
- [ ] Scripts de desarrollo operativos
  - Comando: `npm run dev` arranca sin errores
- [ ] Evidencia de cierre por cada ID (16/16)

#### Validaciones de Seguridad
```powershell
# High/moderate/low del bloque B cerradas
npm audit --json | ConvertFrom-Json | Select-Object -ExpandProperty metadata | Select-Object -ExpandProperty vulnerabilities | Where-Object { $_.severity -in @("high","moderate","low") }
  → filtrar solo IDs del bloque B, deben estar cerrados

# Logger centralizado existe
Test-Path lib/logger.js
  → debe retornar True

# Docker HEALTHCHECK existe
Select-String "HEALTHCHECK" Dockerfile
  → debe retornar al menos 1 coincidencia

# Validación de input implementada
npm list zod && Test-Path lib/validation/schemas.js
  → ambos deben retornar True
```

#### Validaciones Funcionales
- Build: estable
- Dev server: arranca correctamente
- Navegación base: sin errores
- Tests: sin regresión

---

### TAREA-SEC-03: Hardening API + Configuración Web (15 vulnerabilidades)

Cuando se diga "TAREA-SEC-03 terminada", valida:

#### Checklist
- [ ] V-DEP-25 a V-DEP-29 cerradas (5 advisories de next/yaml)
  - Comando: `npm audit --json | grep -E "GHSA-ggv3-7p47-pfv8|GHSA-3x4c-7xq6-9pq8|..."`
- [ ] V-ARC-01 cerrada (error.stack eliminado)
  - Comando: `grep -r "error.stack" src/features/legacy-api/infrastructure/repositories/pages-api/`
  - En archivos intervenidos: 0 coincidencias en responses
- [ ] V-ARC-02 cerrada (createClient encapsulado)
  - Comando: `grep -r "createClient" src/features/legacy-api/infrastructure/repositories/pages-api/`
  - En archivos intervenidos: 0 coincidencias fuera de imports centralizados
- [ ] V-ARC-03 cerrada (SUPABASE_SERVICE_ROLE_KEY encapsulado)
  - Validar: uso solo en `backend/supabase/config/` y repositories
- [ ] V-ARC-04 cerrada (.from( delegado a repositories)
  - Comando: `grep -r "\.from(" pages/api/`
  - Archivos intervenidos: 0 coincidencias
- [ ] V-ARC-05 cerrada (debug endpoints blindados)
  - Validar: endpoints debug bloqueados en producción
  - Validar: auth requerida en desarrollo
- [ ] V-ARC-06 cerrada (CORS sin wildcard)
  - Comando: `grep -r "Access-Control-Allow-Origin.*\*" src/features/legacy-api/infrastructure/repositories/pages-api/images/`
  - Debe retornar 0 coincidencias o estar condicionado por entorno
- [ ] V-ARC-07 cerrada (auth deny-by-default en proxy.ts)
  - Validar: rutas sensibles requieren autenticación explícita
- [ ] V-SEC-02 cerrada (CSP global implementada)
  - Comando: `grep -i "Content-Security-Policy" next.config.js`
  - Debe retornar al menos 1 coincidencia
  - Validar en navegador: headers incluyen CSP
- [ ] V-SEC-03 cerrada (rate limiting implementado)
  - Validar: `express-rate-limit` instalado
  - Comando: `npm list express-rate-limit`
  - Validar: al menos 4 endpoints críticos protegidos
  - Comando: `grep -r "Limiter\|rateLimit" pages/api/ | wc -l`
  - Debe retornar >= 4
  - Validar: responde con 429 cuando se excede límite
- [ ] V-SEC-05 cerrada (eval() eliminado)
  - Comando: `grep -r "eval(" docs/`
  - Debe retornar 0 coincidencias
- [ ] Validación de input en endpoints críticos
  - Al menos 5 endpoints validan parámetros antes de procesar
- [ ] CRUD smoke tests sin degradación
  - Usuarios: CRUD operativo
  - Tiendas: CRUD operativo
  - Productos: CRUD operativo
  - Organizaciones/plazoletas: CRUD operativo
- [ ] Evidencia de cierre por cada ID (15/15)

#### Validaciones de Seguridad
```powershell
# error.stack no debe aparecer en responses (archivos intervenidos)
grep -r "error\.stack" src/features/legacy-api/ | grep -v "console\." | wc -l
  → en archivos intervenidos debe ser 0

# createClient no debe aparecer en handlers (archivos intervenidos)
grep -r "createClient" pages/api/ | grep -v "import" | wc -l
  → en archivos intervenidos debe ser 0

# .from( no debe aparecer en handlers (archivos intervenidos)
grep -r "\.from(" pages/api/ | wc -l
  → en archivos intervenidos debe ser 0

# CSP debe estar configurada
grep -i "Content-Security-Policy" next.config.js
  → debe retornar al menos 1 coincidencia

# Rate limiting debe estar instalado
npm list express-rate-limit
  → debe mostrar versión instalada

# eval() no debe existir en docs
grep -r "eval(" docs/ | wc -l
  → debe retornar 0
```

#### Validaciones Funcionales
- CRUD usuarios: operativo
- CRUD tiendas: operativo
- CRUD productos: operativo
- CRUD organizaciones/plazoletas: operativo
- CSP activa en headers
- Rate limiting responde con 429

---

## Protocolo de Ejecución

### Paso 1: Recibir Notificación
Usuario dice: **"Terminé TAREA-01"** (o TAREA-02, o TAREA-03)

### Paso 2: Ejecutar Validaciones Automáticas

Antes de evaluar checklist final, correr escaneo técnico complementario (si están instaladas):

- `npm run arch:scan:phase1` -> dependency-cruiser + knip
- `npm run arch:scan:phase2` -> phase1 + madge (ciclos)
- `npm run arch:scan:phase3` -> phase2 + jscpd + semgrep

Selección obligatoria por tarea:

- TAREA-01: mínimo `arch:scan:phase1`
- TAREA-02: mínimo `arch:scan:phase2`
- TAREA-03: obligatorio `arch:scan:phase3`

Si alguna no está instalada, registrar `SKIPPED` con motivo y reemplazar por revisión manual equivalente.

Regla para Semgrep:

- El script `arch:semgrep` usa `scripts/qa/run-semgrep.mjs`
- Intenta Semgrep local primero
- Si no está disponible, usa Docker `semgrep/semgrep`
- Si Docker tampoco está disponible, registrar `SKIPPED` en seguridad y bloquear cierre automático hasta revisión manual

```javascript
// Pseudocódigo del flujo
const result = await validateTaskCompletion(taskNumber);

result = {
  task: "TAREA-01",
  status: "PASSED" | "FAILED",
  checklist: {
    item1: { status: passed/failed, reason, fix },
    item2: { status: passed/failed, reason, fix },
    ...
  },
  architecture: {
    supabaseAccess: { status, violations: [...] },
    layerSeparation: { status, violations: [...] },
    dependencyCycles: { status, violations: [...] },
    namingConventions: { status, violations: [...] },
    fileSizes: { status, violations: [...] },
    solid: { violations: [...] },
  },
  deadCode: {
    foundFiles: [...],
    unreachableImports: [...],
    knipFindings: [...],
  },
  quality: {
    duplication: { status, findings: [...] },
    security: { status, findings: [...] },
  },
  documentation: {
    readmesCreated: [...],
    legacyDocsCleaned: boolean,
  },
  recommendations: ["fix 1", "fix 2", ...],
};
```

### Paso 3: Generar Reporte
**Si PASSED:**
```
✅ TAREA-01 APROBADA

Checklist: 6/6 items completados
Arquitectura: 0 violaciones
Código muerto: 0 archivos
Documentación: Completa

Status: LISTO PARA MERGE
Siguiente: Inicia TAREA-02
```

**Si FAILED:**
```
❌ TAREA-01 RECHAZADA

Checklist: 4/6 items completados
Falta:
  - [ ] Inventario src/shared/data (archivo .github/docs/src-shared-data-inventory.md no existe)
  - [ ] Plan de migracion (archivo .github/docs/src-shared-data-migration-plan.md no existe)

Arquitectura: 3 violaciones
  1. grep "from('tabla')" en backend/supabase/services/ retorna 2 resultados
  2. pages/api/products/detail.js contiene query directa a Supabase
  3. .env.example falta variable EPAYCO_PUBLIC_KEY

Código muerto: 1 archivo
  - backend/supabase/deprecated-migration-script.js

Documentación: Incompleta
  - Falta backend/README.md
  - Falta src/shared/README.md

Recomendaciones:
  1. Ejecuta: grep -r "from('tabla')" backend/supabase/services/ → elimina queries fuera de repositories
  2. Mueve query en pages/api/products/detail.js a src/features/products/infrastructure/repositories/
  3. Agrega EPAYCO_PUBLIC_KEY a .env.example
  4. Elimina backup/deprecated files
  5. Crea README en backend/ y src/shared/
  6. Recorre la skill dead-code-detector para limpiar más

Status: NO LISTO PARA MERGE
Retry después de fixes
```

### Paso 4: Bloquear o Permitir
- **PASSED:** Dar vía libre para merge a main
- **FAILED:** Bloquear merge, proporcionar correcciones exactas

---

## Activación

**Cuándo usarla:**
- Usuario escribe: "Terminé TAREA-01" / "TAREA-02 completada" / "TAREA-03 hecha"
- Agente `refactorizacion-arquitectura` la invocan automáticamente
- O usuario invoca manualmente: `@skill task-completion-validator TAREA-02`

**Requisito previo:**
- Acceso a las skills del agente (`solid-principles-checker`, `dead-code-detector`, `task-completion-validator`)

---

## Integración con Agente

Agregado a `refactorizacion-arquitectura.agent.md` sección "Habilidades (Skills)":

```yaml
### Skills de Validación
- **task-completion-validator**: Análisis exhaustivo de tarea terminada (checklist → reporte APROBADO/RECHAZADO)
```

---

## Checklist Implementación

- ✅ Skill creada con protocolo de validación
- ✅ Checklists detallados por tarea (TAREA-01, TAREA-02, TAREA-03)
- ✅ Validaciones arquitectónicas documentadas (grep commands, etc.)
- ✅ Validaciones de convención definidas
- ✅ Protocolo de ejecución (5 pasos)
- ✅ Template de reporte (PASSED/FAILED)
- ✅ Integración con agente principal
