/**
 * Hook de viewmodel para manejar reseñas del producto
 * Incluye carga, envío, edición y gestión de imágenes
 * 
 * ARQUITECTURA:
 * Este hook pertenece a la capa viewmodel y delega toda la lógica
 * de acceso a datos a use-cases en la capa de aplicación.
 */
import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useToast } from '@/shared/components/Toast/Toast';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';
import { getProductReviewsUseCase } from '../application/use-cases/get-product-reviews.use-case';
import { getUserReviewUseCase } from '../application/use-cases/get-user-review.use-case';
import { submitReviewUseCase } from '../application/use-cases/submit-review.use-case';

export function useProductReviews(productId) {
  const { user, isSignedIn, isLoaded } = useUser();
  const toast = useToast();
  
  // Estado para reseñas
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const reviewsPerPage = 6;
  
  // Estado para formulario de reseña
  const [hasReviewed, setHasReviewed] = useState(false);
  const [existingReviewId, setExistingReviewId] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    rating: 0,
    comment: '',
    images: []
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [imagePreview, setImagePreview] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [initialExistingImages, setInitialExistingImages] = useState([]);

  // Cargar reseñas al montar el componente
  useEffect(() => {
    if (productId) {
      loadReviews();
    }
  }, [productId]);

  // Cargar reseña existente del usuario cuando Clerk termine de cargar
  useEffect(() => {
    if (productId && isLoaded && isSignedIn && user?.id) {
      loadUserExistingReview();
    }
  }, [productId, isLoaded, isSignedIn, user?.id]);

  // Función para cargar la reseña existente del usuario
  const loadUserExistingReview = async () => {
    if (!productId || !user?.id) return;
    
    try {
      const result = await getUserReviewUseCase(productId, user.id);
      
      if (result.success && result.review) {
        // Prellenar el formulario con la reseña existente
        setReviewForm({
          name: user.fullName || user.firstName || '',
          rating: result.review.calificacion,
          comment: result.review.comentario,
          images: []
        });
        setExistingReviewId(result.review.id);
        setHasReviewed(true);
        
        // Si hay imágenes existentes, guardarlas y mostrarlas
        if (result.review.imagenes && result.review.imagenes.length > 0) {
          setExistingImages(result.review.imagenes);
          setInitialExistingImages(result.review.imagenes);
          setImagePreview(result.review.imagenes);
        } else {
          setInitialExistingImages([]);
        }
      }
    } catch (error) {
      console.error('Error cargando reseña del usuario:', error);
    }
  };

  // Función para cargar reseñas
  const loadReviews = async () => {
    if (!productId) return;
    
    setLoadingReviews(true);
    try {
      const result = await getProductReviewsUseCase(productId);
      
      if (result.success) {
        setReviews(result.reviews);
      }
    } catch (error) {
      console.error('Error cargando reseñas:', error);
    } finally {
      setLoadingReviews(false);
    }
  };

  // Manejar envío de reseña
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    // Prevenir múltiples envíos
    if (submittingReview) {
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
      const reviewData = {
        clerk_user_id: user.id,
        nombre_usuario: user.fullName || user.firstName || 'Usuario',
        calificacion: reviewForm.rating,
        comentario: reviewForm.comment,
        images: reviewForm.images,
        existing_images: existingImages
      };

      const result = await submitReviewUseCase(productId, reviewData);

      if (result.success) {
        const removedExistingImages = initialExistingImages.filter(url => !existingImages.includes(url));
        touchImageUrlsFromData(result.review, existingImages, removedExistingImages);

        const successMessage = existingReviewId 
          ? '¡Reseña actualizada correctamente!' 
          : '¡Gracias por tu reseña! Ha sido enviada correctamente.';
        
        toast.success(successMessage, 5000);
        
        // Recargar reseñas y reseña del usuario
        await loadReviews();
        if (user?.id) {
          await loadUserExistingReview();
        }
      } else {
        toast.error(result.error || 'Error al enviar la reseña. Intenta nuevamente.', 5000);
      }
    } catch (error) {
      console.error('Error al enviar reseña:', error);
      toast.error(error.message || 'Error al conectar con el servidor. Intenta nuevamente.', 5000);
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
    const imageToRemove = imagePreview[index];
    
    // Verificar si es una imagen existente (URL) o nueva (blob)
    const isExistingImage = existingImages.includes(imageToRemove);
    
    if (isExistingImage) {
      // Remover de existingImages
      setExistingImages(existingImages.filter(img => img !== imageToRemove));
    } else {
      // Es una imagen nueva (archivo), calcular índice correcto en el array de archivos
      const newImageIndex = index - existingImages.length;
      const newImages = reviewForm.images.filter((_, i) => i !== newImageIndex);
      setReviewForm({ ...reviewForm, images: newImages });
    }
    
    // Remover del preview
    const newPreviews = imagePreview.filter((_, i) => i !== index);
    setImagePreview(newPreviews);
  };

  // Calcular paginación
  const indexOfLastReview = currentPage * reviewsPerPage;
  const indexOfFirstReview = indexOfLastReview - reviewsPerPage;
  const currentReviews = reviews.slice(indexOfFirstReview, indexOfLastReview);
  const totalPages = Math.ceil(reviews.length / reviewsPerPage);

  return {
    // Estado de reseñas
    reviews,
    loadingReviews,
    currentPage,
    setCurrentPage,
    currentReviews,
    totalPages,
    reviewsPerPage,
    
    // Estado del formulario
    reviewForm,
    setReviewForm,
    hoverRating,
    setHoverRating,
    imagePreview,
    existingImages,
    existingReviewId,
    hasReviewed,
    submittingReview,
    showLoginModal,
    setShowLoginModal,
    
    // Funciones
    handleSubmitReview,
    handleImageChange,
    handleRemoveImage,
    loadReviews,
    
    // Usuario
    user,
    isSignedIn,
    isLoaded
  };
}
