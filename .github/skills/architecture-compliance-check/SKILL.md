---
name: architecture-compliance-check
description: Verifica que implementación respeta layers (domain → application → infrastructure → interfaces). Evita violaciones de separación de responsabilidades.
argument-hint: "[file-path]"
---

# Verificación de Compliance de Arquitectura

## Descripción
Validar que todo el código sigue la arquitectura limpia propuesta.

## Ubicaciones por layer

### Domain (`backend/epayco/domain/`)
✓ Entidades puras (Payment, Subscription, Plan)
✓ Value Objects (PaymentStatus, ReferenceCycle)
✓ Business rules (lógica de suscripción)
✗ NO HTTP requests
✗ NO database queries
✗ NO external API calls
✗ NO dependencias externas

### Application (`backend/epayco/application/`)
✓ Use Cases (create-checkout, handle-webhook, etc.)
✓ Orquestar domain + infrastructure
✓ Implementar flujos de negocio
✗ NO HTTP handlers
✗ NO Next.js adapters
✗ NO raw SQL queries

### Infrastructure (`backend/epayco/infrastructure/`)
✓ Config loading (env.js)
✓ Providers (ePayco client, signature validation)
✓ Repositories (database abstraction)
✓ Persistence (SQL, migrations)
✗ NO business logic
✗ NO use case orchestration
✗ NO HTTP details

### Interfaces (`backend/epayco/interfaces/`)
✓ Controllers (HTTP request handling)
✓ Routes (Express/Next.js routing)
✓ Middlewares (auth, validation, error)
✓ Adapters (request/response wrappers)
✗ NO domain logic modifications
✗ NO direct database queries
✗ NO business rules

## Violaciones comunes a evitar

❌ Llamar ePayco API desde domain
❌ Queries de DB en controllers
❌ Lógica de negocio en endpoints
❌ Exceptions del domain modificadas en HTTP layer
❌ Imports cruzados entre layers (domain → infrastructure)
❌ HTTP details en business logic

## Pseudocódigo válido

```javascript
// ✓ DOMAIN - Lógica pura
class Subscription {
  canBeCancelled() {
    return this.status === 'active';
  }
}

// ✓ APPLICATION - Orquestación
async function cancelSubscription(userId, subscriptionId) {
  const subscription = await subscRepo.find(subscriptionId);
  if (!subscription.canBeCancelled()) throw new Error(...);
  
  const updated = await subscRepo.update(subscription.id, {
    status: 'cancelled'
  });
  
  await epaycoClient.cancel(subscription.epayco_id);
  return updated;
}

// ✓ INTERFACES - HTTP
exports.cancelSubscription = async (req, res) => {
  const result = await cancelSubUseCase(req.user.id, req.body.id);
  res.json(result);
};
```

## Tests requeridos
- Domain logic sin dependencias externas
- Application layer orquesta correctamente
- Infrastructure accesible desde application
- Interfaces usan application use cases
- Imports no violan arquitectura
