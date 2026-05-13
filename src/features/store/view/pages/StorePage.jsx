/**
 * Store Page Component - Nueva Versión según Wireframe
 *
 * Página individual de tienda con layout moderno:
 * - Fachada de tienda con nombre en banner
 * - Elementos circulares decorativos
 * - Vitrinas con productos en la fachada
 * - Secciones: Descripción, Ubicación, Productos destacados, Horarios
 * - Footer con indicadores tipo carrusel
 *
 * @component
 */

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "../../../../lib/navigation";
import { useRouter } from "next/router";
import Header from "../../../../shared/components/Header";
import { ProductDetailModal } from "../../../products";
import useStoreViewModel from "../../viewmodel/useStoreViewModel";
import { useTracking } from "@/shared/hooks/useTracking";
import { selectBestImageUrl } from "@/components/OptimizedImage";
import { useProductTracking } from "../../../products/viewmodel/useProductTracking";
import { useStoreImagePreloader } from "../hooks/useStoreImagePreloader";
// Importar iconos de Tabler para las etiquetas
import * as TablerIcons from "@tabler/icons-react";
// CSS importado en _app.jsx

// Imágenes de fachada predeterminadas para todas las tiendas
const DEFAULT_FACADE_IMAGE = "/assets/facades/fachada_tienda.png";
const DEFAULT_FACADE_IMAGE_MOBILE = "/assets/facades/fachada_tienda_mobile.png";

// Mapeo de IDs de iconos a componentes de Tabler Icons
const ICON_MAP = {
  "truck-delivery": TablerIcons.IconTruckDelivery,
  truck: TablerIcons.IconTruck,
  car: TablerIcons.IconCar,
  bike: TablerIcons.IconBike,
  plane: TablerIcons.IconPlane,
  ship: TablerIcons.IconShip,
  bus: TablerIcons.IconBus,
  clock: TablerIcons.IconClock,
  calendar: TablerIcons.IconCalendar,
  "calendar-time": TablerIcons.IconCalendarTime,
  "calendar-event": TablerIcons.IconCalendarEvent,
  history: TablerIcons.IconHistory,
  hourglass: TablerIcons.IconHourglass,
  alarm: TablerIcons.IconAlarm,
  bell: TablerIcons.IconBell,
  tag: TablerIcons.IconTag,
  tags: TablerIcons.IconTags,
  discount: TablerIcons.IconDiscount,
  percentage: TablerIcons.IconPercentage,
  gift: TablerIcons.IconGift,
  "shopping-cart": TablerIcons.IconShoppingCart,
  basket: TablerIcons.IconBasket,
  shield: TablerIcons.IconShield,
  "shield-check": TablerIcons.IconShieldCheck,
  lock: TablerIcons.IconLock,
  "lock-open": TablerIcons.IconLockOpen,
  key: TablerIcons.IconKey,
  check: TablerIcons.IconCheck,
  "circle-check": TablerIcons.IconCircleCheck,
  "thumb-up": TablerIcons.IconThumbUp,
  star: TablerIcons.IconStar,
  heart: TablerIcons.IconHeart,
  phone: TablerIcons.IconPhone,
  mail: TablerIcons.IconMail,
  user: TablerIcons.IconUser,
  users: TablerIcons.IconUsers,
  home: TablerIcons.IconHome,
  "device-mobile": TablerIcons.IconDeviceMobile,
  search: TablerIcons.IconSearch,
  settings: TablerIcons.IconSettings,
  x: TablerIcons.IconX,
  plus: TablerIcons.IconPlus,
  "alert-circle": TablerIcons.IconAlertCircle,
  brush: TablerIcons.IconBrush,
  "info-circle": TablerIcons.IconInfoCircle,
  "map-pin": TablerIcons.IconMapPin,
  whatsapp: TablerIcons.IconBrandWhatsapp,
  photo: TablerIcons.IconPhoto,
  receipt: TablerIcons.IconReceipt,
  map: TablerIcons.IconMap,
  box: TablerIcons.IconBox,
};

const StorePage = () => {
  const router = useRouter();
  const navigate = useNavigate();

  // Hook de tracking para estadísticas
  const { trackStoreVisit, trackInstagram, trackFacebook, trackContact } =
    useTracking();
  const { trackView: trackProductView } = useProductTracking();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [featuredItemsPerPage, setFeaturedItemsPerPage] = useState(4);
  const [showcaseItemsPerPage, setShowcaseItemsPerPage] = useState(4);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [showContent, setShowContent] = useState(false); // Retrasar renderización

  // Referencias para scroll
  const showcaseScrollRef = useRef(null);
  const featuredScrollRef = useRef(null);

  // Obtener storeId y categoryType de router.query (Next.js)
  const storeId = router.query.storeId;
  const categoryType = router.query.category || "technology";

  // ✅ Función auxiliar para extraer valor como string
  const getValueAsString = (value) => {
    if (!value) return null;
    if (typeof value === "string") return value.trim();
    if (typeof value === "object" && value.url_imagen)
      return value.url_imagen.trim();
    return null;
  };

  // Trackear visita a la tienda
  useEffect(() => {
    if (storeId) {
      trackStoreVisit(Number(storeId));
    }
  }, [storeId, trackStoreVisit]);

  const { store, products, featuredProducts, isLoading, error } =
    useStoreViewModel(storeId ? parseInt(storeId) : null, categoryType);

  // Precargar imágenes de tienda y productos
  const { imagesLoaded } = useStoreImagePreloader(store, products, isMobile);

  // Mostrar contenido solo cuando datos E imágenes estén listos
  useEffect(() => {
    if (!isLoading && store && imagesLoaded) {
      setShowContent(true);
    } else {
      setShowContent(false);
    }
  }, [isLoading, store, imagesLoaded]);

  // useEffect para detectar viewport y ajustar items por página
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width <= 767) {
        // Móvil: 2 productos
        setShowcaseItemsPerPage(2);
        setIsMobile(true);
        setIsTablet(false);
      } else if (width >= 768 && width <= 1024) {
        // Tablet: 3 productos
        setShowcaseItemsPerPage(3);
        setIsMobile(false);
        setIsTablet(true);
      } else {
        // PC: 4 productos
        setShowcaseItemsPerPage(4);
        setIsMobile(false);
        setIsTablet(false);
      }
    };

    // Ejecutar al montar
    handleResize();

    // Listener para cambios de tamaño
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /**
   * Maneja el click en un producto
   * Abre el modal y registra la visualización
   * Actualiza SOLO la URL (sin navegar)
   */
  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);

    // Actualizar SOLO la URL sin navegar (usando History API)
    window.history.pushState(null, "", `/producto/${product.id}`);

    // Tracking invisible en background
    trackProductView(product.id);
  };

  /**
   * Maneja el cierre del modal
   * Restaura la URL a la tienda
   */
  const handleCloseModal = () => {
    setIsModalOpen(false);

    // Restaurar URL a la tienda sin navegar
    window.history.pushState(null, "", `/tienda/${storeId}`);

    // Limpiar producto seleccionado después de la animación
    setTimeout(() => setSelectedProduct(null), 200);
  };

  // useEffect para detectar viewport y ajustar items por página
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width <= 767) {
        // Móvil: 2 productos
        setShowcaseItemsPerPage(2);
        setIsMobile(true);
        setIsTablet(false);
      } else if (width >= 768 && width <= 1024) {
        // Tablet: 3 productos
        setShowcaseItemsPerPage(3);
        setIsMobile(false);
        setIsTablet(true);
      } else {
        // PC: 4 productos
        setShowcaseItemsPerPage(4);
        setIsMobile(false);
        setIsTablet(false);
      }
    };

    // Ejecutar al montar
    handleResize();

    // Listener para cambios de tamaño
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Selección de fachada y productos
  const facadeImage = isMobile
    ? store?.facadeImageMobile || DEFAULT_FACADE_IMAGE_MOBILE
    : store?.facadeImage || DEFAULT_FACADE_IMAGE;
  const allShowcaseProducts = products || [];

  // Lógica para productos del showcase - Solo duplicar si hay suficientes productos
  const showcaseProducts =
    allShowcaseProducts.length >= showcaseItemsPerPage
      ? [...allShowcaseProducts, ...allShowcaseProducts, ...allShowcaseProducts]
      : allShowcaseProducts;

  // Lógica para productos destacados - Solo duplicar si hay suficientes productos
  const originalFeaturedProducts = featuredProducts || [];
  const displayProducts =
    originalFeaturedProducts.length >= featuredItemsPerPage
      ? [
          ...originalFeaturedProducts,
          ...originalFeaturedProducts,
          ...originalFeaturedProducts,
        ]
      : originalFeaturedProducts;

  // Funciones para scroll con flechas
  const handleShowcaseScroll = (direction) => {
    if (showcaseScrollRef.current) {
      const scrollAmount = direction === "left" ? -300 : 300;
      showcaseScrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleFeaturedScroll = (direction) => {
    if (featuredScrollRef.current) {
      const scrollAmount = direction === "left" ? -300 : 300;
      featuredScrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Formatear precio
  const formatPrice = (price) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };
  // Loading y error
  if (error || (!store && !isLoading)) {
    return (
      <div className="store-page store-page--error">
        <Header />
        <button
          onClick={() => window.history.back()}
          className="store-back-btn"
          aria-label="Volver"
        >
          <span>←</span>
        </button>
        <div className="error-icon">🏪</div>
        <h2>Tienda no encontrada</h2>
        <p>Lo sentimos, no pudimos encontrar esta tienda.</p>
        <button
          onClick={() => navigate(`/plazoleta/${categoryType}`)}
          className="back-button"
        >
          Volver
        </button>
      </div>
    );
  }

  if (isLoading || !store) {
    return (
      <div className="store-page store-page--loading">
        <Header />
        <button
          onClick={() => window.history.back()}
          className="store-back-btn"
          aria-label="Volver"
        >
          <span>←</span>
        </button>
      </div>
    );
  }

  // Render principal
  return (
    <div className="store-page-clean">
      <Header />
      <button
        onClick={() => window.history.back()}
        className="store-back-btn"
        aria-label="Volver"
      >
        <span>←</span>
      </button>
      {/* HEADER: Estructura de Empuje - Identidad de marca separada y fachada debajo */}
      <section className="store-header">
        <div className="store-header-container">
          {/* Contenedor agrupado para logo y banner - mantiene relación con zoom */}
          <div className="store-brand-group">
            <div className="store-name-banner">
              <div
                className="store-logo-wrapper"
                style={{
                  backgroundImage:
                    store.image || store.logo
                      ? `url(${selectBestImageUrl(store.image || store.logo, "xsmall")})`
                      : "none",
                }}
              >
                {!store.image && !store.logo && <span>🏪</span>}
              </div>
              <h1>{store.name}</h1>
            </div>
          </div>
          <div className="store-brand-identity"></div>
          <div
            className="store-facade"
            style={{ backgroundImage: `url(${facadeImage})` }}
          >
            <div className="showcase-container">
              <button
                className="showcase-arrow showcase-arrow--left"
                onClick={() => handleShowcaseScroll("left")}
                aria-label="Anterior"
              >
                ←
              </button>
              <div
                ref={showcaseScrollRef}
                className="showcase-grid showcase-grid--scroll"
              >
                {showcaseProducts.map((product, index) => (
                  <div
                    key={`${product.id || index}-${index}`}
                    className="showcase-product"
                    onClick={() => handleProductClick(product)}
                  >
                    <div
                      className="showcase-product-image"
                      style={{
                        backgroundImage: product.image
                          ? `url(${selectBestImageUrl(product.image, "card")})`
                          : "none",
                      }}
                    >
                      {!product.image && (
                        <span className="showcase-placeholder">+</span>
                      )}
                    </div>
                    <div className="showcase-product-info">
                      <p className="showcase-product-name">{product.name}</p>
                      <p className="showcase-product-price">
                        {formatPrice(product.price)}
                      </p>
                      {product.rating && product.rating > 0 ? (
                        <div className="showcase-product-rating">
                          <div className="stars-container">
                            {[...Array(5)].map((_, i) => (
                              <span
                                key={i}
                                className={`star ${i < Math.round(product.rating) ? "filled" : ""}`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="review-count">
                            ({product.reviewCount || 0})
                          </span>
                        </div>
                      ) : (
                        <div className="showcase-product-rating">
                          <span className="no-rating">Sin reseñas</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <button
                className="showcase-arrow showcase-arrow--right"
                onClick={() => handleShowcaseScroll("right")}
                aria-label="Siguiente"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </section>
      {/* Sección de etiquetas - MOVIDA AQUÍ PRIMERO */}
      {store.tags && store.tags.length > 0 && (
        <section className="store-tags-section">
          <div className="store-header-container">
            <div className="store-tags-content">
              <h2 className="store-tags-title">
                <TablerIcons.IconTag size={24} />
                Características
              </h2>
              <div className="tags-grid">
                {store.tags.map((tag) => {
                  // Obtener el componente de icono desde el mapeo
                  const IconComponent =
                    ICON_MAP[tag.icono] || TablerIcons.IconTag;

                  return (
                    <div key={tag.id} className="tag-item">
                      <IconComponent
                        size={18}
                        className="tag-icon"
                        style={{
                          flexShrink: 0,
                          color: tag.color || "#c9a227", // Color fijo del icono desde BD
                        }}
                      />
                      <span className="tag-name">{tag.nombre}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
      {/* Sección de horarios de atención */}
      <section className="store-hours-section">
        <div className="store-header-container">
          <div className="store-hours-content">
            <div className="store-hours-title-container">
              <h2 className="store-hours-title">
                <TablerIcons.IconClock size={24} />
                Horarios de Atención
              </h2>
            </div>
            <div className="hours-grid">
              {[
                "Lunes",
                "Martes",
                "Miércoles",
                "Jueves",
                "Viernes",
                "Sábado",
                "Domingo",
              ].map((day, idx) => {
                const dayData = store.businessDays?.[idx] || {
                  isOpen: false,
                  openTime: "00:00",
                  closeTime: "00:00",
                };
                const formatTime = (time) => {
                  if (!time || time === "00:00") return "";
                  const [hours, minutes] = time.split(":");
                  const hour = parseInt(hours);
                  const ampm = hour >= 12 ? "PM" : "AM";
                  const displayHour =
                    hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
                  return `${displayHour}:${minutes} ${ampm}`;
                };
                return (
                  <div
                    key={day}
                    className={`hour-card ${dayData.isOpen ? "open" : "closed"}`}
                  >
                    <span className="day-name" style={{ color: "white" }}>
                      {day}
                    </span>
                    <span className="day-hours">
                      {dayData.isOpen ? (
                        `${formatTime(dayData.openTime)} - ${formatTime(dayData.closeTime)}`
                      ) : (
                        <span style={{ color: "white" }}>Cerrado</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      {/* Sección de descripción con contactos primero */}
      <section className="store-description-section">
        <div className="store-header-container">
          <div className="store-description-content">
            <h2 className="store-description-title">
              <TablerIcons.IconInfoCircle size={24} />
              Acerca de {store.name}
            </h2>
            {/* Información de contacto - MOVIDA ARRIBA DEL TEXTO */}
            {(store.email || store.phone) && (
              <div className="store-contact-info store-contact-info--top">
                {store.phone && (
                  <div className="contact-item">
                    <span className="contact-icon">📞</span>
                    <a href={`tel:${store.phone}`} className="contact-link">
                      {store.phone}
                    </a>
                  </div>
                )}
                {store.email && (
                  <div className="contact-item">
                    <span className="contact-icon">✉️</span>
                    <a href={`mailto:${store.email}`} className="contact-link">
                      {store.email}
                    </a>
                  </div>
                )}
              </div>
            )}
            <p className="store-description-text">
              {store.description ||
                "Esta tienda aún no tiene una descripción disponible."}
            </p>
          </div>
        </div>
      </section>
      {/* Sección de ubicación */}
      <section className="store-location-section">
        <div className="store-header-container">
          <div className="store-location-content">
            <h2 className="store-location-title">
              <TablerIcons.IconMapPin size={24} />
              Ubicación
            </h2>
            <div className="store-location-address">
              <span className="location-icon">📍</span>
              <input
                type="text"
                className="address-input"
                value={store?.direccion || ""}
                readOnly
                placeholder="Calle 123, Centro Comercial, Piso 2, Local 45"
              />
            </div>
            {store?.direccion ? (
              <div className="store-map-container">
                <a
                  href={`https://www.google.com/maps/search/${encodeURIComponent(store.direccion)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-link-box"
                  style={{
                    display: "flex",
                    width: "100%",
                    height: "250px",
                    borderRadius: "10px",
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    alignItems: "center",
                    justifyContent: "center",
                    textDecoration: "none",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                    color: "white",
                    fontWeight: "600",
                    fontSize: "16px",
                    textAlign: "center",
                    padding: "20px"
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                  onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
                >
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
                    <TablerIcons.IconMap size={40} />
                    <span>Ver en Google Maps</span>
                    <small style={{ fontSize: "12px", opacity: 0.9 }}>{store.direccion}</small>
                  </div>
                </a>
                <small className="map-credit">
                  Haz click para ver la ubicación en{" "}
                  <a
                    href="https://www.google.com/maps"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Maps
                  </a>
                </small>
              </div>
            ) : (
              <div className="store-map-container">
                <div className="map-placeholder">
                  <div className="map-icon">🗺️</div>
                  <p className="map-text">Ver en mapa</p>
                  <p className="no-address-text">No hay dirección registrada</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* Sección de productos destacados */}
      <section className="store-featured-section">
        <div className="store-header-container">
          <h2 className="featured-section-title">
            <TablerIcons.IconStar size={24} />
            Productos Destacados
          </h2>
          <div className="featured-slider-container">
            <button
              className="featured-arrow featured-arrow--left"
              onClick={() => handleFeaturedScroll("left")}
              aria-label="Anterior"
            >
              ←
            </button>
            <div
              ref={featuredScrollRef}
              className="featured-products-grid featured-products-grid--scroll"
            >
              {displayProducts.map((product, index) => (
                <div
                  key={`${product.id || index}-${index}`}
                  className="featured-product"
                  onClick={() => handleProductClick(product)}
                >
                  <div
                    className="featured-product-image"
                    style={{
                      backgroundImage: product.image
                        ? `url(${selectBestImageUrl(product.image, "card")})`
                        : "none",
                    }}
                  >
                    {!product.image && (
                      <span className="showcase-placeholder">+</span>
                    )}
                  </div>
                  <div className="featured-product-info">
                    <p className="featured-product-name">{product.name}</p>
                    <p className="featured-product-price">
                      {formatPrice(product.price)}
                    </p>
                    {product.rating && product.rating > 0 ? (
                      <div className="featured-product-rating">
                        <div className="stars-container">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={`star ${i < Math.round(product.rating) ? "filled" : ""}`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                        <span className="review-count">
                          ({product.reviewCount || 0})
                        </span>
                      </div>
                    ) : (
                      <div className="featured-product-rating">
                        <span className="no-rating">Sin reseñas</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button
              className="featured-arrow featured-arrow--right"
              onClick={() => handleFeaturedScroll("right")}
              aria-label="Siguiente"
            >
              →
            </button>
          </div>
        </div>
      </section>
      {/* Botones flotantes de redes sociales */}
      <div className="store-social-buttons">
        {/* WhatsApp - usa el teléfono o whatsapp del JSON */}
        {(store.phone || store.redesSociales?.whatsapp) && (
          <a
            href={(() => {
              const whatsappUrl = getValueAsString(
                store.redesSociales?.whatsapp,
              );
              if (
                whatsappUrl &&
                (whatsappUrl.startsWith("http://") ||
                  whatsappUrl.startsWith("https://"))
              ) {
                return whatsappUrl;
              }
              const phone = store.phone?.replace(/^\+/, "") || whatsappUrl;
              return phone ? `https://wa.me/${phone}` : "#";
            })()}
            onClick={() => {
              // Trackear el click en WhatsApp (no prevenir el comportamiento del link)
              trackContact(null, Number(storeId));
            }}
            target="_blank"
            rel="noopener noreferrer"
            className="social-btn social-btn--whatsapp"
            aria-label="WhatsApp"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
            </svg>
          </a>
        )}

        {/* Instagram */}
        {store.redesSociales?.instagram && (
          <a
            href={(() => {
              const ig = getValueAsString(store.redesSociales.instagram);
              // Si ya es una URL completa, usarla tal cual
              if (
                ig &&
                (ig.startsWith("http://") || ig.startsWith("https://"))
              ) {
                return ig;
              }
              // Si es solo un username, construir la URL
              return ig ? `https://instagram.com/${ig.replace("@", "")}` : "#";
            })()}
            onClick={() => {
              // Trackear el click en Instagram
              trackInstagram(null, Number(storeId));
            }}
            target="_blank"
            rel="noopener noreferrer"
            className="social-btn social-btn--instagram"
            aria-label="Instagram"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
          </a>
        )}

        {/* Facebook */}
        {store.redesSociales?.facebook && (
          <a
            href={(() => {
              const fb = getValueAsString(store.redesSociales.facebook);
              // Si ya es una URL completa, usarla tal cual
              if (
                fb &&
                (fb.startsWith("http://") || fb.startsWith("https://"))
              ) {
                return fb;
              }
              // Si es solo un username, construir la URL
              return fb ? `https://facebook.com/${fb}` : "#";
            })()}
            onClick={() => {
              // Trackear el click en Facebook
              trackFacebook(null, Number(storeId));
            }}
            target="_blank"
            rel="noopener noreferrer"
            className="social-btn social-btn--facebook"
            aria-label="Facebook"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
          </a>
        )}

        {/* TikTok */}
        {store.redesSociales?.tiktok && (
          <a
            href={(() => {
              const tk = getValueAsString(store.redesSociales.tiktok);
              // Si ya es una URL completa, usarla tal cual
              if (
                tk &&
                (tk.startsWith("http://") || tk.startsWith("https://"))
              ) {
                return tk;
              }
              // Si es solo un username, construir la URL
              return tk ? `https://tiktok.com/@${tk.replace("@", "")}` : "#";
            })()}
            target="_blank"
            rel="noopener noreferrer"
            className="social-btn social-btn--tiktok"
            aria-label="TikTok"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
            </svg>
          </a>
        )}
      </div>
      <ProductDetailModal
        product={selectedProduct}
        store={store}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default StorePage;
