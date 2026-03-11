#!/usr/bin/env node

/**
 * Diagnóstico: edición de producto y render de múltiples imágenes
 *
 * Verifica:
 * 1) Si un producto con >=3 imágenes existe en BD
 * 2) Si productsService.fetchComplete devuelve campos completos para prefill
 * 3) Si el API GET /api/products/[id] responde success + product completo
 * 4) Si /api/cardsproductos reduce a una sola imagen (comportamiento esperado actual)
 */

import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

const { supabaseAdmin } = await import(
  pathToFileURL(path.join(projectRoot, 'backend/supabase/config/supabase.client.config.js')).href
);

const productsServiceModule = await import(
  pathToFileURL(path.join(projectRoot, 'backend/supabase/services/products.service.js')).href
);

const productsApiModule = await import(
  pathToFileURL(path.join(projectRoot, 'pages/api/products/[id].js')).href
);

const cardsApiModule = await import(
  pathToFileURL(path.join(projectRoot, 'pages/api/cardsproductos/index.js')).href
);

const productsService = productsServiceModule.default;
const productsApiHandler = productsApiModule.default;
const cardsApiHandler = cardsApiModule.default;

function createMockRes() {
  const payload = {
    statusCode: 200,
    headers: {},
    body: null,
  };

  return {
    ...payload,
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

function check(name, ok, extra = '') {
  console.log(`${ok ? '✅' : '❌'} ${name}${extra ? ` -> ${extra}` : ''}`);
  return ok;
}

console.log('========================================');
console.log('DIAGNÓSTICO: EDIT PRODUCT + IMÁGENES');
console.log('========================================\n');

// 1) Buscar producto con >=3 imágenes
const { data: imageRows, error: imageErr } = await supabaseAdmin
  .from('imagen_productos')
  .select('id_producto, url_imagen, activa, orden')
  .eq('activa', true)
  .order('id_producto', { ascending: true });

if (imageErr) {
  console.error('❌ Error consultando imagen_productos:', imageErr.message);
  process.exit(1);
}

const countByProduct = new Map();
for (const row of imageRows || []) {
  const current = countByProduct.get(row.id_producto) || 0;
  countByProduct.set(row.id_producto, current + 1);
}

const candidateEntry = Array.from(countByProduct.entries()).find(([, count]) => count >= 3);
if (!candidateEntry) {
  console.error('❌ No se encontró producto con >=3 imágenes activas en imagen_productos');
  process.exit(1);
}

const [productId, imageCount] = candidateEntry;
console.log(`🎯 Producto candidato: ID=${productId}, imágenes_activas=${imageCount}\n`);

let passed = 0;
let total = 0;

// 2) Servicio completo
let fullProduct = null;
try {
  fullProduct = await productsService.fetchComplete(productId);
} catch (e) {
  console.error('❌ productsService.fetchComplete lanzó error:', e.message);
}

total++; if (check('fetchComplete retorna producto', !!fullProduct)) passed++;

total++; if (check('fetchComplete retorna imágenes completas', Array.isArray(fullProduct?.images) && fullProduct.images.length >= 3, `images=${fullProduct?.images?.length || 0}`)) passed++;

total++; if (check('fetchComplete retorna descripcion', !!fullProduct?.description || !!fullProduct?.descripcion)) passed++;

total++; if (check('fetchComplete retorna cantidad/stock', fullProduct?.stock !== undefined || fullProduct?.cantidad !== undefined)) passed++;

total++; if (check('fetchComplete retorna estado', !!fullProduct?.status || !!fullProduct?.estado || !!fullProduct?.estado_producto)) passed++;

total++; if (check('fetchComplete retorna tags o etiquetas', (Array.isArray(fullProduct?.etiquetas) && fullProduct.etiquetas.length >= 0) || (Array.isArray(fullProduct?.tags) && fullProduct.tags.length >= 0))) passed++;

total++; if (check('fetchComplete retorna caracteristicas', (Array.isArray(fullProduct?.caracteristicas) && fullProduct.caracteristicas.length >= 0) || (Array.isArray(fullProduct?.customDetails) && fullProduct.customDetails.length >= 0))) passed++;

// 3) API /api/products/[id]
const reqProductApi = { method: 'GET', query: { id: String(productId) } };
const resProductApi = createMockRes();

await productsApiHandler(reqProductApi, resProductApi);

total++; if (check('API /api/products/[id] responde 200', resProductApi.statusCode === 200, `status=${resProductApi.statusCode}`)) passed++;

total++; if (check('API /api/products/[id] responde success=true', !!resProductApi.body?.success)) passed++;

total++; if (check('API /api/products/[id] incluye product.images >= 3', Array.isArray(resProductApi.body?.product?.images) && resProductApi.body.product.images.length >= 3, `images=${resProductApi.body?.product?.images?.length || 0}`)) passed++;

// 4) API cardsproductos (comportamiento actual)
const reqCardsApi = {
  method: 'POST',
  query: {},
  body: {
    storeId: fullProduct?.storeId || fullProduct?.tienda_id,
    status: null,
    limit: 100,
    offset: 0,
  },
};
const resCardsApi = createMockRes();

await cardsApiHandler(reqCardsApi, resCardsApi);

const cardsProduct = (resCardsApi.body?.products || []).find((p) => p.id === productId);

total++; if (check('API /api/cardsproductos responde 200', resCardsApi.statusCode === 200, `status=${resCardsApi.statusCode}`)) passed++;

total++; if (check('Producto existe en cardsproductos', !!cardsProduct)) passed++;

total++; if (check('cardsproductos mantiene imagen principal (campo image)', !!cardsProduct?.image)) passed++;
total++; if (check('cardsproductos expone images[] para fallback edición', Array.isArray(cardsProduct?.images) && cardsProduct.images.length >= 3, `images=${cardsProduct?.images?.length || 0}`)) passed++;
total++; if (check('cardsproductos expone descripción para fallback edición', typeof cardsProduct?.description === 'string')) passed++;
total++; if (check('cardsproductos expone cantidad/stock para fallback edición', cardsProduct?.cantidad !== undefined || cardsProduct?.stock !== undefined)) passed++;
total++; if (check('cardsproductos expone estado para fallback edición', !!cardsProduct?.estado || !!cardsProduct?.status)) passed++;

console.log('\n----------------------------------------');
console.log(`RESULTADO: ${passed}/${total} checks OK`);
console.log('----------------------------------------\n');

if (passed !== total) {
  process.exit(1);
}
