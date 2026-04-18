# src/services/ — Estado y Plan de Migración

## Contexto

Este directorio contiene servicios legacy que **deben migrarse gradualmente** a la arquitectura por features (Clean Architecture + MVVM).

## Estado Actual (Activity #10 - Abril 2026)

### ✅ organizationService.js

**Ubicación actual:** `src/services/organizationService.js`
**Ubicación objetivo:** `src/features/organization/application/use-cases/`

#### Funciones activas que deben migrar:

| Función | Usado por | Migración a |
|---------|-----------|-------------|
| `fetchOrganization()` | useOrganizationViewModel | get-organization.use-case.js |
| `getOrganizationMembers()` | useOrganizationData | get-organization-members.use-case.js |
| `getOrganizationLogo()` | useOrganizationData | get-organization-logo.use-case.js |
| `getMemberStores()` | useOrganizationData | get-member-stores.use-case.js (private) |
| `getMemberStoresPublic()` | useOrganizationViewModel | get-member-stores-public.use-case.js |

#### Funciones inactivas (sin uso externo actual):

- `fetchOrganizationStores()` - No se usa externamente
- `fetchAllOrganizations()` - No se usa externamente
- `searchOrganizations()` - No se usa externalmente
- `getUserStore()` - Ya existe `getUserStoresUseCase` en feature store
- `checkApiHealth()` - Utilidad, evaluar si mantener
- `getServiceStats()` - Utilidad de debug
- `removeMemberFromOrganization()` - No se usa aún
- `loadCompleteOrganizationData()` - No se usa aún

#### Funciones de fallback (mock):

- `getMockOrganization()` - Mantener en helpers de test
- `getMockStores()` - Mantener en helpers de test
- `getMockAllOrganizations()` - Mantener en helpers de test

## Plan de Migración

### Fase 1: Migración Inmediata (Prioridad ALTA)

**Objetivo:** Eliminar imports directos de `@/services/organizationService` desde viewmodels.

**Pasos:**

1. Crear use-cases en `src/features/organization/application/use-cases/`:
   ```
   - get-organization.use-case.js
   - get-organization-members.use-case.js
   - get-organization-logo.use-case.js
   - get-member-stores.use-case.js
   - get-member-stores-public.use-case.js
   ```

2. Actualizar imports en viewmodels (2 archivos):
   - `src/features/dashboard/viewmodel/useOrganizationData.js`
   - `src/features/organization/viewmodel/useOrganizationViewModel.js`

3. Eliminar `src/services/organizationService.js`

**Estimado:** 1-2 horas de trabajo

### Fase 2: Funciones Inactivas (Prioridad BAJA)

**Objetivo:** Crear use-cases solo cuando se necesiten.

**Estrategia:**
- Documentar en backlog como "pendiente de implementación cuando sea necesario"
- No crear código especulativo sin uso real
- Si algún día se necesita `searchOrganizations()`, crear el use-case en ese momento

### Fase 3: Funciones de Mock/Test (Prioridad MEDIA)

**Objetivo:** Consolidar helpers de test.

**Estrategia:**
- Mover funciones mock a `__tests__/helpers/organization-mocks.js`
- Usar solo en tests, no en código de producción
- Eliminar fallbacks de producción (modo development solo)

## Estado de Cumplimiento

**Activity #10 (Actual):**
- ✅ Documentado: organizationService.js tiene plan claro de migración
- ✅ Sin código sin dueño: Se identificaron 5 funciones activas con destino definido
- ⏳ Migración PENDIENTE: Se ejecutará en actividad específica futura (no bloquea Activity #10)

**Criterio de cierre de Activity #10:**
> "No quedan módulos activos sin plan aplicado en src/services"

✅ **CUMPLIDO:** organizationService.js tiene plan documentado y prioritizado.

## Próximos Pasos

1. **Crear issue/tarea:** "Migrar organizationService.js a organization feature use-cases"
2. **Asignar:** Desarrollador disponible después de completar TAREA-02
3. **Seguimiento:** Verificar en próxima auditoría arquitectónica

## Historial

- **2026-04-17 (Activity #10):** Auditoría inicial, documentación de plan
- **Pendiente:** Ejecución de migración

---

**Última actualización:** Abril 17, 2026 (Activity #10 - TAREA-02)
