function normalizeImageData(imageData, fallbackUrl) {
  if (!imageData) {
    if (!fallbackUrl) return null;
    return {
      url_imagen: fallbackUrl,
      url_thumb: fallbackUrl,
      url_medium: fallbackUrl,
      url_large: fallbackUrl,
      variantes: null,
      alt_text: '',
    };
  }

  if (typeof imageData === 'string') {
    return {
      url_imagen: imageData,
      url_thumb: imageData,
      url_medium: imageData,
      url_large: imageData,
      variantes: null,
      alt_text: '',
    };
  }

  const imageUrl = imageData.url_imagen || imageData.url || fallbackUrl;
  if (!imageUrl) return null;

  return {
    url_imagen: imageUrl,
    url_thumb: imageData.url_thumb || imageUrl,
    url_medium: imageData.url_medium || imageUrl,
    url_large: imageData.url_large || imageUrl,
    variantes: imageData.variantes || null,
    alt_text: imageData.alt_text || '',
  };
}

export function buildPlazoletaImageRows(plazoletaId, nombre, icono, fondo, productos) {
  const normalizedIcon = normalizeImageData(icono);
  const normalizedBackground = normalizeImageData(fondo);
  const normalizedProductsBackground = normalizeImageData(productos);

  const rows = [];

  if (normalizedIcon) {
    rows.push({
      id_ubicacion: plazoletaId,
      url_imagen: normalizedIcon.url_imagen,
      url_thumb: normalizedIcon.url_thumb,
      url_medium: normalizedIcon.url_medium,
      url_large: normalizedIcon.url_large,
      variantes: normalizedIcon.variantes,
      tipo_imagen: 'principal',
      orden: 1,
      alt_text: normalizedIcon.alt_text || `Icono de ${nombre}`,
      activa: true,
    });
  }

  if (normalizedBackground) {
    rows.push({
      id_ubicacion: plazoletaId,
      url_imagen: normalizedBackground.url_imagen,
      url_thumb: normalizedBackground.url_thumb,
      url_medium: normalizedBackground.url_medium,
      url_large: normalizedBackground.url_large,
      variantes: normalizedBackground.variantes,
      tipo_imagen: 'detalle',
      orden: 2,
      alt_text: normalizedBackground.alt_text || `Fondo de ${nombre}`,
      activa: true,
    });
  }

  if (normalizedProductsBackground) {
    rows.push({
      id_ubicacion: plazoletaId,
      url_imagen: normalizedProductsBackground.url_imagen,
      url_thumb: normalizedProductsBackground.url_thumb,
      url_medium: normalizedProductsBackground.url_medium,
      url_large: normalizedProductsBackground.url_large,
      variantes: normalizedProductsBackground.variantes,
      tipo_imagen: 'plazoleta_productos_fondo',
      orden: 3,
      alt_text:
        normalizedProductsBackground.alt_text ||
        `Fondo de productos de ${nombre}`,
      activa: true,
    });
  }

  return rows;
}

export function collectImageUrls(rows = []) {
  const urls = new Set();
  rows.forEach((row) => {
    if (!row) return;
    [row.url_imagen, row.url_thumb, row.url_medium, row.url_large]
      .filter(Boolean)
      .forEach((url) => urls.add(url));
  });
  return Array.from(urls);
}
