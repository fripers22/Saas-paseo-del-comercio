/**
 * StoreCard Component
 * 
 * Individual store card with facade image, name banner, and brand icon
 */

import styles from './StoreCard.module.css';
import { getBrandIcon } from '../../../../shared/data/organizaciones';

export default function StoreCard({ store, onClick }) {
  // Obtener la ruta del icono desde la data centralizada
  const iconPath = getBrandIcon(store);

  return (
    <div className={styles.card} onClick={onClick}>
      {/* Facade Image with Store Background */}
      <div className={styles.imageContainer}>
        <div className={styles.storeBackground}>
          {/* Background image is set via CSS background-image property */}
        </div>
        
        {/* Brand Icon - Always visible in center */}
        {store.showBrandIcon && (
          <div className={styles.brandIconCenter}>
            <img 
              src={iconPath}
              alt={`${store.name} icon`}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        )}
        
        {/* Store name banner - AT BOTTOM on wooden floor */}
        <div className={styles.storeFooter}>
          <span className={styles.nameText}>{store.name}</span>
        </div>
      </div>
    </div>
  );
}
