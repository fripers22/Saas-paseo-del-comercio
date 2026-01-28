/**
 * Product Detail Modal Component (REFACTORIZADO - MODULAR)
 *
 * Modal principal que muestra los detalles completos del producto.
 * Reducido de 844 líneas a ~200 líneas usando componentes modulares.
 *
 * Componentes modulares usados:
 * - ModalHeader: Encabezado con botón cerrar
 * - ModalGallery: Galería de imágenes con navegación touch
 * - ModalProductInfo: Información principal (nombre, precio, rating, stock)
 * - ModalContactButtons: Botones de contacto con tracking
 * - ModalTabs: Tabs de Información/Reseñas (desktop: tabs, móvil: acordeón)
 * - ModalSuggestedProducts: Grid/scroll de productos relacionados
 * - ModalSkeleton: Estados de carga animados
 *
 * @param {Object} props - Propiedades del componente
 * @param {Object|number} props.product - Objeto producto completo O solo el ID del producto
 * @param {Object} props.store - Información de la tienda (opcional)
 * @param {boolean} props.isOpen - Controla la visibilidad del modal
 * @param {Function} props.onClose - Callback para cerrar el modal
 */

'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import { getProductDetails } from '../../../../../shared/data/ModalProductos';
import { useTracking } from '@/shared/hooks/useTracking';

// Componentes modulares
import ModalHeader from '../modal/ModalHeader';
import ModalGallery from '../modal/ModalGallery';
import ModalProductInfo from '../modal/ModalProductInfo';
import ModalContactButtons from '../modal/ModalContactButtons';
import ModalTabs from '../modal/ModalTabs';
import ModalSuggestedProducts from '../modal/ModalSuggestedProducts';
import ModalSkeleton from '../modal/ModalSkeleton';

// Estilos del modal
import styles from './ProductDetailModal.module.css';

export function ProductDetailModal({ product: productProp, store, isOpen, onClose }) {
  const { isDark } = useTheme();
  const { trackView, trackContact } = useTracking();
  
  // Estados
  const [productData, setProductData] = useState(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [productError, setProductError] = useState(null);
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [showHeader, setShowHeader] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  
  // Refs
  const contentRef = useRef(null);
  const lastScrollY = useRef(0);
  const scrollPositionRef = useRef(0);

  // Detectar móvil
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 480);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Cargar datos del producto si es necesario
  useEffect(() => {
    const productId = typeof productProp === 'object' ? productProp?.id : productProp;
    
    if (!productId || !isOpen) {
      setProductData(null);
      return;
    }

    const fetchProductDetails = async () => {
      setIsLoadingProduct(true);
      setProductError(null);

      try {
        const product = await getProductDetails(productId);
        
        if (!product) {
          if (productProp && typeof productProp === 'object') {
            setProductData(productProp);
            setProductError(null);
          } else {
            setProductError('No se pudo cargar el producto');
          }
        } else {
          setProductData(product);
        }
      } catch (error) {
        console.error('❌ Error al cargar producto:', error);
        if (productProp && typeof productProp === 'object') {
          setProductData(productProp);
          setProductError(null);
        } else {
          setProductError(error.message);
        }
      } finally {
        setIsLoadingProduct(false);
      }
    };

    fetchProductDetails();
  }, [productProp, isOpen]);

  // Normalizar producto
  const product = productData ?? productProp;
  
  // Normalizar imágenes - convertir diferentes formatos a estructura consistente
  const normalizeImages = (prod) => {
    if (!prod) return [];
    
    // Si tiene imagenes_producto (array de objetos con url_imagen)
    if (prod.imagenes_producto && Array.isArray(prod.imagenes_producto)) {
      return prod.imagenes_producto;
    }
    
    // Si tiene images como array
    if (prod.images && Array.isArray(prod.images)) {
      return prod.images.map(img => 
        typeof img === 'string' 
          ? { url_imagen: img, alt_text: prod.nombre_producto || prod.name } 
          : img
      );
    }
    
    // Si tiene image único (string)
    if (prod.image) {
      return [{ url_imagen: prod.image, alt_text: prod.nombre_producto || prod.name, es_principal: true }];
    }
    
    // Si tiene imagen_principal
    if (prod.imagen_principal) {
      return [{ url_imagen: prod.imagen_principal, alt_text: prod.nombre_producto || prod.name, es_principal: true }];
    }
    
    return [];
  };
  
  const normalizedProduct = product ? {
    ...product,
    images: normalizeImages(product),
    nombre_producto: product.nombre_producto || product.name,
    precio: Math.floor(Number(product.precio_base || product.precio || product.price || 0)),
    precio_anterior: product.precio_original || product.originalPrice,
    calificacion_promedio: product.calificacion_promedio || product.rating || 0,
    total_resenas: product.total_resenas || product.total_valoraciones || product.reviewCount || 0,
    categoria_nombre: product.categoria || product.category,
    descripcion: product.descripcion || product.description,
    cantidad_stock: product.cantidad != null ? product.cantidad : (product.stock != null ? product.stock : 0),
    tienda: product.tienda || product.store || store,
  } : null;

  // Tracking de vista
  useEffect(() => {
    if (isOpen && normalizedProduct?.id && normalizedProduct?.tienda?.id) {
      trackView(normalizedProduct.id, normalizedProduct.tienda.id);
    }
  }, [isOpen, normalizedProduct?.id, normalizedProduct?.tienda?.id, trackView]);

  // Prevenir scroll del body cuando modal está abierto
  useEffect(() => {
    if (isOpen) {
      scrollPositionRef.current = window.pageYOffset;
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollPositionRef.current}px`;
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, scrollPositionRef.current);
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  // Cerrar con ESC
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  // Scroll hiding header
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;
      
      const currentScrollY = contentRef.current.scrollTop;
      if (currentScrollY < 50) {
        setShowHeader(true);
      } else if (currentScrollY > lastScrollY.current) {
        setShowHeader(false);
      } else {
        setShowHeader(true);
      }
      lastScrollY.current = currentScrollY;
    };

    const content = contentRef.current;
    if (content) {
      content.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (content) {
        content.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  const handleClose = () => {
    setProductData(null);
    setProductError(null);
    onClose();
  };

  const handleContactClick = (type) => {
    if (normalizedProduct?.id && normalizedProduct?.tienda?.id) {
      trackContact(normalizedProduct.id, normalizedProduct.tienda.id, type);
    }
  };

  const handleProductClick = (product) => {
    // Recargar modal con nuevo producto
    setProductData(product);
  };

  // Recargar reseñas después de enviar una nueva
  const handleReviewSubmitted = async () => {
    if (!normalizedProduct?.id) return;
    
    try {
      const response = await fetch(`/api/products/${normalizedProduct.id}/reviews`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
      }
    } catch (error) {
      console.error('Error recargando reseñas:', error);
    }
  };

  if (!isOpen) return null;

  // Estado de carga inicial
  if (isLoadingProduct && !product) {
    return (
      <div className={styles.overlay} onClick={handleClose}>
        <div className={styles.container} onClick={(e) => e.stopPropagation()}>
          <ModalSkeleton variant="full" isMobile={isMobile} />
        </div>
      </div>
    );
  }

  // Error state
  if (productError && !normalizedProduct) {
    return (
      <div className={styles.overlay} onClick={handleClose}>
        <div className={styles.container} onClick={(e) => e.stopPropagation()}>
          <div className={styles.error}>
            <div className={styles.errorIcon}>⚠️</div>
            <h3>Producto no disponible</h3>
            <p>{productError}</p>
            <button className={styles.errorCloseBtn} onClick={handleClose}>Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  if (!normalizedProduct) return null;

  return (
    <div className={styles.overlay} onClick={handleClose}>
      <div 
        ref={contentRef}
        className={styles.container} 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header con botón cerrar - OCULTO */}
        {/* <ModalHeader 
          onClose={handleClose}
          showOnScroll={showHeader}
          isMobile={isMobile}
        /> */}

        {/* Contenido del modal */}
        <div className={styles.content}>
          {/* Layout 2 columnas para desktop (>768px), 1 columna para móvil */}
          <div className={styles.productLayout}>
            {/* Columna izquierda: Galería */}
            <div className={styles.leftColumn}>
              <ModalGallery 
                images={normalizedProduct.images}
                productName={normalizedProduct.nombre_producto}
                isMobile={isMobile}
                compact={false}
              />
            </div>

            {/* Columna derecha: Info + Botones */}
            <div className={styles.rightColumn}>
              <ModalProductInfo 
                product={normalizedProduct}
                store={normalizedProduct.tienda}
                isMobile={isMobile}
                variant="full"
              />

              <ModalContactButtons 
                store={normalizedProduct.tienda}
                productName={normalizedProduct.nombre_producto}
                onContact={handleContactClick}
                isMobile={isMobile}
              />
            </div>
          </div>

          {/* Tabs de información y reseñas (ancho completo) */}
          <ModalTabs 
            description={normalizedProduct.descripcion}
            specifications={normalizedProduct.detalles_adicionales}
            reviews={reviews}
            isMobile={isMobile}
            enableReviews={true}
            productId={normalizedProduct.id}
            onReviewSubmitted={handleReviewSubmitted}
          />

          {/* Productos sugeridos (ancho completo) */}
          {suggestedProducts.length > 0 && (
            <ModalSuggestedProducts 
              products={suggestedProducts}
              onProductClick={handleProductClick}
              isMobile={isMobile}
              limit={8}
            />
          )}
        </div>
      </div>
    </div>
  );
}
