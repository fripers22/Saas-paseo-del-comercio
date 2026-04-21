function getActiveSortedImages(images = []) {
  return (images || [])
    .filter((image) => image?.activa !== false)
    .sort((left, right) => (left?.orden || 999) - (right?.orden || 999));
}

function mapImageVariants(image) {
  if (!image) {
    return '/assets/placeholder-product.jpg';
  }

  return {
    url_imagen: image.url_imagen,
    url_thumb: image.url_thumb,
    url_medium: image.url_medium,
    url_large: image.url_large
  };
}

export function mapProductCard(product) {
  const mainImage = getActiveSortedImages(product.imagen_productos)[0] || null;

  return {
    id: product.id,
    name: product.nombre,
    price: product.precio_base,
    rating: product.calificacion_promedio || 0,
    reviewCount: product.total_valoracion || 0,
    image: mapImageVariants(mainImage),
    storeId: product.tienda_id,
    originalPrice: null,
    discount: 0
  };
}

export function mapSuggestionCard(product) {
  const mainImage = getActiveSortedImages(product.imagen_productos)[0] || null;

  return {
    id: product.id,
    name: product.nombre,
    price: product.precio_base,
    rating: product.calificacion_promedio || 0,
    reviewCount: product.total_valoracion || 0,
    image: mainImage?.url_imagen || '/assets/placeholder-product.jpg',
    storeId: product.tienda_id,
    categoryId: product.categoria_id,
    originalPrice: null,
    discount: 0,
    recommendationLevel: product.level,
    score: Math.round(product.score)
  };
}
