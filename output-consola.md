PS C:\Users\Alexis\Documents\Trabajo\Comercio_En_Santander-develop> git commit -m "agregar esquema SQL base para suscripciones por usuario (ePayco)" -m "Se incorpora la base de datos inicial para la pasarela de pagos ePayco
>> con modelo de cobro por usuario (no por tienda).
>>
>> Incluye:
>> - Nuevas tablas de pagos y suscripciones:
>>   planes_suscripcion, clientes_epayco, suscripciones, historial_pagos, webhook_events.        
>> - ENUMs, constraints e índices para integridad y rendimiento.
>> - Soporte de idempotencia y trazabilidad de webhooks.
>> - Campos de cache en tienda para visibilidad pública:
>>   suscripcion_activa y fecha_vencimiento_suscripcion.
>> - Triggers para sincronizar visibilidad de tiendas según estado de suscripción.
>> - Documentación breve con resumen de ajustes y objetivo del diseño.
>>
>> También se dejó documentado como "Por desarrollar" el filtrado global
>> de visibilidad pública en endpoints fuera del flujo de pagos."
error: pathspec 'Por' did not match any file(s) known to git
error: pathspec 'desarrollar el filtrado global
de visibilidad pública en endpoints fuera del flujo de pagos.' did not match any file(s) known to git