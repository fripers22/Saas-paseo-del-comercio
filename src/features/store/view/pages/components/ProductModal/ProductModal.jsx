/** Product modal de detalle con galeria, resenas y acciones de contacto. */

import React, { useEffect, useState } from "react";
import { useTracking } from '@/shared/hooks/useTracking';
import { TrackingBatch } from '@/shared/utils/tracking/TrackingBatch';
import { useSimpleReviews } from "../../../../viewmodel/useSimpleReviews";
import { ProductModalContent } from './ProductModalContent';
import {
  formatPriceCOP,
  extractPhoneNumber,
  buildWhatsAppUrl,
  buildInstagramUrl,
  buildFacebookUrl,
  buildProductShareUrl,
} from './productModal.helpers';
// CSS importado en _app.jsx

const ProductModal = ({ product, store, isOpen, onClose }) => {
  // Hook de tracking para estadísticas
  const { trackView, trackContact, trackShare, trackInstagram, trackFacebook } = useTracking();

  // Estado para controlar qué imagen está seleccionada en la galería (índice)
  const [selectedImage, setSelectedImage] = useState(0);

  // Estado para mostrar confirmación cuando se copia el link del producto
  const [copied, setCopied] = useState(false);

  // Hook de viewmodel para gestión de reseñas
  const {
    reviews,
    loadingReviews,
    submittingReview,
    reviewMessage,
    loadReviews,
    submitReview,
    clearReviewMessage,
  } = useSimpleReviews();

  const [reviewForm, setReviewForm] = useState({
    nombre_usuario: "",
    calificacion: 0,
    comentario: "",
  });

  // Trackear visualización del producto al abrir el modal
  useEffect(() => {
    if (isOpen && product?.id && store?.id) {
      trackView(product.id, store.id);
    }
  }, [isOpen, product?.id, store?.id, trackView]);

  // Hacer flush del tracking cuando se cierra el modal
  useEffect(() => {
    if (!isOpen) {
      const trackingBatch = new TrackingBatch();
      if (trackingBatch && trackingBatch.size() > 0) {
        console.log(`[ProductModal] Modal cerrado, enviando ${trackingBatch.size()} interacciones pendientes...`);
        trackingBatch.flush();
      }
    }
  }, [isOpen]);

  // Efecto para cerrar modal con tecla Escape y prevenir scroll del body
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Efecto para resetear estado cuando cambia el producto
  useEffect(() => {
    setSelectedImage(0);
    setCopied(false);
    setReviewForm({ nombre_usuario: "", calificacion: 0, comentario: "" });
    clearReviewMessage();

    // Cargar reseñas del producto
    if (product?.id) {
      loadReviews(product.id);
    }
  }, [product, loadReviews, clearReviewMessage]);

  // Enviar nueva reseña
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!reviewForm.calificacion || reviewForm.calificacion < 1) {
      clearReviewMessage();
      setTimeout(() => {
        setReviewMessage({
          type: "error",
          text: "Por favor selecciona una calificación",
        });
      }, 10);
      return;
    }

    if (reviewForm.comentario.trim().length < 10) {
      clearReviewMessage();
      setTimeout(() => {
        setReviewMessage({
          type: "error",
          text: "El comentario debe tener al menos 10 caracteres",
        });
      }, 10);
      return;
    }

    if (!reviewForm.nombre_usuario.trim()) {
      clearReviewMessage();
      setTimeout(() => {
        setReviewMessage({ type: "error", text: "Por favor ingresa tu nombre" });
      }, 10);
      return;
    }

    const result = await submitReview(product.id, reviewForm);

    if (result?.success) {
      setReviewForm({ nombre_usuario: "", calificacion: 0, comentario: "" });

      // Actualizar rating del producto en el modal si viene en la respuesta
      if (result.data?.stats) {
        product.rating = result.data.stats.avgRating;
        product.reviewCount = result.data.stats.totalReviews;
      }

      setTimeout(() => clearReviewMessage(), 3000);
    }
  };

  // No renderizar nada si el modal está cerrado o no hay producto
  if (!isOpen || !product) return null;

  const handleContact = () => {
    const phoneRaw = store?.whatsapp || store?.phone || "";
    const phone = extractPhoneNumber(phoneRaw);

    if (!phone) {
      alert("Esta tienda no tiene número de contacto configurado");
      return;
    }

    // Trackear click en WhatsApp
    trackContact(product?.id, store?.id);

    // Crear mensaje personalizado con nombre y precio del producto
    const message = `Hola! Estoy interesado en el producto: ${product.name} (${formatPriceCOP(product.price)})`;
    const url = buildWhatsAppUrl(phone, message);
    window.open(url, "_blank");
  };

  const handleInstagram = () => {
    const instagram = store?.instagram;
    if (instagram) {
      // Trackear click en Instagram
      trackInstagram(product?.id, store?.id);
      window.open(buildInstagramUrl(instagram), "_blank");
    }
  };

  const handleFacebook = () => {
    const facebook = store?.facebook;
    if (facebook) {
      // Trackear click en Facebook
      trackFacebook(product?.id, store?.id);
      window.open(buildFacebookUrl(facebook), "_blank");
    }
  };

  const handleShare = async () => {
    // Trackear compartir producto
    trackShare(product?.id, store?.id);

    // Generar URL única del producto para compartir
    const productUrl = buildProductShareUrl(product.id);
    try {
      // Método moderno usando Clipboard API
      await navigator.clipboard.writeText(productUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Ocultar confirmación después de 2s
    } catch (err) {
      // Fallback para navegadores que no soportan Clipboard API
      const textArea = document.createElement("textarea");
      textArea.value = productUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy"); // Método legacy
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  /**
   * Cierra el modal cuando se hace clic en el fondo oscuro (backdrop)
   * Solo cierra si el clic fue directamente en el backdrop, no en el contenido
   * Esto previene cerrar accidentalmente al hacer clic dentro del modal
   */
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Array de imágenes del producto (actualmente solo soporta una imagen principal)
  // TODO: Extender para soportar múltiples imágenes en galería
  const images = [product.image];

  return (
    <div className="product-modal-overlay" onClick={handleBackdropClick}>
      <div
        className="product-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="product-modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ✕
        </button>

        <ProductModalContent
          product={product}
          store={store}
          images={images}
          selectedImage={selectedImage}
          setSelectedImage={setSelectedImage}
          formatPriceCOP={formatPriceCOP}
          reviewMessage={reviewMessage}
          handleSubmitReview={handleSubmitReview}
          reviewForm={reviewForm}
          setReviewForm={setReviewForm}
          submittingReview={submittingReview}
          reviews={reviews}
          loadingReviews={loadingReviews}
          handleContact={handleContact}
          handleInstagram={handleInstagram}
          handleFacebook={handleFacebook}
          handleShare={handleShare}
          copied={copied}
        />
      </div>
    </div>
  );
};

export default ProductModal;
