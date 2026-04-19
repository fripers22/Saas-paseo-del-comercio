export function normalizeIncomingImageUrl(url) {
  if (!url || typeof url !== 'string') return '';

  const trimmed = url.trim();
  if (!trimmed) return '';

  if (!trimmed.includes('/api/images/proxy?url=')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed, 'http://localhost');
    const encodedOriginal = parsed.searchParams.get('url');
    return encodedOriginal ? decodeURIComponent(encodedOriginal) : trimmed;
  } catch {
    return trimmed;
  }
}

export function validateProductReviewPayload(payload) {
  const clerkUserId = payload?.clerkUserId;
  const rating = Number(payload?.rating);
  const comment = String(payload?.comment || '');

  if (!clerkUserId) {
    return { valid: false, status: 401, error: 'Debes estar logueado para agregar una resena' };
  }

  if (!rating || rating < 1 || rating > 5) {
    return { valid: false, status: 400, error: 'Calificacion debe estar entre 1 y 5' };
  }

  if (!comment || comment.trim().length < 10) {
    return { valid: false, status: 400, error: 'El comentario debe tener al menos 10 caracteres' };
  }

  return {
    valid: true,
    payload: {
      clerkUserId,
      rating,
      comment: comment.trim(),
      displayName: payload.displayName || null,
      existingImages: Array.isArray(payload.existingImages) ? payload.existingImages : [],
      imageFiles: Array.isArray(payload.imageFiles) ? payload.imageFiles : []
    }
  };
}

export function buildReviewsWithImages(reviews = [], reviewImageMap = {}) {
  const withImages = (reviews || []).map((review) => ({
    ...review,
    imagenes: reviewImageMap[review.id] || []
  }));

  withImages.sort((left, right) => {
    const leftHasImages = left.imagenes.length > 0 ? 1 : 0;
    const rightHasImages = right.imagenes.length > 0 ? 1 : 0;
    return rightHasImages - leftHasImages;
  });

  return withImages;
}

export function calculateReviewStats(ratings = []) {
  const totalReviews = ratings.length;
  const averageRating = totalReviews
    ? ratings.reduce((sum, row) => sum + Number(row.calificacion || 0), 0) / totalReviews
    : 0;

  return {
    totalReviews,
    avgRating: Number(averageRating.toFixed(1))
  };
}
