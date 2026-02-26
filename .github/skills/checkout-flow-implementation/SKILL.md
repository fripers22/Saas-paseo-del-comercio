---
name: checkout-flow-implementation
description: Implementa el flujo completo de checkout hospedado de ePayco. Crea la URL de redirección sin manejar datos de tarjeta directamente.
argument-hint: "[plan-id] [user-id]"
---

# Implementación del Flujo de Checkout

## Descripción
Crear flujo de checkout que genera URL de redirección a ePayco hosted checkout. El usuario es redirigido a ePayco de forma segura.

## Cuándo usar
- Cuando usuario selecciona un plan y quiere comprar
- Endpoint POST `/api/payments/epayco/checkout/create`
- Siempre requiere autenticación

## Implementación

### Ubicación
- **Use case:** `backend/epayco/application/use-cases/create-checkout.use-case.js`
- **Bridge:** `pages/api/payments/epayco/_bridge/checkout-create.bridge.js`
- **Endpoint:** `pages/api/payments/epayco/checkout/create.js`
- **Frontend:** `src/payments/app/services/payments-api.service.js`

### Pasos
1. Validar usuario autenticado (JWT)
2. Validar plan existe en BD
3. Validar usuario no tiene suscripción activa
4. Generar `checkout_id` único
5. Guardar checkout en BD con status `created`
6. Llamar ePayco SDK con configuración
7. Retornar URL de checkout al frontend
8. Log evento

### Pseudocódigo
```javascript
async function createCheckout(userId, planId) {
  // 1. Validar
  const plan = await plans.findById(planId);
  if (!plan) throw new NotFoundError('Plan no encontrado');
  
  const existing = await subscriptions.findActive(userId);
  if (existing) throw new ConflictError('Ya tienes suscripción activa');
  
  // 2. Generar checkout
  const checkoutId = generateUniqueId();
  
  const checkout = await checkouts.create({
    checkout_id: checkoutId,
    user_id: userId,
    plan_id: planId,
    amount: plan.price,
    currency: plan.currency,
    status: 'created',
    created_at: new Date()
  });
  
  // 3. Llamar ePayco
  const epaycoResponse = await epaycoClient.createCheckout({
    p_amount: plan.price,
    p_description: plan.name,
    p_cust_id_cliente: process.env.EPAYCO_P_CUST_ID_CLIENTE,
    p_key: process.env.EPAYCO_P_KEY,
    p_id_invoice: checkoutId,
    p_response_url: process.env.EPAYCO_RESPONSE_URL,
    p_confirmation_url: process.env.EPAYCO_CONFIRMATION_URL
  });
  
  return {
    checkout_id: checkoutId,
    redirect_url: epaycoResponse.payment_url,
    status: 'created'
  };
}
```

## Validaciones de seguridad
- ✓ Usuario autenticado
- ✓ Plan validado
- ✓ NO guardar datos de tarjeta
- ✓ checkout_id único e idempotente
- ✓ URLs de confirmación HTTPS

## Tests requeridos
- Checkout exitoso con plan válido
- Plan inválido → error 400
- Usuario no autenticado → error 401
- Idempotencia: misma request 2x = mismo checkout_id
- Redirect URL es URL válida de ePayco
