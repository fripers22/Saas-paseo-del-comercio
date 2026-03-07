---
name: webhook-validation
description: Implementa recepción, validación y procesamiento seguro de webhooks de ePayco con HMAC-SHA256
argument-hint: "[webhook-event] [processing-details]"
---

# Validación de Webhooks ePayco

## Objetivo
Recibir, validar y procesar webhooks de ePayco de forma segura (sin exponer secretos, asegurando idempotencia).

## Ubicación de implementación
- **Use case:** `backend/epayco/application/use-cases/handle-webhook.use-case.js`
- **Endpoint:** `pages/api/payments/epayco/webhook/index.js`
- **Signature validation:** `backend/epayco/infrastructure/providers/epayco-signature.js`
- **Event audit:** `backend/epayco/infrastructure/persistence/payment-events.repository.js`

## Pasos de procesamiento
1. ✓ Recibir POST webhook desde ePayco
2. ✓ Extraer header `x-epayco-signature`
3. ✓ Validar firma HMAC-SHA256 con `EPAYCO_WEBHOOK_SECRET`
4. ✓ Rechazar inmediatamente si firma inválida (401)
5. ✓ Extraer `event_id` del payload
6. ✓ Revisar idempotencia: ¿Ya fue procesado?
7. ✓ Guardar evento en `webhook_events` table
8. ✓ Procesar según status (aprobado/rechazado/pendiente/cancelado)
9. ✓ Actualizar suscripción y roles del usuario
10. ✓ Retornar 200 OK a ePayco inmediatamente

## Estados de pago
| Status | Acción |
|--------|--------|
| `aprobado` | Activar suscripción, grant role |
| `rechazado` | Desactivar suscripción, sin acceso |
| `pendiente` | Mantener estado actual, reintentar |
| `cancelado` | Cancelar suscripción, revoke roles |

## Validaciones de seguridad
- [ ] Firma HMAC validada correctamente
- [ ] Mismo `event_id` procesado máximo 1 vez
- [ ] HTTPS obligatorio en producción
- [ ] WEBHOOK_SECRET NUNCA en logs
- [ ] No exponer datos de tarjeta en logs

## Tests obligatorios
- [ ] Webhook con firma válida → 200 OK
- [ ] Webhook con firma inválida → 401
- [ ] Mismo webhook 3x → procesado 1x
- [ ] Todos 4 estados cubiertos correctamente
- [ ] Roles actualizados en base de datos
- [ ] Eventos auditados en `webhook_events`

## Tabla de base de datos requerida
```sql
CREATE TABLE webhook_events (
  id SERIAL PRIMARY KEY,
  event_id_epayco VARCHAR(255) UNIQUE NOT NULL,
  payload JSONB NOT NULL,
  status VARCHAR(50),
  processed BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  processed_at TIMESTAMP
);
```

## Referencia de AGENTS.md
Consulta [AGENTS.md](/AGENTS.md) para ver todas las reglas obligatorias de manejo de webhooks.
