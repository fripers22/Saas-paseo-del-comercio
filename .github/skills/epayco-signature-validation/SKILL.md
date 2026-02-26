---
name: epayco-signature-validation
description: Valida firmas de webhooks de ePayco usando HMAC-SHA256 para garantizar que los eventos provienen de ePayco. Implementación obligatoria en backend/epayco/infrastructure/providers/epayco-signature.js
argument-hint: "[webhook-event]"
---

# Validación de Firma ePayco

## Descripción
Implementar validación de firma HMAC-SHA256 para webhooks de ePayco. Esta es una medida de seguridad crítica que garantiza que los eventos de pago provienen realmente de ePayco.

## Cuándo usar
- Al recibir webhooks en `pages/api/payments/epayco/webhook/index.js`
- En el primer paso del caso de uso `handle-webhook.use-case.js`
- Para cualquier evento crítico de pago

## Implementación

### Ubicación
- **Archivo principal:** `backend/epayco/infrastructure/providers/epayco-signature.js`
- **Consumido por:** `backend/epayco/application/use-cases/handle-webhook.use-case.js`

### Pasos
1. Extraer header `x-epayco-signature` del webhook
2. Obtener payload completo del request body
3. Calcular HMAC-SHA256(payload, EPAYCO_WEBHOOK_SECRET)
4. Comparar firma calculada con firma del header
5. Rechazar con 401 si no coinciden
6. Proceder si validación es correcta

### Pseudocódigo
```javascript
const crypto = require('crypto');

function validateWebhookSignature(payload, signature, secret) {
  const calculated = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(calculated)
  );
}
```

## Validaciones de seguridad
- ✓ Usar `timingSafeEqual` para evitar timing attacks
- ✓ WEBHOOK_SECRET nunca en logs
- ✓ Rechazar inmediatamente si firma inválida
- ✓ Retornar 401 Unauthorized, no 400

## Tests requeridos
- Webhook con firma válida → procesado
- Webhook con firma inválida → rechazado (401)
- Payload modificado → rechazado
- Header de firma faltante → rechazado
