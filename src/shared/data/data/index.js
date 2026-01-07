/**
 * DATA INDEX - Exportación consolidada de stores y products
 * 
 * Este archivo centraliza todas las exportaciones de tiendas y productos
 * organizados por categorías para facilitar su importación desde cualquier parte de la aplicación.
 * 
 * @module shared/data/data
 */

// ========== STORES (TIENDAS) ==========

export { automotiveStores } from './automotiveStores';
export { beautyStores } from './beautyStores';
export { fashionStores } from './fashionStores';
export { foodStores } from './foodStores';
export { healthStores } from './healthStores';
export { homeStores } from './homeStores';
export { professionalStores } from './professionalStores';
export { servicesStores } from './servicesStores';
export { sportsStores } from './sportsStores';
export { techStores } from './techStores';
export { toysStores } from './toysStores';

// ========== PRODUCTS (PRODUCTOS) ==========

export { automotiveProducts } from './automotiveProducts';
export { beautyProducts } from './beautyProducts';
export { fashionProducts } from './fashionProducts';
export { foodProducts } from './foodProducts';
export { healthProducts } from './healthProducts';
export { homeProducts } from './homeProducts';
export { professionalProducts } from './professionalProducts';
export { servicesProducts } from './servicesProducts';
export { sportsProducts } from './sportsProducts';
export { techProducts } from './techProducts';
export { toysProducts } from './toysProducts';

// ========== CONSOLIDATED EXPORTS ==========

import { automotiveStores } from './automotiveStores';
import { beautyStores } from './beautyStores';
import { fashionStores } from './fashionStores';
import { foodStores } from './foodStores';
import { healthStores } from './healthStores';
import { homeStores } from './homeStores';
import { professionalStores } from './professionalStores';
import { servicesStores } from './servicesStores';
import { sportsStores } from './sportsStores';
import { techStores } from './techStores';
import { toysStores } from './toysStores';

import { automotiveProducts } from './automotiveProducts';
import { beautyProducts } from './beautyProducts';
import { fashionProducts } from './fashionProducts';
import { foodProducts } from './foodProducts';
import { healthProducts } from './healthProducts';
import { homeProducts } from './homeProducts';
import { professionalProducts } from './professionalProducts';
import { servicesProducts } from './servicesProducts';
import { sportsProducts } from './sportsProducts';
import { techProducts } from './techProducts';
import { toysProducts } from './toysProducts';

/**
 * Todas las tiendas consolidadas en un solo array
 */
export const allStores = [
  ...automotiveStores,
  ...beautyStores,
  ...fashionStores,
  ...foodStores,
  ...healthStores,
  ...homeStores,
  ...professionalStores,
  ...servicesStores,
  ...sportsStores,
  ...techStores,
  ...toysStores,
];

/**
 * Todos los productos consolidados en un solo array
 */
export const allProducts = [
  ...automotiveProducts,
  ...beautyProducts,
  ...fashionProducts,
  ...foodProducts,
  ...healthProducts,
  ...homeProducts,
  ...professionalProducts,
  ...servicesProducts,
  ...sportsProducts,
  ...techProducts,
  ...toysProducts,
];

// ========== HELPER FUNCTIONS ==========

/**
 * Obtiene una tienda por su ID
 * @param {string} storeId - ID de la tienda
 * @returns {Object|undefined} Tienda encontrada o undefined
 */
export const getStoreById = (storeId) => {
  return allStores.find(store => store.id === storeId);
};

/**
 * Obtiene todas las tiendas de una categoría específica
 * @param {string} category - Categoría de tiendas
 * @returns {Array} Array de tiendas de la categoría
 */
export const getStoresByCategory = (category) => {
  const storeMap = {
    automotive: automotiveStores,
    beauty: beautyStores,
    fashion: fashionStores,
    food: foodStores,
    health: healthStores,
    home: homeStores,
    professional: professionalStores,
    services: servicesStores,
    sports: sportsStores,
    tech: techStores,
    technology: techStores, // Alias
    toys: toysStores,
  };
  
  return storeMap[category] || [];
};

/**
 * Obtiene un producto por su ID
 * @param {string} productId - ID del producto
 * @returns {Object|undefined} Producto encontrado o undefined
 */
export const getProductById = (productId) => {
  return allProducts.find(product => product.id === productId);
};

/**
 * Obtiene todos los productos de una categoría específica
 * @param {string} category - Categoría de productos
 * @returns {Array} Array de productos de la categoría
 */
export const getProductsByCategory = (category) => {
  const productMap = {
    automotive: automotiveProducts,
    beauty: beautyProducts,
    fashion: fashionProducts,
    food: foodProducts,
    health: healthProducts,
    home: homeProducts,
    professional: professionalProducts,
    services: servicesProducts,
    sports: sportsProducts,
    tech: techProducts,
    technology: techProducts, // Alias
    toys: toysProducts,
  };
  
  return productMap[category] || [];
};

/**
 * Obtiene todos los productos de una tienda específica
 * @param {string} storeId - ID de la tienda
 * @returns {Array} Array de productos de la tienda
 */
export const getProductsByStoreId = (storeId) => {
  return allProducts.filter(product => product.storeId === storeId);
};

/**
 * Busca tiendas por nombre (case-insensitive)
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Array} Array de tiendas que coinciden con la búsqueda
 */
export const searchStores = (searchTerm) => {
  const term = searchTerm.toLowerCase();
  return allStores.filter(store => 
    store.name.toLowerCase().includes(term) ||
    store.description?.toLowerCase().includes(term)
  );
};

/**
 * Busca productos por nombre o descripción (case-insensitive)
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Array} Array de productos que coinciden con la búsqueda
 */
export const searchProducts = (searchTerm) => {
  const term = searchTerm.toLowerCase();
  return allProducts.filter(product => 
    product.name?.toLowerCase().includes(term) ||
    product.title?.toLowerCase().includes(term) ||
    product.description?.toLowerCase().includes(term)
  );
};

// Exportación por defecto
export default {
  // Stores
  allStores,
  automotiveStores,
  beautyStores,
  fashionStores,
  foodStores,
  healthStores,
  homeStores,
  professionalStores,
  servicesStores,
  sportsStores,
  techStores,
  toysStores,
  
  // Products
  allProducts,
  automotiveProducts,
  beautyProducts,
  fashionProducts,
  foodProducts,
  healthProducts,
  homeProducts,
  professionalProducts,
  servicesProducts,
  sportsProducts,
  techProducts,
  toysProducts,
  
  // Helper functions
  getStoreById,
  getStoresByCategory,
  getProductById,
  getProductsByCategory,
  getProductsByStoreId,
  searchStores,
  searchProducts,
};
