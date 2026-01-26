/**
 * Product Detail Modal Component
 *
 * Modal principal que muestra los detalles completos del producto.
 * Integra todos los subcomponentes: galería, información y acciones.
 *
 * @param {Object} props - Propiedades del componente
 * @param {Object|number} props.product - Objeto producto completo O solo el ID del producto
 * @param {Object} props.store - Información de la tienda (opcional)
 * @param {boolean} props.isOpen - Controla la visibilidad del modal
 * @param {Function} props.onClose - Callback para cerrar el modal
 */

import React, { useEffect, useState, useRef } from "react";
import ProductGallery from "../ProductGallery/ProductGallery";
import ProductInfo from "../ProductInfo/ProductInfo";
import LoadingTransition from "../../../../shared/components/LoadingTransition";
import { getProductDetails } from "../../../../../shared/data/ModalProductos";
import { useTheme } from "../../../../../shared/context/ThemeContext";
import { Header } from "../../../../../shared/components/Header/Header";
import { useTracking } from '@/shared/hooks/useTracking';
// CSS importado en _app.jsx

export function ProductDetailModal({
  product: productProp,
  store,
  isOpen,
  onClose,
}) {
  console.log("🔍 [ProductDetailModal] Props received:", {
    productProp,
    store,
    isOpen,
    onClose: typeof onClose,
    productId: typeof productProp === "object" ? productProp?.id : productProp,
  });
  
  // Hook de tracking para estadísticas
  const { trackView } = useTracking();
  
  const { isDark } = useTheme();
  const [showHeader, setShowHeader] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const contentRef = useRef(null);
  const lastScrollY = useRef(0);
  const scrollPositionRef = useRef(0);

  // Estado para producto completo cuando se recibe solo ID
  const [productData, setProductData] = useState(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [productError, setProductError] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true); // Nuevo estado para controlar carga inicial

  // Estado para productos sugeridos
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // Efecto para cargar datos completos del producto si solo se recibe ID
  useEffect(() => {
    console.log(
      "🔍 [ProductDetailModal useEffect] productProp:",
      productProp,
      "isOpen:",
      isOpen,
    );

    // Si product es solo un ID (número o string), hacer fetch
    const productId =
      typeof productProp === "object" ? productProp?.id : productProp;

    if (!productId || !isOpen) {
      setProductData(null);
      setIsInitialLoad(true);
      return;
    }

    const fetchProductDetails = async () => {
      console.log("🔍 Intentando cargar producto con ID:", productId);
      setIsLoadingProduct(true);
      setIsInitialLoad(true); // Marcar que estamos en carga inicial
      setProductError(null);

      try {
        // ✅ Usar servicio centralizado con cache
        const product = await getProductDetails(productId);

        if (!product) {
          console.warn(
            "⚠️ No se encontró producto con ID:",
            productId,
            "- Usando datos del prop como fallback",
          );
          // Si no se encuentra en API pero tenemos el objeto original, usarlo
          if (productProp && typeof productProp === "object") {
            setProductData(productProp);
            setProductError(null);
          } else {
            setProductError("No se pudo cargar el producto");
          }
          setIsInitialLoad(false);
          return;
        }

        console.log("✅ Producto cargado desde API:", product);
        setProductData(product);
      } catch (error) {
        console.error("❌ Error al cargar detalles del producto:", error);
        // Si hay error pero tenemos el objeto original, usarlo como fallback
        if (productProp && typeof productProp === "object") {
          console.log(
            "🔄 Usando producto del prop como fallback después de error",
          );
          setProductData(productProp);
          setProductError(null);
        } else {
          setProductError(error.message);
        }
      } finally {
        setIsLoadingProduct(false);
        setIsInitialLoad(false); // Ya no estamos en carga inicial
      }
    };

    fetchProductDetails();
  }, [productProp, isOpen]);

  // Adaptador: Normalizar el producto para que funcione con ambos formatos
const product = productData ?? productProp;


  const normalizedProduct = product
    ? {
        ...product,
        // Normalizar imágenes: convertir image (string) a images (array)
        images: product.images || (product.image ? [product.image] : []),
        // Normalizar nombre
        nombre_producto: product.nombre_producto || product.name,
        // Normalizar precio
        precio_base: Math.floor(Number(product.precio_base || product.price || 0)),

        precio_original: product.precio_original || product.originalPrice,
        // Normalizar rating
        calificacion_promedio:
          product.calificacion_promedio || product.rating || 0,
        total_valoraciones:
          product.total_valoraciones || product.reviewCount || 0,
        // Normalizar categoría
        categoria: product.categoria || product.category,
        // Normalizar descripción
        descripcion: product.descripcion || product.description,
        // Normalizar stock/cantidad
        cantidad:
          product.cantidad != null
            ? product.cantidad
            : product.stock != null
              ? product.stock
              : 0,
        stock:
          product.stock != null
            ? product.stock
            : product.cantidad != null
              ? product.cantidad
              : 0,
        // Normalizar estado
        estado: product.estado || product.status || "PUBLICADO",
        // Normalizar detalles adicionales
        detalles_adicionales:
          product.detalles_adicionales || product.additionalDetails || null,
        // Normalizar etiquetas
        simpleTags: product.simpleTags || product.tags || [],
        customDetails: product.customDetails || [],
        // Normalizar tienda (usar tienda del producto, store del producto, o store de props)
        tienda: product.tienda || product.store || store,
      }
    : null;

  // Trackear visualización del producto al abrir el modal
  useEffect(() => {
    if (isOpen && normalizedProduct?.id && normalizedProduct?.tienda?.id) {
      trackView(normalizedProduct.id, normalizedProduct.tienda.id);
    }
  }, [isOpen, normalizedProduct?.id, normalizedProduct?.tienda?.id, trackView]);

  // Wrapper para onClose con logging
  const handleClose = () => {
    setProductData(null);
    setProductError(null);
    setIsInitialLoad(true); // Resetear para la próxima apertura
    onClose();
  };

  // Actualizar URL del navegador cuando cambia el producto
  useEffect(() => {
    if (!product?.id || !isOpen) {
      return;
    }

    // Actualizar la URL sin recargar la página
    const newUrl = `/producto/${product.id}`;
    if (window.location.pathname !== newUrl) {
      window.history.pushState(
        { productId: product.id },
        '',
        newUrl
      );
    }
  }, [product?.id, isOpen]);

  // Cargar productos sugeridos cuando el producto cambia
  useEffect(() => {
    if (!product?.id || !isOpen) {
      setSuggestedProducts([]);
      return;
    }

    const fetchSuggestions = async () => {
      setLoadingSuggestions(true);
      try {
        const response = await fetch(`/api/products/${product.id}/suggestions`);
        if (response.ok) {
          const data = await response.json();
          setSuggestedProducts(data.suggestions || []);
        } else {
          console.error("❌ Error cargando sugerencias");
          setSuggestedProducts([]);
        }
      } catch (error) {
        console.error("Error fetching suggestions:", error);
        setSuggestedProducts([]);
      } finally {
        setLoadingSuggestions(false);
      }
    };

    fetchSuggestions();
  }, [product?.id, isOpen]);

  // Formatear precio
  const formatPrice = (price) => {
    if (!price) return "$0";
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Efecto para detectar viewport móvil
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 480;
      setIsMobile(mobile);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Efecto para manejar cierre con tecla ESC y prevenir scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    // Guardar la posición actual del scroll
    scrollPositionRef.current = window.scrollY || window.pageYOffset;

    // Agregar event listener
    document.addEventListener("keydown", handleEscape);

    // Prevenir scroll del body
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollPositionRef.current}px`;
    document.body.style.width = "100%";

    // Cleanup
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      // Restaurar la posición del scroll
      window.scrollTo(0, scrollPositionRef.current);
    };
  }, [isOpen, onClose]);

  // Efecto para manejar el scroll y ocultar/mostrar el header
  useEffect(() => {
    if (!isOpen) return;

    const handleScroll = () => {
      if (!contentRef.current) return;

      const currentScrollY = contentRef.current.scrollTop;

      // Si está en la parte superior (menos de 50px), mostrar header
      if (currentScrollY < 50) {
        setShowHeader(true);
      }
      // Si hace scroll hacia abajo, ocultar header
      else if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setShowHeader(false);
      }
      // Si hace scroll hacia arriba, mostrar header
      else if (currentScrollY < lastScrollY.current) {
        setShowHeader(true);
      }

      lastScrollY.current = currentScrollY;
    };

    const contentElement = contentRef.current;
    if (contentElement) {
      contentElement.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (contentElement) {
        contentElement.removeEventListener("scroll", handleScroll);
      }
    };
  }, [isOpen]);

  // Handler para el clic en el contenedor - detiene la propagación para evitar cerrar el modal
  const handleContainerClick = (e) => {
    e.stopPropagation();
  };

  // No renderizar si el modal está cerrado
  console.log("🔍 [ProductDetailModal] isOpen:", isOpen, "product:", product);
  if (!isOpen) return null;

  // Mostrar pantalla de carga completa durante la carga inicial
  // Esto previene que se vea el contenido parcial mientras se cargan los datos completos
  if (isInitialLoad || isLoadingProduct) {
    return (
      <div 
        className="product-modal-overlay" 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: isDark ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          margin: 0,
          padding: 0
        }}
      >
        <div 
          className="product-modal-loading"
          style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1.5rem'
          }}
        >
          <img 
            src="/assets/loading/cargando.gif" 
            alt="Cargando..." 
            style={{
              width: '80px',
              height: '80px',
              mixBlendMode: isDark ? 'lighten' : 'multiply',
              filter: 'contrast(1.2)'
            }}
          />
          <div style={{ 
            color: '#ffffff',
            fontSize: '16px',
            fontWeight: 500
          }}>
            Cargando producto...
          </div>
        </div>
      </div>
    );
  }

  // Si no hay producto después de cargar, no mostrar nada
  if (!product) {
    return null;
  }

  // Mostrar error si hubo problema al cargar
  if (productError) {
    return (
      <div className="product-modal-overlay" onClick={handleClose}>
        <div className="product-modal-container" onClick={handleContainerClick}>
          <div className="product-modal-error">
            <div className="error-icon">⚠️</div>
            <h3>Producto no disponible</h3>
            <p>{productError || "No se encontró el producto solicitado"}</p>
            <p
              style={{ fontSize: "0.9rem", color: "#666", marginTop: "0.5rem" }}
            >
              Es posible que el producto haya sido eliminado o no esté
              disponible en este momento.
            </p>
            <button className="error-close-btn" onClick={handleClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="product-modal-overlay"
      onClick={handleClose}
      style={{ margin: 0, padding: 0 }}
    >
      <div
        className="product-modal-container"
        onClick={handleContainerClick}
        style={{ margin: 0, padding: 0 }}
      >
        {/* Botón de cerrar */}
        <button
          className="product-modal-close"
          onClick={handleClose}
          aria-label="Cerrar modal"
          style={{
            transform: showHeader ? "translateY(0)" : "translateY(-100%)",
            transition: "transform 0.3s ease-in-out",
            opacity: showHeader ? 1 : 0,
            pointerEvents: showHeader ? "auto" : "none",
          }}
        >
          ×
        </button>

        {/* Contenido del modal */}
        <div
          ref={contentRef}
          className="product-modal-content"
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            maxWidth: "100%",
            margin: 0,
            padding: 0,
          }}
        >
          {/* Header del Home - con transición suave */}
          <div
            style={{
              position: "sticky",
              top: 0,
              zIndex: 1,
              transform: showHeader ? "translateY(0)" : "translateY(-100%)",
              transition: "transform 0.3s ease-in-out",
              backgroundColor: "var(--card-bg)",
              boxShadow: showHeader ? "0 2px 8px rgba(0,0,0,0.1)" : "none",
              margin: 0,
              padding: 0,
              width: "100%",
            }}
          >
            <Header onNavigate={handleClose} />
          </div>

          {/* Contenedor principal: Galería (65%) + Información básica (35%) */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              width: "100%",
              minHeight: "auto",
              gap: 0,
            }}
          >
            {/* Galería de imágenes - 65% */}
            <div
              className="product-modal-gallery-section"
              style={{
                width: "65%",
                flex: "0 0 65%",
                backgroundColor: isDark
                  ? "var(--color-bg-secondary)"
                  : "#ffffff",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-start",
                padding: "0",
                minHeight: "600px",
              }}
            >
              <ProductGallery
                images={normalizedProduct?.images || []}
                productName={normalizedProduct?.nombre_producto || "Producto"}
                category={normalizedProduct?.categoria || ""}
              />
            </div>

            {/* Información básica (precio, WhatsApp, etc.) - 35% */}
            <div
              className="product-modal-details-section"
              style={{
                width: "35%",
                flex: "0 0 35%",
                padding: "0",
                boxSizing: "border-box",
                backgroundColor: "var(--color-bg-secondary)",
                overflow: "visible",
                minHeight: "auto",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <ProductInfo
                product={normalizedProduct}
                showOnlyBasicInfo={true}
              />
            </div>
          </div>

          {/* Sección de información detallada y reseñas - 100% ancho */}
          <div
            style={{
              width: "100%",
              padding: "0 60px 20px 60px",
              backgroundColor: "var(--card-bg)",
              borderTop: "none",
              marginTop: "0",
            }}
          >
            {/* ProductInfo con las tabs de información y reseñas */}
            <div
              style={{
                maxWidth: "1400px",
                margin: "0 auto",
              }}
            >
              <ProductInfo product={normalizedProduct} showOnlyTabs={true} />
            </div>
          </div>

          {/* Productos Sugeridos */}
          <div className="product-modal-suggestions-section">
            <h3>
              {isMobile
                ? "Sugerencias"
                : "Productos que también te pueden interesar"}
            </h3>

            {loadingSuggestions ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "var(--color-text-secondary)",
                }}
              >
                <p style={{ fontSize: "16px", fontStyle: "italic" }}>
                  Cargando recomendaciones...
                </p>
              </div>
            ) : suggestedProducts.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  color: "var(--color-text-secondary)",
                }}
              >
                <p style={{ fontSize: "16px", fontStyle: "italic" }}>
                  No hay productos sugeridos disponibles
                </p>
              </div>
            ) : (
              <div className="product-suggestions-grid">
                {suggestedProducts.map((suggestedProduct) => {
                  // Calcular descuento si hay precio original
                  const hasDiscount =
                    suggestedProduct.originalPrice &&
                    suggestedProduct.originalPrice > suggestedProduct.price;
                  const discountPercentage = hasDiscount
                    ? Math.round(
                        ((suggestedProduct.originalPrice -
                          suggestedProduct.price) /
                          suggestedProduct.originalPrice) *
                          100,
                      )
                    : 0;

                  return (
                    <div
                      key={suggestedProduct.id}
                      style={{
                        backgroundColor: "var(--card-bg)",
                        border: "1px solid var(--card-border)",
                        borderRadius: "12px",
                        overflow: "hidden",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        boxShadow: "var(--card-shadow)",
                        display: "flex",
                        flexDirection: "column",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-4px)";
                        e.currentTarget.style.boxShadow =
                          "var(--card-hover-shadow)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "var(--card-shadow)";
                      }}
                      onClick={() => {
                        // Recargar modal con el nuevo producto
                        setProductData(null);
                        
                        // Hacer scroll al inicio del modal
                        if (contentRef.current) {
                          contentRef.current.scrollTop = 0;
                        }
                        
                        const fetchNewProduct = async () => {
                          setIsLoadingProduct(true);
                          try {
                            const newProduct = await getProductDetails(
                              suggestedProduct.id,
                            );
                            setProductData(newProduct);
                          } catch (error) {
                            console.error(
                              "Error cargando producto sugerido:",
                              error,
                            );
                          } finally {
                            setIsLoadingProduct(false);
                          }
                        };
                        fetchNewProduct();
                      }}
                    >
                      {/* Imagen del producto */}
                      <div
                        className="suggested-product-image"
                        style={{
                          width: "100%",
                          height: "200px",
                          backgroundColor: "var(--color-bg-tertiary)",
                          overflow: "hidden",
                          position: "relative",
                        }}
                      >
                        <img
                          src={suggestedProduct.image || "/placeholder.png"}
                          alt={suggestedProduct.name || "Producto"}
                          onError={(e) => {
                            e.target.src = "/placeholder.png";
                          }}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </div>

                      {/* Información del producto */}
                      <div
                        className="suggested-product-info"
                        style={{
                          padding: "16px",
                          display: "flex",
                          flexDirection: "column",
                          flex: 1,
                          minHeight: 0,
                        }}
                      >
                        {/* Nombre del producto */}
                        <h4
                          className="suggested-product-title"
                          style={{
                            fontSize: "18px",
                            fontWeight: 600,
                            color: "var(--color-text-primary)",
                            marginBottom: "12px",
                            margin: 0,
                            marginBottom: "12px",
                            lineHeight: "1.4",
                            height: "50px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                          }}
                        >
                          {suggestedProduct.name}
                        </h4>

                        {/* Precio */}
                        <div
                          className="suggested-product-price-container"
                          style={{
                            marginBottom: "16px",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {suggestedProduct.originalPrice &&
                            suggestedProduct.originalPrice >
                              suggestedProduct.price && (
                              <div
                                className="suggested-product-original-price"
                                style={{
                                  fontSize: "15px",
                                  color: "#9ca3af",
                                  textDecoration: "line-through",
                                  marginBottom: "4px",
                                }}
                              >
                                {formatPrice(suggestedProduct.originalPrice)}
                              </div>
                            )}

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              flexWrap: "wrap",
                              justifyContent: "center",
                            }}
                          >
                            <span
                              className="suggested-product-price"
                              style={{
                                fontSize: "26px",
                                fontWeight: 700,
                                color: isDark ? "#25D366" : "#10b981",
                              }}
                            >
                              {formatPrice(suggestedProduct.price)}
                            </span>

                            {hasDiscount && discountPercentage > 0 && (
                              <span
                                className="suggested-product-discount"
                                style={{
                                  fontSize: "13px",
                                  fontWeight: 700,
                                  color: "#ffffff",
                                  backgroundColor: "#ef4444",
                                  padding: "4px 10px",
                                  borderRadius: "4px",
                                }}
                              >
                                -{discountPercentage}%
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Calificación - Centrada */}
                        <div
                          className="suggested-product-footer"
                          style={{
                            marginTop: "auto",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            paddingTop: "12px",
                            gap: "4px",
                          }}
                        >
                          {suggestedProduct.rating > 0 ? (
                            <>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                  key={star}
                                  style={{
                                    fontSize: "16px",
                                    color:
                                      star <= suggestedProduct.rating
                                        ? "#f59e0b"
                                        : "#d1d5db",
                                  }}
                                >
                                  ★
                                </span>
                              ))}
                              <span
                                style={{
                                  fontSize: "13px",
                                  color: "var(--color-text-secondary)",
                                  marginLeft: "4px",
                                }}
                              >
                                ({suggestedProduct.reviewCount})
                              </span>
                            </>
                          ) : (
                            <span
                              style={{
                                fontSize: "13px",
                                color: "var(--color-text-secondary)",
                                fontStyle: "italic",
                              }}
                            >
                              Sin reseñas
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailModal;
