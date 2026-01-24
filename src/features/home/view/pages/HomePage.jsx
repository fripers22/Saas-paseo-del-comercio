"use client";

/**
 * HomePage Component - Vista Principal
 *
 * Versión simplificada que mantiene el carrusel 3D original
 * con correcciones para móvil y compatibilidad de imágenes
 */

import React, { useState, useEffect } from "react";
import { useNavigate } from "../../../../lib/navigation";
import Header from "../../../../shared/components/Header";
import { useFlexibleTheme } from "../../../../shared/context/useFlexibleTheme";
import PlazaGrid from "../components/PlazaGrid";
import { usePlazoletas } from "../../../../shared/context/PlazoletasContext";
import { mapCategoriesToPlazas } from "../../../../shared/data/Plazoletas/categoryIcons";

const HomePage = () => {
  const navigate = useNavigate();
  const { isDark } = useFlexibleTheme();

  // Estados para manejo responsivo y fondo
  const [isMobile, setIsMobile] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState("");
  const [imageLoaded, setImageLoaded] = useState(false);

  // Usar context para cargar plazoletas
  const {
    plazoletas,
    isLoading: isLoadingPlazas,
    refetch,
    hasLoaded,
  } = usePlazoletas();

  // ✅ Cargar plazoletas solo cuando se necesitan
  useEffect(() => {
    if (!hasLoaded) {
      refetch();
    }
  }, [hasLoaded, refetch]);

  // Detectar si es dispositivo móvil y manejar fondo
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      // En móvil, usar gradiente sólido para mejor rendimiento
      if (mobile) {
        setBackgroundImage("");
        setImageLoaded(true);
      } else {
        // En desktop, intentar cargar imagen de fondo
        setBackgroundImage("/assets/ImagesBackgroundHome/interior.avif");
        setImageLoaded(false);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  // Precargar imagen de fondo en desktop
  useEffect(() => {
    if (!backgroundImage || isMobile) return;

    const img = new Image();
    img.onload = () => {
      setImageLoaded(true);
      console.log("✅ Imagen de fondo cargada");
    };
    img.onerror = () => {
      console.warn("⚠️ Error cargando imagen de fondo, usando gradiente");
      setBackgroundImage("");
      setImageLoaded(true);
    };
    img.src = backgroundImage;
  }, [backgroundImage, isMobile]);

  // Preparar datos de plazas con handlers usando datos del context
  const plazasWithHandlers = mapCategoriesToPlazas(plazoletas, navigate);

  // Estilos dinámicos basados en estado y tema
  const containerStyle = {
    width: "100%",
    minHeight: "100vh",
    position: "relative",
    overflow: "hidden",
    backgroundColor: isDark ? "#0a0a0a" : "#f5f5f5",
  };

  const backgroundStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundImage: backgroundImage ? `url('${backgroundImage}')` : "none",
    backgroundColor: backgroundImage
      ? "transparent"
      : isDark
        ? "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)"
        : "linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: isMobile ? "scroll" : "fixed",
    opacity: imageLoaded ? 1 : 0,
    transition: "opacity 0.5s ease",
    zIndex: 1,
  };

  const contentStyle = {
    position: "relative",
    zIndex: 2,
    width: "100%",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: isMobile ? "80px 15px 40px" : "100px 40px 60px",
    boxSizing: "border-box",
    overflow: "hidden",
  };

  return (
    <div style={containerStyle}>
      {/* Header global sincronizado con ThemeContext */}
      <Header />

      {/* Imagen de fondo o gradiente */}
      <div style={backgroundStyle} aria-hidden="true" />

      {/* Contenido principal con carrusel 3D */}
      <div style={contentStyle}>
        <PlazaGrid plazas={plazasWithHandlers} />
      </div>

      {/* Estilos globales para mejorar experiencia móvil */}
      <style jsx global>{`
        /* Prevenir scroll horizontal y asegurar dimensiones correctas */
        html,
        body {
          overflow-x: hidden;
          max-width: 100vw;
          position: relative;
          margin: 0;
          padding: 0;
        }

        /* Mejorar rendimiento en dispositivos táctiles */
        @media (max-width: 767px) {
          * {
            -webkit-tap-highlight-color: transparent;
          }

          body {
            -webkit-overflow-scrolling: touch;
          }
        }

        /* Optimizar para Safari iOS */
        @supports (-webkit-touch-callout: none) {
          .plaza-carousel-wrapper {
            max-height: -webkit-fill-available;
          }
        }

        /* Soporte para reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .plaza-carousel-item {
            transition: none !important;
          }

          .carousel-nav {
            transition: none !important;
          }
        }

        /* Asegurar que las imágenes sean responsivas */
        img {
          max-width: 100%;
          height: auto;
        }
      `}</style>
    </div>
  );
};

export default HomePage;
