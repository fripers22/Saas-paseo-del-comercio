/**
 * Stores Catalog Component
 * 
 * Displays grid of store facades with realistic mall storefront appearance.
 * Uses PNG facade images with adaptive banners showing store logo and name.
 * Provides visual catalog for category pages.
 * 
 * @param {Object} props - Component props
 * @param {Array} props.stores - Array of store objects to display
 * @param {Object} props.selectedStore - Currently selected store (unused in new design)
 * @param {Function} props.onStoreSelect - Callback when a store is clicked (unused in new design)
 * @param {string} props.categoryType - Category type identifier
 */

import StoreShowcase from '../StoreShowcase';
import styles from './StoresCatalog.module.css';

export function StoresCatalog({ stores, categoryType = 'technology' }) {
  return (
    <>
      {/* Título solo visible en móvil/tablet */}
      <div className={styles.catalogHeader}>
        <h2 className={styles.storesCatalogTitle}>Catálogo de Tiendas</h2>
      </div>

      <section className={styles.storesCatalog}>
        {/* Título dentro de la fachada (solo PC) */}
        <div className={styles.facadeTitleDesktop}>
          <h2 className={styles.facadeTitle}>CATÁLOGO DE TIENDAS</h2>
        </div>
        <StoreShowcase stores={stores} categoryId={categoryType} />
      </section>
    </>
  );
}

export default StoresCatalog;
