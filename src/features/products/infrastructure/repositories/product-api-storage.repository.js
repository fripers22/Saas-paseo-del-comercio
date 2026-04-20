import fs from 'fs/promises';
import ImageStorageService from '../../../../../lib/storage/ImageStorageService.js';

export async function uploadReviewImageFromFile(file, reviewId, index) {
  if (!file?.filepath) return null;

  try {
    const fileBuffer = await fs.readFile(file.filepath);
    const result = await ImageStorageService.uploadImage(fileBuffer, 'reviews', {
      fileName: `review_${reviewId}_${Date.now()}_${index}`,
      mimeType: file.mimetype,
      makePublic: true
    });

    return result?.success && result?.url ? result.url : null;
  } finally {
    await fs.unlink(file.filepath).catch(() => null);
  }
}

export async function deleteImageByUrlFromStorage(imageUrl) {
  if (!imageUrl) return;
  await ImageStorageService.deleteImageByUrl(imageUrl).catch(() => null);
}
