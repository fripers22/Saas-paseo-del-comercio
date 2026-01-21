/**
 * Product Info Component
 * 
 * Muestra la información detallada del producto basándose en los datos
 * del formulario CreateProductPage. Incluye todos los campos:
 * - nombre_producto, descripcion
 * - precio_base, precio_original, descuento
 * - cantidad (stock), estado
 * - calificacion_promedio, total_valoraciones
 * - categoria, detalles_adicionales
 * - simpleTags, customDetails
 * 
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.product - Objeto producto con toda la información
 * @param {boolean} props.showOnlyBasicInfo - Solo muestra precio, stock y WhatsApp
 * @param {boolean} props.showOnlyTabs - Solo muestra las tabs de información y reseñas
 */

import React from 'react';
import { useRouter } from 'next/router';
import { useUser } from '@clerk/nextjs';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import * as TablerIcons from '@tabler/icons-react';
// CSS importado en _app.jsx

// Mapeo de IDs de iconos a componentes de Tabler Icons
const ICON_MAP = {
  'truck-delivery': TablerIcons.IconTruckDelivery,
  'truck': TablerIcons.IconTruck,
  'car': TablerIcons.IconCar,
  'bike': TablerIcons.IconBike,
  'plane': TablerIcons.IconPlane,
  'ship': TablerIcons.IconShip,
  'bus': TablerIcons.IconBus,
  'clock': TablerIcons.IconClock,
  'calendar': TablerIcons.IconCalendar,
  'calendar-time': TablerIcons.IconCalendarTime,
  'calendar-event': TablerIcons.IconCalendarEvent,
  'history': TablerIcons.IconHistory,
  'hourglass': TablerIcons.IconHourglass,
  'alarm': TablerIcons.IconAlarm,
  'bell': TablerIcons.IconBell,
  'tag': TablerIcons.IconTag,
  'tags': TablerIcons.IconTags,
  'discount': TablerIcons.IconDiscount,
  'percentage': TablerIcons.IconPercentage,
  'gift': TablerIcons.IconGift,
  'shopping-cart': TablerIcons.IconShoppingCart,
  'basket': TablerIcons.IconBasket,
  'shield': TablerIcons.IconShield,
  'shield-check': TablerIcons.IconShieldCheck,
  'lock': TablerIcons.IconLock,
  'lock-open': TablerIcons.IconLockOpen,
  'key': TablerIcons.IconKey,
  'check': TablerIcons.IconCheck,
  'circle-check': TablerIcons.IconCircleCheck,
  'thumb-up': TablerIcons.IconThumbUp,
  'star': TablerIcons.IconStar,
  'heart': TablerIcons.IconHeart,
  'phone': TablerIcons.IconPhone,
  'mail': TablerIcons.IconMail,
  'user': TablerIcons.IconUser,
  'users': TablerIcons.IconUsers,
  'home': TablerIcons.IconHome,
  'device-mobile': TablerIcons.IconDeviceMobile,
  'search': TablerIcons.IconSearch,
  'settings': TablerIcons.IconSettings,
  'x': TablerIcons.IconX,
  'plus': TablerIcons.IconPlus,
  'alert-circle': TablerIcons.IconAlertCircle,
  'brush': TablerIcons.IconBrush,
  'info-circle': TablerIcons.IconInfoCircle,
  'map-pin': TablerIcons.IconMapPin,
  'whatsapp': TablerIcons.IconBrandWhatsapp,
  'photo': TablerIcons.IconPhoto,
  'receipt': TablerIcons.IconReceipt,
  'map': TablerIcons.IconMap,
  'box': TablerIcons.IconBox,
};

export function ProductInfo({ product, showOnlyBasicInfo = false, showOnlyTabs = false }) {
  const { isDark } = useTheme();
  const router = useRouter();
  const { user, isSignedIn, isLoaded } = useUser();
  
  if (!product) {
    return (
      <div className="product-info">
        <div className="product-info-placeholder">
          <h2>Información del Producto</h2>
          <p>No hay información disponible</p>
        </div>
      </div>
    );
  }

  // Soportar ambas nomenclaturas (camelCase y snake_case)
  const {
    nombre_producto,
    name,
    descripcion,
    description,
    precio_base,
    price,
    precio_original,
    originalPrice,
    descuento,
    discount,
    cantidad,
    stock,
    estado,
    categoria,
    categoryId,
    detalles_adicionales,
    calificacion_promedio,
    rating,
    total_valoraciones,
    reviewCount,
    simpleTags = [],
    customDetails = [],
    etiquetas = [],
    tienda
  } = product;
  
  // Usar la nomenclatura disponible (prioridad a snake_case)
  const productName = nombre_producto || name || 'Producto sin nombre';
  const productDescription = descripcion || description || '';
  const productPrice = precio_base || price || 0;
  const productOriginalPrice = precio_original || originalPrice || null;
  const productDiscount = descuento || discount || 0;
  const productStock = cantidad !== undefined ? cantidad : (stock !== undefined ? stock : 0);
  const productStatus = estado || 'PUBLICADO';
  const productRating = calificacion_promedio || rating || 0;
  const productReviewCount = total_valoraciones || reviewCount || 0;
  
  // Información de la tienda
  const storeName = tienda?.nombre || tienda?.nombre_tienda || 'Tienda';
  const storeLogo = tienda?.logo || null;
  const storeId = tienda?.id || null;
  const storeRedesSociales = tienda?.redesSociales || {};

  // Estado para tabs
  const [activeTab, setActiveTab] = React.useState('informacion');
  
  // Estado para reseñas
  const [reviews, setReviews] = React.useState([]);
  const [loadingReviews, setLoadingReviews] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const reviewsPerPage = 6;
  
  // Estado para formulario de reseña
  const [hasReviewed, setHasReviewed] = React.useState(false);
  const [existingReviewId, setExistingReviewId] = React.useState(null);
  const [showLoginModal, setShowLoginModal] = React.useState(false);
  const [submittingReview, setSubmittingReview] = React.useState(false);
  const [reviewForm, setReviewForm] = React.useState({
    name: '',
    rating: 0,
    comment: '',
    images: []
  });
  const [hoverRating, setHoverRating] = React.useState(0);
  const [imagePreview, setImagePreview] = React.useState([]);
  
  // Estado para modal de imágenes
  const [showImageModal, setShowImageModal] = React.useState(false);
  const [currentImageGallery, setCurrentImageGallery] = React.useState([]);
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);

  // Cargar reseñas al montar el componente
  React.useEffect(() => {
    if (product?.id) {
      loadReviews();
    }
  }, [product?.id]);

  // Cargar reseña existente del usuario cuando Clerk termine de cargar
  React.useEffect(() => {
    if (product?.id && isLoaded && isSignedIn && user?.id) {
      console.log('🔍 Verificando reseña existente para usuario:', user.id);
      loadUserExistingReview();
    } else if (product?.id && isLoaded && !isSignedIn) {
      console.log('ℹ️ Usuario no autenticado, no se cargará reseña previa');
    }
  }, [product?.id, isLoaded, isSignedIn, user?.id]);

  // Función para cargar la reseña existente del usuario
  const loadUserExistingReview = async () => {
    if (!product?.id || !user?.id) return;
    
    try {
      const response = await fetch(`/api/products/${product.id}/reviews?user_clerk_id=${user.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data.review) {
          console.log('🔄 Cargando reseña existente del usuario:', data.review);
          
          // Prellenar el formulario con la reseña existente
          setReviewForm({
            name: user.fullName || user.firstName || '',
            rating: data.review.calificacion,
            comment: data.review.comentario,
            images: [] // No podemos prellenar con archivos, solo mostrar URLs
          });
          setExistingReviewId(data.review.id);
          setHasReviewed(true);
          
          // Si hay imágenes existentes, mostrarlas como preview (URLs)
          if (data.review.imagenes && data.review.imagenes.length > 0) {
            setImagePreview(data.review.imagenes);
            console.log('🖼️ Imágenes existentes cargadas:', data.review.imagenes.length);
          }
        } else {
          console.log('ℹ️ El usuario no tiene reseña previa');
        }
      }
    } catch (error) {
      console.error('Error cargando reseña del usuario:', error);
    }
  };

  // Función para cargar reseñas
  const loadReviews = async () => {
    if (!product?.id) return;
    
    setLoadingReviews(true);
    try {
      const response = await fetch(`/api/products/${product.id}/reviews`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
      }
    } catch (error) {
      console.error('Error cargando reseñas:', error);
    } finally {
      setLoadingReviews(false);
    }
  };

  // Formatear precio en pesos colombianos
  const formatPrice = (price) => {
    if (!price) return '$0';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Determinar disponibilidad
  const isAvailable = productStock > 0 && productStatus === 'PUBLICADO';
  const isLowStock = productStock > 0 && productStock <= 5;
  const isOutOfStock = productStock === 0 || productStatus === 'AGOTADO';

  // Renderizar estrellas de calificación
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<span key={i} style={{ fontSize: '20px', color: '#FFD700' }}>★</span>);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<span key={i} style={{ fontSize: '20px', color: '#FFD700' }}>★</span>);
      } else {
        stars.push(<span key={i} style={{ fontSize: '20px', color: '#d1d5db' }}>☆</span>);
      }
    }
    return stars;
  };

  // Obtener icono para customDetails
  const getIconForType = (type) => {
    switch (type) {
      case 'ingredients': return '🌿';
      case 'delivery': return '🚚';
      case 'tips': return '💡';
      default: return '📋';
    }
  };

  // Manejar envío de reseña
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    // Prevenir múltiples envíos
    if (submittingReview) {
      console.log('⏳ Ya se está enviando una reseña...');
      return;
    }
    
    // Verificar si el usuario está logueado
    if (!isSignedIn) {
      setShowLoginModal(true);
      return;
    }
    
    if (reviewForm.rating === 0 || !reviewForm.comment.trim()) {
      alert('Por favor completa todos los campos de la reseña');
      return;
    }

    if (reviewForm.comment.trim().length < 10) {
      alert('El comentario debe tener al menos 10 caracteres');
      return;
    }
    
    setSubmittingReview(true);
    
    try {
      // Crear FormData para enviar imágenes
      const formData = new FormData();
      formData.append('clerk_user_id', user.id);
      formData.append('nombre_usuario', user.fullName || user.firstName || 'Usuario');
      formData.append('calificacion', reviewForm.rating);
      formData.append('comentario', reviewForm.comment);

      // Agregar imágenes si existen
      reviewForm.images.forEach((image, index) => {
        formData.append('images', image);
      });

      const response = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: formData, // Enviar FormData sin headers (el navegador los establece automáticamente)
      });

      const data = await response.json();

      if (response.ok) {
        const successMessage = existingReviewId 
          ? '¡Reseña actualizada correctamente!' 
          : '¡Gracias por tu reseña! Ha sido enviada correctamente.';
        
        alert(successMessage);
        
        // Recargar reseñas y reseña del usuario
        await loadReviews();
        if (user?.id) {
          await loadUserExistingReview();
        }
      } else {
        alert(data.error || 'Error al enviar la reseña. Intenta nuevamente.');
      }
    } catch (error) {
      console.error('Error al enviar reseña:', error);
      alert('Error al conectar con el servidor. Intenta nuevamente.');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Manejar selección de imágenes
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + reviewForm.images.length > 4) {
      alert('Máximo 4 imágenes permitidas');
      return;
    }
    
    // Crear previews de las imágenes
    const newPreviews = files.map(file => URL.createObjectURL(file));
    
    setReviewForm({
      ...reviewForm,
      images: [...reviewForm.images, ...files]
    });
    
    setImagePreview([...imagePreview, ...newPreviews]);
  };

  // Eliminar imagen
  const handleRemoveImage = (index) => {
    const newImages = reviewForm.images.filter((_, i) => i !== index);
    const newPreviews = imagePreview.filter((_, i) => i !== index);
    
    setReviewForm({ ...reviewForm, images: newImages });
    setImagePreview(newPreviews);
  };

  // Funciones para modal de imágenes
  const openImageModal = (images, startIndex = 0) => {
    setCurrentImageGallery(images);
    setCurrentImageIndex(startIndex);
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
    setCurrentImageGallery([]);
    setCurrentImageIndex(0);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % currentImageGallery.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + currentImageGallery.length) % currentImageGallery.length);
  };

  // Calcular paginación
  const indexOfLastReview = currentPage * reviewsPerPage;
  const indexOfFirstReview = indexOfLastReview - reviewsPerPage;
  const currentReviews = reviews.slice(indexOfFirstReview, indexOfLastReview);
  const totalPages = Math.ceil(reviews.length / reviewsPerPage);

  // Calcular estadísticas de calificación
  const calculateRatingStats = () => {
    const stats = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    reviews.forEach(review => {
      if (review.calificacion >= 1 && review.calificacion <= 5) {
        stats[review.calificacion]++;
      }
    });

    const total = reviews.length || 1; // Evitar división por cero
    
    return [5, 4, 3, 2, 1].map(stars => ({
      stars,
      count: stats[stars],
      percentage: Math.round((stats[stars] / total) * 100)
    }));
  };

  const ratingStats = calculateRatingStats();

  // Filtrar tags importantes para el contenedor rápido (envío, garantía, devoluciones)
  const quickTags = simpleTags.filter(tag => {
    const content = tag.content.toLowerCase();
    return content.includes('envío') || 
           content.includes('gratis') || 
           content.includes('garantía') || 
           content.includes('devolución') ||
           content.includes('cuotas');
  }).slice(0, 3); // Máximo 3 tags destacadas

  // Tags restantes que no son "rápidas"
  const remainingTags = simpleTags.filter(tag => 
    !quickTags.some(qt => qt.id === tag.id)
  );

  // Si showOnlyBasicInfo es true, solo mostrar la información de precio, stock y WhatsApp
  if (showOnlyBasicInfo) {
    return (
      <div className="product-info" style={{ 
        display: 'flex',
        flexDirection: 'column',
        height: 'auto',
        minHeight: 'auto',
        width: '100%'
      }}>
        {/* CONTENEDOR DE INFORMACIÓN RÁPIDA */}
        <div style={{
          backgroundColor: isDark ? 'var(--color-bg-secondary)' : '#ffffff',
          padding: '24px',
          borderRadius: '0',
          border: 'none',
          boxShadow: 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          width: '100%',
          color: isDark ? '#ffffff' : 'inherit',
          minHeight: 'fit-content'
        }}>
          {/* Título y Estado */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'flex-start', 
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '8px' 
          }}>
            <h2 className="product-info-title" style={{ 
              marginBottom: '0',
              flex: '1',
              fontSize: '20px',
              color: isDark ? '#ffffff' : '#1f1f1f',
              lineHeight: '1.3',
              wordBreak: 'break-word'
            }}>
              {productName}
            </h2>
            
            {productStatus && productStatus !== 'PUBLICADO' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                <span style={{ 
                  fontSize: '15px', 
                  fontWeight: 700, 
                  color: productStatus === 'AGOTADO' ? '#e53935' : '#6b7280',
                  backgroundColor: productStatus === 'AGOTADO' ? '#ffecec' : '#f3f4f6',
                  padding: '8px 16px',
                  borderRadius: '6px'
                }}>
                  {productStatus}
                </span>
              </div>
            )}
          </div>

          {/* Precios - Diseño Centrado y Llamativo */}
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px 20px',
            marginBottom: '20px',
            marginTop: '12px',
            gap: '6px'
          }}>
            {/* Precio Anterior */}
            {productOriginalPrice && productOriginalPrice > productPrice && (
              <div style={{ 
                fontSize: '18px', 
                color: '#9ca3af',
                textDecoration: 'line-through',
                fontWeight: 500
              }}>
                {formatPrice(productOriginalPrice)}
              </div>
            )}
            
            {/* Precio Actual y Descuento */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}>
              {/* Precio Actual */}
              <div style={{
                fontSize: '38px',
                fontWeight: 800,
                color: isDark ? '#25D366' : '#10b981',
                letterSpacing: '-1px'
              }}>
                {formatPrice(productPrice)}
              </div>
              
              {/* Badge de Descuento */}
              {productDiscount && productOriginalPrice && productOriginalPrice > productPrice && (
                <span style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  color: '#ffffff',
                  backgroundColor: '#ef4444',
                  padding: '6px 12px',
                  borderRadius: '6px'
                }}>
                  -{productDiscount}%
                </span>
              )}
            </div>
          </div>

          {/* Etiqueta de Disponibilidad de stock */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '20px'
          }}>
            {/* Etiqueta Disponibilidad */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 18px',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              border: isDark ? '1px solid #ffffff' : '1px solid #000000'
            }}>
              <span style={{
                fontSize: '15px',
                fontWeight: 600,
                color: isOutOfStock ? '#e53935' : (isDark ? '#ffffff' : '#000000'),
                whiteSpace: 'nowrap'
              }}>
                {isOutOfStock ? '❌ Producto agotado' : 
                 isLowStock ? `⚠️ Solo quedan ${productStock} unidades disponibles` : 
                 `✅ ${productStock} unidades disponibles`}
              </span>
            </div>
          </div>

          {/* Rating */}
          {productRating > 0 && (
            <div className="product-info-rating" style={{ 
              marginTop: '16px', 
              marginBottom: '0px',
              display: 'flex', 
              justifyContent: 'center',
              padding: '12px',
              backgroundColor: 'transparent',
              borderRadius: '8px',
              border: 'none'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {renderStars(productRating)}
                <span style={{ 
                  fontSize: '17px', 
                  fontWeight: 700, 
                  marginLeft: '5px',
                  color: isDark ? '#ffffff' : '#1f2937'
                }}>
                  {productRating.toFixed(1)}
                </span>
                {productReviewCount > 0 && (
                  <span style={{ 
                    fontSize: '14px', 
                    color: isDark ? '#9ca3af' : '#6b7280',
                    fontWeight: 500
                  }}>
                    ({productReviewCount} {productReviewCount === 1 ? 'valoración' : 'valoraciones'})
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Tarjeta de Tienda con Redes Sociales */}
          <div 
            className="product-store-social-container"
            style={{
              marginTop: '20px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: 'none'
            }}
          >
            {/* Header con Logo y Nombre de Tienda - Clickeable */}
            <div 
              onClick={() => {
                console.log('[ProductInfo] Click en botón de tienda. Datos:', { 
                  storeId, 
                  storeName,
                  tienda 
                });
                if (storeId) {
                  console.log('[ProductInfo] ✅ Redirigiendo a tienda:', storeId);
                  router.push(`/tienda/${storeId}`);
                } else {
                  console.error('[ProductInfo] ❌ No hay ID de tienda disponible. Tienda completa:', tienda);
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '20px',
                paddingBottom: '16px',
                borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, background-color 0.2s ease',
                borderRadius: '8px',
                padding: '8px',
                margin: '0 -8px 20px -8px',
                backgroundColor: isDark ? '#7c3aed' : '#8b5cf6'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.02)';
                e.currentTarget.style.backgroundColor = isDark ? '#6d28d9' : '#7c3aed';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.backgroundColor = isDark ? '#7c3aed' : '#8b5cf6';
              }}
            >
              {/* Contenedor cuadrado con logo circular */}
              <div style={{
                width: '60px',
                height: '60px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                backgroundColor: isDark ? '#374151' : '#f3f4f6',
                borderRadius: '8px',
                padding: '8px'
              }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  padding: '4px'
                }}>
                  {/* Logo de la Tienda */}
                  {storeLogo ? (
                    <img 
                      src={storeLogo} 
                      alt={storeName}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain'
                      }}
                      onError={(e) => {
                        console.error('[ProductInfo] Error al cargar logo de tienda:', storeLogo);
                        // Ocultar imagen y mostrar fallback
                        e.target.style.display = 'none';
                        const parent = e.target.parentElement;
                        if (parent && !parent.querySelector('.store-logo-fallback')) {
                          const fallback = document.createElement('div');
                          fallback.className = 'store-logo-fallback';
                          fallback.style.cssText = `
                            width: 100%;
                            height: 100%;
                            display: flex;
                            align-items: center;
                            justifyContent: center;
                            fontSize: 20px;
                            fontWeight: bold;
                            color: #8b5cf6;
                          `;
                          fallback.textContent = storeName.charAt(0).toUpperCase();
                          parent.appendChild(fallback);
                        }
                      }}
                    />
                  ) : (
                    <div 
                      className="store-logo-fallback"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        fontWeight: 'bold',
                        color: '#8b5cf6'
                      }}
                    >
                      {storeName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Nombre de la Tienda */}
              <div style={{ flex: 1 }}>
                <h3 style={{
                  margin: 0,
                  fontSize: '20px',
                  fontWeight: 800,
                  color: '#ffffff',
                  fontFamily: '"Poppins", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                  letterSpacing: '-0.02em'
                }}>
                  {storeName}
                </h3>
              </div>
              
              {/* Placeholder Tienda */}
              <div style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'rgba(255, 255, 255, 0.7)',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                padding: '6px 12px',
                borderRadius: '6px',
                marginRight: '8px'
              }}>
                Tienda
              </div>
            </div>

            {/* Botón Comprar - Ancho completo */}
            <button
              style={{
                width: '100%',
                padding: '14px 20px',
                marginBottom: '12px',
                backgroundColor: '#25D366',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow: '0 3px 10px rgba(37, 211, 102, 0.3)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#20BA5A';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 5px 14px rgba(37, 211, 102, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#25D366';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 3px 10px rgba(37, 211, 102, 0.3)';
              }}
              onClick={() => {
                const phoneNumber = '573001234567';
                const message = encodeURIComponent(`Hola, quiero comprar: ${productName}`);
                window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              <span>Comprar</span>
            </button>

            {/* Texto Síguenos en redes sociales */}
            <p style={{
              margin: 0,
              fontSize: '13px',
              color: isDark ? '#9ca3af' : '#6b7280',
              textAlign: 'center',
              marginBottom: '12px'
            }}>
              Síguenos en redes sociales
            </p>

            {/* Botones de Redes Sociales */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '10px'
            }}>
              {/* Botón Instagram */}
              {storeRedesSociales?.instagram && (
              <button
                style={{
                  padding: '12px',
                  background: 'linear-gradient(45deg, #F58529, #DD2A7B, #8134AF, #515BD4)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: '0 2px 8px rgba(221, 42, 123, 0.3)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(221, 42, 123, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(221, 42, 123, 0.3)';
                }}
                onClick={() => {
                  window.open(storeRedesSociales.instagram, '_blank');
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>
                </svg>
                <span>Instagram</span>
              </button>
              )}

              {/* Botón Facebook */}
              {storeRedesSociales?.facebook && (
              <button
                style={{
                  padding: '12px',
                  backgroundColor: '#1877F2',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: '0 2px 8px rgba(24, 119, 242, 0.3)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1564C0';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(24, 119, 242, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1877F2';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(24, 119, 242, 0.3)';
                }}
                onClick={() => {
                  window.open(storeRedesSociales.facebook, '_blank');
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Facebook</span>
              </button>
              )}

              {/* Botón TikTok */}
              {storeRedesSociales?.tiktok && (
              <button
                style={{
                  padding: '12px',
                  backgroundColor: '#000000',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1a1a1a';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#000000';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.3)';
                }}
                onClick={() => {
                  window.open(storeRedesSociales.tiktok, '_blank');
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
                <span>TikTok</span>
              </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Si showOnlyTabs es true, solo mostrar las tabs de información y reseñas
  if (showOnlyTabs) {
    return (
      <div className="product-info product-info-tabs-only">
        {/* CONTENEDOR SECUNDARIO - Layout con Tabs */}
        <div className="product-info-tabs-container" style={{
          backgroundColor: isDark ? 'var(--color-bg-secondary)' : '#ffffff',
          borderRadius: '12px',
          border: 'none',
          overflow: 'hidden'
        }}>
          {/* Sistema de Tabs */}
          <div className="product-info-tabs-header" style={{
            display: 'flex',
            borderBottom: isDark ? '2px solid #374151' : '2px solid #f3f4f6',
            backgroundColor: 'transparent'
          }}>
            {[
              { id: 'informacion', label: 'Información del Producto' },
              { id: 'resenas', label: `Reseñas (${total_valoraciones})` }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '18px 40px',
                  fontSize: '16px',
                  fontWeight: 600,
                  color: activeTab === tab.id 
                    ? (isDark ? '#ffffff' : '#1f2937') 
                    : (isDark ? '#e5e7eb' : '#6b7280'),
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderBottom: activeTab === tab.id 
                    ? (isDark ? '3px solid #ffffff' : '3px solid #374151') 
                    : '3px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  flex: '1'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== tab.id) {
                    e.target.style.color = isDark ? '#ffffff' : '#374151';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== tab.id) {
                    e.target.style.color = isDark ? '#e5e7eb' : '#6b7280';
                  }
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Contenido de Tabs */}
          <div className="product-info-tabs-content" style={{ padding: '32px' }}>
            {/* Tab: Información del Producto */}
            {activeTab === 'informacion' && (
            <div style={{ 
              display: 'flex',
              flexDirection: 'column',
              gap: '48px'
            }}>
              {/* Descripción */}
              {descripcion && (
                <div>
                  <h3 style={{ 
                    fontSize: '22px', 
                    fontWeight: 700, 
                    color: isDark ? '#ffffff' : '#1f2937',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
                    margin: 0,
                    marginBottom: '20px'
                  }}>
                    Descripción
                  </h3>
                  <p style={{ 
                    fontSize: '17px', 
                    lineHeight: '1.8', 
                    color: isDark ? '#e5e7eb' : '#374151',
                    margin: 0
                  }}>
                    {productDescription}
                  </p>
                </div>
              )}

              {/* Especificaciones */}
              {detalles_adicionales && (
                <div>
                  <h3 style={{ 
                    fontSize: '22px', 
                    fontWeight: 700, 
                    color: isDark ? '#ffffff' : '#1f2937',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
                    margin: 0,
                    marginBottom: '20px'
                  }}>
                    Especificaciones
                  </h3>
                  <div style={{
                    backgroundColor: 'transparent',
                    padding: '28px',
                    borderRadius: '10px',
                    border: 'none'
                  }}>
                    <p style={{ 
                      fontSize: '16px', 
                      lineHeight: '1.9', 
                      color: isDark ? '#d1d5db' : '#4b5563',
                      margin: 0,
                      whiteSpace: 'pre-line'
                    }}>
                      {detalles_adicionales}
                    </p>
                  </div>
                </div>
              )}
              
              {/* Información Destacada - Todas las etiquetas */}
              {simpleTags && simpleTags.length > 0 && (
                <div>
                  <h3 style={{ 
                    fontSize: '22px', 
                    fontWeight: 700, 
                    color: isDark ? '#ffffff' : '#1f2937',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
                    margin: 0,
                    marginBottom: '20px'
                  }}>
                    🏷️ Etiquetas
                  </h3>
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginTop: '10px'
                  }}>
                    {simpleTags.map((tag) => {
                      // Buscar la etiqueta completa con color e icono
                      const etiquetaCompleta = product.etiquetas?.find(e => e.id === tag.id);
                      const tagColor = etiquetaCompleta?.color || '#8b5cf6';
                      const tagIconName = etiquetaCompleta?.icono || tag.icono;
                      
                      // Obtener el componente de icono desde el mapeo
                      const IconComponent = ICON_MAP[tagIconName] || TablerIcons.IconTag;
                      
                      return (
                        <span 
                          key={tag.id}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            backgroundColor: isDark ? '#374151' : '#f3f4f6',
                            color: isDark ? '#e5e7eb' : '#374151',
                            padding: '0.5rem 1rem',
                            borderRadius: '20px',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            border: `2px solid ${isDark ? '#4b5563' : '#e5e7eb'}`,
                            transition: 'all 0.2s ease',
                            cursor: 'default'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          <IconComponent 
                            size={18} 
                            style={{ 
                              flexShrink: 0,
                              color: tagColor
                            }} 
                          />
                          <span style={{ lineHeight: 1 }}>{tag.content}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Detalles Adicionales */}
              {customDetails && customDetails.length > 0 && (
                <div>
                  <h3 style={{ 
                    fontSize: '22px', 
                    fontWeight: 700, 
                    color: isDark ? '#ffffff' : '#1f2937',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
                    margin: 0,
                    marginBottom: '20px'
                  }}>
                    📋 Características
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {customDetails.map((detail) => (
                      <div 
                        key={detail.id}
                        style={{
                          padding: '20px 0px',
                          backgroundColor: 'transparent',
                          borderRadius: '10px',
                          border: 'none',
                          boxShadow: 'none',
                          width: 'fit-content',
                          minWidth: '100%'
                        }}
                      >
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '14px', 
                          marginBottom: '14px' 
                        }}>
                          <span style={{ fontSize: '28px' }}>
                            {getIconForType(detail.iconType || 'default')}
                          </span>
                          <h4 style={{ 
                            margin: 0, 
                            fontSize: '19px', 
                            fontWeight: 600,
                            color: isDark ? '#ffffff' : '#1f2937'
                          }}>
                            {detail.title || detail.label || 'Característica'}
                          </h4>
                        </div>
                        <p style={{ 
                          margin: 0, 
                          fontSize: '16px', 
                          lineHeight: '1.8', 
                          color: isDark ? '#9ca3af' : '#6b7280',
                          paddingLeft: '40px'
                        }}>
                          {detail.description || detail.value || ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab: Reseñas */}
          {activeTab === 'resenas' && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '32px'
            }}>
              {/* Contenedor Superior: Estadísticas + Formulario */}
              <div className="product-reviews-grid" style={{
                display: 'grid',
                gridTemplateColumns: '700px 600px',
                gap: '32px'
              }}>
                {/* Subcontenedor 1: Resumen de Calificaciones */}
                <div style={{
                  height: '530px',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    backgroundColor: 'transparent',
                    padding: '40px',
                    borderRadius: '12px',
                    border: 'none',
                    textAlign: 'center',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%'
                  }}>
                    <div>
                      <div style={{ fontSize: '56px', fontWeight: 800, color: isDark ? '#ffffff' : '#1f2937', marginBottom: '12px' }}>
                        {calificacion_promedio.toFixed(1)}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginBottom: '12px' }}>
                        {renderStars(calificacion_promedio)}
                      </div>
                      <div style={{ fontSize: '14px', color: isDark ? '#9ca3af' : '#6b7280' }}>
                        {total_valoraciones} {total_valoraciones === 1 ? 'reseña' : 'reseñas'}
                      </div>
                    </div>

                    {/* Distribución de Estrellas */}
                    <div style={{ 
                      marginTop: '24px',
                      flex: 1,
                      overflow: 'auto'
                    }}>
                    {ratingStats.map(({ stars, count, percentage }) => (
                      <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <span style={{ fontSize: '13px', color: isDark ? '#9ca3af' : '#6b7280', width: '25px' }}>{stars} ★</span>
                        <div style={{ 
                          flex: 1, 
                          height: '8px', 
                          backgroundColor: isDark ? '#374151' : '#e5e7eb', 
                          borderRadius: '4px',
                          overflow: 'hidden'
                        }}>
                          <div style={{ 
                            width: `${percentage}%`, 
                            height: '100%', 
                            backgroundColor: '#f59e0b',
                            transition: 'width 0.5s ease'
                          }} />
                        </div>
                        <span style={{ fontSize: '13px', color: isDark ? '#6b7280' : '#9ca3af', width: '40px', textAlign: 'right' }}>
                          {percentage}%
                        </span>
                      </div>
                    ))}
                    </div>
                  </div>
                </div>

              {/* Subcontenedor 2: Formulario para agregar/editar reseña */}
              <div>
                <div style={{
                  backgroundColor: isDark ? '#1f2937' : '#f0fdf4',
                  border: isDark ? '2px solid #374151' : '2px solid #86efac',
                  borderRadius: '12px',
                  padding: '20px',
                  height: 'auto',
                  maxHeight: '530px'
                }}>
                  <h4 style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    color: isDark ? '#25D366' : '#166534',
                    marginBottom: '16px',
                    margin: 0,
                    marginBottom: '16px'
                  }}>
                    {existingReviewId ? '✏️ Edita tu reseña' : '✍️ Escribe tu reseña'}
                  </h4>
                  
                  {existingReviewId && (
                    <p style={{
                      fontSize: '13px',
                      color: isDark ? '#9ca3af' : '#6b7280',
                      marginBottom: '12px',
                      fontStyle: 'italic'
                    }}>
                      Ya has reseñado este producto. Puedes modificar tu reseña aquí.
                    </p>
                  )}
                    
                    <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      
                      {/* Calificación */}
                      <div>
                        <label style={{
                          display: 'block',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: isDark ? '#e5e7eb' : '#1f2937',
                          marginBottom: '6px'
                        }}>
                          Calificación
                        </label>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              style={{
                                background: 'none',
                                border: 'none',
                                fontSize: '28px',
                                cursor: 'pointer',
                                padding: 0,
                                color: star <= (hoverRating || reviewForm.rating) ? '#f59e0b' : '#d1d5db',
                                transition: 'color 0.15s'
                              }}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                        {reviewForm.rating > 0 && (
                          <span style={{ fontSize: '12px', color: isDark ? '#9ca3af' : '#6b7280', marginTop: '4px', display: 'block' }}>
                            {reviewForm.rating} {reviewForm.rating === 1 ? 'estrella' : 'estrellas'}
                          </span>
                        )}
                      </div>

                      {/* Comentario */}
                      <div>
                        <label style={{
                          display: 'block',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: isDark ? '#e5e7eb' : '#1f2937',
                          marginBottom: '6px'
                        }}>
                          Tu opinión
                        </label>
                        <textarea
                          value={reviewForm.comment}
                          onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                          placeholder="Cuéntanos sobre tu experiencia con este producto..."
                          rows={4}
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            fontSize: '14px',
                            border: isDark ? '1px solid #374151' : '1px solid #d1d5db',
                            borderRadius: '8px',
                            outline: 'none',
                            resize: 'vertical',
                            fontFamily: 'inherit',
                            lineHeight: '1.5',
                            transition: 'border-color 0.2s',
                            boxSizing: 'border-box',
                            color: isDark ? '#ffffff' : '#1f2937',
                            backgroundColor: isDark ? '#1f2937' : '#ffffff',
                            pointerEvents: 'auto',
                            userSelect: 'text',
                            cursor: 'text',
                            position: 'relative',
                            zIndex: 1
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#10b981'}
                          onBlur={(e) => e.target.style.borderColor = isDark ? '#374151' : '#d1d5db'}
                        />
                      </div>

                      {/* Subir Imágenes */}
                      <div>
                        <label style={{
                          display: 'block',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: isDark ? '#e5e7eb' : '#1f2937',
                          marginBottom: '6px'
                        }}>
                          Imágenes (Opcional - Máx. 4)
                        </label>
                        
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageChange}
                          style={{ display: 'none' }}
                          id="review-image-upload"
                        />
                        
                        <label
                          htmlFor="review-image-upload"
                          style={{
                            display: 'inline-block',
                            padding: '10px 16px',
                            backgroundColor: isDark ? '#1f2937' : '#ffffff',
                            border: isDark ? '2px dashed #374151' : '2px dashed #d1d5db',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            color: isDark ? '#9ca3af' : '#6b7280',
                            transition: 'all 0.2s',
                            textAlign: 'center'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.borderColor = '#10b981';
                            e.target.style.backgroundColor = isDark ? '#1a3a1a' : '#f0fdf4';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.borderColor = isDark ? '#374151' : '#d1d5db';
                            e.target.style.backgroundColor = isDark ? '#1f2937' : '#ffffff';
                          }}
                        >
                          📷 Seleccionar imágenes
                        </label>

                        {/* Preview de imágenes */}
                        {imagePreview.length > 0 && (
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                            gap: '8px',
                            marginTop: '12px'
                          }}>
                            {imagePreview.map((preview, index) => (
                              <div
                                key={index}
                                style={{
                                  position: 'relative',
                                  paddingTop: '100%',
                                  borderRadius: '8px',
                                  overflow: 'hidden',
                                  border: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
                                }}
                              >
                                <img
                                  src={preview}
                                  alt={`Preview ${index + 1}`}
                                  style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover'
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveImage(index)}
                                  style={{
                                    position: 'absolute',
                                    top: '4px',
                                    right: '4px',
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '50%',
                                    backgroundColor: '#ef4444',
                                    color: 'white',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: 0
                                  }}
                                  title="Eliminar imagen"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Botón enviar */}
                      <button
                        type="submit"
                        disabled={submittingReview}
                        style={{
                          backgroundColor: submittingReview 
                            ? (isDark ? '#4b5563' : '#9ca3af')
                            : (isDark ? '#25D366' : '#10b981'),
                          color: 'white',
                          fontSize: '15px',
                          fontWeight: 600,
                          padding: '12px 24px',
                          borderRadius: '8px',
                          border: 'none',
                          cursor: submittingReview ? 'not-allowed' : 'pointer',
                          transition: 'background-color 0.2s',
                          opacity: submittingReview ? 0.6 : 1
                        }}
                        onMouseEnter={(e) => {
                          if (!submittingReview) {
                            e.target.style.backgroundColor = isDark ? '#20BA5A' : '#059669';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!submittingReview) {
                            e.target.style.backgroundColor = isDark ? '#25D366' : '#10b981';
                          }
                        }}
                      >
                        {submittingReview 
                          ? '⏳ Enviando...' 
                          : (existingReviewId ? 'Actualizar reseña' : 'Publicar reseña')
                        }
                      </button>
                    </form>
                  </div>
              </div>
            </div>

            {/* Subcontenedor 3: Lista de Reseñas (Ancho completo) */}
            <div>
              <h3 style={{
                fontSize: '20px',
                fontWeight: 700,
                color: isDark ? '#ffffff' : '#1f2937',
                marginBottom: '20px',
                paddingBottom: '12px',
                borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
                margin: 0,
                marginBottom: '20px'
              }}>
                Reseñas de clientes ({reviews.length})
              </h3>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '24px'
              }}>
                {loadingReviews ? (
                  <p style={{ 
                    textAlign: 'center', 
                    padding: '40px',
                    color: isDark ? '#9ca3af' : '#6b7280',
                    fontSize: '15px',
                    fontStyle: 'italic'
                  }}>
                    Cargando reseñas...
                  </p>
                ) : reviews.length === 0 ? (
                  <p style={{ 
                    textAlign: 'center', 
                    padding: '40px',
                    color: isDark ? '#9ca3af' : '#6b7280',
                    fontSize: '15px',
                    fontStyle: 'italic'
                  }}>
                    Aún no hay reseñas. ¡Sé el primero en opinar!
                  </p>
                ) : (
                  <>
                    {currentReviews.map((review) => (
                      <div key={review.id} style={{
                        paddingBottom: '24px',
                        borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                          <div>
                            <div style={{ fontWeight: 600, color: isDark ? '#ffffff' : '#1f2937', fontSize: '15px', marginBottom: '4px' }}>
                              {review.usuario?.nombre_completo || 'Usuario'}
                            </div>
                            <div style={{ display: 'flex', gap: '3px' }}>
                              {[1,2,3,4,5].map(i => (
                                <span key={i} style={{ fontSize: '16px', color: i <= review.calificacion ? '#f59e0b' : (isDark ? '#374151' : '#d1d5db') }}>★</span>
                              ))}
                            </div>
                          </div>
                          <div style={{ fontSize: '13px', color: isDark ? '#6b7280' : '#9ca3af' }}>
                            {new Date(review.fecha_creacion).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </div>
                        </div>
                        <p style={{ fontSize: '14px', lineHeight: '1.6', color: isDark ? '#d1d5db' : '#4b5563', margin: 0, marginBottom: '12px' }}>
                          {review.comentario}
                        </p>
                        
                        {/* Imágenes de la reseña */}
                        {review.imagenes && review.imagenes.length > 0 && (
                          <div style={{
                            display: 'flex',
                            gap: '8px',
                            marginTop: '12px',
                            flexWrap: 'wrap'
                          }}>
                            {review.imagenes.map((imagen, imgIndex) => (
                              <div
                                key={imgIndex}
                                onClick={() => openImageModal(review.imagenes, imgIndex)}
                                style={{
                                  width: '80px',
                                  height: '80px',
                                  borderRadius: '8px',
                                  overflow: 'hidden',
                                  cursor: 'pointer',
                                  border: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
                                  transition: 'all 0.2s',
                                  position: 'relative'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.transform = 'scale(1.05)';
                                  e.currentTarget.style.borderColor = '#3b82f6';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.transform = 'scale(1)';
                                  e.currentTarget.style.borderColor = isDark ? '#374151' : '#e5e7eb';
                                }}
                              >
                                <img
                                  src={imagen}
                                  alt={`Imagen ${imgIndex + 1} de reseña`}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover'
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {/* Paginación */}
                    {totalPages > 1 && (
                      <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '12px',
                        marginTop: '24px',
                        paddingTop: '24px',
                        borderTop: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
                      }}>
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          style={{
                            padding: '8px 16px',
                            fontSize: '14px',
                            fontWeight: 600,
                            border: isDark ? '2px solid #374151' : '2px solid #d1d5db',
                            borderRadius: '8px',
                            backgroundColor: isDark ? '#1f2937' : '#ffffff',
                            color: currentPage === 1 ? (isDark ? '#4b5563' : '#9ca3af') : (isDark ? '#e5e7eb' : '#374151'),
                            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          ← Anterior
                        </button>
                        
                        <span style={{
                          fontSize: '14px',
                          fontWeight: 600,
                          color: isDark ? '#e5e7eb' : '#374151'
                        }}>
                          Página {currentPage} de {totalPages}
                        </span>
                        
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          style={{
                            padding: '8px 16px',
                            fontSize: '14px',
                            fontWeight: 600,
                            border: isDark ? '2px solid #374151' : '2px solid #d1d5db',
                            borderRadius: '8px',
                            backgroundColor: isDark ? '#1f2937' : '#ffffff',
                            color: currentPage === totalPages ? (isDark ? '#4b5563' : '#9ca3af') : (isDark ? '#e5e7eb' : '#374151'),
                            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          Siguiente →
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
      
      {/* Modal de Login */}
      {showLoginModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }}
        onClick={() => setShowLoginModal(false)}
        >
          <div style={{
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '400px',
            width: '90%',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            textAlign: 'center'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              fontSize: '48px',
              marginBottom: '16px'
            }}>
              🔒
            </div>
            <h3 style={{
              fontSize: '24px',
              fontWeight: 700,
              color: isDark ? '#ffffff' : '#1f2937',
              marginBottom: '12px'
            }}>
              Inicia sesión para continuar
            </h3>
            <p style={{
              fontSize: '16px',
              color: isDark ? '#9ca3af' : '#6b7280',
              marginBottom: '24px',
              lineHeight: '1.5'
            }}>
              Debes estar logueado para poder agregar una reseña a este producto.
            </p>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              <button
                onClick={() => setShowLoginModal(false)}
                style={{
                  padding: '12px 24px',
                  fontSize: '15px',
                  fontWeight: 600,
                  border: isDark ? '2px solid #374151' : '2px solid #d1d5db',
                  borderRadius: '8px',
                  backgroundColor: 'transparent',
                  color: isDark ? '#e5e7eb' : '#374151',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = '#ef4444';
                  e.target.style.color = '#ef4444';
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = isDark ? '#374151' : '#d1d5db';
                  e.target.style.color = isDark ? '#e5e7eb' : '#374151';
                }}
              >
                Cancelar
              </button>
              <button
                onClick={() => router.push('/login')}
                style={{
                  padding: '12px 24px',
                  fontSize: '15px',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#059669';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#10b981';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                Iniciar Sesión
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Modal de Visualización de Imágenes */}
      {showImageModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001
          }}
          onClick={closeImageModal}
        >
          {/* Botón cerrar */}
          <button
            onClick={closeImageModal}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              fontSize: '24px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
              zIndex: 10002
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              e.target.style.transform = 'scale(1)';
            }}
          >
            ✕
          </button>

          {/* Contenedor de imagen */}
          <div
            style={{
              maxWidth: '90vw',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '20px'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Imagen */}
            <img
              src={currentImageGallery[currentImageIndex]}
              alt={`Imagen ${currentImageIndex + 1}`}
              style={{
                maxWidth: '100%',
                maxHeight: '80vh',
                objectFit: 'contain',
                borderRadius: '8px'
              }}
            />

            {/* Controles de navegación */}
            {currentImageGallery.length > 1 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <button
                  onClick={prevImage}
                  style={{
                    padding: '12px 20px',
                    fontSize: '16px',
                    fontWeight: 600,
                    border: 'none',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    color: '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                  }}
                >
                  ← Anterior
                </button>

                <span style={{
                  color: '#ffffff',
                  fontSize: '16px',
                  fontWeight: 600
                }}>
                  {currentImageIndex + 1} / {currentImageGallery.length}
                </span>

                <button
                  onClick={nextImage}
                  style={{
                    padding: '12px 20px',
                    fontSize: '16px',
                    fontWeight: 600,
                    border: 'none',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    color: '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                  }}
                >
                  Siguiente →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
  }

  // Render por defecto - Este código nunca debería ejecutarse si se usan los props correctamente
  return null;
}

export default ProductInfo;
