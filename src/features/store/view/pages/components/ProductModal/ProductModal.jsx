/**
 * Product Modal Component (REFACTORIZADO - MODULAR)
 *
 * Modal overlay mostrando información detallada del producto con opciones de contacto social.
 * Componente compartido usado en CategoryPage y StorePage para visualización consistente.
 * 
 * REDUCIDO de 630 líneas a ~120 líneas usando componentes modulares.
 * 
 * Componentes reutilizados de ProductDetailModal:
 * - ModalHeader: Encabezado con botón cerrar
 * - ModalGallery: Galería de imágenes (modo compact)
 * - ModalProductInfo: Información del producto (modo compact)
 * - ModalContactButtons: Botones de redes sociales con tracking
 * - ModalSkeleton: Estados de carga (modo compact)
 *
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.product - Objeto producto con id, name, description, price, image, rating, reviewCount
 * @param {Object} props.store - Información de la tienda con whatsapp, instagram, facebook
 * @param {boolean} props.isOpen - Controla la visibilidad del modal
 * @param {Function} props.onClose - Callback para cerrar el modal
 */

import React, { useEffect, useState } from 'react';
import { useTheme } from '@/shared/context/ThemeContext';
import { useTracking } from '@/shared/hooks/useTracking';

// Componentes modulares compartidos
import ModalHeader from '../../../../products/view/components/modal/ModalHeader';
import ModalGallery from '../../../../products/view/components/modal/ModalGallery';
import ModalProductInfo from '../../../../products/view/components/modal/ModalProductInfo';
import ModalContactButtons from '../../../../products/view/components/modal/ModalContactButtons';
import ModalSkeleton from '../../../../products/view/components/modal/ModalSkeleton';

// Estilos del modal
import styles from './ProductModal.module.css';

export function ProductModal({ product, store, isOpen, onClose }) {
  const { isDark } = useTheme();
  const { trackView, trackContact } = useTracking();
  
  // Estados
  const [isMobile, setIsMobile] = useState(false);
  const [showHeader, setShowHeader] = useState(true);

  // Detectar móvil
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 480);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Tracking de vista del producto
  useEffect(() => {
    if (isOpen && product?.id && store?.id) {
      trackView(product.id, store.id);
    }
  }, [isOpen, product?.id, store?.id, trackView]);

  // Prevenir scroll del body cuando modal está abierto
  useEffect(() => {
    if (isOpen) {
      const scrollY = window.pageYOffset;
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      
      return () => {
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [isOpen]);

  // Cerrar con ESC
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Handler de contacto con tracking
  const handleContactClick = (type) => {
    if (product?.id && store?.id) {
      trackContact(product.id, store.id, type);
    }
  };

  if (!isOpen || !product) return null;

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

  // Normalizar producto para componentes modulares
  const normalizedProduct = {
    ...product,
    images: normalizeImages(product),
    nombre_producto: product.nombre_producto || product.name,
    precio: Math.floor(Number(product.precio_base || product.precio || product.price || 0)),
    precio_anterior: product.precio_original || product.originalPrice,
    calificacion_promedio: product.calificacion_promedio || product.rating || 0,
    total_resenas: product.total_resenas || product.reviewCount || 0,
    categoria_nombre: product.categoria || product.category,
    descripcion: product.descripcion || product.description,
    cantidad_stock: product.cantidad != null ? product.cantidad : (product.stock != null ? product.stock : 0),
    tienda: store,
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div 
        className={`${styles.container} ${styles.compact}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header con botón cerrar */}
        <ModalHeader 
          onClose={onClose}
          showOnScroll={showHeader}
          isMobile={isMobile}
        />

        {/* Contenido del modal */}
        <div className={styles.content}>
          {/* Galería de imágenes (modo compacto) */}
          <ModalGallery 
            images={normalizedProduct.images}
            productName={normalizedProduct.nombre_producto}
            isMobile={isMobile}
            compact={true}
          />

          {/* Información del producto (modo compacto) */}
          <ModalProductInfo 
            product={normalizedProduct}
            store={store}
            isMobile={isMobile}
            variant="compact"
          />

          {/* Botones de contacto */}
          <ModalContactButtons 
            store={store}
            productName={normalizedProduct.nombre_producto}
            onContact={handleContactClick}
            isMobile={isMobile}
          />
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
