/**
 * Products Feature - Public Exports
 * 
 * Punto de entrada principal para el feature de productos.
 * Exporta todos los componentes y hooks necesarios.
 */

// Componentes
export { ProductDetailModal } from './view/components/ProductDetailModal/ProductDetailModal';
export { ProductGallery } from './view/components/ProductGallery/ProductGallery';
export { ProductInfo } from './view/components/ProductInfo/ProductInfo';
export { ProductActions } from './view/components/ProductActions/ProductActions';

// ViewModels (Hooks)
export { useProductModal } from './viewmodel/useProductModal';

// Default export
export { ProductDetailModal as default } from './view/components/ProductDetailModal/ProductDetailModal';
