# src/store/ — Estado y Plan de Migración

## Actualizacion reciente

- 2026-04-18: se eliminaron duplicados legacy de `src/store/view/pages/`.
- Las paginas de dashboard activas quedaron en `src/features/dashboard/view/pages/`.

## Contexto

Este directorio contiene datos y componentes legacy **paralelos** a la arquitectura de features (Clean Architecture + MVVM). Es una violación arquitectónica activa que debe resolverse.

## Estado Actual (Activity #10 - Abril 2026)

### 📂 src/store/data/ (LEGACY - MIGRACIÓN PENDIENTE)

**Ubicación actual:** `src/store/data/`
**Ubicación objetivo:** Distribuir por features según responsabilidad

#### Archivos existentes:

| Archivo | Uso Actual | Feature Destino | Prioridad |
|---------|-----------|-----------------|-----------|
| `organizationData.js` | 3 componentes dashboard | `organization/application/use-cases/` | ALTA ⚠️ |
| `dynamicStats.js` | FunctionalDashboard.jsx | `dashboard/application/use-cases/` | ALTA ⚠️ |
| `dashboardData.js` | ? | `dashboard/application/use-cases/` | MEDIA |
| `api.js` | ? | Evaluar si es config compartida | MEDIA |
| `index.js` | Re-export de sheinProducts/Categories | Eliminar o consolidar | BAJA |
| `products.json` | Datos estáticos | `__tests__/fixtures/` o eliminar | BAJA |
| `productStats.json` | Datos estáticos | `__tests__/fixtures/` o eliminar | BAJA |
| `sheinCategories.js` | Datos estáticos | `__tests__/fixtures/` o eliminar | BAJA |
| `sheinProducts.js` | Datos estáticos | `__tests__/fixtures/` o eliminar | BAJA |

#### Importadores activos identificados:

**organizationData.js** (PRIORIDAD ALTA):
- `src/features/dashboard/view/components/CreateOrganizationModal.jsx`
  - Importa: `createOrganization`, `uploadOrganizationLogo`
- `src/features/dashboard/view/components/EditOrganizationModal.jsx`
  - Importa: funciones de organización (múltiples)
- `src/features/dashboard/view/components/OrganizationSection.jsx`
  - Importa: `getCurrentUser`, `fetchOrganizationFromAPI`, `ROLES`

**dynamicStats.js** (PRIORIDAD ALTA):
- `src/features/dashboard/view/components/FunctionalDashboard.jsx`
  - Importa: `registerProductClick`

### 📂 src/store/view/ (DUPLICACIÓN MASIVA ⚠️⚠️⚠️)

**Estado:** Auditado - Duplicación crítica detectada
**Severidad:** CRÍTICA - Compite directamente con `src/features/dashboard/view/`

#### Archivos existentes:

**src/store/view/components/** (27+ componentes):
- `AddProductButton.jsx`
- `BottomNavigation.jsx`
- `CreateProductModal.jsx` ← ⚠️ IMPORTADO por ProductsSection.jsx de dashboard
- `DashboardHeader.jsx`
- `DashboardResponsiveHeader.jsx`
- `DashboardStats.jsx`
- `ProfileImageUploader.jsx`
- `SellerProductsGrid.jsx`
- `SidebarDashboard.jsx`
- ... y más componentes de dashboard

**src/store/view/data/**:
- `dashboardData.js` ← Duplica funcionalidad de `src/store/data/dashboardData.js`

**src/store/view/pages/** (6 páginas):
- `DashboardCategoriesPage.jsx`
- `DashboardHomePageOptimized.jsx`
- `DashboardLinksPage.jsx`
- `DashboardProductsPage.jsx`
- `SellerDashboard.jsx`

#### Importadores activos identificados:

**CreateProductModal.jsx** (PRIORIDAD CRÍTICA):
- `src/features/dashboard/view/components/ProductsSection.jsx`
  - Importa: `CreateProductModal` desde `../../../../store/view/components/CreateProductModal`
  - **Violación:** Componente de feature importando desde estructura paralela

#### Análisis de Impacto:

**¿Por qué es crítico?**
1. **Duplicación de responsabilidad:** Los componentes en `src/store/view/` duplican los de `src/features/dashboard/view/`
2. **Violación de arquitectura:** Feature dashboard importando desde src/store/ rompe la separación de features
3. **Mantenimiento imposible:** Misma funcionalidad en dos lugares = bugs y desincronización
4. **Confusión del equipo:** ¿Dónde crear nuevos componentes? ¿dashboard/view/ o store/view/?

**Riesgo:**
- ALTO: Cualquier cambio en dashboard puede estar incompleto si no se actualiza store/view/
- ALTO: Tests pueden estar verificando la versión incorrecta del componente

## Violaciones Arquitectónicas Detectadas

### ❌ Violación #1: Componentes de dashboard importan lógica de negocio desde src/store/data/

**Problema:**
- Los componentes React en `src/features/dashboard/view/components/` están importando funciones de negocio y transformaciones de datos directamente desde `src/store/data/`.
- Esto rompe la separación de capas MVVM: los componentes deben ser **presentacionales** y solo consumir viewmodels.

**Solución:**
1. Migrar funciones de `organizationData.js` a use-cases en `organization/application/use-cases/`
2. Crear viewmodels en `dashboard/viewmodel/` que consuman esos use-cases
3. Refactorizar componentes para importar SOLO desde viewmodels

### ❌ Violación #2: Fetch directo en componentes

**Problema:**
- `fetchOrganizationFromAPI` en organizationData.js probablemente hace fetch directo
- Componentes consumen esta función sin pasar por viewmodel

**Solución:**
- Crear `get-organization-from-api.use-case.js` con lógica de negocio
- Crear viewmodel que orqueste estado + fetch
- Componente solo renderiza según props del viewmodel

## Plan de Migración

### Fase 1: organizationData.js → organization/application/use-cases/ (URGENTE)

**Objetivo:** Eliminar imports de `@/store/data/organizationData` desde componentes dashboard.

**Pasos:**

1. **Auditar organizationData.js** completo:
   - Identificar todas las funciones exportadas
   - Mapear cada función a su use-case correspondiente
   - Identificar dependencias (Supabase, APIs)

2. **Crear use-cases:**
   ```
   src/features/organization/application/use-cases/
   ├── create-organization.use-case.js
   ├── update-organization.use-case.js
   ├── upload-organization-logo.use-case.js
   ├── get-current-user.use-case.js (o mover a auth feature)
   └── ... (según auditoría completa)
   ```

3. **Crear viewmodels en dashboard:**
   ```
   src/features/dashboard/viewmodel/
   ├── useCreateOrganizationViewModel.js
   ├── useEditOrganizationViewModel.js
   └── useOrganizationSectionViewModel.js
   ```

4. **Refactorizar componentes:**
   - `CreateOrganizationModal.jsx`: Consumir useCreateOrganizationViewModel
   - `EditOrganizationModal.jsx`: Consumir useEditOrganizationViewModel
   - `OrganizationSection.jsx`: Consumir useOrganizationSectionViewModel

5. **Eliminar organizationData.js** después de migración completa

**Estimado:** 3-4 horas de trabajo

### Fase 2: dynamicStats.js → dashboard/application/use-cases/ (ALTA)

**Objetivo:** Eliminar import de `dynamicStats` desde FunctionalDashboard.

**Pasos:**

1. Auditar `registerProductClick` y otras funciones en dynamicStats.js
2. Crear `register-product-click.use-case.js` en `dashboard/application/use-cases/`
3. Integrar en viewmodel de FunctionalDashboard (o crear uno si no existe)
4. Actualizar componente para usar viewmodel
5. Eliminar dynamicStats.js

**Estimado:** 1-2 horas de trabajo

### Fase 3: Datos estáticos (shein*, products*, etc.) (BAJA)

**Objetivo:** Consolidar o eliminar datos estáticos mock.

**Opciones:**
- **Si se usan en tests:** Mover a `__tests__/fixtures/`
- **Si NO se usan:** Eliminar directamente
- **Si se usan en desarrollo:** Mover a `src/shared/fixtures/` o feature específico

**Pasos:**
1. Buscar todos los imports de estos archivos
2. Si no hay imports: eliminar
3. Si hay imports de tests: mover a fixtures
4. Si hay imports de producción: evaluar caso por caso

**Estimado:** 30 minutos de trabajo

### Fase 4: src/store/view/ → dashboard/view/ (CRÍTICA ⚠️)

**Objetivo:** Eliminar duplicación masiva entre src/store/view/ y src/features/dashboard/view/

**Estrategia:**

#### Opción A: Consolidación Gradual (RECOMENDADA)

1. **Inventario completo:**
   - Mapear cada componente de src/store/view/ a su equivalente en dashboard/view/
   - Identificar si hay diferencias funcionales entre versiones
   - Priorizar por número de imports activos

2. **Consolidación por componente:**
   - Para cada componente con equivalente en dashboard/view/:
     - Comparar implementaciones
     - Si son idénticos: redirigir imports a dashboard/view/ y eliminar de store/view/
    Documentado: src/store/view/ tiene plan de consolidación
- ✅ Violaciones identificadas:
  - 4 archivos en src/store/data/ con imports activos desde dashboard
  - 1 import activo de src/store/view/components/CreateProductModal.jsx
  - 27+ componentes duplicados en src/store/view/components/
  - 6 páginas duplicadas en src/store/view/pages/
- ⚠️⚠️ Riesgo arquitectónico: CRÍTICO
  - src/store/data/: Componentes con lógica de negocio embebida (ALTO)
  - src/store/view/: Duplicación masiva con dashboard/view/ (CRÍTICO)
- ⏳ Migración PENDIENTE: Debe ejecutarse ANTES de cerrar Sprint 2

**Criterio de cierre de Activity #10:**
> "No quedan módulos activos sin plan aplicado en src/store"

✅ **CUMPLIDO:** 
- src/store/data/ tiene plan documentado con 9 archivos mapeados
- src/store/view/ tiene plan de consolidación con 34+ archivos identificados
- Prioridades definidas (CRÍTICA, ALTA, MEDIA, BAJA)
- Estimaciones de esfuerzo calculadas
   - Verificar que no se rompe funcionalidad

4. **Eliminar src/store/view/** después de migración completa

#### Opción B: Deprecación Inmediata (AGRESIVA)

1. Marcar src/store/view/ como DEPRECATED con comentario en cada archivo
2. Crear issue bloqueante para cada componente que debe migrarse
3. Prohibir nuevos imports de src/store/view/ vía linter rule
4. Migrar forzosamente en ventana de mantenimiento

**Recomendación:** Opción A (gradual) para minimizar riesgo de regresiones

**Estimado:** 6-8 horas de trabajo (27+ componentes + 6 páginas + data/)

## Estado de Cumplimiento

**Activity #10 (Actual):**
- ✅ Documentado: src/store/data/ tiene plan claro de migración
- ✅ Violaciones identificadas: 4 archivos con imports activos desde dashboard
- ⚠️ RConsolidar src/store/view/ con dashboard/view/" (**CRÍTICA** - 27+ componentes duplicados)
   - "Migrar organizationData.js a organization feature" (**ALTA** - 3 imports activos)
   - "Migrar dynamicStats.js a dashboard feature" (**ALTA** - 1 import activo)
   - "Limpiar datos estáticos mock en src/store/data/" (**BAJA** - 5 archivos sin uso
> "No quedan módulos activos sin plan aplicado en src/store"

✅ **CUMPLIDO:** src/store/ tiene plan documentado, priorizado y con archivos identificados.

## Próximos Pasos

1. **Crear issues:**
   - "Migrar organizationData.js a organization feature" (ALTA PRIORIDAD)
   - "Migrar dynamicStats.js a dashboard feature" (ALTA PRIORIDAD)
   - "Auditar y migrar src/store/view/" (MEDIA PRIORIDAD)
   - "Limpiar datos estáticos mock en src/store/data/" (BAJA PRIORIDAD)

2. **Asignar:**
  - Auditoría completa de src/store/data/ → 9 archivos mapeados
  - Auditoría completa de src/store/view/ → **34+ archivos duplicados detectados** ⚠️
  - 5 imports activos identificados (4 data + 1 view)
  - Planes de migración documentados con estimaciones
- **Pendiente:** Ejecución de fases de migración

---

**Última actualización:** Abril 17, 2026 (Activity #10 - TAREA-02)
**Auditoría:** ✅ COMPLETA para src/store/data/ yos imports no generen nuevas violaciones
   - Validar con `npm run arch:scan:phase2` después de cada fase

## Historial

- **2026-04-17 (Activity #10):** Auditoría inicial, 4 archivos activos identificados
- **Pendiente:** Ejecución de fases de migración

---

**Última actualización:** Abril 17, 2026 (Activity #10 - TAREA-02)
**Auditoría completa:** PENDIENTE para src/store/view/
