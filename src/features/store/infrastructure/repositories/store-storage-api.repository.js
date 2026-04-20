import ImageStorageService from '../../../../../lib/storage/ImageStorageService.js';

export async function deleteImageByUrlFromStorage(imageUrl) {
  if (!imageUrl) {
    return { success: false, error: 'IMAGE_URL_REQUIRED' };
  }

  return ImageStorageService.deleteImageByUrl(imageUrl);
}
