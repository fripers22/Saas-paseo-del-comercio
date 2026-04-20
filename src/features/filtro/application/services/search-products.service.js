import { calculateRelevance } from './search-scoring.service.js';

const PRODUCT_RELEVANCE_MIN = 2;

function calculateProductScore(product, query) {
  let totalScore = 0;

  totalScore += calculateRelevance(product.nombre, query, 'name');

  if (product.descripcion) {
    totalScore += calculateRelevance(product.descripcion, query, 'description');
  }

  if (product.categoria?.nombre) {
    totalScore += calculateRelevance(product.categoria.nombre, query, 'category');
  }

  if (product.tienda?.nombre_tienda) {
    totalScore += calculateRelevance(product.tienda.nombre_tienda, query, 'store');
  }

  return totalScore;
}

function selectProductImage(images = []) {
  const sortedImages = images
    .filter((image) => image.activa !== false)
    .sort((left, right) => (left.orden || 999) - (right.orden || 999));

  return sortedImages[0] || null;
}

function mapProductResult(product) {
  const mainImage = selectProductImage(product.imagen_productos || []);

  return {
    id: product.id,
    type: 'product',
    name: product.nombre,
    description: product.descripcion,
    price: product.precio_base,
    rating: product.calificacion_promedio || 0,
    reviewCount: product.total_valoracion || 0,
    image: mainImage
      ? {
          url_imagen: mainImage.url_imagen,
          url_thumb: mainImage.url_thumb,
          url_medium: mainImage.url_medium,
          url_large: mainImage.url_large
        }
      : null,
    storeId: product.tienda_id,
    storeName: product.tienda?.nombre_tienda || 'Tienda',
    categoria: product.categoria?.nombre || 'sin-categoria',
    views: product.total_visualizaciones || 0,
    relevance: Math.round(product._relevance * 100) / 100
  };
}

export function buildProductSearchResults(products, query, limit, offset) {
  return products
    .map((product) => ({ ...product, _relevance: calculateProductScore(product, query) }))
    .filter((product) => product._relevance > PRODUCT_RELEVANCE_MIN)
    .sort((left, right) => right._relevance - left._relevance)
    .slice(offset, offset + limit)
    .map(mapProductResult);
}
