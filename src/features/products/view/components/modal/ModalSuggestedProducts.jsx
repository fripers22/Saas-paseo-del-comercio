import React, { useRef } from 'react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import OptimizedImage from '../../../../../../components/OptimizedImage';
import styles from './ModalSuggestedProducts.module.css';

/**
 * ModalSuggestedProducts - Grid/scroll horizontal de productos sugeridos
 * 
 * @param {Object} props
 * @param {Array} props.products - Array de productos sugeridos
 * @param {Function} props.onProductClick - Callback al hacer clic en un producto
 * @param {boolean} props.isMobile - Indica si está en vista móvil
 * @param {number} props.limit - Número máximo de productos a mostrar
 */
export default function ModalSuggestedProducts({ 
  products = [], 
  onProductClick,
  isMobile = false,
  limit = 8 
}) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  const scrollRef = useRef(null);

  if (!products || products.length === 0) return null;

  const displayProducts = products.slice(0, limit);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    
    const scrollAmount = isMobile ? 280 : 320;
    const newScrollLeft = direction === 'left' 
      ? scrollRef.current.scrollLeft - scrollAmount
      : scrollRef.current.scrollLeft + scrollAmount;
    
    scrollRef.current.scrollTo({
      left: newScrollLeft,
      behavior: 'smooth'
    });
  };

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.dark : ''}`}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          ✨ Productos Relacionados
        </h3>
        
        {/* Botones de navegación - solo en desktop */}
        {!isMobile && displayProducts.length > 3 && (
          <div className={styles.navButtons}>
            <button
              onClick={() => handleScroll('left')}
              className={`${styles.navButton} ${isDarkMode ? styles.dark : ''}`}
              aria-label="Anterior"
              type="button"
            >
              <IconChevronLeft size={20} />
            </button>
            <button
              onClick={() => handleScroll('right')}
              className={`${styles.navButton} ${isDarkMode ? styles.dark : ''}`}
              aria-label="Siguiente"
              type="button"
            >
              <IconChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      <div 
        ref={scrollRef}
        className={`${styles.productsWrapper} ${isMobile ? styles.mobile : ''}`}
      >
        {displayProducts.map((product, index) => (
          <button
            key={product.id || index}
            onClick={() => onProductClick && onProductClick(product)}
            className={`${styles.productCard} ${isDarkMode ? styles.dark : ''}`}
            type="button"
          >
            <div className={styles.imageWrapper}>
              <OptimizedImage
                src={product.imagen_principal || product.imagen || '/assets/loading/cargando.gif'}
                alt={product.nombre_producto || product.nombre}
                width={280}
                height={280}
                className={styles.productImage}
                onError={(e) => {
                  e.target.src = '/assets/loading/cargando.gif';
                }}
              />
            </div>

            <div className={styles.productInfo}>
              {product.categoria_nombre && (
                <span className={styles.category}>
                  {product.categoria_nombre}
                </span>
              )}
              
              <h4 className={styles.productName}>
                {product.nombre_producto || product.nombre || 'Producto'}
              </h4>
              
              <div className={styles.priceRow}>
                <span className={styles.price}>
                  {formatPrice(product.precio || 0)}
                </span>
                {product.calificacion_promedio > 0 && (
                  <span className={styles.rating}>
                    ⭐ {product.calificacion_promedio.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
