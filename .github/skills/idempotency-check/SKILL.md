---
name: idempotency-check
description: Previene que reintentos o eventos duplicados generen cobros múltiples. Garantiza que procesar el mismo webhook 3 veces = 1 pago, no 3.
argument-hint: "[event-id]"
---

# Validación de Idempotencia

## Descripción
Implementar verificación de idempotencia para garantizar que eventos duplicados de webhooks se procesan solo una vez.

## Cuándo usar
- En middleware de webhooks
- Antes de procesar cualquier pago o suscripción
- Cuando reintentamos operaciones

## Implementación

### Ubicación
- **Archivo principal:** `backend/epayco/interfaces/http/middlewares/idempotency.middleware.js`
- **Tabla de BD:** `webhook_events` con constraint `UNIQUE(event_id_epayco)`

### Pasos
1. Extraer `event_id` del payload de ePayco
2. Buscar en `webhook_events` con `event_id_epayco = ?`
3. Si existe y fue procesado → retornar 200 sin procesar
4. Si existe pero no fue procesado → procesar normalmente
5. Si no existe → crear registro en `webhook_events` ANTES de procesar
6. Marcar como `processed: true` después de éxito

### Pseudocódigo
```javascript
async function idempotencyCheck(event_id) {
  // 1. Buscar evento
  const existing = await webhookEvents.findOne({ event_id_epayco: event_id });
  
  if (existing && existing.processed) {
    return { already_processed: true };
  }
  
  // 2. Crear registro si no existe
  if (!existing) {
    await webhookEvents.create({
      event_id_epayco: event_id,
      payload: {},
      processed: false,
      created_at: new Date()
    });
  }
  
  return { should_process: true };
}
```

## Validaciones de seguridad
- ✓ event_id debe ser único en BD (constraint SQL)
- ✓ No procesar si event está en estado `processed: true`
- ✓ Guardar antes de procesar (fail-safe)
- ✓ Log de duplicados encontrados

## Tests requeridos
- Primer webhook → procesado
- Mismo webhook 2x → procesado 1x
- Mismo webhook 3x → procesado 1x
- Base de datos refleja 1 solo registro
