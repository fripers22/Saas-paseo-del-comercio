Build Error


Module not found: Can't resolve '../../backend/cache/contaboImageCache.js'
./lib/storage/adapters/ContaboAdapter.js (22:1)

Module not found: Can't resolve '../../backend/cache/contaboImageCache.js'
  20 | import https from 'https';
  21 | import { PROVIDER_CONFIGS } from '../config.js';
> 22 | import { getCachedImage, setCachedImage } from '../../backend/cache/contaboImageCache.js';
     | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  23 |
  24 | /**
  25 |  * Cliente S3 para Contabo (singleton)

Import trace:
  Route:
    ./lib/storage/adapters/ContaboAdapter.js
    ./lib/storage/ImageStorageService.js
    ./pages/api/images/proxy.js

https://nextjs.org/docs/messages/module-not-found