---
name: sandbox-testing-protocol
description: Ejecuta suite de tests completa en sandbox antes de llevar cambios a producción. Valida checkout, webhooks, states y seguridad.
argument-hint: "[test-suite]"
---

# Protocolo de Testing en Sandbox

## Descripción
Crear y ejecutar suite completa de tests automáticos que valide toda la integración de ePayco.

## Ubicación
- **Script principal:** `scripts/security/epayco-sandbox-test.js`
- **Ejecutar con:** `npm run test:epayco:sandbox`

## Suites de test

### 1. Checkout Creation
```
✓ Create checkout con plan válido
✓ Create checkout con plan inválido → 400
✓ Create checkout sin autenticación → 401
✓ Idempotencia: misma request 2x = mismo checkout_id
✓ Redirect URL es válida
```

### 2. Webhook Reception
```
✓ Webhook con firma válida → 200
✓ Webhook con firma inválida → 401
✓ Mismo webhook 2x → procesado 1x (idempotencia)
✓ Todos 4 estados (aprobado/rechazado/pendiente/cancelado)
✓ Payload completo guardado en BD
```

### 3. State Transitions
```
✓ pending → aprobado → user gets role
✓ pending → rechazado → user loses role
✓ pending → cancelado → access revoked
✓ aprobado → cancelado → access revoked
```

### 4. Database Integrity
```
✓ Records en suscripciones table
✓ Records en webhook_events table
✓ Role updates en usuarios table
✓ No duplicates on retry
✓ Timestamps correctos
```

### 5. Security
```
✓ No secrets en logs
✓ No secrets en DB storage
✓ Signature validation working
✓ WEBHOOK_SECRET NOT exposed
✓ PRIVATE_KEY NOT exposed
```

## Configuración para Sandbox

Archivo `.env.sandbox`:
```
EPAYCO_ENV=test
EPAYCO_TEST_MODE=true
EPAYCO_PUBLIC_KEY=...test key...
EPAYCO_PRIVATE_KEY=...test key...
EPAYCO_WEBHOOK_SECRET=...test secret...
EPAYCO_RESPONSE_URL=http://localhost:3000/api/payments/epayco/checkout/confirm
EPAYCO_CONFIRMATION_URL=http://localhost:3000/api/payments/epayco/webhook
```

## Pseudocódigo del test script

```javascript
async function runSandboxTests() {
  console.log('🧪 Starting ePayco Sandbox Tests\n');
  
  let passed = 0;
  let failed = 0;
  
  // Test Checkout
  try {
    await testCheckoutCreation();
    console.log('✓ Checkout creation tests passed');
    passed++;
  } catch (e) {
    console.error('✗ Checkout creation tests failed:', e);
    failed++;
  }
  
  // Test Webhooks
  try {
    await testWebhookHandling();
    console.log('✓ Webhook handling tests passed');
    passed++;
  } catch (e) {
    console.error('✗ Webhook handling tests failed:', e);
    failed++;
  }
  
  // ... more tests
  
  console.log(`\n✓ Passed: ${passed}`);
  console.log(`✗ Failed: ${failed}`);
  
  return failed === 0;
}
```

## Antes de ejecutar
- [ ] `.env.sandbox` configurado
- [ ] BD limpia o vacía
- [ ] Backend corriendo en localhost:3000
- [ ] Credenciales de sandbox de ePayco

## Resultado esperado
```
✅ All 50+ tests pass
✅ Database clean after tests
✅ No secrets leaked
✅ Ready for production
```

## Si algo falla
1. Revisar logs detallados
2. Identificar qué test falló
3. Debuggear en BD
4. NO proceder a producción hasta que pasen todos
