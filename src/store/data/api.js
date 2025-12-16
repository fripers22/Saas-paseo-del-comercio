// Simulación de API REST para productos y estadísticas
import products from './products.json';
import productStats from './productStats.json';

export async function getProducts() {
  return products;
}

export async function getProductStats() {
  return productStats;
}

export async function addProductView(productId) {
  const stat = productStats.find(s => s.productId === productId);
  if (stat) {
    stat.views.push(new Date().toISOString());
  }
  // Aquí se simularía guardar en backend
  return stat;
}

export async function addProductClick(productId) {
  const stat = productStats.find(s => s.productId === productId);
  if (stat) {
    stat.clicks.push(new Date().toISOString());
  }
  // Aquí se simularía guardar en backend
  return stat;
}

export async function filterStats({ productId, type, from, to }) {
  const stat = productStats.find(s => s.productId === productId);
  if (!stat) return null;
  const arr = stat[type] || [];
  return arr.filter(date => {
    const d = new Date(date);
    return (!from || d >= new Date(from)) && (!to || d <= new Date(to));
  });
}
