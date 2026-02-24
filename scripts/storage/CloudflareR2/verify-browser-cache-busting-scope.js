#!/usr/bin/env node

/**
 * Verifica alcance del cache-busting en navegador (sin BD)
 * - Simula localStorage/window
 * - Comprueba que solo URLs "tocadas" reciben ?v=
 */

import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../');

// Simular entorno browser mínimo
const store = new Map();
global.window = {
  location: { origin: 'http://localhost:3000' },
  localStorage: {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  },
};

const imageProxyModule = await import(
  pathToFileURL(path.join(projectRoot, 'src/shared/utils/imageProxy.js')).href
);

const {
  toProxyUrl,
  touchImageUrlVersions,
  getImageUrlVersion,
} = imageProxyModule;

const urls = {
  plazoletaLogoLegacy: 'https://usc1.contabostorage.com/paseocomercio/plazoletas/logo-123.gif',
  plazoletaFondoLegacy: 'https://usc1.contabostorage.com/paseocomercio/plazoletas/fondo-123-large.jpg',
  plazoletaFondoR2: 'https://pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev/plazoletas/fondo-r2-large.jpg',
  productoLegacy: 'https://usc1.contabostorage.com/paseocomercio/productos/producto-999-large.jpg',
  localImage: '/assets/categories/comidas.png'
};

console.log('========================================');
console.log('TEST: ALCANCE CACHE-BUSTING NAVEGADOR');
console.log('========================================\n');

console.log('1) Estado inicial (sin touch):');
console.log('- Producto legacy sin touch =>', toProxyUrl(urls.productoLegacy));
console.log('- Plazoleta R2 sin touch =>', toProxyUrl(urls.plazoletaFondoR2));
console.log('');

console.log('2) Aplicando touch SOLO a URLs de plazoleta...');
touchImageUrlVersions([
  urls.plazoletaLogoLegacy,
  urls.plazoletaFondoLegacy,
  urls.plazoletaFondoR2,
]);
console.log('✓ touch aplicado\n');

const logoVersion = getImageUrlVersion(urls.plazoletaLogoLegacy);
const fondoVersion = getImageUrlVersion(urls.plazoletaFondoLegacy);
const productoVersion = getImageUrlVersion(urls.productoLegacy);

console.log('3) Versiones guardadas:');
console.log(`- Plazoleta logo version: ${logoVersion ? 'SI' : 'NO'}`);
console.log(`- Plazoleta fondo version: ${fondoVersion ? 'SI' : 'NO'}`);
console.log(`- Producto version: ${productoVersion ? 'SI' : 'NO'}`);
console.log('');

const out = {
  plazoletaLogo: toProxyUrl(urls.plazoletaLogoLegacy),
  plazoletaFondo: toProxyUrl(urls.plazoletaFondoLegacy),
  plazoletaR2: toProxyUrl(urls.plazoletaFondoR2),
  producto: toProxyUrl(urls.productoLegacy),
  local: toProxyUrl(urls.localImage),
};

console.log('4) URLs finales:');
console.log('- Plazoleta logo =>', out.plazoletaLogo);
console.log('- Plazoleta fondo =>', out.plazoletaFondo);
console.log('- Plazoleta R2 =>', out.plazoletaR2);
console.log('- Producto (no tocado) =>', out.producto);
console.log('- Local =>', out.local);
console.log('');

const checks = [
  {
    name: 'Plazoleta legacy pasa por proxy + version',
    ok: out.plazoletaLogo.includes('/api/images/proxy?url=') && out.plazoletaLogo.includes('&v='),
  },
  {
    name: 'Plazoleta R2 directa + version',
    ok: out.plazoletaR2.startsWith('https://pub-') && out.plazoletaR2.includes('?v='),
  },
  {
    name: 'Producto no tocado NO recibe version',
    ok: out.producto.includes('/api/images/proxy?url=') && !out.producto.includes('&v='),
  },
  {
    name: 'Local no externa se mantiene sin version',
    ok: out.local === urls.localImage,
  },
];

const passed = checks.filter(c => c.ok).length;

console.log('5) Validación:');
checks.forEach((c) => {
  console.log(`${c.ok ? '✅' : '❌'} ${c.name}`);
});

console.log('\n========================================');
console.log(`RESULTADO: ${passed}/${checks.length} OK`);
console.log('========================================\n');

if (passed !== checks.length) {
  process.exit(1);
}
