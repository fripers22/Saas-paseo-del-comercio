import {
  isValidEmail,
  sanitizeText,
  validateBusinessSchedules
} from './store-api-validation.service.js';
import {
  normalizeSocialLinksInput,
  validateSocialLinksInput
} from './store-social-links.service.js';

function invalidResponse(status, error) {
  return {
    valid: false,
    response: {
      status,
      body: { success: false, error }
    }
  };
}

export function prepareStoreCreateInput(input = {}) {
  const {
    tienda,
    imagenes,
    etiquetas,
    horarios,
    clerkUserId,
    firebaseUserId,
    authUserId,
    authProvider
  } = input;

  if (!tienda?.nombre_tienda || !tienda?.descripcion) {
    return invalidResponse(400, 'Nombre y descripcion son obligatorios');
  }

  if (!clerkUserId && !firebaseUserId && !authUserId) {
    return invalidResponse(
      400,
      'Se requiere identificacion de usuario (clerkUserId, firebaseUserId o authUserId)'
    );
  }

  const sanitizedStore = {
    ...tienda,
    nombre_tienda: sanitizeText(tienda.nombre_tienda),
    descripcion: sanitizeText(tienda.descripcion)
  };

  if (sanitizedStore.email_contacto && !isValidEmail(sanitizedStore.email_contacto)) {
    return invalidResponse(400, 'El formato del email no es valido');
  }

  const normalizedSocialLinks = normalizeSocialLinksInput(sanitizedStore.redes_sociales);
  const socialLinksValidation = validateSocialLinksInput(normalizedSocialLinks);

  if (!socialLinksValidation.valid) {
    return invalidResponse(
      400,
      `URL invalida en ${socialLinksValidation.field}. Debe empezar con http:// o https://`
    );
  }

  const safeSchedules = Array.isArray(horarios) ? horarios : [];
  if (safeSchedules.length > 0) {
    const scheduleValidation = validateBusinessSchedules(safeSchedules);
    if (!scheduleValidation.valid) {
      return invalidResponse(
        400,
        `Horario invalido: la hora de apertura debe ser menor que la de cierre (dia ${scheduleValidation.day})`
      );
    }
  }

  const safeTags = Array.isArray(etiquetas) ? etiquetas : [];
  if (safeTags.length > 10) {
    return invalidResponse(400, 'Maximo 10 etiquetas permitidas');
  }

  return {
    valid: true,
    store: {
      ...sanitizedStore,
      redes_sociales: normalizedSocialLinks
    },
    images: Array.isArray(imagenes) ? imagenes : [],
    tags: safeTags,
    schedules: safeSchedules,
    authIdentity: {
      clerkUserId,
      firebaseUserId,
      authUserId,
      authProvider
    }
  };
}
