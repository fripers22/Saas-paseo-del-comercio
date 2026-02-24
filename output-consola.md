  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1',
    '__client_uat'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901753952-c76zwv',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901753952-c76zwv',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 4
}
 POST /api/usuarios/sync 200 in 135ms (compile: 16ms, proxy.ts: 110ms, render: 9ms)
 GET /api/organizaciones?limit=100 200 in 740ms (compile: 266ms, proxy.ts: 84ms, render: 390ms)
ℹ️ [API/tiendas/by-user] Resultado consulta usuario {
  requestId: 'by-user-1771901753750-7hs2b6',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  usuarioEncontrado: true,
  usuarioId: 69
}
ℹ️ [API/tiendas/by-user] Paso 2: consultando tiendas por id_proopietario {
  requestId: 'by-user-1771901753750-7hs2b6',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  usuarioId: 69
}
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: MISS
 GET /api/plazoletas/get-all?include_images=true&only_active=true 200 in 1243ms (compile: 95ms, proxy.ts: 32ms, render: 1116ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 200 in 54ms (compile: 11ms, proxy.ts: 29ms, render: 14ms)   
ℹ️ [API/tiendas/by-user] Resultado consulta tiendas {
  requestId: 'by-user-1771901753750-7hs2b6',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  count: 1,
  muestra: [ { id: 98, id_propietario: 69, nombre: 'prueba' } ]
}
ℹ️ [API/tiendas/by-user] Fin de request {
  requestId: 'by-user-1771901753750-7hs2b6',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  duracionMs: 815
}
 GET /api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad 200 in 1028ms (compile: 130ms, proxy.ts: 74ms, render: 823ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 151ms (compile: 89ms, proxy.ts: 52ms, render: 10ms)  
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771332199304-72278714... (53803 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771332199304-722787147-medium.jpg&v=1771893283506 304 in 1777ms (compile: 1203ms, proxy.ts: 53ms, render: 521ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771333143312-11867087... (63426 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771333143312-118670873-medium.jpg&v=1771893283544 304 in 1727ms (compile: 33ms, proxy.ts: 1299ms, render: 394ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771268452611-50134349... (51234 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771268452611-501343497-medium.jpg&v=1771893283540 304 in 1808ms (compile: 1295ms, proxy.ts: 80ms, render: 432ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771333603169-72340638... (40530 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771333603169-723406383-medium.jpg&v=1771893283547 304 in 1740ms (compile: 34ms, proxy.ts: 1273ms, render: 434ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771267404803-45327217... (39496 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771267404803-453272171-medium.jpg&v=1771893283516 304 in 1891ms (compile: 1191ms, proxy.ts: 56ms, render: 644ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771332988754-97310920... (10681 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771332988754-973109202-medium.jpg&v=1771893283537 304 in 1895ms (compile: 1294ms, proxy.ts: 61ms, render: 540ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 171ms (compile: 42ms, proxy.ts: 116ms, render: 13ms) 
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771334016562-29394649... (68049 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771334016562-293946490-medium.jpg&v=1771893283552 304 in 368ms (compile: 67ms, proxy.ts: 54ms, render: 247ms)
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:56:05 GMT; Current date: Tue, 24 Feb 2026 02:55:56 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771269967652-36207217... (7973 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771269967652-362072171-medium.jpg&v=1771893283571 304 in 361ms (compile: 119ms, proxy.ts: 34ms, render: 208ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771269683715-79119234... (21370 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771269683715-791192344-medium.jpg&v=1771893283575 304 in 382ms (compile: 108ms, proxy.ts: 64ms, render: 209ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771269966481-89452619... (182928 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771269966481-894526191.gif&v=1771893283570 304 in 499ms (compile: 73ms, proxy.ts: 68ms, render: 358ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771268451279-39198482... (236036 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771268451279-391984827.gif&v=1771893283539 304 in 625ms (compile: 54ms, proxy.ts: 114ms, render: 457ms)
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:56:06 GMT; Current date: Tue, 24 Feb 2026 02:55:57 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771332987779-52929623... (210064 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771332987779-529296235.gif&v=1771893283536 304 in 673ms (compile: 33ms, proxy.ts: 51ms, render: 589ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771269681972-90361530... (191836 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771269681972-903615301.gif&v=1771893283574 304 in 759ms (compile: 46ms, proxy.ts: 53ms, render: 660ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771265542290-59631901... (256983 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771265542290-596319011.gif&v=1771893283514 304 in 824ms (compile: 56ms, proxy.ts: 36ms, render: 732ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771334015735-54121955... (259133 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771334015735-54121955.gif&v=1771893283551 304 in 651ms (compile: 11ms, proxy.ts: 17ms, render: 622ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT 
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 102ms (compile: 60ms, proxy.ts: 33ms, render: 9ms)   
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771333601845-39125089... (246343 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771333601845-391250899.gif&v=1771893283546 304 in 829ms (compile: 11ms, proxy.ts: 34ms, render: 784ms)
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771332197846-18240461... (233248 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771332197846-182404611.gif&v=1771893283504 304 in 554ms (compile: 11ms, proxy.ts: 25ms, render: 517ms)
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:56:07 GMT; Current date: Tue, 24 Feb 2026 02:55:57 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
Clerk: Refreshing the session token resulted in an infinite redirect loop. This usually means that your Clerk instance keys do not match - make sure to copy the correct publishable and secret keys from the Clerk dashboard.
Clerk: Refreshing the session token resulted in an infinite redirect loop. This usually means that your Clerk instance keys do not match - make sure to copy the correct publishable and secret keys from the Clerk dashboard.
[IMAGE_STORAGE_CACHE] Guardado: r2-object:paseodelcomercio/plazoletas/1771333142150-20713367... (232240 bytes)
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2Fpaseocomercio%2Fplazoletas%2F1771333142150-207133672.gif&v=1771893283543 304 in 393ms (compile: 24ms, proxy.ts: 34ms, render: 335ms)
 GET /login?redirect_url=%2Fdashboard 200 in 104ms (compile: 25ms, proxy.ts: 19ms, render: 60ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901759058-62zime',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__clerk_redirect_count',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901759058-62zime',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901759058-62zime',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 4
}
 POST /api/usuarios/sync 200 in 74ms (compile: 24ms, proxy.ts: 41ms, render: 9ms)
 GET /_next/data/development/login.json?redirect_url=%2Fdashboard 200 in 66ms (compile: 19ms, proxy.ts: 16ms, render: 30ms)   
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:56:10 GMT; Current date: Tue, 24 Feb 2026 02:56:01 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:56:11 GMT; Current date: Tue, 24 Feb 2026 02:56:01 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:56:11 GMT; Current date: Tue, 24 Feb 2026 02:56:02 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
Clerk: Refreshing the session token resulted in an infinite redirect loop. This usually means that your Clerk instance keys do not match - make sure to copy the correct publishable and secret keys from the Clerk dashboard.
 GET / 200 in 85ms (compile: 21ms, proxy.ts: 19ms, render: 45ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901763793-ldn0gs',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__clerk_redirect_count',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901763793-ldn0gs',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901763793-ldn0gs',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 4
}
 POST /api/usuarios/sync 200 in 154ms (compile: 79ms, proxy.ts: 64ms, render: 11ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901763817-itmurd',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__clerk_redirect_count',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {        
  requestId: 'sync-1771901763817-itmurd',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901763817-itmurd',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 POST /api/usuarios/sync 200 in 174ms (compile: 97ms, proxy.ts: 67ms, render: 10ms)
ℹ️ [API/tiendas/by-user] Inicio de búsqueda de tiendas por usuaario {
  requestId: 'by-user-1771901763831-91ggei',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  clerkUserId: 'user_38PM7DtEs3JyeA5RWaKP21cpEad',
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__clerk_redirect_count',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
ℹ️ [API/tiendas/by-user] Paso 1: consultando usuario por clerkUUserId {
  requestId: 'by-user-1771901763831-91ggei',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad'
}
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901763858-q8oek8',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__clerk_redirect_count',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {        
  requestId: 'sync-1771901763858-q8oek8',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901763858-q8oek8',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 5
}
 POST /api/usuarios/sync 200 in 209ms (compile: 123ms, proxy.ts: 75ms, render: 10ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901763872-3fcq33',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__clerk_redirect_count',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {        
  requestId: 'sync-1771901763872-3fcq33',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901763872-3fcq33',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 POST /api/usuarios/sync 200 in 210ms (compile: 130ms, proxy.ts: 71ms, render: 8ms)
ℹ️ [API/tiendas/by-user] Resultado consulta usuario {
  requestId: 'by-user-1771901763831-91ggei',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  usuarioEncontrado: true,
  usuarioId: 69
}
ℹ️ [API/tiendas/by-user] Paso 2: consultando tiendas por id_proopietario {
  requestId: 'by-user-1771901763831-91ggei',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  usuarioId: 69
}
ℹ️ [API/tiendas/by-user] Resultado consulta tiendas {
  requestId: 'by-user-1771901763831-91ggei',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  count: 1,
  muestra: [ { id: 98, id_propietario: 69, nombre: 'prueba' } ]
}
ℹ️ [API/tiendas/by-user] Fin de request {
  requestId: 'by-user-1771901763831-91ggei',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  duracionMs: 797
}
 GET /api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad 200 in 982ms (compile: 105ms, proxy.ts: 70ms, render: 807ms)
 GET /_next/data/development/index.json 200 in 95ms (compile: 23ms, proxy.ts: 31ms, render: 41ms)
 GET /_next/data/development/index.json 200 in 110ms (compile: 42ms, proxy.ts: 25ms, render: 43ms)
[DATA_CACHE_TEST] segunda carga desde cache - ORGANIZACIONES - HIT
 GET /api/organizaciones?limit=100 200 in 109ms (compile: 66ms, proxy.ts: 38ms, render: 6ms)
 GET /_next/data/development/login.json 200 in 90ms (compile: 24ms, proxy.ts: 30ms, render: 36ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 49ms (compile: 14ms, proxy.ts: 24ms, render: 10ms)   
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 45ms (compile: 17ms, proxy.ts: 21ms, render: 8ms)    
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 50ms (compile: 16ms, proxy.ts: 23ms, render: 11ms)   
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 41ms (compile: 13ms, proxy.ts: 19ms, render: 9ms)    
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:57:13 GMT; Current date: Tue, 24 Feb 2026 02:57:04 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:57:14 GMT; Current date: Tue, 24 Feb 2026 02:57:05 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:57:14 GMT; Current date: Tue, 24 Feb 2026 02:57:05 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
Clerk: Clock skew detected. This usually means that your system clock is inaccurate. Clerk will attempt to account for the clock skew in development.

To resolve this issue, make sure your system's clock is set to the correct time (e.g. turn off and on automatic time synchronization).

---

JWT issued at date claim (iat) is in the future. Issued at date: Tue, 24 Feb 2026 02:57:15 GMT; Current date: Tue, 24 Feb 2026 02:57:05 GMT; (reason=token-iat-in-the-future, token-carrier=cookie)
Clerk: Refreshing the session token resulted in an infinite redirect loop. This usually means that your Clerk instance keys do not match - make sure to copy the correct publishable and secret keys from the Clerk dashboard.
 GET / 200 in 90ms (compile: 22ms, proxy.ts: 28ms, render: 41ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 58ms (compile: 19ms, proxy.ts: 21ms, render: 18ms)   
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 69ms (compile: 16ms, proxy.ts: 40ms, render: 13ms)   
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 116ms (compile: 79ms, proxy.ts: 27ms, render: 10ms)  
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901827691-tezfmy',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    '__clerk_redirect_count',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901827691-tezfmy',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901827691-tezfmy',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 4
}
 POST /api/usuarios/sync 200 in 182ms (compile: 74ms, proxy.ts: 99ms, render: 9ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901827703-1kae8b',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    '__clerk_redirect_count',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {        
  requestId: 'sync-1771901827703-1kae8b',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901827703-1kae8b',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 POST /api/usuarios/sync 200 in 189ms (compile: 82ms, proxy.ts: 99ms, render: 8ms)
ℹ️ [API/tiendas/by-user] Inicio de búsqueda de tiendas por usuaario {
  requestId: 'by-user-1771901827719-wjbplv',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  clerkUserId: 'user_38PM7DtEs3JyeA5RWaKP21cpEad',
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    '__clerk_redirect_count',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
ℹ️ [API/tiendas/by-user] Paso 1: consultando usuario por clerkUUserId {
  requestId: 'by-user-1771901827719-wjbplv',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad'
}
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901827747-i15fyt',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    '__clerk_redirect_count',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901827747-i15fyt',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901827747-i15fyt',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 POST /api/usuarios/sync 200 in 224ms (compile: 108ms, proxy.ts: 108ms, render: 8ms)
[DATA_CACHE_TEST] segunda carga desde cache - ORGANIZACIONES - HIT
 GET /api/organizaciones?limit=100 200 in 223ms (compile: 115ms, proxy.ts: 102ms, render: 6ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901827781-4d7kaj',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    '__clerk_redirect_count',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {        
  requestId: 'sync-1771901827781-4d7kaj',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901827781-4d7kaj',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 POST /api/usuarios/sync 200 in 182ms (compile: 106ms, proxy.ts: 68ms, render: 8ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 65ms (compile: 15ms, proxy.ts: 39ms, render: 10ms)   
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
📄 [API/PLAZOLETAS] 18 plazas devueltas | Cache: HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 66ms (compile: 22ms, proxy.ts: 36ms, render: 9ms)    
ℹ️ [API/tiendas/by-user] Resultado consulta usuario {
  requestId: 'by-user-1771901827719-wjbplv',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  usuarioEncontrado: true,
  usuarioId: 69
}
ℹ️ [API/tiendas/by-user] Paso 2: consultando tiendas por id_proopietario {
  requestId: 'by-user-1771901827719-wjbplv',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  usuarioId: 69
}
ℹ️ [API/tiendas/by-user] Resultado consulta tiendas {
  requestId: 'by-user-1771901827719-wjbplv',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  count: 1,
  muestra: [ { id: 98, id_propietario: 69, nombre: 'prueba' } ]
}
ℹ️ [API/tiendas/by-user] Fin de request {
  requestId: 'by-user-1771901827719-wjbplv',
  method: 'GET',
  url: '/api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad',
  duracionMs: 895
}
 GET /api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad 200 in 1093ms (compile: 95ms, proxy.ts: 99ms, render: 900ms)
 GET /dashboard 200 in 96ms (compile: 21ms, proxy.ts: 32ms, render: 44ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901837799-gtn7dz',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1',
    '__client_uat'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901837799-gtn7dz',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901837799-gtn7dz',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 POST /api/usuarios/sync 200 in 93ms (compile: 40ms, proxy.ts: 45ms, render: 9ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901837811-rubf0h',
  method: 'GET',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1',
    '__client_uat'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901837811-rubf0h',
  method: 'GET',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901837811-rubf0h',
  method: 'GET',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 GET /api/usuarios/sync 200 in 102ms (compile: 48ms, proxy.ts: 46ms, render: 9ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901837831-g2m4iz',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1',
    '__client_uat'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {        
  requestId: 'sync-1771901837831-g2m4iz',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901837831-g2m4iz',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 POST /api/usuarios/sync 200 in 120ms (compile: 60ms, proxy.ts: 52ms, render: 7ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901837841-ma4fpv',
  method: 'POST',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1',
    '__client_uat'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {        
  requestId: 'sync-1771901837841-ma4fpv',
  method: 'POST',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901837841-ma4fpv',
  method: 'POST',
  url: '/api/usuarios/sync',
  duracionMs: 5
}
 POST /api/usuarios/sync 200 in 130ms (compile: 66ms, proxy.ts: 54ms, render: 10ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901838161-yui2d2',
  method: 'GET',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1',
    '__client_uat'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901838161-yui2d2',
  method: 'GET',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901838161-yui2d2',
  method: 'GET',
  url: '/api/usuarios/sync',
  duracionMs: 4
}
 GET /api/usuarios/sync 200 in 34ms (compile: 10ms, proxy.ts: 14ms, render: 10ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901838511-4zfhqi',
  method: 'GET',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1',
    '__client_uat'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901838511-4zfhqi',
  method: 'GET',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901838511-4zfhqi',
  method: 'GET',
  url: '/api/usuarios/sync',
  duracionMs: 3
}
 GET /api/usuarios/sync 200 in 32ms (compile: 10ms, proxy.ts: 13ms, render: 9ms)
ℹ️ [API/usuarios/sync] Request recibida {
  requestId: 'sync-1771901838905-hixqsg',
  method: 'GET',
  url: '/api/usuarios/sync',
  userId: null,
  hasCookieHeader: true,
  cookieNames: [
    '__clerk_db_jwt',
    '__clerk_db_jwt__TSq3ND1',
    '__refresh__TSq3ND1',
    'clerk_active_context',
    '__session',
    '__session__TSq3ND1',
    '__client_uat__TSq3ND1',
    '__client_uat'
  ]
}
⚠️ [API/usuarios/sync] Sin sesión de Clerk en request {
  requestId: 'sync-1771901838905-hixqsg',
  method: 'GET',
  url: '/api/usuarios/sync'
}
ℹ️ [API/usuarios/sync] Fin de request {
  requestId: 'sync-1771901838905-hixqsg',
  method: 'GET',
  url: '/api/usuarios/sync',
  duracionMs: 4
}
 GET /api/usuarios/sync 200 in 78ms (compile: 36ms, proxy.ts: 32ms, render: 9ms)
