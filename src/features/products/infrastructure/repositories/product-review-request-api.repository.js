import formidable from 'formidable';
import { normalizeIncomingImageUrl } from '../../application/services/product-review-api.service.js';

function getFirstValue(value) {
  if (Array.isArray(value)) return value[0];
  return value;
}

function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

async function parseJsonBody(req) {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};

  return safeJsonParse(raw, {});
}

async function parseMultipartBody(req) {
  const form = formidable({
    multiples: true,
    maxFileSize: 5 * 1024 * 1024,
    maxTotalFileSize: 20 * 1024 * 1024,
    maxFiles: 4,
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

  return {
    clerk_user_id: getFirstValue(fields.clerk_user_id),
    calificacion: Number(getFirstValue(fields.calificacion)),
    comentario: getFirstValue(fields.comentario),
    nombre_usuario: getFirstValue(fields.nombre_usuario),
    existing_images: safeJsonParse(getFirstValue(fields.existing_images) || '[]', []),
    imageFiles: files.images
      ? (Array.isArray(files.images) ? files.images : [files.images])
      : []
  };
}

export async function parseProductReviewRequest(req) {
  const contentType = String(req.headers['content-type'] || '').toLowerCase();

  const payload = contentType.includes('application/json')
    ? await parseJsonBody(req)
    : await parseMultipartBody(req);

  return {
    clerkUserId: payload.clerk_user_id,
    rating: Number(payload.calificacion),
    comment: payload.comentario,
    displayName: payload.nombre_usuario,
    existingImages: Array.isArray(payload.existing_images)
      ? payload.existing_images.map(normalizeIncomingImageUrl).filter(Boolean)
      : [],
    imageFiles: Array.isArray(payload.imageFiles) ? payload.imageFiles : []
  };
}
