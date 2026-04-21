import {
  getProductsByCategory,
  getProductsByStore,
} from '@/shared/data/CardsProductos';
import { getStoresByCategory } from '@/shared/data/BannerTienda';
import { mapCategoriesToPlazas } from '@/shared/data/Plazoletas/categoryIcons';

export {
  getProductsByCategory,
  getProductsByStore,
  getStoresByCategory,
  mapCategoriesToPlazas,
};

// Compatibilidad temporal mientras se migra category a domain/application propios
export const PRODUCT_CATEGORIES = Object.freeze({
  TECHNOLOGY: 'technology',
  FOOD: 'food',
  FASHION: 'fashion',
  AUTOMOTIVE: 'automotive',
  HOME: 'home',
  SERVICES: 'services',
  PROFESSIONAL: 'professional',
  HEALTH: 'health',
  TOYS: 'toys',
  SPORTS: 'sports',
  BEAUTY: 'beauty',
});
