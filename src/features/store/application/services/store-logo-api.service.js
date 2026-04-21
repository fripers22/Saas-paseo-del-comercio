export function extractLogoUrl(logo) {
  if (!logo) return null;
  if (typeof logo === 'string') return logo;
  return logo.url_imagen || logo.url || null;
}

export function buildLogoUpdatePayload(logo) {
  const logoUrl = extractLogoUrl(logo);
  if (!logoUrl) return null;

  const payload = {
    url_imagen: logoUrl,
    fecha_subida: new Date().toISOString()
  };

  if (typeof logo === 'object') {
    payload.url_thumb = logo.url_thumb || null;
    payload.url_medium = logo.url_medium || null;
    payload.url_large = logo.url_large || null;
    payload.variantes = logo.variants || logo.variantes || null;
  }

  return payload;
}

export function buildLogoInsertPayload(logo) {
  const updatePayload = buildLogoUpdatePayload(logo);
  if (!updatePayload) return null;

  return {
    url_imagen: updatePayload.url_imagen,
    url_thumb: updatePayload.url_thumb || null,
    url_medium: updatePayload.url_medium || null,
    url_large: updatePayload.url_large || null,
    variantes: updatePayload.variantes || null
  };
}

export function collectImageUrlsFromRecord(record = {}) {
  if (!record || typeof record !== 'object') return [];

  return [
    record.url_imagen,
    record.url_thumb,
    record.url_medium,
    record.url_large
  ].filter(Boolean);
}
