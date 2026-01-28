import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { IconStar, IconStarFilled, IconX, IconCamera } from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './ReviewForm.module.css';

/**
 * ReviewForm - Formulario para escribir/editar reseñas de productos
 * 
 * @param {Object} props
 * @param {number} props.productId - ID del producto
 * @param {Function} props.onReviewSubmitted - Callback cuando se envía una reseña
 * @param {boolean} props.isMobile - Indica si está en vista móvil
 */
export default function ReviewForm({ productId, onReviewSubmitted, isMobile = false }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  const { user, isSignedIn, isLoaded } = useUser();

  const [reviewForm, setReviewForm] = useState({
    name: '',
    rating: 0,
    comment: '',
    images: []
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [imagePreview, setImagePreview] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [existingReviewId, setExistingReviewId] = useState(null);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  // Cargar reseña existente del usuario
  useEffect(() => {
    if (productId && isLoaded && isSignedIn && user?.id) {
      loadUserExistingReview();
      // Pre-llenar nombre del usuario autenticado
      setReviewForm(prev => ({
        ...prev,
        name: user.fullName || user.firstName || ''
      }));
    }
  }, [productId, isLoaded, isSignedIn, user?.id]);

  const loadUserExistingReview = async () => {
    if (!productId || !user?.id) return;
    
    try {
      const response = await fetch(`/api/products/${productId}/reviews?user_clerk_id=${user.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data.review) {
          setReviewForm({
            name: data.review.nombre_usuario || user.fullName || user.firstName || '',
            rating: data.review.calificacion,
            comment: data.review.comentario,
            images: []
          });
          setExistingReviewId(data.review.id);
          setHasReviewed(true);
          
          if (data.review.imagenes && data.review.imagenes.length > 0) {
            setExistingImages(data.review.imagenes);
            setImagePreview(data.review.imagenes);
          }
        }
      }
    } catch (error) {
      console.error('Error cargando reseña del usuario:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (submitting) return;
    
    if (!isSignedIn) {
      setShowLoginPrompt(true);
      return;
    }
    
    if (!reviewForm.name.trim()) {
      alert('Por favor ingresa tu nombre');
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
    
    setSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append('clerk_user_id', user.id);
      formData.append('nombre_usuario', reviewForm.name.trim());
      formData.append('calificacion', reviewForm.rating);
      formData.append('comentario', reviewForm.comment);
      formData.append('existing_images', JSON.stringify(existingImages));

      reviewForm.images.forEach((image) => {
        formData.append('images', image);
      });

      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        const message = existingReviewId 
          ? '¡Reseña actualizada correctamente!' 
          : '¡Gracias por tu reseña!';
        
        alert(message);
        
        if (onReviewSubmitted) {
          onReviewSubmitted();
        }
      } else {
        alert(data.error || 'Error al enviar la reseña');
      }
    } catch (error) {
      console.error('Error al enviar reseña:', error);
      alert('Error al conectar con el servidor');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + reviewForm.images.length > 4) {
      alert('Máximo 4 imágenes permitidas');
      return;
    }
    
    const newPreviews = files.map(file => URL.createObjectURL(file));
    
    setReviewForm({
      ...reviewForm,
      images: [...reviewForm.images, ...files]
    });
    
    setImagePreview([...imagePreview, ...newPreviews]);
  };

  const handleRemoveImage = (index) => {
    const imageToRemove = imagePreview[index];
    const isExistingImage = existingImages.includes(imageToRemove);
    
    if (isExistingImage) {
      setExistingImages(existingImages.filter(img => img !== imageToRemove));
    } else {
      const newImageIndex = index - existingImages.length;
      const newImages = reviewForm.images.filter((_, i) => i !== newImageIndex);
      setReviewForm({ ...reviewForm, images: newImages });
    }
    
    const newPreviews = imagePreview.filter((_, i) => i !== index);
    setImagePreview(newPreviews);
  };

  const renderStars = () => {
    const stars = [];
    const displayRating = hoverRating || reviewForm.rating;
    
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          type="button"
          className={styles.starButton}
          onMouseEnter={() => setHoverRating(i)}
          onMouseLeave={() => setHoverRating(0)}
          onClick={() => setReviewForm({ ...reviewForm, rating: i })}
        >
          {i <= displayRating ? (
            <IconStarFilled size={isMobile ? 28 : 32} className={styles.starFilled} />
          ) : (
            <IconStar size={isMobile ? 28 : 32} className={styles.starEmpty} />
          )}
        </button>
      );
    }
    return stars;
  };

  if (showLoginPrompt) {
    return (
      <div className={`${styles.loginPrompt} ${isDarkMode ? styles.dark : ''}`}>
        <p>Debes iniciar sesión para escribir una reseña</p>
        <button
          onClick={() => window.location.href = '/login'}
          className={styles.loginButton}
        >
          Iniciar sesión
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`${styles.form} ${isDarkMode ? styles.dark : ''}`}>
      <h3 className={styles.formTitle}>
        ✍️ {hasReviewed ? 'Editar tu reseña' : 'Escribe tu reseña'}
      </h3>

      {/* Nombre */}
      <div className={styles.nameSection}>
        <label className={styles.label}>Tu nombre *</label>
        <input
          type="text"
          value={reviewForm.name}
          onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
          placeholder="Ingresa tu nombre"
          className={styles.input}
          maxLength={50}
        />
      </div>

      {/* Calificación */}
      <div className={styles.ratingSection}>
        <label className={styles.label}>Calificación *</label>
        <div className={styles.starsContainer}>
          {renderStars()}
        </div>
        {reviewForm.rating > 0 && (
          <span className={styles.ratingText}>
            {reviewForm.rating} de 5 estrellas
          </span>
        )}
      </div>

      {/* Comentario */}
      <div className={styles.commentSection}>
        <label className={styles.label}>Tu opinión *</label>
        <textarea
          value={reviewForm.comment}
          onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
          placeholder="Cuéntanos sobre tu experiencia con este producto..."
          className={styles.textarea}
          rows={isMobile ? 4 : 5}
          maxLength={500}
        />
        <span className={styles.charCount}>
          {reviewForm.comment.length}/500 caracteres
        </span>
      </div>

      {/* Imágenes */}
      <div className={styles.imagesSection}>
        <label className={styles.label}>Imágenes (opcional)</label>
        <p className={styles.imageHint}>Máximo 4 imágenes</p>
        
        {imagePreview.length > 0 && (
          <div className={styles.imagePreviewGrid}>
            {imagePreview.map((preview, index) => (
              <div key={index} className={styles.imagePreviewItem}>
                <img src={preview} alt={`Preview ${index + 1}`} className={styles.previewImage} />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className={styles.removeImageButton}
                >
                  <IconX size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {imagePreview.length < 4 && (
          <label className={styles.uploadButton}>
            <IconCamera size={20} />
            <span>Agregar imágenes</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className={styles.fileInput}
            />
          </label>
        )}
      </div>

      {/* Botón enviar */}
      <button
        type="submit"
        disabled={submitting || !reviewForm.name.trim() || reviewForm.rating === 0 || !reviewForm.comment.trim()}
        className={styles.submitButton}
      >
        {submitting ? 'Enviando...' : hasReviewed ? 'Actualizar reseña' : 'Publicar reseña'}
      </button>
    </form>
  );
}
