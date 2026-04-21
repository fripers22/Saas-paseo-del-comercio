import { calculateReviewStats, validateProductReviewPayload } from '../services/product-review-api.service.js';
import { invalidateProductImageCaches } from '../../infrastructure/repositories/product-api-cache.repository.js';
import { deleteImageByUrlFromStorage, uploadReviewImageFromFile } from '../../infrastructure/repositories/product-api-storage.repository.js';
import { parseProductReviewRequest } from '../../infrastructure/repositories/product-review-request-api.repository.js';
import {
  findReviewByProductAndUser,
  findUserByClerkId,
  getActiveReviewImageRecords,
  getReviewById,
  getReviewImagesByReviewId,
  getReviewRatingsByProduct
} from '../../infrastructure/repositories/product-reviews-read-api.repository.js';
import {
  createProductReview,
  deleteProductReviewImageById,
  insertProductReviewImage,
  updateProductReview,
  updateProductReviewStats
} from '../../infrastructure/repositories/product-reviews-write-api.repository.js';

async function uploadImagesForReview(reviewId, imageFiles = [], startOrder = 1) {
  let order = startOrder;

  for (let index = 0; index < imageFiles.length; index += 1) {
    const imageUrl = await uploadReviewImageFromFile(imageFiles[index], reviewId, index);
    if (!imageUrl) continue;

    await insertProductReviewImage(reviewId, imageUrl, order);
    order += 1;
  }
}

async function removeObsoleteReviewImages(reviewId, existingImages = [], urlsToInvalidate = new Set()) {
  const currentRecords = await getActiveReviewImageRecords(reviewId);
  const recordsToDelete = currentRecords.filter((row) => !existingImages.includes(row.url_imagen));

  for (const record of recordsToDelete) {
    urlsToInvalidate.add(record.url_imagen);
    await deleteImageByUrlFromStorage(record.url_imagen);
    await deleteProductReviewImageById(record.id);
  }

  return currentRecords.filter((row) => existingImages.includes(row.url_imagen)).length;
}

export async function upsertProductReviewApiUseCase(productId, req) {
  const parsedProductId = Number.parseInt(productId, 10);

  if (Number.isNaN(parsedProductId) || parsedProductId <= 0) {
    return { status: 400, body: { error: 'ID de producto requerido' } };
  }

  const parsedPayload = await parseProductReviewRequest(req);
  const validation = validateProductReviewPayload(parsedPayload);

  if (!validation.valid) {
    return { status: validation.status, body: { error: validation.error } };
  }

  const { clerkUserId, rating, comment, existingImages, imageFiles } = validation.payload;
  const user = await findUserByClerkId(clerkUserId);

  if (!user?.id) {
    return {
      status: 404,
      body: { error: 'Usuario no encontrado. Por favor, completa tu registro.' }
    };
  }

  const urlsToInvalidate = new Set();
  const currentReview = await findReviewByProductAndUser(parsedProductId, user.id);
  let reviewId = currentReview?.id;

  if (reviewId) {
    await updateProductReview(reviewId, rating, comment);
    const remainingImageCount = await removeObsoleteReviewImages(reviewId, existingImages, urlsToInvalidate);
    await uploadImagesForReview(reviewId, imageFiles, remainingImageCount + 1);
  } else {
    const createdReview = await createProductReview(parsedProductId, user.id, rating, comment);
    reviewId = createdReview.id;
    await uploadImagesForReview(reviewId, imageFiles, 1);
  }

  const ratings = await getReviewRatingsByProduct(parsedProductId);
  const stats = calculateReviewStats(ratings);
  await updateProductReviewStats(parsedProductId, stats.avgRating, stats.totalReviews);

  const [finalReview, finalImages] = await Promise.all([
    getReviewById(reviewId),
    getReviewImagesByReviewId(reviewId)
  ]);

  if (urlsToInvalidate.size > 0) {
    invalidateProductImageCaches(Array.from(urlsToInvalidate));
  }

  return {
    status: 201,
    body: {
      success: true,
      review: { ...finalReview, imagenes: finalImages.map((row) => row.url_imagen) },
      stats
    }
  };
}
