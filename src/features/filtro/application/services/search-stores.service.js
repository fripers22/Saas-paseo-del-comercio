import { calculateRelevance } from './search-scoring.service.js';

const STORE_RELEVANCE_MIN = 2;

function calculateStoreScore(store, query) {
  let totalScore = calculateRelevance(store.nombre_tienda, query, 'name');

  if (store.descripcion) {
    totalScore += calculateRelevance(store.descripcion, query, 'description');
  }

  return totalScore;
}

function selectStoreLogo(imageCollection) {
  if (!Array.isArray(imageCollection)) {
    return imageCollection || null;
  }

  return imageCollection.find((image) => image.activa && image.tipo_imagen === 'logo') || null;
}

function mapStoreResult(store) {
  const logoImage = selectStoreLogo(store.imagen_tienda);
  const mappedImage = logoImage
    ? {
        url_imagen: logoImage.url_imagen,
        url_thumb: logoImage.url_thumb,
        url_medium: logoImage.url_medium,
        url_large: logoImage.url_large
      }
    : null;

  return {
    id: store.id,
    type: 'store',
    name: store.nombre_tienda,
    description: store.descripcion,
    logo: mappedImage,
    image: mappedImage,
    socialMedia: store.redes_sociales,
    fechaCreacion: store.fecha_creacion,
    relevance: Math.round(store._relevance * 100) / 100
  };
}

export function buildStoreSearchResults(stores, query, limit, offset) {
  return stores
    .map((store) => ({ ...store, _relevance: calculateStoreScore(store, query) }))
    .filter((store) => store._relevance > STORE_RELEVANCE_MIN)
    .sort((left, right) => right._relevance - left._relevance)
    .slice(offset, offset + limit)
    .map(mapStoreResult);
}
