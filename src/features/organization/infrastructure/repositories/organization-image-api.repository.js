import fs from 'fs';
import { IncomingForm } from 'formidable';
import ImageStorageService from '../../../../../lib/storage/ImageStorageService.js';
import ImagenOrganizacionModel from '../../../../../backend/supabase/models/organizacion/ImagenOrganizacion.model.js';
import { existsOrganizacion } from '../../../../../backend/supabase/models/organizacion/Organizacion.model.js';

function getFirstValue(value) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export async function parseOrganizationImageRequest(req) {
  const form = new IncomingForm({
    maxFileSize: 5 * 1024 * 1024,
    keepExtensions: true
  });

  const { fields, files } = await new Promise((resolve, reject) => {
    form.parse(req, (error, parsedFields, parsedFiles) => {
      if (error) {
        reject(error);
        return;
      }

      resolve({ fields: parsedFields, files: parsedFiles });
    });
  });

  const imageFile =
    getFirstValue(files.imagen) ||
    getFirstValue(files.logo) ||
    getFirstValue(files.file) ||
    null;

  return {
    imageFile,
    imageType: getFirstValue(fields.tipo_imagen) || 'logo',
    altText: getFirstValue(fields.alt) || 'imagen de organizacion'
  };
}

export async function checkOrganizationExists(organizationId) {
  return existsOrganizacion(organizationId);
}

export async function getOrganizationImagesById(organizationId) {
  return ImagenOrganizacionModel.getByOrganizacion(organizationId);
}

async function deleteImageUrl(url) {
  if (!url) return;

  try {
    await ImageStorageService.deleteImageByUrl(url);
  } catch {
    // Ignorar errores de limpieza de storage para no bloquear la operación principal.
  }
}

async function removePreviousLogoIfNeeded(organizationId, imageType, urlsToInvalidate) {
  if (imageType !== 'logo') return;

  const previousLogo = await ImagenOrganizacionModel.getLogo(organizationId);
  if (!previousLogo) return;

  await deleteImageUrl(previousLogo.url_imagen);
  await deleteImageUrl(previousLogo.url_thumb);
  await deleteImageUrl(previousLogo.url_medium);
  await deleteImageUrl(previousLogo.url_large);

  await ImagenOrganizacionModel.delete(previousLogo.id);

  urlsToInvalidate.add(previousLogo.url_imagen);
  urlsToInvalidate.add(previousLogo.url_thumb);
  urlsToInvalidate.add(previousLogo.url_medium);
  urlsToInvalidate.add(previousLogo.url_large);
}

export async function uploadOrganizationImage(organizationId, imageFile, imageType, altText) {
  const fileBuffer = fs.readFileSync(imageFile.filepath);

  const uploadResult = await ImageStorageService.uploadImageWithVariants(fileBuffer, 'organizaciones', {
    fileName: imageFile.originalFilename || imageFile.newFilename,
    mimeType: imageFile.mimetype,
    tipoImagen: imageType
  });

  try {
    fs.unlinkSync(imageFile.filepath);
  } catch {
    // Ignorar errores al limpiar archivo temporal.
  }

  if (!uploadResult?.success) {
    throw new Error(uploadResult?.error || 'Error al subir imagen');
  }

  const urlsToInvalidate = new Set();
  urlsToInvalidate.add(uploadResult.url);
  urlsToInvalidate.add(uploadResult.variants?.thumb?.url);
  urlsToInvalidate.add(uploadResult.variants?.medium?.url);
  urlsToInvalidate.add(uploadResult.variants?.large?.url);

  await removePreviousLogoIfNeeded(organizationId, imageType, urlsToInvalidate);

  const imagePayload = {
    url_imagen: uploadResult.url || uploadResult.variants?.large?.url,
    url_thumb: uploadResult.variants?.thumb?.url || null,
    url_medium: uploadResult.variants?.medium?.url || null,
    url_large: uploadResult.variants?.large?.url || null,
    tipo_imagen: imageType,
    alt: altText,
    organizacion_id: organizationId
  };

  if (uploadResult.processed && uploadResult.variants) {
    imagePayload.variantes = uploadResult.variants;
  }

  const createdImage = await ImagenOrganizacionModel.create(imagePayload);

  return {
    createdImage,
    uploadResult,
    urlsToInvalidate: Array.from(urlsToInvalidate).filter(Boolean)
  };
}
