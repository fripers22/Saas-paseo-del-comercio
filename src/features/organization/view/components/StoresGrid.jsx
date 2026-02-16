/**
 * StoresGrid Component
 * 
 * 3x3 grid of store cards for desktop, responsive on mobile
 */

import styles from './StoresGrid.module.css';
import StoreCard from './StoreCard';

export default function StoresGrid({ stores, loading, onStoreClick }) {
  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingMessage} style={{ minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        </div>
      </div>
    );
  }

  if (!stores || stores.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyMessage}>
          <p>No hay tiendas disponibles en este momento.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        {stores.map((store) => (
          <StoreCard 
            key={store.id} 
            store={store}
            onClick={() => onStoreClick && onStoreClick(store)}
          />
        ))}
      </div>
    </div>
  );
}
