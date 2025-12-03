/**
 * Stores Catalog Component
 * 
 * Displays horizontal scrollable catalog of store facades with fade effects on edges.
 * Includes scroll navigation buttons and highlights selected store.
 * Uses full-width layout with 100px fade gradients on left and right sides.
 * 
 * @param {Object} props - Component props
 * @param {Array} props.stores - Array of store objects to display
 * @param {Object} props.selectedStore - Currently selected store (null if none)
 * @param {Function} props.onStoreSelect - Callback when a store is clicked
 * @param {string} props.categoryType - Category type ('technology' or 'food')
 */

import { useRef } from 'react';
import StoreCard from '../StoreCard';
import './StoresCatalog.css';

export function StoresCatalog({ stores, selectedStore, onStoreSelect, categoryType = 'technology' }) {
  const scrollRef = useRef(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  return (
    <section className="stores-catalog">
      <h2 className="stores-catalog-title">Catálogo de tiendas</h2>
      <p className="stores-catalog-hint">Clic en una tienda para visitarla</p>
      
      <div className="stores-catalog-container">
        <button 
          className="stores-scroll-btn stores-scroll-btn--left"
          onClick={scrollLeft}
          aria-label="Desplazar a la izquierda"
        >
          ‹
        </button>
        
        <div className="stores-catalog-scroll" ref={scrollRef}>
          {stores.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              isSelected={selectedStore?.id === store.id}
              onClick={onStoreSelect}
              categoryType={categoryType}
            />
          ))}
        </div>
        
        <button 
          className="stores-scroll-btn stores-scroll-btn--right"
          onClick={scrollRight}
          aria-label="Desplazar a la derecha"
        >
          ›
        </button>
      </div>
    </section>
  );
}

export default StoresCatalog;
