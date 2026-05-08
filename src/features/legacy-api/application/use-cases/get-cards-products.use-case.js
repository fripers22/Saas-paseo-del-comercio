import {
  findActiveCategoryByName,
  findProductsForCards,
} from '@/features/legacy-api/infrastructure/repositories/cards-products.repository.js';

function mapProductForCard(product) {
  const allImages = (product.imagen_productos || [])
    .sort((a, b) => (a.orden || 999) - (b.orden || 999));

  const firstImage = allImages[0] || null;

  return {
    id: product.id,
    name: product.nombre,
    description: product.descripcion || '',
    descripcion: product.descripcion || '',
    price: product.precio_base,
    stock: product.cantidad ?? 0,
    cantidad: product.cantidad ?? 0,
    status: product.estado_producto || 'publicado',
    estado: product.estado_producto || 'publicado',
    rating: product.calificacion_promedio || 0,
    reviewCount: product.total_valoracion || 0,
    image: firstImage ? { url_imagen: firstImage.url_imagen } : null,
    images: allImages.map((img) => ({
      url_imagen: img.url_imagen,
      orden: img.orden,
      activa: img.activa,
    })),
    storeId: product.tienda_id,
    categoria_principal: product.categoria?.nombre || 'sin-categoria',
    categoria: product.categoria?.nombre || 'sin-categoria',
    clicks: product.total_visualizaciones || 0,
    originalPrice: null,
    discount: 0,
  };
}

function resolveCategoryId(category, categoryData) {
  if (!category) return null;
  if (typeof category === 'number' || !Number.isNaN(parseInt(category, 10))) {
    return parseInt(category, 10);
  }
  return categoryData?.id || null;
}

export async function getCardsProductsUseCase(filters) {
  const { category, storeId, status, limit = 500, offset = 0 } = filters;

  const categoryData = category && Number.isNaN(parseInt(category, 10))
    ? await findActiveCategoryByName(category)
    : null;

  const categoryId = resolveCategoryId(category, categoryData);

  const products = await findProductsForCards({
    categoryId,
    storeId,
    status,
    limit,
    offset,
  });

  return products.map(mapProductForCard);
}

