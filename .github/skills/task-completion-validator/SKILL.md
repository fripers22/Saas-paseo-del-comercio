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
