import React from 'react';
import { IconStar, IconStarFilled, IconPackage } from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './ModalProductInfo.module.css';

/**
 * ModalProductInfo - Información principal del producto
 * 
 * @param {Object} props
 * @param {Object} props.product - Objeto del producto
 * @param {Object} props.store - Información de la tienda
 * @param {boolean} props.isMobile - Indica si está en vista móvil
 * @param {string} props.variant - 'full' o 'compact'
 */
export default function ModalProductInfo({ 
  product, 
  store, 
  isMobile = false,
  variant = 'full' 
}) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  if (!product) return null;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const renderStars = (rating = 0) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    
    for (let i = 0; i < 5; i++) {
      stars.push(
        i < fullStars ? (
          <IconStarFilled key={i} size={isMobile ? 16 : 18} className={styles.starFilled} />
        ) : (
          <IconStar key={i} size={isMobile ? 16 : 18} className={styles.starEmpty} />
        )
      );
    }
    return stars;
  };

  return (
    <div className={`${styles.container} ${variant === 'compact' ? styles.compact : ''} ${isDarkMode ? styles.dark : ''}`}>
      {/* Nombre del producto */}
      <h1 className={styles.productName}>
        {product.nombre_producto || product.nombre || 'Producto sin nombre'}
      </h1>

      {/* Tienda */}
      {store && variant === 'full' && (
        <div className={styles.storeBadge}>
          <span className={styles.storeIcon}>🏪</span>
          <span className={styles.storeName}>{store.nombre_tienda || store.nombre}</span>
        </div>
      )}

      {/* Rating y reseñas */}
      <div className={styles.ratingContainer}>
        <div className={styles.stars}>
          {renderStars(product.calificacion_promedio || product.rating || 0)}
        </div>
        <span className={styles.ratingText}>
          {(product.calificacion_promedio || product.rating || 0).toFixed(1)}
        </span>
        {(product.total_resenas || product.reviewCount) > 0 && (
          <span className={styles.reviewCount}>
            ({product.total_resenas || product.reviewCount} {(product.total_resenas || product.reviewCount) === 1 ? 'reseña' : 'reseñas'})
          </span>
        )}
      </div>

      {/* Precio */}
      <div className={styles.priceContainer}>
        <span className={styles.price}>
          {formatPrice(product.precio || 0)}
        </span>
        {product.precio_anterior && product.precio_anterior > product.precio && (
          <span className={styles.oldPrice}>
            {formatPrice(product.precio_anterior)}
          </span>
        )}
      </div>

      {/* Stock y categoría */}
      <div className={styles.metaContainer}>
        {variant === 'full' && (
          <div className={`${styles.stockBadge} ${product.cantidad_stock > 0 ? styles.inStock : styles.outOfStock}`}>
            <IconPackage size={16} />
            <span>
              {product.cantidad_stock > 0 
                ? `${product.cantidad_stock} disponibles` 
                : 'Sin stock'}
            </span>
          </div>
        )}

        {product.categoria_nombre && (
          <div className={styles.categoryBadge}>
            <span>{product.categoria_nombre}</span>
          </div>
        )}
      </div>
    </div>
  );
}
