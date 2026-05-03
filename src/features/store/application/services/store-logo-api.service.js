export function extractLogoUrl(logo) {
  if (!logo) return null;
  if (typeof logo === 'string') return logo;
  return logo.url_imagen || logo.url || null;
}

export function buildLogoUpdatePayload(logo) {
  const logoUrl = extractLogoUrl(logo);
  if (!logoUrl) return null;

  return {
    url_imagen: logoUrl,
    fecha_subida: new Date().toISOString()
  };
}

export function buildLogoInsertPayload(logo) {
  return buildLogoUpdatePayload(logo);
}

export function collectImageUrlsFromRecord(record = {}) {
  if (!record || typeof record !== 'object') return [];

  return [
    record.url_imagen
  ].filter(Boolean);
}
