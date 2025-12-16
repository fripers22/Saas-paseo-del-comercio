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
 */

import React from 'react';
// CSS importado en _app.jsx

export function ProductInfo({ product }) {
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

  const {
    nombre_producto,
    descripcion,
    precio_base,
    precio_original,
    descuento,
    cantidad = 0,
    estado,
    categoria,
    detalles_adicionales,
    calificacion_promedio = 0,
    total_valoraciones = 0,
    simpleTags = [],
    customDetails = []
  } = product;

  // Estado para tabs
  const [activeTab, setActiveTab] = React.useState('informacion');
  
  // Estado para formulario de reseña
  const [hasReviewed, setHasReviewed] = React.useState(false);
  const [reviewForm, setReviewForm] = React.useState({
    name: '',
    rating: 0,
    comment: '',
    images: []
  });
  const [hoverRating, setHoverRating] = React.useState(0);
  const [imagePreview, setImagePreview] = React.useState([]);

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
  const isAvailable = cantidad > 0 && estado === 'PUBLICADO';
  const isLowStock = cantidad > 0 && cantidad <= 5;
  const isOutOfStock = cantidad === 0 || estado === 'AGOTADO';

  // Renderizar estrellas de calificación
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<span key={i} className="star star--full">★</span>);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<span key={i} className="star star--half">★</span>);
      } else {
        stars.push(<span key={i} className="star star--empty">☆</span>);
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
  const handleSubmitReview = (e) => {
    e.preventDefault();
    
    if (!reviewForm.name.trim() || reviewForm.rating === 0 || !reviewForm.comment.trim()) {
      alert('Por favor completa todos los campos de la reseña');
      return;
    }
    
    // Aquí se enviaría la reseña al backend
    console.log('Reseña enviada:', reviewForm);
    
    // Marcar como reseñado y resetear formulario
    setHasReviewed(true);
    setReviewForm({ name: '', rating: 0, comment: '', images: [] });
    setImagePreview([]);
    
    // Opcional: Mostrar mensaje de éxito
    alert('¡Gracias por tu reseña! Ha sido enviada correctamente.');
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

  return (
    <div className="product-info">
      {/* CONTENEDOR DE INFORMACIÓN RÁPIDA */}
      <div style={{
        backgroundColor: '#ffffff',
        padding: '24px',
        borderRadius: '12px',
        border: '2px solid #e5e7eb',
        marginBottom: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
      }}>
        {/* Título y Categoría en la misma fila */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '12px' 
        }}>
          <h2 className="product-info-title" style={{ 
            marginBottom: '0',
            flex: '1',
            fontSize: '22px'
          }}>
            {nombre_producto}
          </h2>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <span style={{ 
              fontSize: '13px', 
              fontWeight: 700, 
              color: '#1f1f1f',
              backgroundColor: '#f3f4f6',
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1.5px solid #e5e7eb'
            }}>
              {categoria}
            </span>
            {estado && estado !== 'PUBLICADO' && (
              <span style={{ 
                fontSize: '15px', 
                fontWeight: 700, 
                color: estado === 'AGOTADO' ? '#e53935' : '#6b7280',
                backgroundColor: estado === 'AGOTADO' ? '#ffecec' : '#f3f4f6',
                padding: '8px 16px',
                borderRadius: '6px'
              }}>
                {estado}
              </span>
            )}
          </div>
        </div>

        {/* Rating */}
        {calificacion_promedio > 0 && (
          <div className="product-info-rating" style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              {renderStars(calificacion_promedio)}
              <span style={{ fontSize: '13px', fontWeight: 600, marginLeft: '5px' }}>
                {calificacion_promedio.toFixed(1)}
              </span>
              {total_valoraciones > 0 && (
                <span style={{ fontSize: '13px', color: '#6b7280' }}>
                  ({total_valoraciones} {total_valoraciones === 1 ? 'valoración' : 'valoraciones'})
                </span>
              )}
            </div>
          </div>
        )}

        {/* Precios - Diseño Centrado y Llamativo */}
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 20px',
          marginBottom: '20px',
          gap: '6px'
        }}>
          {/* Precio Anterior */}
          {precio_original && precio_original > precio_base && (
            <div style={{ 
              fontSize: '18px', 
              color: '#9ca3af',
              textDecoration: 'line-through',
              fontWeight: 500
            }}>
              {formatPrice(precio_original)}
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
              color: '#10b981',
              letterSpacing: '-1px'
            }}>
              {formatPrice(precio_base)}
            </div>
            
            {/* Badge de Descuento */}
            {descuento && precio_original && precio_original > precio_base && (
              <span style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#ffffff',
                backgroundColor: '#ef4444',
                padding: '6px 12px',
                borderRadius: '6px'
              }}>
                -{descuento}%
              </span>
            )}
          </div>
        </div>

        {/* Stock y Beneficios destacados en una sola línea */}
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '8px',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {/* Stock */}
          <div className={`product-info-stock ${
            isOutOfStock ? 'product-info-stock-status--out' : 
            isLowStock ? 'product-info-stock-status--low' : ''
          }`} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 12px',
            borderRadius: '6px',
            borderLeft: `4px solid ${isOutOfStock ? '#e53935' : isLowStock ? '#f59e0b' : '#3b82f6'}`,
            backgroundColor: isOutOfStock ? '#ffecec' : isLowStock ? '#fef3c7' : '#eff6ff'
          }}>
            <span className="product-info-stock-status" style={{
              fontSize: '12px',
              fontWeight: 500,
              color: isOutOfStock ? '#e53935' : isLowStock ? '#f59e0b' : '#1e40af',
              whiteSpace: 'nowrap'
            }}>
              {isOutOfStock ? '❌ Producto agotado' : 
               isLowStock ? `⚠️ ¡Solo quedan ${cantidad} unidades!` : 
               `✅ Disponible (${cantidad} en stock)`}
            </span>
          </div>

          {/* Beneficios destacados (envío gratis, garantía, etc.) */}
          {quickTags.map((tag) => (
            <div 
              key={tag.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 12px',
                backgroundColor: '#f0f9ff',
                borderRadius: '6px',
                border: '1px solid #bae6fd',
                fontSize: '12px',
                fontWeight: 500,
                color: '#0c4a6e',
                whiteSpace: 'nowrap'
              }}
            >
              {tag.content}
            </div>
          ))}
        </div>

        {/* Botón de WhatsApp */}
        <button
          style={{
            width: '100%',
            padding: '16px 24px',
            marginTop: '16px',
            backgroundColor: '#25D366',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#20BA5A';
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 6px 16px rgba(37, 211, 102, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#25D366';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 12px rgba(37, 211, 102, 0.3)';
          }}
          onClick={() => {
            // Aquí se puede agregar el número de WhatsApp y mensaje personalizado
            const phoneNumber = '573001234567'; // Número de ejemplo
            const message = encodeURIComponent(`Hola, estoy interesado en: ${nombre_producto}`);
            window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
          Contáctanos por WhatsApp
        </button>
      </div>

      {/* CONTENEDOR SECUNDARIO - Layout con Tabs */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        marginTop: '20px',
        overflow: 'hidden'
      }}>
        {/* Sistema de Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '2px solid #f3f4f6',
          backgroundColor: '#fafafa'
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
                color: activeTab === tab.id ? '#1f2937' : '#6b7280',
                backgroundColor: activeTab === tab.id ? '#ffffff' : 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id ? '3px solid #374151' : '3px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                flex: '1'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== tab.id) {
                  e.target.style.color = '#374151';
                  e.target.style.backgroundColor = '#f9fafb';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== tab.id) {
                  e.target.style.color = '#6b7280';
                  e.target.style.backgroundColor = 'transparent';
                }
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Contenido de Tabs */}
        <div style={{ padding: '32px' }}>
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
                    color: '#1f2937',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: '2px solid #e5e7eb',
                    margin: 0,
                    marginBottom: '20px'
                  }}>
                    Descripción
                  </h3>
                  <p style={{ 
                    fontSize: '17px', 
                    lineHeight: '1.8', 
                    color: '#374151',
                    margin: 0
                  }}>
                    {descripcion}
                  </p>
                </div>
              )}

              {/* Especificaciones */}
              {detalles_adicionales && (
                <div>
                  <h3 style={{ 
                    fontSize: '22px', 
                    fontWeight: 700, 
                    color: '#1f2937',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: '2px solid #e5e7eb',
                    margin: 0,
                    marginBottom: '20px'
                  }}>
                    Especificaciones
                  </h3>
                  <div style={{
                    backgroundColor: '#f9fafb',
                    padding: '28px',
                    borderRadius: '10px',
                    border: '1px solid #e5e7eb'
                  }}>
                    <p style={{ 
                      fontSize: '16px', 
                      lineHeight: '1.9', 
                      color: '#4b5563',
                      margin: 0,
                      whiteSpace: 'pre-line'
                    }}>
                      {detalles_adicionales}
                    </p>
                  </div>
                </div>
              )}
              
              {/* Información Destacada */}
              {remainingTags && remainingTags.length > 0 && (
                <div>
                  <h3 style={{ 
                    fontSize: '22px', 
                    fontWeight: 700, 
                    color: '#1f2937',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: '2px solid #e5e7eb',
                    margin: 0,
                    marginBottom: '20px'
                  }}>
                    Características Destacadas
                  </h3>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '16px'
                  }}>
                    {remainingTags.map((tag) => (
                      <div 
                        key={tag.id}
                        style={{
                          backgroundColor: '#f9fafb',
                          color: '#374151',
                          padding: '16px 20px',
                          borderRadius: '8px',
                          fontSize: '16px',
                          fontWeight: 500,
                          border: '1px solid #e5e7eb'
                        }}
                      >
                        {tag.content}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detalles Adicionales */}
              {customDetails && customDetails.length > 0 && (
                <div>
                  <h3 style={{ 
                    fontSize: '22px', 
                    fontWeight: 700, 
                    color: '#1f2937',
                    marginBottom: '20px',
                    paddingBottom: '12px',
                    borderBottom: '2px solid #e5e7eb',
                    margin: 0,
                    marginBottom: '20px'
                  }}>
                    Detalles Adicionales
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {customDetails.map((detail) => (
                      <div 
                        key={detail.id}
                        style={{
                          padding: '28px',
                          backgroundColor: '#ffffff',
                          borderRadius: '10px',
                          border: '1px solid #e5e7eb',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                        }}
                      >
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '14px', 
                          marginBottom: '14px' 
                        }}>
                          <span style={{ fontSize: '28px' }}>
                            {getIconForType(detail.iconType)}
                          </span>
                          <h4 style={{ 
                            margin: 0, 
                            fontSize: '19px', 
                            fontWeight: 600,
                            color: '#1f2937'
                          }}>
                            {detail.title}
                          </h4>
                        </div>
                        <p style={{ 
                          margin: 0, 
                          fontSize: '16px', 
                          lineHeight: '1.8', 
                          color: '#6b7280',
                          paddingLeft: '40px'
                        }}>
                          {detail.description}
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
              <div style={{
                display: 'grid',
                gridTemplateColumns: '320px 1fr',
                gap: '32px'
              }}>
                {/* Subcontenedor 1: Resumen de Calificaciones */}
                <div>
                <div style={{
                  backgroundColor: '#f9fafb',
                  padding: '32px',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '56px', fontWeight: 800, color: '#1f2937', marginBottom: '12px' }}>
                    {calificacion_promedio.toFixed(1)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginBottom: '12px' }}>
                    {renderStars(calificacion_promedio)}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>
                    {total_valoraciones} {total_valoraciones === 1 ? 'reseña' : 'reseñas'}
                  </div>
                </div>

                {/* Distribución de Estrellas */}
                <div style={{ marginTop: '24px' }}>
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const percentage = Math.floor(Math.random() * 60) + 10;
                    return (
                      <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280', width: '25px' }}>{stars} ★</span>
                        <div style={{ 
                          flex: 1, 
                          height: '8px', 
                          backgroundColor: '#e5e7eb', 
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
                        <span style={{ fontSize: '13px', color: '#9ca3af', width: '40px', textAlign: 'right' }}>
                          {percentage}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Subcontenedor 2: Formulario para agregar reseña */}
              <div>
                {!hasReviewed ? (
                  <div style={{
                    backgroundColor: '#f0fdf4',
                    border: '2px solid #86efac',
                    borderRadius: '12px',
                    padding: '24px',
                    height: '100%'
                  }}>
                    <h4 style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#166534',
                      marginBottom: '16px',
                      margin: 0,
                      marginBottom: '16px'
                    }}>
                      ✍️ Escribe tu reseña
                    </h4>
                    
                    <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {/* Nombre */}
                      <div>
                        <label style={{
                          display: 'block',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#1f2937',
                          marginBottom: '6px'
                        }}>
                          Tu nombre
                        </label>
                        <input
                          type="text"
                          value={reviewForm.name}
                          onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                          placeholder="Ingresa tu nombre"
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            fontSize: '14px',
                            border: '1px solid #d1d5db',
                            borderRadius: '8px',
                            outline: 'none',
                            transition: 'border-color 0.2s',
                            boxSizing: 'border-box',
                            color: '#1f2937',
                            backgroundColor: '#ffffff'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#10b981'}
                          onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                        />
                      </div>

                      {/* Calificación */}
                      <div>
                        <label style={{
                          display: 'block',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#1f2937',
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
                          <span style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px', display: 'block' }}>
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
                          color: '#1f2937',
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
                            border: '1px solid #d1d5db',
                            borderRadius: '8px',
                            outline: 'none',
                            resize: 'vertical',
                            fontFamily: 'inherit',
                            lineHeight: '1.5',
                            transition: 'border-color 0.2s',
                            boxSizing: 'border-box',
                            color: '#1f2937',
                            backgroundColor: '#ffffff'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#10b981'}
                          onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                        />
                      </div>

                      {/* Subir Imágenes */}
                      <div>
                        <label style={{
                          display: 'block',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#1f2937',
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
                            backgroundColor: '#ffffff',
                            border: '2px dashed #d1d5db',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            color: '#6b7280',
                            transition: 'all 0.2s',
                            textAlign: 'center'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.borderColor = '#10b981';
                            e.target.style.backgroundColor = '#f0fdf4';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.borderColor = '#d1d5db';
                            e.target.style.backgroundColor = '#ffffff';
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
                                  border: '1px solid #e5e7eb'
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
                        style={{
                          backgroundColor: '#10b981',
                          color: 'white',
                          fontSize: '15px',
                          fontWeight: 600,
                          padding: '12px 24px',
                          borderRadius: '8px',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#10b981'}
                      >
                        Publicar reseña
                      </button>
                    </form>
                  </div>
                ) : (
                  <div style={{
                    backgroundColor: '#f0fdf4',
                    border: '2px solid #86efac',
                    borderRadius: '12px',
                    padding: '24px',
                    textAlign: 'center',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
                    <p style={{
                      fontSize: '15px',
                      fontWeight: 600,
                      color: '#166534',
                      margin: 0
                    }}>
                      ¡Gracias por tu reseña! Ya has calificado este producto.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Subcontenedor 3: Lista de Reseñas (Ancho completo) */}
            <div>
              <h3 style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#1f2937',
                marginBottom: '20px',
                paddingBottom: '12px',
                borderBottom: '2px solid #e5e7eb',
                margin: 0,
                marginBottom: '20px'
              }}>
                Reseñas de clientes
              </h3>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '24px'
              }}>
                <div style={{
                  paddingBottom: '24px',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#1f2937', fontSize: '15px', marginBottom: '4px' }}>
                        María González
                      </div>
                      <div style={{ display: 'flex', gap: '3px' }}>
                        {[1,2,3,4,5].map(i => (
                          <span key={i} style={{ fontSize: '16px', color: '#f59e0b' }}>★</span>
                        ))}
                      </div>
                    </div>
                    <div style={{ fontSize: '13px', color: '#9ca3af' }}>Hace 2 días</div>
                  </div>
                  <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#4b5563', margin: 0 }}>
                    Excelente producto, justo lo que esperaba. La entrega fue rápida y el producto llegó en perfectas condiciones.
                  </p>
                </div>

                {/* Reseña 2 */}
                <div style={{
                  paddingBottom: '24px',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#1f2937', fontSize: '15px', marginBottom: '4px' }}>
                        Carlos Ramírez
                      </div>
                      <div style={{ display: 'flex', gap: '3px' }}>
                        {[1,2,3,4].map(i => (
                          <span key={i} style={{ fontSize: '16px', color: '#f59e0b' }}>★</span>
                        ))}
                        <span style={{ fontSize: '16px', color: '#d1d5db' }}>★</span>
                      </div>
                    </div>
                    <div style={{ fontSize: '13px', color: '#9ca3af' }}>Hace 1 semana</div>
                  </div>
                  <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#4b5563', margin: 0 }}>
                    Muy buena calidad, aunque el tiempo de entrega fue un poco más largo de lo esperado. En general recomendado.
                  </p>
                </div>

                {/* Reseña 3 */}
                <div style={{
                  paddingBottom: '24px',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#1f2937', fontSize: '15px', marginBottom: '4px' }}>
                        Ana Martínez
                      </div>
                      <div style={{ display: 'flex', gap: '3px' }}>
                        {[1,2,3,4,5].map(i => (
                          <span key={i} style={{ fontSize: '16px', color: '#f59e0b' }}>★</span>
                        ))}
                      </div>
                    </div>
                    <div style={{ fontSize: '13px', color: '#9ca3af' }}>Hace 2 semanas</div>
                  </div>
                  <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#4b5563', margin: 0 }}>
                    ¡Increíble! Superó mis expectativas. La atención al cliente fue excelente y el producto es de primera calidad.
                  </p>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductInfo;
