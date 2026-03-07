/**
 * Product Modal Component
 *
 * Modal overlay displaying detailed product information with social contact options.
 * Shared component used in both CategoryPage and StorePage for consistent product viewing.
 * Provides WhatsApp direct messaging, Instagram profile links, and Facebook page links.
 * Includes image gallery navigation, share functionality, and keyboard navigation (ESC to close).
 *
 * Contact handlers:
 * - WhatsApp: Opens chat with pre-filled message including product name and price
 * - Instagram: Navigates to store's Instagram profile
 * - Facebook: Navigates to store's Facebook page
 * Está perfecto para tiendas que desean ofrecer una experiencia de compra fluida y directa.
 * @param {Object} props - Component props
 * @param {Object} props.product - Product object with id, name, description, price, image, rating, reviewCount
 * @param {Object} props.store - Store object with name, whatsapp, instagram, facebook contact info
 * @param {boolean} props.isOpen - Controls modal visibility
 * @param {Function} props.onClose - Callback to close the modal
 * @component
 */

import React, { useEffect, useState } from "react";
import { useTracking } from '@/shared/hooks/useTracking';
import { toProxyUrl } from '@/shared/utils/imageProxy';
import { TrackingBatch } from '@/shared/utils/tracking/TrackingBatch';
// CSS importado en _app.jsx

/**
 * WhatsApp SVG Icon Component
 */
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

/**
 * Instagram SVG Icon Component
 */
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

/**
 * Facebook SVG Icon Component
 */
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const ProductModal = ({ product, store, isOpen, onClose }) => {
  // Hook de tracking para estadísticas
  const { trackView, trackContact, trackShare, trackInstagram, trackFacebook } = useTracking();

  // Estado para controlar qué imagen está seleccionada en la galería (índice)
  const [selectedImage, setSelectedImage] = useState(0);

  // Estado para mostrar confirmación cuando se copia el link del producto
  const [copied, setCopied] = useState(false);

  // Estados para reseñas
  const [reviews, setReviews] = useState([]);

  // Trackear visualización del producto al abrir el modal
  useEffect(() => {
    if (isOpen && product?.id && store?.id) {
      trackView(product.id, store.id);
    }
  }, [isOpen, product?.id, store?.id, trackView]);

  // Hacer flush del tracking cuando se cierra el modal
  // Esto asegura que compartido, click_whatsapp y otras interacciones se envíen
  useEffect(() => {
    if (!isOpen) {
      // Modal se cerró, enviar tracking pendiente
      const trackingBatch = new TrackingBatch();
      if (trackingBatch && trackingBatch.size() > 0) {
        console.log(`[ProductModal] Modal cerrado, enviando ${trackingBatch.size()} interacciones pendientes...`);
        trackingBatch.flush();
      }
    }
  }, [isOpen]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    nombre_usuario: "",
    calificacion: 0,
    comentario: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState({ type: "", text: "" });

  // Efecto para cerrar modal con tecla Escape y prevenir scroll del body
  useEffect(() => {
    // Handler que escucha la tecla Escape
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    // Solo agregar listeners si el modal está abierto
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden"; // Prevenir scroll de la página
    }

    // Cleanup: remover listeners y restaurar scroll cuando se cierre
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Efecto para resetear estado cuando cambia el producto
  // Vuelve a la primera imagen y limpia el estado de "copiado"
  useEffect(() => {
    setSelectedImage(0);
    setCopied(false);
    setReviewForm({ nombre_usuario: "", calificacion: 0, comentario: "" });
    setReviewMessage({ type: "", text: "" });

    // Cargar reseñas del producto
    if (product?.id) {
      loadReviews();
    }
  }, [product]);

  // Cargar reseñas del producto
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
      console.error("Error cargando reseñas:", error);
    } finally {
      setLoadingReviews(false);
    }
  };

  // Enviar nueva reseña
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!reviewForm.calificacion || reviewForm.calificacion < 1) {
      setReviewMessage({
        type: "error",
        text: "Por favor selecciona una calificación",
      });
      return;
    }

    if (reviewForm.comentario.trim().length < 10) {
      setReviewMessage({
        type: "error",
        text: "El comentario debe tener al menos 10 caracteres",
      });
      return;
    }

    if (!reviewForm.nombre_usuario.trim()) {
      setReviewMessage({ type: "error", text: "Por favor ingresa tu nombre" });
      return;
    }

    setSubmittingReview(true);
    setReviewMessage({ type: "", text: "" });

    try {
      const response = await fetch(`/api/products/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewForm),
      });

      const data = await response.json();

      if (response.ok) {
        setReviewMessage({
          type: "success",
          text: "¡Reseña publicada exitosamente!",
        });
        setReviewForm({ nombre_usuario: "", calificacion: 0, comentario: "" });
        loadReviews(); // Recargar reseñas

        // Actualizar rating del producto en el modal
        if (data.stats) {
          product.rating = data.stats.avgRating;
          product.reviewCount = data.stats.totalReviews;
        }

        setTimeout(() => setReviewMessage({ type: "", text: "" }), 3000);
      } else {
        setReviewMessage({
          type: "error",
          text: data.error || "Error al publicar reseña",
        });
      }
    } catch (error) {
      setReviewMessage({
        type: "error",
        text: "Error al conectar con el servidor",
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  // No renderizar nada si el modal está cerrado o no hay producto
  if (!isOpen || !product) return null;

  /**
   * Formatea un precio numérico a pesos colombianos con formato local
   * Ejemplo: 8499000 → "$8.499.000"
   */
  const formatPrice = (price) => {
    const formatted = new Intl.NumberFormat("es-CO", {
      minimumFractionDigits: 0, // Sin centavos
      maximumFractionDigits: 0, // Sin centavos
    }).format(price);
    return `$${formatted} COP`;
  };

  /**
   * Extrae el número de teléfono de un valor que puede ser una URL de wa.me o un número directo
   * @param {string} phoneValue - Valor que puede ser URL (https://wa.me/573001234567) o número (+573001234567)
   * @returns {string} - Número limpio en formato internacional
   */
  const extractPhoneNumber = (phoneValue) => {
    if (!phoneValue) return "";
    
    // Convertir a string de forma segura (maneja objetos como {url_imagen: '...'})
    let phoneStr = phoneValue;
    if (typeof phoneValue === 'object' && phoneValue.url_imagen) {
      phoneStr = String(phoneValue.url_imagen);
    } else if (typeof phoneValue !== 'string') {
      phoneStr = String(phoneValue || '');
    }

    // Si es una URL de wa.me, extraer el número
    if (phoneStr.includes("wa.me/")) {
      const match = phoneStr.match(/wa\.me\/([^?]+)/);
      if (match && match[1]) {
        // Eliminar caracteres no numéricos y asegurar que tenga el prefijo +
        const number = match[1].replace(/\D/g, "");
        return number.startsWith("+") ? number : `+${number}`;
      }
    }

    // Si ya es un número, devolverlo limpiando caracteres no numéricos y asegurando prefijo +
    const cleanedNumber = phoneStr.replace(/\D/g, "");
    return cleanedNumber.startsWith("+") ? cleanedNumber : `+${cleanedNumber}`;
  };

  /**
   * Abre WhatsApp con un mensaje pre-llenado sobre el producto
   * Usa el número de WhatsApp de la tienda en formato internacional
   * Formato del mensaje: "Hola! Estoy interesado en el producto: [nombre] ($precio)"
   */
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
    const message = `Hola! Estoy interesado en el producto: ${product.name} (${formatPrice(product.price)})`;
    // URL de WhatsApp Web/App con número internacional y mensaje codificado
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  /**
   * Abre el perfil de Instagram de la tienda en una nueva pestaña
   * Remueve el símbolo @ del handle antes de construir la URL
   */
  const handleInstagram = () => {
    const instagram = store?.instagram;
    if (instagram) {
      // Trackear click en Instagram
      trackInstagram(product?.id, store?.id);

      window.open(
        `https://instagram.com/${instagram.replace("@", "")}`,
        "_blank",
      );
    }
  };

  /**
   * Abre la página de Facebook de la tienda en una nueva pestaña
   * Maneja tanto URLs completas como nombres de usuario simples
   * Si el valor ya tiene http/https, lo usa tal cual; si no, construye la URL completa
   */
  const handleFacebook = () => {
    const facebook = store?.facebook;
    if (facebook) {
      // Trackear click en Facebook
      trackFacebook(product?.id, store?.id);

      // Si ya es una URL completa (empieza con http), usarla directamente
      // Si no, construir URL completa con facebook.com
      window.open(
        facebook.startsWith("http")
          ? facebook
          : `https://facebook.com/${facebook}`,
        "_blank",
      );
    }
  };

  /**
   * Copia la URL del producto al portapapeles y muestra confirmación
   * Intenta usar la API moderna de Clipboard, con fallback a execCommand para navegadores antiguos
   * Muestra el ícono de confirmación (✓) por 2 segundos
   */
  const handleShare = async () => {
    // Trackear compartir producto
    trackShare(product?.id, store?.id);

    // Generar URL única del producto para compartir
    const productUrl = `${window.location.origin}/producto/${product.id}`;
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

        <div className="product-modal-grid">
          <div className="product-modal-image-section">
            <div className="product-modal-main-image">
              <img src={images[selectedImage]} alt={product.name} />
            </div>
            {images.length > 1 && (
              <div className="product-modal-thumbnails">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    className={`thumbnail ${idx === selectedImage ? "active" : ""}`}
                    onClick={() => setSelectedImage(idx)}
                  >
                    <img src={img} alt={`${product.name} vista ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-modal-info">
            <div className="product-modal-header">
              <h2 className="product-modal-title">{product.name}</h2>
              <div className="product-modal-rating">
                <span className="stars">
                  {"⭐".repeat(Math.round(product.rating))}
                </span>
                <span className="rating-text">
                  {product.rating} ({product.reviewCount} reseñas)
                </span>
              </div>
            </div>

            <div className="product-modal-price">
              <span className="current-price">
                {formatPrice(product.price)}
              </span>
            </div>

            <div className="product-modal-description">
              <h3>Descripción</h3>
              <p>{product.description}</p>
            </div>

            {/* Etiquetas del producto */}
            {product.etiquetas && product.etiquetas.length > 0 && (
              <div className="product-modal-tags">
                <h3>🏷️ Etiquetas</h3>
                <div className="tags-container">
                  {product.etiquetas.map((etiqueta) => (
                    <span
                      key={etiqueta.id}
                      className="product-tag"
                      style={{
                        backgroundColor: `${etiqueta.color}20`,
                        border: `2px solid ${etiqueta.color}`,
                        color: etiqueta.color,
                      }}
                    >
                      {etiqueta.icono && (
                        <span className="tag-icon">{etiqueta.icono}</span>
                      )}
                      <span className="tag-name">{etiqueta.nombre}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Detalles Adicionales (Características) */}
            {product.caracteristicas && product.caracteristicas.length > 0 && (
              <div className="product-modal-details">
                <h3>📋 Detalles Adicionales</h3>
                <div className="details-list">
                  {product.caracteristicas.map((caracteristica) => (
                    <div key={caracteristica.id} className="detail-item">
                      <div className="detail-icon">📄</div>
                      <div className="detail-content">
                        <strong>{caracteristica.nombre}</strong>
                        <p>{caracteristica.valor}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {store && (
              <div className="product-modal-store">
                <h3>Vendido por</h3>
                <div className="store-info">
                  <span className="store-name">{store.name}</span>
                  {store.rating && (
                    <span className="store-rating">
                      ⭐ {store.rating} ({store.reviewCount} reseñas)
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Sección de Reseñas */}
            <div className="product-modal-reviews">
              <h3>✍️ Reseñas de clientes</h3>

              {/* Formulario para nueva reseña */}
              <div className="review-form-container">
                <h4>Escribe tu reseña</h4>

                {reviewMessage.text && (
                  <div className={`review-message ${reviewMessage.type}`}>
                    {reviewMessage.text}
                  </div>
                )}

                <form onSubmit={handleSubmitReview} className="review-form">
                  <div className="form-field">
                    <label>Tu nombre</label>
                    <input
                      type="text"
                      value={reviewForm.nombre_usuario}
                      onChange={(e) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          nombre_usuario: e.target.value,
                        }))
                      }
                      placeholder="Ingresa tu nombre"
                      maxLength={50}
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>Calificación</label>
                    <div className="star-rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`star-btn ${star <= reviewForm.calificacion ? "active" : ""}`}
                          onClick={() =>
                            setReviewForm((prev) => ({
                              ...prev,
                              calificacion: star,
                            }))
                          }
                        >
                          ⭐
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Tu opinión</label>
                    <textarea
                      value={reviewForm.comentario}
                      onChange={(e) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          comentario: e.target.value,
                        }))
                      }
                      placeholder="Cuéntanos sobre tu experiencia con este producto..."
                      rows="4"
                      maxLength={500}
                      required
                    />
                    <small>{reviewForm.comentario.length}/500</small>
                  </div>

                  <button
                    type="submit"
                    className="btn-submit-review"
                    disabled={submittingReview}
                  >
                    {submittingReview ? "Publicando..." : "Publicar reseña"}
                  </button>
                </form>
              </div>

              {/* Lista de reseñas existentes */}
              <div className="reviews-list">
                <h4>Opiniones de otros clientes ({reviews.length})</h4>

                {loadingReviews ? (
                  <p className="loading-reviews">Cargando reseñas...</p>
                ) : reviews.length === 0 ? (
                  <p className="no-reviews">
                    Aún no hay reseñas. ¡Sé el primero en opinar!
                  </p>
                ) : (
                  reviews.map((review) => (
                    <div key={review.id} className="review-item">
                      <div className="review-header">
                        <div className="review-author">
                          <span className="author-name">
                            {review.usuario?.nombre_completo || "Usuario"}
                          </span>
                          <span className="review-stars">
                            {"⭐".repeat(review.calificacion)}
                          </span>
                        </div>
                        <span className="review-date">
                          {new Date(review.fecha_creacion).toLocaleDateString(
                            "es-ES",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            },
                          )}
                        </span>
                      </div>
                      <p className="review-comment">{review.comentario}</p>
                      
                      {/* Galería de imágenes de la reseña */}
                      {review.imagenes && review.imagenes.length > 0 && (
                        <div className="review-images-gallery">
                          {review.imagenes.map((imgUrl, idx) => (
                            <div key={idx} className="review-image-wrapper">
                              <img 
                                src={toProxyUrl(imgUrl)} 
                                alt={`Foto ${idx + 1} de la reseña`}
                                className="review-image"
                                loading="lazy"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}  
              </div>
            </div>

            <div className="product-modal-actions">
              {store?.whatsapp && (
                <button
                  className="btn-contact btn-whatsapp"
                  onClick={handleContact}
                >
                  <WhatsAppIcon />
                  Contactar por WhatsApp
                </button>
              )}

              <div className="social-actions">
                {store?.instagram && (
                  <button
                    className="btn-social btn-instagram"
                    onClick={handleInstagram}
                    title="Instagram"
                  >
                    <InstagramIcon />
                  </button>
                )}
                {store?.facebook && (
                  <button
                    className="btn-social btn-facebook"
                    onClick={handleFacebook}
                    title="Facebook"
                  >
                    <FacebookIcon />
                  </button>
                )}
                <button
                  className="btn-social btn-share"
                  onClick={handleShare}
                  title="Copiar enlace"
                >
                  {copied ? "✓" : "📋"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
