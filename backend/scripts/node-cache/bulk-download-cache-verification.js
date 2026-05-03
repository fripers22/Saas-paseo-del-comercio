import ImageStorageService from '../../../lib/storage/ImageStorageService.js';
import { supabaseAdmin } from '../../supabase/config/supabase.client.config.js';
const getCacheStats = () => ({
  enabled: false,
  note: 'server image cache removed in Sprint 9',
});
const getCache = () => null;

const DEFAULT_CONCURRENCY = 4;
const DEFAULT_LIMIT = 0;

const TABLES = [
  {
    name: 'imagen_plazoleta',
    columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large', 'variantes'],
  },
  {
    name: 'imagen_productos',
    columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large', 'variantes'],
  },
  {
    name: 'imagen_tienda',
    columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large', 'variantes'],
  },
  {
    name: 'imagen_organizacion',
    columns: ['url_imagen', 'url_thumb', 'url_medium', 'url_large', 'variantes'],
  },
  {
    name: 'imagen_valoracion_producto',
    columns: ['url_imagen'],
  },
];

const argv = process.argv.slice(2);
const argMap = new Map(argv.map((arg) => {
  const [key, value] = arg.split('=');
  return [key, value ?? true];
}));

const concurrency = Number(argMap.get('--concurrency')) || DEFAULT_CONCURRENCY;
const limit = Number(argMap.get('--limit')) || DEFAULT_LIMIT;

function looksLikeUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value);
}

function safeParseJson(value) {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed) return value;
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return value;
    }
  }
  return value;
}

function collectUrls(value, out) {
  if (!value) return;

  const parsed = safeParseJson(value);

  if (looksLikeUrl(parsed)) {
    out.add(parsed);
    return;
  }

  if (Array.isArray(parsed)) {
    parsed.forEach((item) => collectUrls(item, out));
    return;
  }

  if (typeof parsed === 'object') {
    Object.values(parsed).forEach((item) => collectUrls(item, out));
  }
}

async function fetchUrlsFromTable(table) {
  const { data, error } = await supabaseAdmin
    .from(table.name)
    .select(table.columns.join(','));

  if (error) {
    throw new Error(`[${table.name}] ${error.message}`);
  }

  const urls = new Set();

  (data || []).forEach((row) => {
    table.columns.forEach((column) => {
      collectUrls(row?.[column], urls);
    });
  });

  return urls;
}

function createLimiter(maxConcurrent) {
  let active = 0;
  const queue = [];

  const runNext = () => {
    while (active < maxConcurrent && queue.length > 0) {
      const next = queue.shift();
      active += 1;
      next()
        .catch(() => {})
        .finally(() => {
          active -= 1;
          runNext();
        });
    }
  };

  return function limitExec(task) {
    return new Promise((resolve, reject) => {
      queue.push(async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (err) {
          reject(err);
        }
      });
      runNext();
    });
  };
}

async function main() {
  console.log('VERIFY IMAGE CACHE - START');
  console.log(`Concurrency: ${concurrency} | Limit: ${limit || 'none'}`);

  const cacheBefore = getCacheStats();
  console.log(`Cache before: keys=${cacheBefore.keys} hits=${cacheBefore.hits} misses=${cacheBefore.misses}`);

  const allUrls = new Set();

  for (const table of TABLES) {
    const tableUrls = await fetchUrlsFromTable(table);
    tableUrls.forEach((url) => allUrls.add(url));
    console.log(`[${table.name}] urls=${tableUrls.size}`);
  }

  const imageStorage = ImageStorageService;
  const validStorageUrls = Array.from(allUrls).filter((url) => imageStorage.isValidUrl(url));

  const limitedUrls = limit > 0 ? validStorageUrls.slice(0, limit) : validStorageUrls;

  console.log(`Total urls: ${allUrls.size}`);
  console.log(`Storage urls válidas: ${validStorageUrls.length}`);
  console.log(`Processing: ${limitedUrls.length}`);

  const limiter = createLimiter(concurrency);
  const cache = getCache();

  const results = {
    cachedOk: 0,
    cachedMissing: 0,
    failed: 0,
    failures: [],
    missing: [],
  };

  await Promise.all(
    limitedUrls.map((url) => limiter(async () => {
      try {
        await imageStorage.downloadImage(url);
        const cached = cache.get(url);
        if (cached) {
          results.cachedOk += 1;
        } else {
          results.cachedMissing += 1;
          results.missing.push(url);
        }
      } catch (error) {
        results.failed += 1;
        results.failures.push({ url, error: error?.message || String(error) });
      }
    }))
  );

  const cacheAfter = getCacheStats();

  console.log('VERIFY IMAGE CACHE - SUMMARY');
  console.log(`Cached OK: ${results.cachedOk}`);
  console.log(`Cached missing after download: ${results.cachedMissing}`);
  console.log(`Failed downloads: ${results.failed}`);

  console.log(`Cache after: keys=${cacheAfter.keys} hits=${cacheAfter.hits} misses=${cacheAfter.misses}`);

  if (results.failed > 0) {
    console.log('Failures (first 20):');
    results.failures.slice(0, 20).forEach((item) => {
      console.log(`- ${item.url} | ${item.error}`);
    });
  }

  if (results.cachedMissing > 0) {
    console.log('Missing in cache after download (first 20):');
    results.missing.slice(0, 20).forEach((url) => {
      console.log(`- ${url}`);
    });
  }

  console.log('VERIFY IMAGE CACHE - END');
}

main().catch((error) => {
  console.error('VERIFY IMAGE CACHE - ERROR');
  console.error(error?.message || error);
  process.exitCode = 1;
});
