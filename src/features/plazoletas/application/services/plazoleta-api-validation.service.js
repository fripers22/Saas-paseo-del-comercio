export function parsePlazoletaId(rawId) {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) || parsed <= 0 ? null : parsed;
}

export function parseBooleanQuery(value, fallback) {
  if (value === undefined || value === null) return fallback;
  return String(value).toLowerCase() === 'true';
}
