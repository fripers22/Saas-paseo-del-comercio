/**
 * DATA INDEX - Exportación consolidada de stores
 * 
 * Este archivo centraliza todas las exportaciones de tiendas organizadas por categorías.
 * Los productos ahora están centralizados en shared/data/CardsProductos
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
// NOTA: Los productos ahora están en shared/data/CardsProductos
// Este módulo solo exporta tiendas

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
  
  // Helper functions
  getStoreById,
  getStoresByCategory,
  searchStores,
};
