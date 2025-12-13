/**
 * StoreShowcase Component
 * 
 * Muestra tiendas con fachada de centro comercial realista.
 * El banner superior es adaptativo según la tienda.
 * Usa imagen PNG con transparencia para integración perfecta.
 * 
 * @param {Object} props
 * @param {Array} props.stores - Array de tiendas a mostrar
 * @param {string} props.categoryId - ID de la categoría actual
 */

import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import styles from './StoreShowcase.module.css';

const StoreShowcase = ({ stores, categoryId }) => {
  const router = useRouter();
  const [startIndex, setStartIndex] = useState(0);
  
  // Número de banners visibles simultáneamente
  const visibleStores = 4;

  // Auto-desplazamiento cada 6 segundos (una tienda a la vez)
  useEffect(() => {
    const interval = setInterval(() => {
      setStartIndex((prevIndex) => {
        // Avanzar de uno en uno, ciclo infinito
        return (prevIndex + 1) % stores.length;
      });
    }, 6000); // 6 segundos

    return () => clearInterval(interval);
  }, [stores.length]);

  const handleStoreClick = (storeId) => {
    router.push(`/store/${storeId}?category=${categoryId}`);
  };

  const nextStore = () => {
    setStartIndex((prevIndex) => (prevIndex + 1) % stores.length);
  };

  const prevStore = () => {
    setStartIndex((prevIndex) => 
      prevIndex === 0 ? stores.length - 1 : prevIndex - 1
    );
  };

  if (!stores || stores.length === 0) {
    return (
      <div className={styles.storeShowcaseEmpty}>
        <p>No hay tiendas disponibles en esta categoría</p>
      </div>
    );
  }

  // Obtener las 4 tiendas visibles en un ciclo continuo
  const displayStores = [];
  for (let i = 0; i < visibleStores; i++) {
    const index = (startIndex + i) % stores.length;
    displayStores.push(stores[index]);
  }

  return (
    <div className={styles.storeShowcaseContainer}>
      {/* Imagen de fachada - ocupa todo el ancho */}
      <img
        src="/assets/backgrounds/fachada_con_png.png"
        alt="Fachada del centro comercial"
        className={styles.facadeImage}
      />

      {/* Capa de tiendas - posicionada sobre la imagen */}
      <div className={styles.storesLayer}>
        {/* Controles de navegación */}
        <button
          className={`${styles.navButton} ${styles.navButtonLeft}`}
          onClick={prevStore}
          aria-label="Tienda anterior"
        >
          ‹
        </button>
        <button
          className={`${styles.navButton} ${styles.navButtonRight}`}
          onClick={nextStore}
          aria-label="Tienda siguiente"
        >
          ›
        </button>

        {/* 4 slots de tiendas posicionados individualmente */}
        {displayStores.map((store, index) => (
          <div
            key={store ? store.id : `empty-${index}`}
            className={`${styles.storeSlot} ${styles[`slot${index + 1}`]}`}
          >
            {store && (
              <div
                className={styles.storeCard}
                onClick={() => handleStoreClick(store.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleStoreClick(store.id);
                  }
                }}
              >
                <div className={styles.storeLogoContainer}>
                  {store.logo ? (
                    <img
                      src={store.logo}
                      alt={`${store.name} logo`}
                      className={styles.storeLogo}
                      loading="lazy"
                    />
                  ) : (
                    <div className={styles.storeLogoPlaceholder}>
                      {store.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className={styles.storeInfo}>
                  <h3 className={styles.storeName}>{store.name}</h3>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoreShowcase;
