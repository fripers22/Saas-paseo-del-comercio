/**
 * Servicio de Dominio: Transformación de Productos
 * 
 * Contiene lógica de negocio para mapeo y formateo de productos y tiendas.
 */

/**
 * Mapea nombres de categoría a valores normalizados
 * @param {string} categoriaNombre - Nombre de categoría original
 * @returns {string} - Categoría normalizada
 */
export function mapearCategoria(categoriaNombre) {
  const mapaCategories = {
    'electronica': 'electronica',
    'electrónica': 'electronica',
    'tecnologia': 'tecnologia',
    'tecnología': 'tecnologia',
    'ropa': 'ropa',
    'moda': 'ropa',
    'hogar': 'hogar',
    'deportes': 'deportes',
    'libros': 'libros',
    'alimentos': 'alimentos',
    'comida': 'alimentos',
    'comidas': 'alimentos',
    'food': 'alimentos',
    'belleza': 'belleza',
    'beauty': 'belleza',
    'juguetes': 'juguetes',
    'toys': 'juguetes',
    'muebles': 'muebles',
    'automotriz': 'automotriz',
    'automotive': 'automotriz',
    'salud': 'salud',
    'health': 'salud',
    'servicios': 'servicios',
    'services': 'servicios'
  };
  
  if (!categoriaNombre) return 'sin-categoria';
  const key = categoriaNombre.toLowerCase().trim();
  return mapaCategories[key] || key.replace(/\s+/g, '-');
}

/**
 * Formatea productos de búsqueda al formato de vista
 * @param {Array} productos - Array de productos desde API search
 * @returns {Array} - Productos formateados
 */
export function formatearProductosBusqueda(productos) {
  if (!Array.isArray(productos)) return [];

  return productos.map(prod => ({
    id: prod.id,
    nombre: prod.name,
    categoria: mapearCategoria(prod.categoria),
    precio: parseFloat(prod.price) || 0,
    marca: prod.marca || '',
    descripcion: prod.description || '',
    imagen: prod.image,
    tiendaId: prod.storeId,
    tiendaNombre: prod.storeName || 'Tienda',
    rating: prod.rating || 0,
    reviewCount: prod.reviewCount || 0,
    relevance: prod.relevance || 0
  }));
}

/**
 * Formatea tiendas de búsqueda al formato de vista
 * @param {Array} tiendas - Array de tiendas desde API search
 * @returns {Array} - Tiendas formateadas
 */
export function formatearTiendasBusqueda(tiendas) {
  if (!Array.isArray(tiendas)) return [];

  return tiendas.map(store => ({
    id: store.id,
    nombre: store.name,
    descripcion: store.description,
    logo: store.logo,
    image: store.image,
    relevance: store.relevance || 0
  }));
}

/**
 * Formatea productos del endpoint cardsproductos al formato de vista
 * @param {Array} productos - Array de productos desde API cardsproductos
 * @returns {Array} - Productos formateados
 */
export function formatearProductosCards(productos) {
  if (!Array.isArray(productos)) return [];

  return productos.map(prod => {
    const categoriaNombre = prod.categoria || prod.categoria_principal || 'sin-categoria';
    const categoriaKey = mapearCategoria(categoriaNombre);
    
    // Normalizar imagen (puede venir como objeto o string, en imagen o image)
    let imagenFinal = '';
    const imageSource = prod.imagen ?? prod.image;
    if (typeof imageSource === 'object' && imageSource !== null) {
      imagenFinal = imageSource.url_medium || imageSource.url_thumb || imageSource.url_large || imageSource.url_imagen || imageSource.imagen || '';
    } else if (typeof imageSource === 'string') {
      imagenFinal = imageSource;
    }

    return {
      id: prod.id,
      nombre: prod.nombre || prod.name || 'Producto sin nombre',
      categoria: categoriaKey,
      precio: parseFloat(prod.precio ?? prod.price) || 0,
      marca: prod.marca || '',
      descripcion: prod.descripcion || prod.description || '',
      imagen: imagenFinal,
      tiendaId: prod.tienda_id ?? prod.storeId,
      tiendaNombre: prod.tienda_nombre || 'Tienda',
      rating: prod.rating || 0,
      reviewCount: prod.review_count ?? prod.reviewCount ?? 0
    };
  });
}

/**
 * Formatea tiendas del endpoint cardsproductos al formato de vista
 * @param {Array} tiendas - Array de tiendas desde API
 * @returns {Array} - Tiendas formateadas
 */
export function formatearTiendas(tiendas) {
  if (!Array.isArray(tiendas)) return [];

  return tiendas.map(store => ({
    id: store.id,
    nombre: store.nombre,
    descripcion: store.descripcion,
    logo: store.logo,
    image: store.image
  }));
}
