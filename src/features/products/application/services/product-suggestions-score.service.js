const LEVEL_BASE_SCORE = {
  category: 70,
  store: 20,
  trending: 10
};

function scoreByRating(product) {
  return (product.calificacion_promedio || 0) * 8;
}

function scoreByReviews(product) {
  return Math.min((product.total_valoracion || 0) * 2, 30);
}

function scoreByCommonTags(product, currentTags = []) {
  const productTags = (product.etiqueta_producto || []).map((tag) => String(tag.nombre || '').toLowerCase());
  const commonTags = productTags.filter((tag) => currentTags.includes(tag)).length;
  return commonTags * 5;
}

function scoreByPriceRange(product, currentProduct) {
  const currentPrice = Number(currentProduct?.precio_base || 0);
  const candidatePrice = Number(product?.precio_base || 0);
  const threshold = currentPrice * 0.3;

  if (!currentPrice) {
    return 0;
  }

  return Math.abs(candidatePrice - currentPrice) <= threshold ? 15 : 0;
}

function scoreByStore(product, currentProduct) {
  return product.tienda_id === currentProduct.tienda_id ? 10 : 0;
}

function getRecommendationScore(product, level, currentProduct, currentTags) {
  const baseScore = LEVEL_BASE_SCORE[level] || 0;

  return (
    baseScore +
    scoreByRating(product) +
    scoreByReviews(product) +
    scoreByCommonTags(product, currentTags) +
    scoreByPriceRange(product, currentProduct) +
    scoreByStore(product, currentProduct) +
    Math.random() * 10
  );
}

export function buildRankedSuggestions(currentProduct, currentTags, categoryProducts, storeProducts, trendingProducts) {
  const allCandidates = [];

  (categoryProducts || []).forEach((product) => {
    allCandidates.push({ ...product, level: 1, score: getRecommendationScore(product, 'category', currentProduct, currentTags) });
  });

  (storeProducts || []).forEach((product) => {
    if (!allCandidates.find((candidate) => candidate.id === product.id)) {
      allCandidates.push({ ...product, level: 2, score: getRecommendationScore(product, 'store', currentProduct, currentTags) });
    }
  });

  (trendingProducts || []).forEach((product) => {
    if (!allCandidates.find((candidate) => candidate.id === product.id)) {
      allCandidates.push({ ...product, level: 3, score: getRecommendationScore(product, 'trending', currentProduct, currentTags) });
    }
  });

  const rankedCandidates = allCandidates.sort((left, right) => right.score - left.score);

  return {
    rankedProducts: rankedCandidates.slice(0, 8),
    totalCandidates: allCandidates.length
  };
}
