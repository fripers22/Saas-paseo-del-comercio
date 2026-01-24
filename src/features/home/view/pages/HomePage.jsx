"use client";

/**
 * HomePage Component - Vista Principal
 *
 * Versión simplificada que mantiene el carrusel 3D original
 * con correcciones para móvil y compatibilidad de imágenes
 */

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "../../../../lib/navigation";
import Header from "../../../../shared/components/Header";
import { useFlexibleTheme } from "../../../../shared/context/useFlexibleTheme";
import PlazaGrid from "../components/PlazaGrid";
import { usePlazoletas } from "../../../../shared/context/PlazoletasContext";
import { mapCategoriesToPlazas } from "../../../../shared/data/Plazoletas/categoryIcons";
import { useUser } from "@clerk/nextjs";

const HomePage = () => {
  const navigate = useNavigate();
  const { isDark } = useFlexibleTheme();
  const { user, isLoaded: isUserLoaded } = useUser();

  // Ref para controlar el PlazaGrid
  const plazaGridRef = useRef(null);

  // Estados para manejo responsivo y fondo
  const [isMobile, setIsMobile] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState("");
  const [imageLoaded, setImageLoaded] = useState(false);
  const [pisoActual, setPisoActual] = useState(1);
  const [organizaciones, setOrganizaciones] = useState([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);

  // Usar context para cargar plazoletas
  const {
    plazoletas,
    isLoading: isLoadingPlazas,
    refetch,
    hasLoaded,
  } = usePlazoletas();

  // Handlers para los botones de navegación
  const handlePrevClick = () => {
    setPisoActual(1);
  };

  const handleNextClick = () => {
    setPisoActual(2);
  };

  // ✅ Resetear el carrusel cuando cambia de piso
  useEffect(() => {
    if (plazaGridRef.current && plazaGridRef.current.resetIndex) {
      plazaGridRef.current.resetIndex();
    }
  }, [pisoActual]);

  // ✅ Cargar plazoletas solo cuando se necesitan
  useEffect(() => {
    if (!hasLoaded) {
      refetch();
    }
  }, [hasLoaded, refetch]);

  // ✅ Cargar organizaciones de la BD
  useEffect(() => {
    if (!isUserLoaded) {
      console.log("⏳ Esperando a que el usuario esté listo...");
      return;
    }

    const fetchOrganizations = async () => {
      try {
        setIsLoadingOrgs(true);
        console.log("🔍 Cargando todas las organizaciones de la BD...");
        
        // Obtener todas las organizaciones
        const response = await fetch(`/api/organizaciones?limit=100`);
        
        if (!response.ok) {
          console.error("❌ Error en la respuesta:", response.status, response.statusText);
          const errorData = await response.json();
          console.error("Error data:", errorData);
          throw new Error(`HTTP ${response.status}: ${errorData.message}`);
        }
        
        const result = await response.json();
        console.log("📋 Resultado organizaciones:", result);

        if (result.success && result.data && result.data.length > 0) {
          console.log("📊 Organizaciones encontradas:", result.data.length);
          setOrganizaciones(result.data);
          console.log("✅ Organizaciones cargadas:", result.data);
        } else {
          console.log("⚠️ No se encontraron organizaciones en la BD");
          setOrganizaciones([]);
        }
      } catch (error) {
        console.error("❌ Error cargando organizaciones:", error);
        setOrganizaciones([]);
      } finally {
        setIsLoadingOrgs(false);
      }
    };

    fetchOrganizations();
  }, [user, isUserLoaded]);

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

  // Preparar datos de organizaciones con handlers para navegación
  const organizacionesWithHandlers = organizaciones.map((org) => {
    console.log("🗂️ Mapeando organización:", org);
    return {
      // Datos para PlazaCard
      id: org.id,
      name: org.name || org.nombre || "Sin nombre",
      image: org.logoImage || org.logo || org.logo_url || "/assets/StoreLogos/default-logo.svg",
      backgroundImage: org.bannerImage || org.banner || org.banner_url || "/assets/backgrounds/default-banner.jpg",
      onClick: () => navigate(`/organizacion/${org.id}`),
      
      // Datos completos de la organización (para usar en otras vistas)
      ...org,
    };
  });
  // Debug: mostrar qué datos tiene cada organización
  useEffect(() => {
    if (organizacionesWithHandlers.length > 0) {
      console.log("🏢 Organizaciones mapeadas:", organizacionesWithHandlers);
    } else {
      console.log("⚠️ No hay organizaciones para mapear");
    }
  }, [organizacionesWithHandlers]);

  // Usar las organizaciones mapeadas
  const organizacionesFinales = organizacionesWithHandlers;

  // Seleccionar qué datos mostrar según el piso actual
  const currentFloorData = pisoActual === 1 ? plazasWithHandlers : organizacionesFinales;

  // Debug: log de datos actuales
  useEffect(() => {
    console.log("📊 Estado actual:");
    console.log("  - Piso:", pisoActual);
    console.log("  - Plazas cargadas:", plazasWithHandlers.length);
    console.log("  - Organizaciones cargadas:", organizacionesWithHandlers.length);
    console.log("  - Datos que se mostrarán en PlazaGrid:", currentFloorData.length);
    console.log("  - CurrentFloorData:", currentFloorData);
  }, [pisoActual, plazasWithHandlers, organizacionesWithHandlers, currentFloorData]);

  // Estilos dinámicos basados en estado y tema
  const containerStyle = {
    width: "100%",
    height: "100vh",
    position: "relative",
    overflow: "hidden",
    backgroundColor: isDark ? "#0a0a0a" : "#f5f5f5",
    display: "flex",
    flexDirection: "column",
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
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    boxSizing: "border-box",
    overflow: "hidden",
  };

  return (
    <div style={containerStyle} className="hero-fullscreen home-page">
      {/* Header global sincronizado con ThemeContext */}
      <Header />

      {/* Imagen de fondo o gradiente */}
      <div style={backgroundStyle} aria-hidden="true" />

      {/* Contenido principal con carrusel 3D */}
      <div style={contentStyle}>
        {/* Indicador de Ascensor - Lado Izquierdo */}
        <div
          style={{
            position: "absolute",
            left: "0px",
            top: "calc(50% - 130px)",
            transform: "translateY(-50%)",
            zIndex: 90,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "24px 16px",
            borderRadius: "0 12px 12px 0",
            background: "rgba(240, 230, 215, 0.65)",
            border: "2px solid rgba(244, 197, 66, 1)",
            backdropFilter: "blur(8px)",
            boxShadow: "0 8px 32px rgba(244, 197, 66, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3)",
            opacity: 0.85,
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = "1";
            e.currentTarget.style.boxShadow = "0 12px 40px rgba(244, 197, 66, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = "0.85";
            e.currentTarget.style.boxShadow = "0 8px 32px rgba(244, 197, 66, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3)";
          }}
        >
          {/* Piso 2 - Organizaciones */}
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "6px",
              backgroundColor: pisoActual === 2 ? "#f4c542" : "rgba(244, 197, 66, 0.25)",
              border: `2px solid ${pisoActual === 2 ? "#ffd700" : "rgba(244, 197, 66, 0.7)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              fontWeight: "600",
              color: pisoActual === 2 ? "#1a1a1a" : "rgba(244, 197, 66, 0.85)",
              transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: "pointer",
              boxShadow: pisoActual === 2 ? "0 4px 12px rgba(244, 197, 66, 0.3)" : "none",
              position: "relative",
            }}
            onClick={handleNextClick}
            title="Piso 2 - Organizaciones"
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            2
            {pisoActual === 2 && (
              <div
                style={{
                  position: "absolute",
                  top: "-25px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  fontSize: "11px",
                  fontWeight: "600",
                  color: "rgba(244, 197, 66, 0.9)",
                  whiteSpace: "nowrap",
                  animation: "fadeIn 0.4s ease",
                }}
              >
                Organizaciones
              </div>
            )}
          </div>

          {/* Línea Conectora Profesional */}
          <div
            style={{
              width: "2px",
              height: "30px",
              background: `linear-gradient(to bottom, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))`,
            }}
          />

          {/* Piso 1 - Plazoletas */}
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "6px",
              backgroundColor: pisoActual === 1 ? "#f4c542" : "rgba(244, 197, 66, 0.25)",
              border: `2px solid ${pisoActual === 1 ? "#ffd700" : "rgba(244, 197, 66, 0.7)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              fontWeight: "600",
              color: pisoActual === 1 ? "#1a1a1a" : "rgba(244, 197, 66, 0.85)",
              transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: "pointer",
              boxShadow: pisoActual === 1 ? "0 4px 12px rgba(244, 197, 66, 0.3)" : "none",
              position: "relative",
            }}
            onClick={handlePrevClick}
            title="Piso 1 - Plazoletas"
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            1
            {pisoActual === 1 && (
              <div
                style={{
                  position: "absolute",
                  bottom: "-25px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  fontSize: "11px",
                  fontWeight: "600",
                  color: "rgba(244, 197, 66, 0.9)",
                  whiteSpace: "nowrap",
                  animation: "fadeIn 0.4s ease",
                }}
              >
                Plazoletas
              </div>
            )}
          </div>
        </div>
        {/* Botón izquierdo - Bajar */}
        <button
          onClick={handlePrevClick}
          style={{
            position: "absolute",
            left: "450px",
            top: "calc(50% + 310px)",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            cursor: "pointer",
            zIndex: 100,
            width: "100px",
            height: "100px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.8,
            transition: "opacity 0.3s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.8")}
          title="Bajar"
        >
          <img
            src="/assets/brand-icons/bajar.png"
            alt="Bajar"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </button>

        {/* Botón derecho - Subir */}
        <button
          onClick={handleNextClick}
          style={{
            position: "absolute",
            right: "440px",
            top: "calc(50% + 310px)",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            cursor: "pointer",
            zIndex: 100,
            width: "100px",
            height: "100px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: 0.8,
            transition: "opacity 0.3s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.8")}
          title="Subir"
        >
          <img
            src="/assets/brand-icons/subir.png"
            alt="Subir"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </button>

        <PlazaGrid ref={plazaGridRef} plazas={currentFloorData} />
      </div>

      {/* Estilos locales solo para la home */}
      <style jsx>{`
        /* Eliminar todos los scrolls en el contenedor de la home */
        :global(body.home-page) {
          overflow: hidden !important;
        }

        /* Animación de fade-in para las etiquetas de piso */
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Soporte para reduced motion */
        @media (prefers-reduced-motion: reduce) {
          :global(.plaza-carousel-item) {
            transition: none !important;
          }

          :global(.carousel-nav) {
            transition: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default HomePage;
