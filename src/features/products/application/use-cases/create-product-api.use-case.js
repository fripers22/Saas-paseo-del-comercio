import { createProductWithRelations } from '../../infrastructure/repositories/product-api-write.repository.js';
import { invalidateProductDataCaches, invalidateProductImageCaches } from '../../infrastructure/repositories/product-api-cache.repository.js';

const VALIDATION_LIMITS = {
  PRODUCT_NAME: { min: 3, max: 100 },
  PRODUCT_DESCRIPTION: { max: 1000 },
  IMAGES: { max: 5 },
  TAGS: { max: 10 },
  DETAILS: { max: 15 }
};

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
}

function validateCreatePayload(payload) {
  if (!payload?.tienda_id) {
    return 'tienda_id es requerido';
  }

  if (!payload?.nombre || payload.nombre.trim().length < VALIDATION_LIMITS.PRODUCT_NAME.min) {
    return `El nombre del producto debe tener al menos ${VALIDATION_LIMITS.PRODUCT_NAME.min} caracteres`;
  }

  if (payload.nombre.trim().length > VALIDATION_LIMITS.PRODUCT_NAME.max) {
    return `El nombre no puede superar ${VALIDATION_LIMITS.PRODUCT_NAME.max} caracteres`;
  }

  if (payload.descripcion && payload.descripcion.trim().length > VALIDATION_LIMITS.PRODUCT_DESCRIPTION.max) {
    return `La descripción no puede superar ${VALIDATION_LIMITS.PRODUCT_DESCRIPTION.max} caracteres`;
  }

  if (!payload.categoria_id || Number.isNaN(toNumber(payload.categoria_id))) {
    return 'categoria_id es requerido y debe ser un número';
  }

  if (payload.imagenes && !Array.isArray(payload.imagenes)) return 'imagenes debe ser un array';
  if (payload.etiquetas && !Array.isArray(payload.etiquetas)) return 'etiquetas debe ser un array';
  if (payload.caracteristicas && !Array.isArray(payload.caracteristicas)) return 'caracteristicas debe ser un array';

  if (Array.isArray(payload.imagenes) && payload.imagenes.length > VALIDATION_LIMITS.IMAGES.max) {
    return `No puedes subir más de ${VALIDATION_LIMITS.IMAGES.max} imágenes`;
  }

  if (Array.isArray(payload.etiquetas) && payload.etiquetas.length > VALIDATION_LIMITS.TAGS.max) {
    return `No puedes agregar más de ${VALIDATION_LIMITS.TAGS.max} etiquetas`;
  }

  if (Array.isArray(payload.caracteristicas) && payload.caracteristicas.length > VALIDATION_LIMITS.DETAILS.max) {
    return `No puedes agregar más de ${VALIDATION_LIMITS.DETAILS.max} características`;
  }

  return null;
}

function collectImageUrls(images = []) {
  return images
    .map((image) => image?.url_imagen || image?.url)
    .filter(Boolean);
}

export async function createProductApiUseCase(payload = {}) {
  const validationError = validateCreatePayload(payload);
  if (validationError) {
    return {
      status: 400,
      body: {
        success: false,
        error: validationError
      }
    };
  }

  const productData = {
    tienda_id: Number(payload.tienda_id),
    categoria_id: Number(payload.categoria_id),
    nombre: payload.nombre.trim(),
    descripcion: payload.descripcion?.trim() || '',
    precio_base: Number.parseFloat(payload.precio_base) || 0,
    cantidad: Number.parseInt(payload.cantidad, 10) || 0,
    estado_producto: payload.estado_producto || 'publicado'
  };

  const images = Array.isArray(payload.imagenes) ? payload.imagenes : [];
  const tags = Array.isArray(payload.etiquetas) ? payload.etiquetas : [];
  const details = Array.isArray(payload.caracteristicas) ? payload.caracteristicas : [];

  const result = await createProductWithRelations(productData, images, tags, details);

  invalidateProductDataCaches(productData.tienda_id);
  invalidateProductImageCaches(collectImageUrls(images));

  return {
    status: 201,
    body: {
      success: true,
      message: 'Producto creado exitosamente',
      producto: result.producto,
      id: result.id
    }
  };
}
