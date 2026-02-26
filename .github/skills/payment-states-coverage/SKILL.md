---
name: payment-states-coverage
description: Asegura cobertura de todos los estados de pago posibles (aprobado, rechazado, pendiente, cancelado) con transiciones válidas.
argument-hint: "[state] [transition]"
---

# Cobertura de Estados de Pago

## Descripción
Implementar state machine que cubre todos los estados posibles de un pago en ePayco.

## Cuándo usar
- Validar transiciones de estado
- Procesar webhooks con diferentes estados
- En lógica de domain

## Implementación

### Ubicación
- **Archivo:** `backend/epayco/domain/value-objects/payment-status.vo.js`
- **Entidad:** `backend/epayco/domain/entities/subscription.entity.js`

### Estados

**1. APROBADO (approved)**
- Suscripción → `active`
- Usuario recibe rol (emprendedor/vendedor)
- Acceso a premium inmediato
- Email de confirmación
- No hay reintentos

**2. RECHAZADO (rejected)**
- Suscripción → `inactive`
- Usuario pierde acceso a premium
- Email notificando rechazo
- Puede intentar de nuevo con otra tarjeta
- No se pierde suscripción anterior (si la hay)

**3. PENDIENTE (pending)**
- Suscripción → `pending`
- Usuario mantiene acceso actual (no interrumpir)
- Sistema reintenta procesamiento
- No cambiar roles
- Esperar webhook de confirmación

**4. CANCELADO (cancelled)**
- Suscripción → `inactive`
- Usuario pierde roles inmediatamente
- Acceso a premium revocado
- Email confirmando cancelación
- Puede resubscribirse después

### Transiciones válidas

```
pending → aprobado ✓ (actualizar todo)
pending → rechazado ✓ (notificar, retry?)
pending → cancelado ✓ (cancelación de usuario)
aprobado → cancelado ✓ (cancelación de usuario)
aprobado → rechazado ✗ (usar cancelado en su lugar)
rechazado → rechazado ✗ (use transición correcta)
```

### Pseudocódigo
```javascript
class PaymentStatus {
  static STATES = {
    APROBADO: 'approved',
    RECHAZADO: 'rejected',
    PENDIENTE: 'pending',
    CANCELADO: 'cancelled'
  };
  
  static isValidTransition(from, to) {
    const valid_transitions = {
      pending: ['approved', 'rejected', 'cancelled'],
      approved: ['cancelled'],
      rejected: [],
      cancelled: []
    };
    
    return valid_transitions[from]?.includes(to) ?? false;
  }
  
  static transition(from, to) {
    if (!this.isValidTransition(from, to)) {
      throw new InvalidStateTransition(from, to);
    }
    return to;
  }
}
```

## Validaciones de seguridad
- ✓ Transiciones bloqueadas si no son válidas
- ✓ Logs de transiciones para auditoría
- ✓ Role updates solo con estados específicos

## Tests requeridos
- Todas las transiciones válidas funcionan
- Transiciones inválidas rechazadas
- Role updates correctos por transición
- States persisten en BD
