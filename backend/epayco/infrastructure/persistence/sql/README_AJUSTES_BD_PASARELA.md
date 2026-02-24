# Resumen breve de ajustes a la BD de la pasarela

Este documento explica, de forma simple, qué se agregó a la arquitectura de base de datos propuesta al inicio y con qué objetivo.

## Qué se añadió

- Tipos de estado (ENUM) para evitar valores inconsistentes.
  - Frecuencia del plan
  - Estado de suscripción
  - Estado de transacción

- Campos de auditoría en tablas clave.
  - created_at
  - updated_at

- Restricciones e índices de integridad/rendimiento.
  - IDs únicos de ePayco
  - Índices para búsquedas frecuentes (usuario, estado, fechas)

- Tabla de eventos de webhook.
  - Guarda cada evento recibido de ePayco
  - Permite idempotencia (no procesar dos veces el mismo evento)
  - Mejora trazabilidad y soporte

- Estructura completa para suscripción por usuario.
  - planes_suscripcion
  - clientes_epayco
  - suscripciones
  - historial_pagos
  - webhook_events

- Cache de visibilidad en tienda (sin cambiar el modelo de cobro).
  - suscripcion_activa
  - fecha_vencimiento_suscripcion

- Triggers de sincronización.
  - Actualizan automáticamente la visibilidad de tiendas según el estado de la suscripción del usuario
  - Mantienen consistencia sin lógica manual repetida

## Para qué se hizo

- Mantener el modelo de negocio actual: cobro por usuario.
- Preparar la BD para el panel de suscripción (plan, estado, precio, próximo cobro, historial, método de pago).
- Evitar errores de datos con validaciones y restricciones.
- Mejorar rendimiento con índices.
- Facilitar operación y debugging con auditoría y registro de webhooks.

## Qué NO cambia

- No se cambió a cobro por tienda.
- La fuente de verdad de suscripción sigue siendo usuario_id en suscripciones.
- tienda.suscripcion_activa funciona como cache de visibilidad, no como fuente de cobro.
