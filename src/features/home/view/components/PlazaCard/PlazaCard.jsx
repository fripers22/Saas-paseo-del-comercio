import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "../../../../../shared/context/ThemeContext";
import { selectBestImageUrl } from "@/components/OptimizedImage";
// CSS importado en _app.jsx

/**
 * PlazaCard - Card cuadrada minimalista para representar una plaza
 * Muestra imagen de fondo representativa de la categoría
 * Con soporte de variantes optimizadas (thumb/medium/large)
 */
const PlazaCard = ({
  id,
  onClick,
  className = "",
  image,
  name,
  backgroundImage,
  isOrganization = false,
}) => {
  const { isDark } = useTheme();
  const isClickable = onClick !== undefined;
  const timeoutRef = useRef(null);

  const [imageError, setImageError] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(!!image);
  const [fallbackAttempt, setFallbackAttempt] = useState(0);
  
  // Seleccionar mejor variante usando el sistema de optimización
  // Para Home cards usamos 'xxlarge' (1200px q=95) para máxima nitidez en pantallas Retina/HiDPI
  // Pantallas 2x: 1200px/2 = 600px efectivos | Pantallas 3x: 1200px/3 = 400px efectivos
  const optimizedImageUrl = React.useMemo(() => 
    selectBestImageUrl(image, 'xxlarge'), 
    [image]
  );
  
  const optimizedBackgroundUrl = React.useMemo(() => 
    selectBestImageUrl(backgroundImage, 'xxlarge'), 
    [backgroundImage, isOrganization]
  );

  const [currentImageSrc, setCurrentImageSrc] = useState(optimizedImageUrl || "");

  // Detectar si es dispositivo móvil
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Reiniciar estados cuando cambia la imagen prop
  useEffect(() => {
    const newUrl = selectBestImageUrl(image, 'xxlarge');
    setCurrentImageSrc(newUrl || "");
    setImageError(false);
    setFallbackAttempt(0);
    setIsLoading(!!newUrl);

    // Limpiar timeout anterior si existe
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [image, name]);

  useEffect(() => {
    if (!optimizedBackgroundUrl) return;

    // Precargar imagen de fondo para mejor UX
    const img = new Image();
    img.src = optimizedBackgroundUrl;
  }, [optimizedBackgroundUrl, name]);

  // Generar posibles fallbacks para una imagen
  const getImageFallbacks = (imgUrl) => {
    if (!imgUrl) return [];

    const fallbacks = [];

    // Si es AVIF, intentar WebP, JPG, PNG
    if (imgUrl.includes(".avif")) {
      fallbacks.push(imgUrl.replace(".avif", ".webp"));
      fallbacks.push(imgUrl.replace(".avif", ".jpg"));
      fallbacks.push(imgUrl.replace(".avif", ".png"));
    }
    // Si es WebP, intentar JPG, PNG
    else if (imgUrl.includes(".webp")) {
      fallbacks.push(imgUrl.replace(".webp", ".jpg"));
      fallbacks.push(imgUrl.replace(".webp", ".png"));
    }
    // Si es JPG, intentar PNG
    else if (imgUrl.includes(".jpg")) {
      fallbacks.push(imgUrl.replace(".jpg", ".png"));
    }
    // SVG es universalmente compatible, no necesita fallback

    return fallbacks;
  };

  // Manejar error de carga de imagen con sistema de fallback
  const handleImageError = (e) => {
    const failedSrc = e.target.src;

    setIsLoading(false); // Detener loading inmediatamente

    // Generar posibles fallbacks
    const fallbacks = getImageFallbacks(failedSrc);

    if (fallbackAttempt < fallbacks.length) {
      // Intentar siguiente fallback
      const nextImage = fallbacks[fallbackAttempt];
      setCurrentImageSrc(nextImage);
      setFallbackAttempt((prev) => prev + 1);
      setIsLoading(true); // Volver a mostrar loading para el siguiente intento
    } else {
      // No hay más fallbacks
      setImageError(true);
      setIsLoading(false);
    }
  };

  // Manejar carga exitosa de imagen
  const handleImageLoad = (e) => {
    // Limpiar timeout inmediatamente cuando carga
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    setImageError(false);
    setIsLoading(false); // Mostrar imagen INMEDIATAMENTE
    setFallbackAttempt(0); // Resetear contador si cargó exitosamente
  };

  return (
    <div
      className={`plaza-card ${className} ${isOrganization ? 'organization-card' : ''}`}
      onClick={isClickable ? onClick : undefined}
      data-plaza-id={id}
      data-organization={isOrganization ? "true" : "false"}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : -1}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      style={{
        cursor: isClickable ? "pointer" : "default",
        backgroundColor: isDark
          ? "rgba(26, 26, 26, 0.92)"
          : "rgba(255, 255, 255, 0.85)",
        backgroundImage: optimizedBackgroundUrl
          ? `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url(${optimizedBackgroundUrl})`
          : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100%",
        minWidth: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div className="plaza-card-content">
        {/* Mostrar imagen si está disponible y no hay error */}
        {currentImageSrc && !imageError ? (
          <div className="plaza-card-image-wrapper">
            <img
              src={currentImageSrc}
              alt={`Icono de ${name}`}
              className="plaza-card-image"
              loading="lazy"
              onError={handleImageError}
              onLoad={handleImageLoad}
              style={{
                opacity: 1, // Siempre visible, no esconder mientras carga
                transition: "opacity 0.3s ease",
              }}
            />
          </div>
        ) : imageError ? (
          // Fallback simple si la imagen falla
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: "45%",
              aspectRatio: "1 / 1",
              color: "#ffffff",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: "2.5rem",
                marginBottom: "8px",
                filter: "drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.5))",
                lineHeight: 1,
              }}
            >
              🏬
            </div>
            {isMobile && (
              <div
                style={{
                  fontSize: "0.8rem",
                  opacity: 0.9,
                  textShadow: "1px 1px 2px rgba(0, 0, 0, 0.8)",
                  marginTop: "4px",
                  fontWeight: 500,
                }}
              >
                {name}
              </div>
            )}
          </div>
        ) : null}

        {/* Texto de la plaza - en desktop y mobile */}
        {name && (
          <div className="plaza-card-text">
            <div className="plaza-card-subtitle">{isOrganization ? "Organizaci\u00f3n" : "Plaza de"}</div>
            <div className="plaza-card-title">{name}</div>
          </div>
        )}

        {/* Texto solo para móviles (si no hay imagen o hubo error) */}
        {isMobile && name && !image && (
          <div
            style={{
              position: "absolute",
              bottom: "10px",
              left: 0,
              right: 0,
              textAlign: "center",
              color: "#ffffff",
              fontSize: "0.9rem",
              fontWeight: 600,
              textShadow: "1px 1px 2px rgba(0, 0, 0, 0.8)",
              padding: "0 10px",
            }}
          >
            {name}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlazaCard;
