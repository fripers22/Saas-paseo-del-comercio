/**
 * StoreShowcase Component
 * 
 * Muestra tiendas con fachada de centro comercial realista.
 * El banner superior es adaptativo según la tienda.
 * Usa imagen PNG con transparencia para integración perfecta.
 * Incluye proxy automático para imágenes de Contabo S3.
 * 
 * @param {Object} props
 * @param {Array} props.stores - Array de tiendas a mostrar
 * @param {string} props.categoryId - ID de la categoría actual
 */

import { useRouter } from 'next/router';
import { useState, useEffect, useRef } from 'react';
import { toProxyUrl } from '@/shared/utils/imageProxy';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import styles from './StoreShowcase.module.css';

const StoreShowcase = ({ stores, categoryId }) => {
  const router = useRouter();
  const [startIndex, setStartIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const autoPlayRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  
  // Detectar si es móvil
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Número de banners visibles simultáneamente (4 en desktop, 1 en móvil)
  const visibleStores = isMobile ? 1 : 4;

  // Mínima distancia de swipe (en px)
  const minSwipeDistance = 50;

  // Auto-desplazamiento cada 6 segundos (una tienda a la vez)
  useEffect(() => {
    const startAutoPlay = () => {
      autoPlayRef.current = setInterval(() => {
        setStartIndex((prevIndex) => {
          // Avanzar de uno en uno, ciclo infinito
          return (prevIndex + 1) % stores.length;
        });
      }, 6000); // 6 segundos
    };

    startAutoPlay();

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [stores.length]);

  // Reiniciar autoplay después de interacción manual
  const resetAutoPlay = () => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
    }
    autoPlayRef.current = setInterval(() => {
      setStartIndex((prevIndex) => (prevIndex + 1) % stores.length);
    }, 6000);
  };

  const handleStoreClick = (storeId) => {
    router.push(`/store/${storeId}?category=${categoryId}`);
  };

  const nextStore = () => {
    setStartIndex((prevIndex) => (prevIndex + 1) % stores.length);
    resetAutoPlay();
  };

  const prevStore = () => {
    setStartIndex((prevIndex) => 
      prevIndex === 0 ? stores.length - 1 : prevIndex - 1
    );
    resetAutoPlay();
  };

  // Touch event handlers para swipe en móviles
  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    // Guardar posición Y inicial para detectar scroll vertical
    const touchStartY = e.targetTouches[0].clientY;
    e.currentTarget.dataset.touchStartY = touchStartY;
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
    
    // Detectar si es scroll vertical u horizontal
    const touchStartY = parseFloat(e.currentTarget.dataset.touchStartY || 0);
    const touchCurrentY = e.targetTouches[0].clientY;
    const touchCurrentX = e.targetTouches[0].clientX;
    
    const deltaX = Math.abs(touchCurrentX - (touchStart || 0));
    const deltaY = Math.abs(touchCurrentY - touchStartY);
    
    // Si el movimiento es más vertical que horizontal, permitir scroll
    if (deltaY > deltaX) {
      // Es scroll vertical, no hacer nada
      return;
    }
  };

  const onTouchEnd = (e) => {
    if (!touchStart || !touchEnd) return;
    
    const touchStartY = parseFloat(e.currentTarget.dataset.touchStartY || 0);
    const touchEndY = e.changedTouches[0]?.clientY || touchStartY;
    
    const distanceX = touchStart - touchEnd;
    const distanceY = Math.abs(touchEndY - touchStartY);
    
    // Solo ejecutar swipe si el movimiento es principalmente horizontal
    if (distanceY < 30) {
      const isLeftSwipe = distanceX > minSwipeDistance;
      const isRightSwipe = distanceX < -minSwipeDistance;

      if (isLeftSwipe) {
        nextStore();
      } else if (isRightSwipe) {
        prevStore();
      }
    }
    
    // Limpiar
    delete e.currentTarget.dataset.touchStartY;
  };

  if (!stores || stores.length === 0) {
    return (
      <div className={styles.storeShowcaseEmpty}>
        <p style={{ marginTop: '3rem', marginBottom: '2rem' }}>No hay tiendas disponibles en esta categoría</p>
      </div>
    );
  }

  // Obtener las tiendas visibles sin repetir si hay menos de visibleStores
  const displayStores = [];
  const storesToShow = Math.min(visibleStores, stores.length);
  for (let i = 0; i < storesToShow; i++) {
    const index = (startIndex + i) % stores.length;
    displayStores.push(stores[index]);
  }

  return (
    <div 
      className={styles.storeShowcaseContainer}
      {...(!isMobile && {
        onTouchStart: onTouchStart,
        onTouchMove: onTouchMove,
        onTouchEnd: onTouchEnd,
      })}
    >
      {/* Imagen de fachada - solo en desktop */}
      {!isMobile && (
        <img
          src="/assets/backgrounds/fachada_con_png.png"
          alt="Fachada del centro comercial"
          className={styles.facadeImage}
        />
      )}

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
                  {store.image || store.logo ? (
                    <img
                      src={selectBestImageUrl(store.image || store.logo, 'thumb')}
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
