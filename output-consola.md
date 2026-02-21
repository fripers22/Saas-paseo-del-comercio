1) Modelo de negocio de cobro

¿Cobrarán solo productos físicos, solo servicios, o ambos?.
- Se cobra por servicio ya que la funcion del sistema es un centro comercial que da visibilidad a las tiendas y productos que estan registrados en su interior permitiendoles tener un local en el centro comerccial de formra digital y mover publico organico o de pago, entonces el  cobro que s eva a hacer es con el fin de que los usuarios antes de crear una tienda, producto o tener acceso al dashboard primero realice la adquisicion de un plan dentro del centro comercial y hay entrar epayco como pasarela de pagos.

¿Necesitan pagos únicos, suscripciones, o ambos?
- El pago se realiza mediante suscripciones que puedne ser de difernetes planes como por ejemplo el mes, cada tres meses o el año.

¿Habrá pago total o también cuotas/abonos parciales?
- De momento es pago total del plan que el usuario elija y suscripcion al plan.

2) Flujo de checkout

¿El checkout vive dentro de tu app (embedded) o redirigido a ePayco?
- Hay si no tengo conocimiento de eso, pero considero que seria bueno que si te refieres a las suscripciones y renovaciones, que de eso se encargue directamente epayco.

¿Quieres “pagar ahora” en la ficha del producto o carrito con múltiples ítems?
- No, como tal el lugar en donde se van a mostrar los planes en el boton de crear tienda o entrar al dashboard, con el fin de que los usuarios que no hayan creado una tienda y vayan a crear una se analice si cuentan con un plan o no y dependiendo de eso les muestre los planes disponibles o les de acceso a crear tienda y los demas apartados que son parte de la suscripcion como por ejemplo el dashboard, secciones del dahsboard, etc.

¿Se requiere checkout como invitado o solo usuarios autenticados?
- Solo usuarios que ya esten logueados en el sistema.

3) Métodos y alcance

¿Qué métodos habilitarán primero? (tarjeta, PSE, Nequi, Daviplata, efectivo, etc.)
- Considero que todos los metodos posibles, principalmente tarjeta, PSE, nequi...

¿Operarán solo en Colombia inicialmente?
- Si solo el colombia se iniciara la operacion inicialmente.

¿Manejarán una sola moneda (COP) o varias?
- Si los planes estaran digitados en dolar estadounidense USD.

4) Estados y ciclo de pago

¿Qué estados necesitan en el sistema? (pendiente, aprobado, rechazado, expirado, reembolsado)
- Considero que seria pertinente manejar todos los estados, pero como no tengo conocimientos avanzados del tema que me sugieres?

¿Permitirán reintentos de pago desde el front?
- Osea si te refieres a que si un pago falla y el usuario intenta hacer el proceso nuevamente, entonces si, si se dara esa opcion de reintentar hacer el pago.

¿Necesitan cancelación/reembolso desde panel admin?
- Si el dashboard en la seccion de Suscripciones tendra la opcion de cancelar suscripcion pero sin opcion de rembolso.

5) Webhooks y consistencia

¿Aceptas que el estado final lo gobierne webhook (fuente de verdad)?
- No se a que te refieres, me puedes explicar?

¿Qué pasa si webhook llega duplicado o tarde? (idempotencia obligatoria)
-  Explicame porque no entiendo a que te refieres.

¿Tienen SLA de notificación al comercio/usuario cuando cambia estado?
- Si tenemos una seccion de notificaciones pero de momento solo cumple la funcion de notificar sobre acciones que realiza una organizacion, pero si considero que esa seccion tambien deberia notificar a los usuarios de pagos exitosos, de pagos fallidos, etc..


6) Arquitectura técnica actual

¿Confirmas que seguimos con Next.js + rutas API para backend BFF?
- Si de momento asi es como funciona el sistema.

¿La persistencia de pagos será en Supabase (tablas nuevas) desde el inicio?
- En teoria no, segun lo que investigue epayco se encarga de eso, lo unico es que en el JSON que se le envia se debe especificar cada cuanto se debe realizar ese cobro, en teoria pero si quieres investiga y notificame.

¿Quieres separar por capas: domain / application / infrastructure / interfaces o prefieres algo más simple por feature?
- Quiero algo sencillo y escalable con el fin de que: 1. No este anclado a ninguna funcion del sistema osea que no se pueda romper por error al modificar alguna funcion X que no tenga que ver con la pasarela de pagos. 2. Que si mas adelante decidimos incorporar alguna funcion de pago de epayco se pued ahacer sin complegidad o si quiero incorporar otra pasarela de pagos que no tenga problema al integrarla con la que ya va a exitir.

7) Seguridad y cumplimiento

¿Qué nivel de logging desean (mínimo, auditoría completa)?
- Que me sugieres?

¿Guardarán solo tokens/referencias (sin datos sensibles de tarjeta), correcto?
- No queremos tener fallos de seguridad o problemas con los clientes por ende queremos que epayco se encargue de almacenar esa informacion, pero si tenemos que almacenar algo nosotros entonces que sea informacion poco sensible o dificil de decifrar.

¿Necesitan firma/verificación criptográfica para callbacks de ePayco desde día 1?
- Explicame que fin tiene ese termino que me acabas de nombrar.

8) Operación y despliegue

¿Habrá sandbox y producción con llaves separadas por entorno?
- No se a que te refieres.

¿Quién administrará credenciales (variables de entorno centralizadas)?
- Que me sugieres?

¿Necesitan feature flag para activar ePayco por tienda/organización?
- Que es eso?


