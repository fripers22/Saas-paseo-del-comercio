/**
 * useSimpleReviews - Hook simplificado de viewmodel para reseñas de productos
 * 
 * Versión ligera de useProductReviews para componentes que solo necesitan
 * cargar y enviar reseñas básicas sin gestión de imágenes ni edición.
 * 
 * Responsabilidades:
 * - Cargar reseñas de un producto
 * - Enviar nuevas reseñas sin imágenes
 * - Gestionar estados de carga
 * 
 * NO hace:
 * - Gestión de imágenes en reseñas
 * - Edición de reseñas existentes
 * - Validación de usuario Clerk
 * 
 * @created Activity #11 Lote 3 - TAREA-02 Sprint 2
 * @note Para funcionalidad completa, usar src/features/products/viewmodel/useProductReviews.js
 */

import { useState, useCallback } from 'react';

export function useSimpleReviews() {
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState({ type: "", text: "" });

  /**
   * Cargar reseñas de un producto
   */
  const loadReviews = useCallback(async (productId) => {
    if (!productId) return;

    setLoadingReviews(true);
    try {
      const response = await fetch(`/api/products/${productId}/reviews`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews || []);
      }
    } catch (error) {
      console.error("Error cargando reseñas:", error);
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  /**
   * Enviar nueva reseña
   */
  const submitReview = useCallback(async (productId, reviewData) => {
    if (!productId || !reviewData) return;

    setSubmittingReview(true);
    setReviewMessage({ type: "", text: "" });

    try {
      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewData),
      });

      const data = await response.json();

      if (response.ok) {
        setReviewMessage({
          type: "success",
          text: data.message || "¡Reseña enviada! Gracias por tu opinión.",
        });
        
        // Recargar reseñas automáticamente
        await loadReviews(productId);
        
        return { success: true, data };
      } else {
        setReviewMessage({
          type: "error",
          text: data.error || "Error al enviar la reseña. Por favor, intenta nuevamente.",
        });
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error("Error al enviar reseña:", error);
      setReviewMessage({
        type: "error",
        text: "Error de conexión. Verifica tu internet e intenta nuevamente.",
      });
      return { success: false, error: error.message };
    } finally {
      setSubmittingReview(false);
    }
  }, [loadReviews]);

  /**
   * Limpiar mensaje de reseña
   */
  const clearReviewMessage = useCallback(() => {
    setReviewMessage({ type: "", text: "" });
  }, []);

  /**
   * Resetear estado completo
   */
  const resetReviewState = useCallback(() => {
    setReviews([]);
    setLoadingReviews(false);
    setSubmittingReview(false);
    setReviewMessage({ type: "", text: "" });
  }, []);

  return {
    reviews,
    loadingReviews,
    submittingReview,
    reviewMessage,
    loadReviews,
    submitReview,
    clearReviewMessage,
    resetReviewState,
  };
}
