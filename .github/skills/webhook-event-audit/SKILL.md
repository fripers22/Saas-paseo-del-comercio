---
name: webhook-event-audit
description: Registra cada evento de webhook en BD para auditoría, debugging y conciliación con ePayco. Mantiene trazabilidad completa.
argument-hint: "[webhook-payload]"
---

# Auditoría de Eventos de Webhook

## Descripción
Guardar cada webhook recibido en tabla `webhook_events` con payload completo, timestamp y estado.

## Cuándo usar
- INMEDIATAMENTE al recibir webhook
- Antes de procesar cualquier evento
- Para debugging y auditoría

## Implementación

### Ubicación
- **Archivo principal:** `backend/epayco/infrastructure/persistence/payment-events.repository.js`
- **Tabla:** `webhook_events`

### Estructura de tabla
```sql
CREATE TABLE webhook_events (
  id SERIAL PRIMARY KEY,
  event_id_epayco VARCHAR(255) UNIQUE NOT NULL,
  payload JSONB NOT NULL,
  status VARCHAR(50),
  reference_id VARCHAR(255),
  processed BOOLEAN DEFAULT false,
  processed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_event_id (event_id_epayco),
  INDEX idx_processed (processed)
);
```

### Pseudocódigo
```javascript
async function saveWebhookEvent(payload) {
  const event = {
    event_id_epayco: payload.x_id_invocation,
    payload: payload,
    status: payload.x_cod_response,
    reference_id: payload.x_ref_payco,
    processed: false,
    created_at: new Date()
  };
  
  return await webhookEvents.create(event);
}

async function markAsProcessed(event_id) {
  return await webhookEvents.update({
    event_id_epayco: event_id
  }, {
    processed: true,
    processed_at: new Date()
  });
}
```

## Validaciones de seguridad
- ✓ Payload guardado COMO ESTÁ (sin filtros)
- ✓ timestamps automáticos
- ✓ No exponer datos en logs inmediatos
- ✓ Auditoría disponible para debugging posterior

## Tests requeridos
- Webhook guardado en BD
- event_id_epayco es unique
- processed flag funciona
- Timestamps correctos
- Payload completo recuperable
