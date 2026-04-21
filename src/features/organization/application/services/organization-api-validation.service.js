const ORGANIZATION_TYPES = ['fundacion', 'asociacion', 'cooperativa', 'empresa', 'comunidad', 'otro'];

export const ORGANIZATION_TYPE_LABELS = {
  fundacion: 'Fundacion',
  asociacion: 'Asociacion',
  cooperativa: 'Cooperativa',
  empresa: 'Empresa',
  comunidad: 'Comunidad',
  otro: 'Otro'
};

export function parsePositiveInteger(value) {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) || parsed <= 0 ? null : parsed;
}

export function parseBoundedInteger(value, { min, max, fallback }) {
  if (value === undefined || value === null || value === '') return fallback;

  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

export function isValidOrganizationType(type) {
  return ORGANIZATION_TYPES.includes(type);
}

export function getValidOrganizationTypes() {
  return [...ORGANIZATION_TYPES];
}

export function normalizeOptionalString(value) {
  if (typeof value !== 'string') return null;
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
}

export function validateEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(String(email || '').trim());
}

export function validateImageMimeType(mimeType) {
  return ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(mimeType);
}

export function validateImageType(imageType) {
  return ['logo', 'banner', 'fachada', 'interior', 'otro'].includes(imageType);
}
