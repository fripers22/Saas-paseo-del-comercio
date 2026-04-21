import { buildReviewsWithImages } from '../services/product-review-api.service.js';
import {
  findReviewByProductAndUser,
  findUserByClerkId,
  getPublishedReviewsByProduct,
  getReviewImagesByReviewId,
  getReviewImagesByReviewIds
} from '../../infrastructure/repositories/product-reviews-read-api.repository.js';

function toReviewImageMap(imageRows = []) {
  return imageRows.reduce((acc, row) => {
    if (!acc[row.valoracion_id]) {
      acc[row.valoracion_id] = [];
    }

    acc[row.valoracion_id].push(row.url_imagen);
    return acc;
  }, {});
}

export async function getProductReviewsApiUseCase(productId, userClerkId = null) {
  const parsedProductId = Number.parseInt(productId, 10);

  if (Number.isNaN(parsedProductId) || parsedProductId <= 0) {
    return {
      status: 400,
      body: {
        error: 'ID de producto requerido'
      }
    };
  }

  if (userClerkId) {
    const user = await findUserByClerkId(userClerkId);

    if (!user?.id) {
      return {
        status: 200,
        body: {
          review: null
        }
      };
    }

    const review = await findReviewByProductAndUser(parsedProductId, user.id);

    if (!review) {
      return {
        status: 200,
        body: {
          review: null
        }
      };
    }

    const reviewImages = await getReviewImagesByReviewId(review.id);

    return {
      status: 200,
      body: {
        review: {
          ...review,
          imagenes: reviewImages.map((row) => row.url_imagen)
        }
      }
    };
  }

  const reviews = await getPublishedReviewsByProduct(parsedProductId);
  const reviewIds = reviews.map((review) => review.id);
  const imageRows = await getReviewImagesByReviewIds(reviewIds);
  const reviewsWithImages = buildReviewsWithImages(reviews, toReviewImageMap(imageRows));

  return {
    status: 200,
    body: {
      reviews: reviewsWithImages
    }
  };
}
