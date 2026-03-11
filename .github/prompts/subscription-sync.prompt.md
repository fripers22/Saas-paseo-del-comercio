---
name: subscription-sync
description: Sincroniza estado de suscripción entre ePayco y BD local, actualizando roles del usuario automáticamente
argument-hint: "[user-id] [subscription-id]"
---

# Sincronización de Estado de Suscripción

## Objetivo
Mantener sincronizado el estado de suscripción entre ePayco y la BD local. Actualizar roles del usuario automáticamente.

## Ubicación de implementación
- **Use case:** `backend/epayco/application/use-cases/sync-subscription-status.use-case.js`
- **Repository:** `backend/epayco/infrastructure/persistence/subscriptions.repository.js`
- **Endpoints:** 
  - `pages/api/payments/epayco/subscription/current.js`
  - `pages/api/payments/epayco/subscription/cancel.js`

## Disparadores de sincronización
- Después de webhook aprobado/cancelado
- Cuando usuario consulta su suscripción
- En middleware de acceso por plan

## Mapeo de estados

| ePayco Status | Estado Local | Acción en usuario |
|---|---|---|
| `aprobado` | `active` | Grant role (emprendedor/vendedor) |
| `rechazado` | `inactive` | Revoke roles, downgrade a cliente |
| `pendiente` | `pending` | Keep current role (wait for webhook) |
| `cancelado` | `inactive` | Revoke roles inmediatamente |

## Ciclos de suscripción
- **mensual** → expires_at = now + 30 días
- **trimestral** → expires_at = now + 90 días
- **anual** → expires_at = now + 365 días

## Implementación: Pasos clave
1. ✓ Obtener estado de ePayco (webhook o API call)
2. ✓ Mapear status de ePayco a estado local
3. ✓ Calcular fecha de expiración según ciclo
4. ✓ Actualizar tabla `suscripciones`
5. ✓ Si status cambió: actualizar rol del usuario
6. ✓ Log de cambio en auditoría
7. ✓ Retornar suscripción actualizada

## Validaciones de seguridad
- [ ] Verificar ownership del usuario
- [ ] No exponer emails o datos sensibles
- [ ] Transacciones de BD son atómicas
- [ ] Logs auditables y sanitizados

## Tests obligatorios
- [ ] Status sync: aprobado → active + role granted
- [ ] Status sync: rechazado → inactive + role revoked
- [ ] Status sync: cancelado → inactive + role revoked
- [ ] Expiration date calculation correcta
- [ ] Multiple syncs no duplican roles
- [ ] Audit log creado para cada cambio

## Referencia de AGENTS.md
Consulta [AGENTS.md](/AGENTS.md) para ver todas las reglas obligatorias de sincronización.
