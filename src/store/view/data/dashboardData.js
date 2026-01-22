import { getProducts, getProductStats, addProductClick } from '../../data/api';

export async function fetchProductsAndStats() {
  const products = await getProducts();
  const stats = await getProductStats();
  // Mezclar clicks y vistas en productos
  const productsWithStats = products.map(p => {
    const stat = stats.find(s => s.productId === p.id);
    return {
      ...p,
      clicks: stat ? stat.clicks.length : 0,
      views: stat ? stat.views.length : 0
    };
  });
  return productsWithStats;
}

export async function registerProductClick(productId) {
  await addProductClick(productId);
}
