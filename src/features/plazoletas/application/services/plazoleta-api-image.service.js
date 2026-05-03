function normalizeImageData(imageData, fallbackUrl) {
  if (!imageData) {
    if (!fallbackUrl) return null;
    return {
      url_imagen: fallbackUrl,
      alt_text: '',
    };
  }

  if (typeof imageData === 'string') {
    return {
      url_imagen: imageData,
      alt_text: '',
    };
  }

  const imageUrl = imageData.url_imagen || imageData.url || fallbackUrl;
  if (!imageUrl) return null;

  return {
    url_imagen: imageUrl,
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
    [row.url_imagen]
      .filter(Boolean)
      .forEach((url) => urls.add(url));
  });
  return Array.from(urls);
}
