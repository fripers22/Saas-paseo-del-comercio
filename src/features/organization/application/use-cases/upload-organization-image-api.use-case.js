import {
  parsePositiveInteger,
  validateImageMimeType,
  validateImageType
} from '../services/organization-api-validation.service.js';
import {
  checkOrganizationExists,
  parseOrganizationImageRequest,
  uploadOrganizationImage
} from '../../infrastructure/repositories/organization-image-api.repository.js';
import {
  invalidateOrganizationImageCache,
  invalidateOrganizationsDataCache
} from '../../infrastructure/repositories/organization-cache-api.repository.js';

export async function uploadOrganizationImageApiUseCase(query = {}, req) {
  const organizationId = parsePositiveInteger(query.id);

  if (!organizationId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID invalido',
        message: 'El ID debe ser un numero'
      }
    };
  }

  const organizationExists = await checkOrganizationExists(organizationId);

  if (!organizationExists) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Organizacion no encontrada',
        message: `No existe una organizacion con ID: ${organizationId}`
      }
    };
  }

  const requestPayload = await parseOrganizationImageRequest(req);

  if (!requestPayload.imageFile) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Archivo requerido',
        message: 'No se encontro ningun archivo para subir'
      }
    };
  }

  if (!validateImageType(requestPayload.imageType)) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Tipo de imagen invalido',
        message: 'El tipo de imagen no es valido'
      }
    };
  }

  if (!validateImageMimeType(requestPayload.imageFile.mimetype)) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Formato no permitido',
        message: 'Solo se permiten formatos: JPG, PNG, WEBP'
      }
    };
  }

  const uploadResult = await uploadOrganizationImage(
    organizationId,
    requestPayload.imageFile,
    requestPayload.imageType,
    requestPayload.altText
  );

  invalidateOrganizationsDataCache();
  invalidateOrganizationImageCache(uploadResult.urlsToInvalidate);

  return {
    status: 201,
    body: {
      success: true,
      data: {
        id: uploadResult.createdImage.id,
        url_imagen: uploadResult.createdImage.url_imagen,
        url_thumb: uploadResult.createdImage.url_thumb,
        url_medium: uploadResult.createdImage.url_medium,
        url_large: uploadResult.createdImage.url_large,
        variantes: uploadResult.createdImage.variantes,
        tipo: uploadResult.createdImage.tipo_imagen,
        alt: uploadResult.createdImage.alt,
        organizacion_id: uploadResult.createdImage.organizacion_id,
        created_at: uploadResult.createdImage.created_at,
        processed: uploadResult.uploadResult.processed,
        fileName: uploadResult.uploadResult.fileName
      },
      message: `Imagen de tipo '${requestPayload.imageType}' subida exitosamente`,
      metadata: {
        organizacionId: organizationId,
        variantsGenerated: Boolean(uploadResult.uploadResult.processed),
        timestamp: new Date().toISOString()
      }
    }
  };
}
