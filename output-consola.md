PS C:\Users\Alexis\Documents\Trabajo\Comercio_En_Santander-develop>npm run dev

> comercio-en-santander@0.0.0 dev
> next dev

▲ Next.js 16.1.6 (Turbopack)
- Local:         http://localhost:3000
- Network:       http://192.168.1.7:3000
- Environments: .env.local
- Experiments (use with caution):
  ✓ webpackBuildWorker

✓ Starting...
⚠ Duplicate page detected. pages\index.js and pages\index.jsx resolve to /
⚠ Duplicate page detected. pages\index.js and pages\index.jsx resolve to /
✓ Ready in 3.1s
⚠ Duplicate page detected. pages\index.jsx and pages\index.js both resolve to /index.
[dotenv@17.2.4] injecting env (0) from backend\.env.local -- tip: 🛠️  run anywhere with `dotenvx run -- yourcommand`
[DATA_CACHE_TEST] primera carga desde BD - PLAZOLETAS - MISS
[DATA_CACHE_TEST] primera carga desde BD - ORGANIZACIONES - MISS
 GET / 200 in 2.5s (compile: 1859ms, proxy.ts: 544ms, render: 120ms)
 POST /api/usuarios/sync 200 in 2.2s (compile: 729ms, proxy.ts: 830ms, render: 611ms)
 GET /api/plazoletas/get-all?include_images=true&only_active=true 200 in 2.1s (compile: 1329ms, proxy.ts: 151ms, render: 623ms)
 POST /api/usuarios/sync 200 in 3.2s (compile: 1372ms, proxy.ts: 1130ms, render: 649ms)
 GET /api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad 200 in 2.2s (compile: 1339ms, proxy.ts: 163ms, render: 653ms)    
 GET /api/organizaciones?limit=100 200 in 2.1s (compile: 1324ms, proxy.ts: 146ms, render: 648ms)
⚠ Duplicate page detected. pages\index.jsx and pages\index.js both resolve to /index.
 GET / 200 in 112ms (compile: 27ms, proxy.ts: 36ms, render: 49ms)
 GET /debug-mobile-intro.js 404 in 408ms (compile: 224ms, render: 183ms)
 GET /diagnose-card-text-overrides.js 404 in 380ms (compile: 291ms, render: 88ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 200 in 472ms (compile: 335ms, proxy.ts: 101ms, render: 36ms)
[ImageCache] PRIMERA CARGA (Local): public/assets/ImagesBackgroundHome/intro/desktop/dron.jpg
[ImageCache] GUARDADO EN CACHE (Local): public/assets/ImagesBackgroundHome/intro/desktop/dron.jpg
[IMAGE_PROXY] Imagen local: assets/ImagesBackgroundHome/intro/desktop/dron.jpg - Cache: MISS
 GET /api/intro-images?path=assets%2FImagesBackgroundHome%2Fintro%2Fdesktop%2Fdron.jpg 200 in 381ms (compile: 176ms, proxy.ts: 110ms, render: 95ms)
[DATA_CACHE_TEST] segunda carga desde cache - ORGANIZACIONES - HIT
 GET /api/organizaciones?limit=100 200 in 35ms (compile: 10ms, proxy.ts: 18ms, render: 7ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571008412-329210281.jpg
 GET /api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad 200 in 865ms (compile: 119ms, proxy.ts: 125ms, render: 622ms)    
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768601179752-582953706.jpg
 POST /api/usuarios/sync 200 in 1030ms (compile: 157ms, proxy.ts: 95ms, render: 778ms)
 POST /api/usuarios/sync 200 in 1012ms (compile: 116ms, proxy.ts: 133ms, render: 764ms)
 POST /api/usuarios/sync 200 in 1175ms (compile: 107ms, proxy.ts: 94ms, render: 975ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571574391-553990968.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769569766812-595109600.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410240107-852902742.jpg
 POST /api/usuarios/sync 200 in 1206ms (compile: 164ms, proxy.ts: 94ms, render: 948ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570846072-448231282.jpg
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571008412-329210281.jpg - Size: 1480113B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571008412-329210281.jpg - Size: 1480113 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571008412-329210281.jpg 200 in 1413ms (compile: 48ms, proxy.ts: 21ms, render: 1344ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571472701-48296901.jpg
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571472701-48296901.jpg - Size: 439355B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571472701-48296901.jpg - Size: 439355 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571472701-48296901.jpg 200 in 257ms (compile: 11ms, proxy.ts: 20ms, render: 226ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410240107-852902742.jpg - Size: 268549B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410240107-852902742.jpg - Size: 268549 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1770410240107-852902742.jpg 200 in 981ms (compile: 11ms, proxy.ts: 71ms, render: 899ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570846072-448231282.jpg - Size: 273925B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570846072-448231282.jpg - Size: 273925 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769570846072-448231282.jpg 200 in 945ms (compile: 14ms, proxy.ts: 20ms, render: 911ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768946421694-943794150.avif
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768580436856-174880723.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768946421694-943794150.avif - Size: 72163B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768946421694-943794150.avif - Size: 72163 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1768946421694-943794150.avif 200 in 260ms (compile: 56ms, proxy.ts: 27ms, render: 177ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768946420764-398801699.png
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768601179752-582953706.jpg - Size: 2275740B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768601179752-582953706.jpg - Size: 2275740 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1768601179752-582953706.jpg 200 in 1801ms (compile: 21ms, proxy.ts: 30ms, render: 1751ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg - Size: 41797B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg - Size: 41797 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1770410239315-260587457.jpeg 200 in 417ms (compile: 17ms, proxy.ts: 30ms, render: 370ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571574391-553990968.jpg - Size: 1595917B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571574391-553990968.jpg - Size: 1595917 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571574391-553990968.jpg 200 in 1732ms (compile: 44ms, proxy.ts: 34ms, render: 1654ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768946420764-398801699.png - Size: 78182B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768946420764-398801699.png - Size: 78182 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1768946420764-398801699.png 200 in 440ms (compile: 12ms, proxy.ts: 34ms, render: 394ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571007778-841878426.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570845285-783009328.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571472133-162067002.png
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769569766812-595109600.jpg - Size: 2069587B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769569766812-595109600.jpg - Size: 2069587 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769569766812-595109600.jpg 200 in 2.1s (compile: 54ms, proxy.ts: 29ms, render: 2.0s)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571007778-841878426.png - Size: 18314B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571007778-841878426.png - Size: 18314 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571007778-841878426.png 200 in 360ms (compile: 41ms, proxy.ts: 52ms, render: 267ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571472133-162067002.png - Size: 38159B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571472133-162067002.png - Size: 38159 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571472133-162067002.png 200 in 361ms (compile: 61ms, proxy.ts: 56ms, render: 244ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570845285-783009328.png - Size: 39581B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570845285-783009328.png - Size: 39581 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769570845285-783009328.png 200 in 377ms (compile: 46ms, proxy.ts: 51ms, render: 280ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png - Size: 57164B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png - Size: 57164 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571573652-646785176.png 200 in 417ms (compile: 53ms, proxy.ts: 51ms, render: 313ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768580436856-174880723.jpg - Size: 4595020B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768580436856-174880723.jpg - Size: 4595020 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1768580436856-174880723.jpg 200 in 1571ms (compile: 77ms, proxy.ts: 30ms, render: 1465ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768601179062-829513229.png
[ImageCache] PRIMERA CARGA (Local): public/assets/ImagesBackgroundHome/intro/desktop/transeunte.jpg
[ImageCache] GUARDADO EN CACHE (Local): public/assets/ImagesBackgroundHome/intro/desktop/transeunte.jpg
[IMAGE_PROXY] Imagen local: assets/ImagesBackgroundHome/intro/desktop/transeunte.jpg - Cache: MISS
 GET /api/intro-images?path=assets%2FImagesBackgroundHome%2Fintro%2Fdesktop%2Ftranseunte.jpg 200 in 590ms (compile: 15ms, proxy.ts: 546ms, render: 29ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768601179062-829513229.png - Size: 26657B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768601179062-829513229.png - Size: 26657 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1768601179062-829513229.png 200 in 664ms (compile: 424ms, proxy.ts: 51ms, render: 190ms)
 GET /api/usuarios/me 200 in 968ms (compile: 528ms, proxy.ts: 50ms, render: 390ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 70ms (compile: 19ms, proxy.ts: 43ms, render: 8ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 59ms (compile: 18ms, proxy.ts: 34ms, render: 7ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 39ms (compile: 10ms, proxy.ts: 23ms, render: 6ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 46ms (compile: 10ms, proxy.ts: 29ms, render: 7ms)
 GET /api/usuarios/me 304 in 443ms (compile: 35ms, proxy.ts: 32ms, render: 377ms)
 GET /api/usuarios/me 304 in 598ms (compile: 19ms, proxy.ts: 27ms, render: 552ms)
 GET /api/notificaciones/stream 200 in 596ms (compile: 20ms, proxy.ts: 25ms, render: 550ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1770431732304-338054278.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1770410432515-912784131.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769804733016-324224699.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769803127294-807788587.png
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769804733016-324224699.png - Size: 38690B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769804733016-324224699.png - Size: 38690 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1769804733016-324224699.png 304 in 825ms (compile: 72ms, proxy.ts: 84ms, render: 669ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1770410432515-912784131.png - Size: 41797B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1770410432515-912784131.png - Size: 41797 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1770410432515-912784131.png 304 in 848ms (compile: 58ms, proxy.ts: 84ms, render: 706ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769469834483-837612072.png
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1770431732304-338054278.png - Size: 54700B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1770431732304-338054278.png - Size: 54700 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1770431732304-338054278.png 304 in 940ms (compile: 46ms, proxy.ts: 84ms, render: 809ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769225031273-853317483.png
 GET /Roboto-Regular.ttf 404 in 97ms (compile: 21ms, render: 76ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769803127294-807788587.png - Size: 251189B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769803127294-807788587.png - Size: 251189 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1769803127294-807788587.png 304 in 1076ms (compile: 82ms, proxy.ts: 74ms, render: 920ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769469834483-837612072.png - Size: 12466B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769469834483-837612072.png - Size: 12466 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1769469834483-837612072.png 304 in 251ms (compile: 23ms, proxy.ts: 33ms, render: 195ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769241108338-971750373.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769240822095-859845048.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769377147642-771373731.png
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769225031273-853317483.png - Size: 52200B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769225031273-853317483.png - Size: 52200 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1769225031273-853317483.png 304 in 498ms (compile: 39ms, proxy.ts: 38ms, render: 421ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769377147642-771373731.png - Size: 15082B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769377147642-771373731.png - Size: 15082 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1769377147642-771373731.png 304 in 324ms (compile: 24ms, proxy.ts: 49ms, render: 252ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769240822095-859845048.png - Size: 511827B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769240822095-859845048.png - Size: 511827 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1769240822095-859845048.png 304 in 455ms (compile: 20ms, proxy.ts: 49ms, render: 386ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769241108338-971750373.png - Size: 167589B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/uploads/1769241108338-971750373.png - Size: 167589 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fuploads%2F1769241108338-971750373.png 304 in 541ms (compile: 65ms, proxy.ts: 17ms, render: 460ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571007778-841878426.png
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571007778-841878426.png - Size: 18314 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571007778-841878426.png 200 in 111ms (compile: 42ms, proxy.ts: 59ms, render: 10ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png - Size: 57164 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571573652-646785176.png 200 in 136ms (compile: 53ms, proxy.ts: 67ms, render: 16ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768946420764-398801699.png
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768946420764-398801699.png - Size: 78182 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1768946420764-398801699.png 200 in 159ms (compile: 75ms, proxy.ts: 68ms, render: 17ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571472133-162067002.png
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571472133-162067002.png - Size: 38159 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571472133-162067002.png 200 in 173ms (compile: 101ms, proxy.ts: 60ms, render: 11ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg - Size: 41797 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1770410239315-260587457.jpeg 200 in 105ms (compile: 29ms, proxy.ts: 65ms, render: 12ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570845285-783009328.png
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570845285-783009328.png - Size: 39581 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769570845285-783009328.png 200 in 99ms (compile: 41ms, proxy.ts: 46ms, render: 12ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768601179062-829513229.png
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1768601179062-829513229.png - Size: 26657 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1768601179062-829513229.png 200 in 109ms (compile: 53ms, proxy.ts: 43ms, render: 13ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570471722-676096235.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571679467-240972797.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570470771-467826157.png
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571678759-224649376.png
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570470771-467826157.png - Size: 59797B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570470771-467826157.png - Size: 59797 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769570470771-467826157.png 304 in 737ms (compile: 61ms, proxy.ts: 55ms, render: 621ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571678759-224649376.png - Size: 48519B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571678759-224649376.png - Size: 48519 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571678759-224649376.png 304 in 773ms (compile: 35ms, proxy.ts: 77ms, render: 661ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570471722-676096235.jpg - Size: 1331485B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769570471722-676096235.jpg - Size: 1331485 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769570471722-676096235.jpg 304 in 1360ms (compile: 50ms, proxy.ts: 51ms, render: 1260ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571679467-240972797.jpg - Size: 1470341B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571679467-240972797.jpg - Size: 1470341 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571679467-240972797.jpg 304 in 1627ms (compile: 60ms, proxy.ts: 51ms, render: 1517ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png - Size: 57164 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571573652-646785176.png 200 in 62ms (compile: 22ms, proxy.ts: 28ms, render: 11ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg - Size: 41797 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1770410239315-260587457.jpeg 200 in 73ms (compile: 33ms, proxy.ts: 29ms, render: 11ms)
 GET /_next/data/development/plazoleta/tecnolog%C3%ADa.json?plazoletaId=tecnolog%C3%ADa 200 in 233ms (compile: 143ms, proxy.ts: 47ms, render: 43ms)
 GET /api/notificaciones/stream 200 in 74s (compile: 14ms, proxy.ts: 52ms, render: 74s)
 GET /api/notificaciones/stream 200 in 75s (compile: 100ms, proxy.ts: 32ms, render: 75s)
🔍 Buscando tiendas para categoría: Tecnología
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 265ms (compile: 162ms, proxy.ts: 96ms, render: 7ms)
📌 Categoría encontrada: { id: 15 }
 GET /api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad 304 in 832ms (compile: 84ms, proxy.ts: 87ms, render: 661ms)      
🏪 Tiendas con productos publicados en categoría: 8 productos: [
  { tienda_id: 63, estado_producto: 'publicado' },
  { tienda_id: 63, estado_producto: 'publicado' },
  { tienda_id: 63, estado_producto: 'publicado' },
  { tienda_id: 49, estado_producto: 'publicado' },
  { tienda_id: 61, estado_producto: 'publicado' },
  { tienda_id: 46, estado_producto: 'publicado' },
  { tienda_id: 63, estado_producto: 'publicado' },
  { tienda_id: 63, estado_producto: 'publicado' }
]
 GET /api/tiendas?categoria=Tecnolog%C3%ADa 304 in 1074ms (compile: 118ms, proxy.ts: 86ms, render: 869ms)
 POST /api/usuarios/sync 200 in 1073ms (compile: 156ms, proxy.ts: 96ms, render: 820ms)
 POST /api/cardsproductos 200 in 1097ms (compile: 158ms, proxy.ts: 86ms, render: 852ms)
 POST /api/usuarios/sync 200 in 1213ms (compile: 73ms, proxy.ts: 88ms, render: 1052ms)
 POST /api/usuarios/sync 200 in 908ms (compile: 11ms, proxy.ts: 33ms, render: 864ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 184ms (compile: 122ms, proxy.ts: 53ms, render: 9ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814655583-804722797.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814925036-393528084.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769816520353-272228136.webp
 POST /api/usuarios/sync 200 in 638ms (compile: 22ms, proxy.ts: 28ms, render: 589ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769796993308-742064785.jpg
 GET /api/tiendas/by-user?clerkUserId=user_38PM7DtEs3JyeA5RWaKP21cpEad 304 in 517ms (compile: 86ms, proxy.ts: 56ms, render: 375ms)      
 GET /api/usuarios/me 200 in 566ms (compile: 83ms, proxy.ts: 52ms, render: 431ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 117ms (compile: 19ms, proxy.ts: 91ms, render: 7ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769813152732-321912700.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769212460715-324961341.png
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769816520353-272228136.webp - Size: 18958B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769816520353-272228136.webp - Size: 18958 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fproductos%2F1769816520353-272228136.webp 304 in 718ms (compile: 52ms, proxy.ts: 38ms, render: 628ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769216483167-328269403.png
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814925036-393528084.jpg - Size: 33530B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814925036-393528084.jpg - Size: 33530 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fproductos%2F1769814925036-393528084.jpg 304 in 799ms (compile: 37ms, proxy.ts: 44ms, render: 718ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814655583-804722797.jpg - Size: 78381B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814655583-804722797.jpg - Size: 78381 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fproductos%2F1769814655583-804722797.jpg 304 in 974ms (compile: 25ms, proxy.ts: 44ms, render: 904ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769796993308-742064785.jpg - Size: 167589B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769796993308-742064785.jpg - Size: 167589 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fproductos%2F1769796993308-742064785.jpg 304 in 833ms (compile: 14ms, proxy.ts: 17ms, render: 803ms)
[DATA_CACHE_TEST] segunda carga desde cache - PLAZOLETAS - HIT
 GET /api/plazoletas/get-all?include_images=true&only_active=true 304 in 48ms (compile: 10ms, proxy.ts: 31ms, render: 7ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769786788026-327569353.webp
 GET /api/usuarios/me 304 in 413ms (compile: 10ms, proxy.ts: 18ms, render: 384ms)
 GET /api/notificaciones/stream 200 in 250ms (compile: 19ms, proxy.ts: 55ms, render: 176ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1770164471304-96536453.jpg
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814760524-712621121.jpg
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769786788026-327569353.webp - Size: 20860B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769786788026-327569353.webp - Size: 20860 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fproductos%2F1769786788026-327569353.webp 304 in 250ms (compile: 10ms, proxy.ts: 29ms, render: 212ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769813152732-321912700.jpg - Size: 71164B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769813152732-321912700.jpg - Size: 71164 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Ftiendas%2F1769813152732-321912700.jpg 304 in 934ms (compile: 31ms, proxy.ts: 28ms, render: 875ms)
[IMAGE_PROXY] PRIMERA CARGA (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769798540699-733037392.jpg
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814760524-712621121.jpg - Size: 4742B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769814760524-712621121.jpg - Size: 4742 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fproductos%2F1769814760524-712621121.jpg 304 in 261ms (compile: 22ms, proxy.ts: 23ms, render: 216ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769216483167-328269403.png - Size: 477431B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769216483167-328269403.png - Size: 477431 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Ftiendas%2F1769216483167-328269403.png 304 in 857ms (compile: 11ms, proxy.ts: 23ms, render: 824ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1770164471304-96536453.jpg - Size: 71541B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1770164471304-96536453.jpg - Size: 71541 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fproductos%2F1770164471304-96536453.jpg 304 in 389ms (compile: 17ms, proxy.ts: 31ms, render: 342ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769212460715-324961341.png - Size: 477431B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/tiendas/1769212460715-324961341.png - Size: 477431 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Ftiendas%2F1769212460715-324961341.png 304 in 1223ms (compile: 12ms, proxy.ts: 36ms, render: 1175ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1769571573652-646785176.png - Size: 57164 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1769571573652-646785176.png 200 in 99ms (compile: 23ms, proxy.ts: 66ms, render: 10ms)
[IMAGE_PROXY] HIT EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/plazoletas/1770410239315-260587457.jpeg - Size: 41797 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fplazoletas%2F1770410239315-260587457.jpeg 200 in 55ms (compile: 11ms, proxy.ts: 36ms, render: 9ms)
 GET /api/usuarios/me 304 in 430ms (compile: 27ms, proxy.ts: 28ms, render: 376ms)
[IMAGE_PROXY] GUARDADO EN CACHE (Contabo): https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769798540699-733037392.jpg - Size: 433759B
[IMAGE_PROXY] Imagen Contabo: https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/productos/1769798540699-733037392.jpg - Size: 433759 bytes
 GET /api/images/proxy?url=https%3A%2F%2Fusc1.contabostorage.com%2F12552a4c7eec483c95e0775164233023%3Apaseocomercio%2Fproductos%2F1769798540699-733037392.jpg 304 in 742ms (compile: 23ms, proxy.ts: 29ms, render: 691ms)
 GET /api/usuarios/me 304 in 495ms (compile: 26ms, proxy.ts: 42ms, render: 427ms)
 GET /api/notificaciones/stream 200 in 490ms (compile: 54ms, proxy.ts: 41ms, render: 395ms)