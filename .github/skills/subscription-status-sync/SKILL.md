---
name: subscription-status-sync
description: Sincroniza estado de suscripción entre ePayco y BD local. Actualiza roles del usuario según estado de pago.
argument-hint: "[user-id] [subscription-id]"
---

# Sincronización de Estado de Suscripción

## Descripción
Mantener sincronizado el estado de suscripción entre ePayco y la BD local. Actualizar roles del usuario automáticamente.

## Cuándo usar
- Después de webhook aprobado/cancelado
- Cuando usuario consulta su suscripción
- En middleware de acceso por plan

## Implementación

### Ubicación
- **Use case:** `backend/epayco/application/use-cases/sync-subscription-status.use-case.js`
- **Repository:** `backend/epayco/infrastructure/persistence/subscriptions.repository.js`
- **Endpoints:** `/api/payments/epayco/subscription/current.js`, `/api/payments/epayco/subscription/cancel.js`

### Estados

| Estado ePayco | Estado Local | Acción |
|---|---|---|
| aprobado | active | Grant role (emprendedor/vendedor) |
| rechazado | inactive | Revoke roles |
| pendiente | pending | Keep current (no cambiar) |
| cancelado | inactive | Revoke roles immediately |

### Pseudocódigo
```javascript
async function syncSubscriptionStatus(userId, subscriptionId) {
  // 1. Obtener estado de ePayco
  const epaycoStatus = await epaycoClient.getSubscription(subscriptionId);
  
  // 2. Mapear estado
  const localStatus = mapEPaycoToLocalStatus(epaycoStatus.status);
  
  // 3. Calcular fecha de expiración
  const expiresAt = calculateExpirationDate(
    epaycoStatus.cycle,
    new Date()
  );
  
  // 4. Actualizar suscripción
  const subscription = await subscriptions.update({
    id: subscriptionId,
    status: localStatus,
    expires_at: expiresAt,
    synced_at: new Date()
  });
  
  // 5. Si cambió estado: actualizar rol
  if (subscription.status === 'active') {
    await users.updateRole(userId, subscription.plan.role);
  } else if (subscription.status === 'inactive') {
    await users.updateRole(userId, 'cliente');
  }
  
  return subscription;
}
```

### Ciclos de suscripción
- mensual → +30 días
- trimestral → +90 días
- anual → +365 días

## Validaciones de seguridad
- ✓ Usuario ownership validado
- ✓ No exponer e-mail o datos sensibles
- ✓ Transacciones de base de datos son atómicas
- ✓ Logs auditables

## Tests requeridos
- Status sync: aprobado → active + role granted
- Status sync: cancelado → inactive + role revoked
- Expiration date calculation correcta
- Multiple syncs no duplican roles
- Audit log creado
