# TAREA-03: Reporte Completo de Completitud

**Fecha:** 2026-04-19  
**Rama:** `refactor/tarea-03-api-cierre`  
**Estado:** 10/12 actividades (83%) - ❌ RECHAZADO  
**Tiempo para completar:** 3-4 horas mínimo

---

## RESUMEN EJECUTIVO

### ¿Qué se completó? ✅

**Actividades 1-11 (10/12)** - Todas las refactorizaciones arquitectónicas:
- ✅ Usuarios API convertidos a thin controllers (25 líneas promedio)
- ✅ Search API refactorizado (21 líneas)
- ✅ Tiendas, products, organizaciones, plazoletas APIs limpios
- ✅ 6 rutas raíz consolidadas con READMEs
- ✅ 0 archivos legacy (.backup, .deprecated, etc.)
- ✅ 0 error.stack en respuestas
- ✅ 0 createClient fuera de config
- ✅ 0 violaciones dependency-cruiser
- ✅ 0 dependencias circulares

### ¿Qué falta? ❌

**Actividad 12** - Validación final incompleta:

🔴 **BLOQUEANTE 1: Semgrep no ejecutado**
- **Problema:** Herramienta de seguridad SKIPPED (Docker no disponible)
- **Impacto:** Validación de seguridad pendiente
- **Tiempo:** 30 minutos
- **Acción:** Instalar semgrep local

🔴 **BLOQUEANTE 2: 57 archivos sin uso detectados**
- **Problema:** knip detectó archivos que no se importan
- **Impacto:** Código muerto sin decisión
- **Tiempo:** 2-4 horas
- **Acción:** Verificar y eliminar/archivar

🟡 **OPCIONAL: 61 clones de código**
- **Problema:** jscpd detectó duplicación
- **Impacto:** Mantenibilidad reducida
- **Tiempo:** 4-6 horas
- **Acción:** Consolidar patrones repetidos

---

## ANÁLISIS DETALLADO

### Resultados del Escaneo (arch:scan:phase3)

#### ✅ dependency-cruiser: PASS
- 977 módulos analizados
- 1011 dependencias
- 0 violaciones

#### ⚠️ knip: PASS con hallazgos
- **57 archivos sin uso:**
  - 5 componentes: ImageLoader.jsx, ProtectedRoute.jsx, FilterSidebar.jsx, ProductGrid.jsx, StoresCarousel.jsx
  - 52 scripts en scripts/cache/, scripts/diagnostics/, scripts/qa/, scripts/storage/
- **10 dependencias no usadas:**
  - form-data, pg, react-icons, react-router-dom
  - chrome-launcher, cross-env, jscpd, lighthouse, madge, nodemon
- **104 exports duplicados**

#### ✅ madge: PASS
- 1006 archivos procesados
- 0 dependencias circulares

#### ⚠️ jscpd: PASS con hallazgos
- **61 clones detectados**
- Duplicación: 1.52% líneas, 1.88% tokens
- Clones críticos en:
  - backend/supabase/services/organizacion/organizacion.service.js (16 líneas duplicadas internamente)
  - Product.model.js y Store.model.js (18 líneas compartidas)
  - Handlers API: horarios, imagenes, etiquetas (14 líneas patrón repetido)
  - Legacy API: aceptar/rechazar members (47 líneas casi idénticas)

#### ❌ semgrep: SKIPPED - BLOQUEANTE
```
[SEMGRP] Semgrep local no disponible. Intentando via Docker...
[SEMGRP] SKIPPED: Docker no disponible. Ejecutar revision manual de seguridad.
```

---

## PLAN DE ACCIÓN

### FASE 1: RESOLVER BLOQUEANTES (CRÍTICO - 3 horas)

#### Paso 1: Instalar y ejecutar semgrep (30 min)

```powershell
# Verificar Python
python --version

# Instalar semgrep
pip install semgrep

# Verificar instalación
semgrep --version

# Ejecutar escaneo completo
npm run arch:scan:phase3
```

**Alternativa si pip falla:**
```powershell
# Usar Docker
docker run --rm -v ${PWD}:/src semgrep/semgrep semgrep --config .github/agent-tooling/config/semgrep.yml /src
```

**Criterio de éxito:**
- ✅ semgrep ejecutado sin errores
- ✅ 0 hallazgos CRITICAL

---

#### Paso 2: Analizar archivos sin uso (60 min)

**Script de verificación automatizado:**

```powershell
# Lista de archivos reportados por knip
$unusedFiles = @(
  "components/ImageLoader.jsx",
  "components/ProtectedRoute.jsx",
  "components/Filtros/FilterSidebar.jsx",
  "components/Filtros/ProductGrid.jsx",
  "components/Filtros/StoresCarousel.jsx",
  "logger.config.js",
  "public/clean-cache.js"
)

# Verificar cada archivo
$report = @()
foreach ($file in $unusedFiles) {
  if (Test-Path $file) {
    $filename = Split-Path $file -Leaf
    $basename = [System.IO.Path]::GetFileNameWithoutExtension($filename)
    
    # Buscar referencias
    $refs = grep -r $basename pages/ src/ components/ --include="*.js" --include="*.jsx" 2>$null
    $count = if ($refs) { ($refs | Measure-Object -Line).Count } else { 0 }
    
    $report += [PSCustomObject]@{
      File = $file
      References = $count
      Decision = if ($count -eq 0) { "ELIMINAR" } else { "REVISAR" }
    }
  }
}

$report | Format-Table -AutoSize
```

**Criterio de decisión:**
- **0 referencias** → ELIMINAR
- **Comentarios solamente** → ELIMINAR
- **Referencias reales** → CONSERVAR (false positive)
- **Dudas** → ARCHIVAR en docs/archived/

---

#### Paso 3: Ejecutar decisiones (60-90 min)

```powershell
# Eliminar archivos sin uso confirmados
Remove-Item "components/ImageLoader.jsx"
Remove-Item "components/ProtectedRoute.jsx"
Remove-Item "components/Filtros/FilterSidebar.jsx"
Remove-Item "components/Filtros/ProductGrid.jsx"
Remove-Item "components/Filtros/StoresCarousel.jsx"
Remove-Item "logger.config.js"
Remove-Item "public/clean-cache.js"

# Archivar scripts históricos (si aplica)
$archiveDir = "docs/archived/scripts"
New-Item -ItemType Directory -Force -Path $archiveDir
Move-Item "scripts/diagnostics/*" $archiveDir
Move-Item "scripts/qa/verify-*.mjs" $archiveDir

# Re-ejecutar knip
npm run arch:knip
```

**Criterio de éxito:**
- ✅ Archivos sin uso: <10
- ✅ Decisiones documentadas

---

#### Paso 4: Validación final (30 min)

```powershell
# Re-ejecutar escaneo completo
npm run arch:scan:phase3

# Verificar métricas críticas
# 1. API routes <40 líneas
Get-ChildItem -Path pages\api -Recurse -Filter *.js | ForEach-Object {
  $lines = (Get-Content $_.FullName | Where-Object { $_ -match '\S' }).Count
  if ($lines -gt 40) { "$($_.Name): $lines líneas" }
}
# Debe retornar: vacío

# 2. Sin error.stack
grep -r "error\.stack" pages/api/
# Debe retornar: No matches found

# 3. Sin createClient fuera de config
grep -r "createClient" pages/api/
# Debe retornar: No matches found

# 4. Sin archivos legacy
Get-ChildItem -Recurse -Include *.backup.*, *.deprecated.*, *.old.*, *.bak
# Debe retornar: vacío
```

**Criterio de éxito:**
- ✅ Phase3 pasa completo
- ✅ Todas las métricas en verde

---

### FASE 2: MEJORAS DE CALIDAD (OPCIONAL - 6 horas)

#### Consolidar clones críticos

**Clone 1: organizacion.service.js (30 min)**

```javascript
// ANTES (duplicado en líneas 278-294 y 402-418):
const result = await supabase.from('organizaciones').select('*').eq('id', id).single();
if (result.error) throw result.error;
return mapOrganizacionFromDB(result.data);

// DESPUÉS (consolidado):
async function getOrganizacionById(id) {
  const result = await supabase.from('organizaciones').select('*').eq('id', id).single();
  if (result.error) throw result.error;
  return mapOrganizacionFromDB(result.data);
}

// Usar en ambos lugares:
const org = await getOrganizacionById(id);
```

**Clone 2: Product.model.js y Store.model.js (60 min)**

```javascript
// Crear: backend/utils/model-helpers.js
export function mapImageUrls(images, storageService) {
  if (!images || !Array.isArray(images)) return [];
  return images.map(img => ({
    ...img,
    url: storageService.getImageUrl(img.path)
  }));
}

// Usar en ambos modelos:
import { mapImageUrls } from '../../utils/model-helpers.js';
const mappedImages = mapImageUrls(data.images, storageService);
```

**Clone 3: Patrón de handlers API (90 min)**

```javascript
// Crear: pages/api/_lib/simple-crud-handler.js
export function createSimpleGetHandler(tableName, useCase) {
  return async function handler(req, res) {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Método no permitido' });
    }

    try {
      const data = await useCase();
      return res.status(200).json({ success: true, data });
    } catch (error) {
      console.error(`Error en ${tableName}:`, error);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
  };
}

// Usar en horarios/index.js, imagenes/index.js, etiquetas/index.js:
import { createSimpleGetHandler } from '../_lib/simple-crud-handler.js';
export default createSimpleGetHandler('horarios', getHorariosUseCase);
```

---

## CHECKLIST DE CIERRE

### Bloqueantes (MUST):
- [ ] **semgrep ejecutado con 0 CRITICAL**
- [ ] **Archivos sin uso: <10**
- [ ] dependency-cruiser: 0 violaciones (✅ YA CUMPLE)
- [ ] madge: 0 dependencias circulares (✅ YA CUMPLE)
- [ ] API routes: 0 archivos >40 líneas (✅ YA CUMPLE)
- [ ] error.stack: 0 exposiciones (✅ YA CUMPLE)
- [ ] createClient: 0 fuera de config (✅ YA CUMPLE)
- [ ] 6 rutas raíz consolidadas (✅ YA CUMPLE)

### Recomendados (SHOULD):
- [ ] Clones de código: <30 (actualmente 61)
- [ ] Exports duplicados: <50 (actualmente 104)

---

## MÉTRICAS FINALES

| Métrica | Actual | Meta | Estado |
|---------|--------|------|--------|
| Actividades completadas | 10/12 | 12/12 | 83% |
| API routes >40 líneas | 0 | 0 | ✅ |
| error.stack expuesto | 0 | 0 | ✅ |
| createClient fuera config | 0 | 0 | ✅ |
| Archivos legacy activos | 0 | 0 | ✅ |
| Rutas raíz consolidadas | 6/6 | 6/6 | ✅ |
| Violaciones dependency | 0 | 0 | ✅ |
| Dependencias circulares | 0 | 0 | ✅ |
| Semgrep ejecutado | ❌ No | Sí | PENDIENTE |
| Archivos sin uso | 57 | <10 | PENDIENTE |
| Clones código | 61 | <30 | OPCIONAL |

---

## ESTIMACIÓN DE TIEMPO

### Mínimo (solo bloqueantes):
- Semgrep: 30 min
- Archivos sin uso: 2-4 horas
- Validación: 30 min
- **Total: 3-5 horas**

### Completo (bloqueantes + calidad):
- Bloqueantes: 3-5 horas
- Clones críticos: 4-6 horas
- **Total: 7-11 horas (1-2 días)**

---

## PRÓXIMA ACCIÓN INMEDIATA

```powershell
# 1. Instalar semgrep AHORA
pip install semgrep

# 2. Ejecutar validación
npm run arch:scan:phase3

# 3. Si semgrep pasa, continuar con archivos sin uso
npm run arch:knip
```

---

## REFERENCIAS

- **Tarea original:** `.github/tasks/TAREA-03-consolidar-capa-datos.md`
- **Contrato final:** `.github/expected-result/architecture-final-expected-result.md`
- **Skill validator:** `.github/skills/task-completion-validator/SKILL.md`
- **Configuraciones:**
  - `.github/agent-tooling/config/semgrep.yml`
  - `.github/agent-tooling/config/knip.json`
  - `.github/agent-tooling/config/jscpd.json`

---

**TL;DR:**  
TAREA-03 está al 83%. Falta ejecutar semgrep (30 min) y decidir sobre 57 archivos sin uso (2-4 horas). Total: ~3-5 horas para cerrar al 100%.
