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
import styles from "./FloorNavButtons.module.css";

const HomePage = () => {
  const navigate = useNavigate();
  const { isDark } = useFlexibleTheme();
  const { user, isLoaded: isUserLoaded } = useUser();

  // Ref para controlar el PlazaGrid
  const plazaGridRef = useRef(null);

  // Estados para manejo responsivo y fondo
  const [isMobile, setIsMobile] = useState(false);
  const [isIphoneSE, setIsIphoneSE] = useState(false);
  const [deviceType, setDeviceType] = useState('large'); // 'se' | 'small' | 'medium' | 'large'
  const [backgroundImage, setBackgroundImage] = useState("");
  const [pisoActual, setPisoActual] = useState(1);
  const [organizaciones, setOrganizaciones] = useState([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [moveDirection, setMoveDirection] = useState('down'); // 'up' o 'down'
  const [showElevator, setShowElevator] = useState(false); // Visibilidad del ascensor

  // Usar context para cargar plazoletas
  const {
    plazoletas,
    isLoading: isLoadingPlazas,
    refetch,
    hasLoaded,
  } = usePlazoletas();

  // Duraciones de transición (ms)
  const EXIT_DURATION = 300;
  const ELEVATOR_DURATION = 950;

  // Handlers para los botones de navegación
  const handlePrevClick = () => {
    if (isTransitioning || showElevator || pisoActual === 1) return;
    setMoveDirection('up'); // Ir al Piso 1 es hacia arriba
    setIsTransitioning(true);
    setTimeout(() => {
      setPisoActual(1);
      setShowElevator(true); // Mostrar ascensor intermedio
      setTimeout(() => {
        setShowElevator(false); // Ocultar ascensor después de completar
        setIsTransitioning(false);
      }, ELEVATOR_DURATION);
    }, EXIT_DURATION);
  };

  const handleNextClick = () => {
    if (isTransitioning || showElevator || pisoActual === 2) return;
    setMoveDirection('down'); // Ir al Piso 2 es hacia abajo
    setIsTransitioning(true);
    setTimeout(() => {
      setPisoActual(2);
      setShowElevator(true); // Mostrar ascensor intermedio
      setTimeout(() => {
        setShowElevator(false); // Ocultar ascensor después de completar
        setIsTransitioning(false);
      }, ELEVATOR_DURATION);
    }, EXIT_DURATION);
  };

  // ✅ Resetear el carrusel cuando cambia de piso
  useEffect(() => {
    if (plazaGridRef.current && plazaGridRef.current.resetIndex) {
      plazaGridRef.current.resetIndex();
    }
  }, [pisoActual]);

  // ✅ Cargar script de diagnóstico de textos
  useEffect(() => {
    if (typeof window === "undefined") return;

    const existing = document.querySelector('script[data-diagnose="card-text-overrides"]');
    if (existing) return;

    const script = document.createElement("script");
    script.src = "/diagnose-card-text-overrides.js";
    script.async = true;
    script.setAttribute("data-diagnose", "card-text-overrides");
    document.head.appendChild(script);
  }, []);

  // ✅ Cargar plazoletas solo cuando se necesitan
  useEffect(() => {
    if (!hasLoaded) {
      refetch();
    }
  }, [hasLoaded, refetch]);

  // ✅ Cargar organizaciones de la BD
  useEffect(() => {
    if (!isUserLoaded) {
      return;
    }

    const fetchOrganizations = async () => {
      try {
        setIsLoadingOrgs(true);
        
        // Obtener todas las organizaciones
        const response = await fetch(`/api/organizaciones?limit=100`);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(`HTTP ${response.status}: ${errorData.message}`);
        }
        
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
          setOrganizaciones(result.data);
        } else {
          setOrganizaciones([]);
        }
      } catch (error) {
        setOrganizaciones([]);
      } finally {
        setIsLoadingOrgs(false);
      }
    };

    fetchOrganizations();
  }, [user, isUserLoaded]);

  // ✅ FASE 1: Configurar viewport SOLO para Home (aislado de otras vistas)
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Agregar meta viewport dinámicamente solo cuando Home está montado
    let viewportMeta = document.querySelector('meta[name="viewport"]');
    const isNewViewport = !viewportMeta;
    
    if (isNewViewport) {
      viewportMeta = document.createElement('meta');
      viewportMeta.name = 'viewport';
      document.head.appendChild(viewportMeta);
    }
    
    // Guardar valor anterior para restaurar al desmontar
    const previousContent = viewportMeta.content;
    
    // Configurar viewport optimizado para Home
    viewportMeta.content = 'width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover';

    // Cleanup: restaurar viewport original al salir del Home
    return () => {
      if (isNewViewport && viewportMeta.parentNode) {
        viewportMeta.parentNode.removeChild(viewportMeta);
      } else if (previousContent) {
        viewportMeta.content = previousContent;
      }
    };
  }, []);

  // Detectar si es dispositivo móvil y manejar fondo
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkMobile = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      const mobile = width < 768;
      
      // Detectar tipo de dispositivo por ancho
      let device = null;
      if (width <= 360) {
        device = 'se'; // Samsung S8+, Pixel base, iPhone SE
      } else if (width <= 390) {
        device = 'se'; // iPhone SE, iPhone 12 Pro
      } else if (width <= 414) {
        device = 'small'; // iPhone XR, Pixel 7, Samsung S8+
      } else if (width <= 430) {
        device = 'medium'; // iPhone 14 Pro Max
      } else if (width < 768) {
        device = 'large'; // Tablets pequeñas
      }
      
      const isIphoneSE = width <= 390;
      setIsMobile(mobile);
      setIsIphoneSE(isIphoneSE);
      setDeviceType(device);

      // En móvil, usar imagen optimizada para móvil
      if (mobile) {
        setBackgroundImage("/assets/ImagesBackgroundHome/interior-mobile.avif");
      } else {
        // En desktop, intentar cargar imagen de fondo
        setBackgroundImage("/assets/ImagesBackgroundHome/interior.avif");
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  // Precargar imagen de fondo (desktop y mobile)
  useEffect(() => {
    if (!backgroundImage) return;

    const img = new Image();
    img.src = backgroundImage;
  }, [backgroundImage]);

  // Preparar datos de plazas con handlers usando datos del context
  const plazasWithHandlers = mapCategoriesToPlazas(plazoletas, navigate);

  // Preparar datos de organizaciones con handlers para navegación
  const organizacionesWithHandlers = organizaciones.map((org) => {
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

  // Usar las organizaciones mapeadas
  const organizacionesFinales = organizacionesWithHandlers;

  // Seleccionar qué datos mostrar según el piso actual
  const currentFloorData = pisoActual === 1 ? plazasWithHandlers : organizacionesFinales;

  // Estilos dinámicos basados en estado y tema
  const containerStyle = {
    width: "100%",
    height: "100vh",
    position: "relative",
    overflow: "visible",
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
    backgroundColor: isDark
      ? "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)"
      : "linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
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
    justifyContent: "flex-start",
    paddingTop: isMobile ? "clamp(12px, 2vh, 24px)" : "40px",
    boxSizing: "border-box",
    overflow: "visible",
  };

  // Estilos responsivos para el ascensor
  const getElevatorContainerStyle = () => {
    if (isMobile) {
      // iPhone SE - mucho más compacto
      if (isIphoneSE) {
        return {
          position: "absolute",
          bottom: "60px",
          left: "50%",
          transform: "translateX(-50%)",
          right: "auto",
          zIndex: 90,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "2px",
          padding: "8px 8px",
          borderRadius: "8px",
          background: "transparent",
          border: "none",
          backdropFilter: "none",
          boxShadow: "none",
          opacity: showElevator ? 1 : 0,
          visibility: showElevator ? "visible" : "hidden",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          minWidth: "60px",
          pointerEvents: showElevator ? "auto" : "none",
        };
      }
      // Otros móviles
      return {
        position: "absolute",
        bottom: "60px",
        left: "50%",
        transform: "translateX(-50%)",
        right: "auto",
        zIndex: 90,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "2px",
        padding: "8px 10px",
        borderRadius: "10px",
        background: "transparent",
        border: "none",
        backdropFilter: "none",
        boxShadow: "none",
        opacity: showElevator ? 1 : 0,
        visibility: showElevator ? "visible" : "hidden",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        minWidth: "70px",
        pointerEvents: showElevator ? "auto" : "none",
      };
    }
    // Desktop - Usar clases CSS en lugar de estilos inline
    return {
      position: "absolute",
      left: "0px",
      top: "calc(50% - 130px)",
      transform: "translateY(-50%)",
      zIndex: 10, // MUY por debajo del carrusel (200) para evitar cualquier superposición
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
    };
  };

  // Estilos responsivos para los botones de subir/bajar
  const getButtonsContainerStyle = () => {
    if (isMobile) {
      return {
        position: "absolute",
        bottom: "calc(20px + 52px + 16px)",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        alignItems: "center",
        justifyContent: "center",
      };
    }
    return {
      position: "absolute",
      top: "calc(50% + 310px)",
      left: 0,
      right: 0,
      zIndex: 100,
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      pointerEvents: "none",
    };
  };

  const getArrowButtonStyle = (isDisabled, isMobileLayout, position) => {
    const baseStyle = {
      background: "none",
      border: "none",
      cursor: isDisabled ? "not-allowed" : "pointer",
      width: isMobileLayout ? "80px" : "100px",
      height: isMobileLayout ? "80px" : "100px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      opacity: isDisabled ? 0.4 : 0.8,
      transition: "opacity 0.3s ease",
      pointerEvents: isDisabled ? "none" : "auto",
    };

    if (!isMobileLayout) {
      return {
        ...baseStyle,
        position: "absolute",
        [position === "left" ? "left" : "right"]: "450px",
        transform: "translateY(-50%)",
      };
    }

    return baseStyle;
  };

  const elevatorOverlayStyle = {
    position: "absolute",
    inset: 0,
    zIndex: 120,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(0, 0, 0, 0.35)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    opacity: showElevator && isMobile ? 1 : 0,
    visibility: showElevator && isMobile ? "visible" : "hidden",
    transition: "opacity 0.25s ease, visibility 0.25s ease",
    pointerEvents: showElevator && isMobile ? "auto" : "none",
  };

  const elevatorOverlayCardStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "14px",
    padding: isIphoneSE ? "14px 16px" : "18px 22px",
    borderRadius: "16px",
    background: "linear-gradient(180deg, rgba(20, 20, 20, 0.75) 0%, rgba(10, 10, 10, 0.85) 100%)",
    border: "1px solid rgba(244, 197, 66, 0.55)",
    boxShadow: "0 18px 40px rgba(0, 0, 0, 0.35)",
    transform: showElevator && isMobile ? "scale(1)" : "scale(0.95)",
    transition: "transform 0.25s ease",
  };

  const elevatorOverlayButtonStyle = (isActive) => ({
    width: isIphoneSE ? "64px" : "76px",
    height: isIphoneSE ? "64px" : "76px",
    borderRadius: "10px",
    backgroundColor: isActive ? "#f4c542" : "#B8941F",
    border: isActive ? "2px solid rgba(255, 255, 255, 0.25)" : "2px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: isIphoneSE ? "22px" : "26px",
    fontWeight: "700",
    color: isActive ? "#000000" : "#2b2b2b",
    opacity: isActive ? 1 : 0.6,
    boxShadow: isActive
      ? "0 6px 16px rgba(0, 0, 0, 0.35), inset 0 1px 2px rgba(255, 255, 255, 0.6)"
      : "0 2px 8px rgba(0, 0, 0, 0.2)",
    background: isActive
      ? "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)"
      : "linear-gradient(135deg, #b8941f 0%, #9f7f1b 100%)",
  });

  return (
    <div style={containerStyle} className="hero-fullscreen home-page">
      {/* Header global sincronizado con ThemeContext */}
      <Header />

      {/* Imagen de fondo o gradiente */}
      <div style={backgroundStyle} aria-hidden="true" />

      {/* Vista intermedia con fondo difuminado (solo móvil) */}
      <div style={elevatorOverlayStyle} aria-hidden={!showElevator || !isMobile}>
        <div style={elevatorOverlayCardStyle}>
          <div style={elevatorOverlayButtonStyle(pisoActual === 2)}>2</div>
          <div
            style={{
              width: "2px",
              height: isIphoneSE ? "16px" : "20px",
              background: "linear-gradient(to bottom, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
              borderRadius: "999px",
            }}
          />
          <div
            style={{
              width: isIphoneSE ? "40px" : "48px",
              height: isIphoneSE ? "40px" : "48px",
              borderRadius: "50%",
              background: "#ffffff",
              border: "1px solid rgba(244, 197, 66, 0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              animation: "elevatorPulse 0.9s ease-in-out infinite",
            }}
          >
            <img
              src={moveDirection === "down" ? "/assets/brand-icons/arriba.png" : "/assets/brand-icons/abajo.png"}
              alt={moveDirection === "up" ? "Subiendo" : "Bajando"}
              style={{
                width: "70%",
                height: "70%",
                objectFit: "contain",
                animation: "elevatorArrow 0.9s ease-in-out infinite",
              }}
            />
          </div>
          <div
            style={{
              width: "2px",
              height: isIphoneSE ? "16px" : "20px",
              background: "linear-gradient(to bottom, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
              borderRadius: "999px",
            }}
          />
          <div style={elevatorOverlayButtonStyle(pisoActual === 1)}>1</div>
        </div>
      </div>

      {/* Contenido principal con carrusel 3D */}
      <div style={contentStyle}>
        {/* Indicador de Ascensor - Desktop: Lado Izquierdo / Mobile: Bottom-Right */}
        <div
          className={!isMobile ? "elevator-container" : ""}
          style={getElevatorContainerStyle()}
          onMouseEnter={(e) => {
            if (!isMobile) {
              e.currentTarget.style.opacity = "1";
              e.currentTarget.style.boxShadow = "0 12px 40px rgba(244, 197, 66, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.4)";
            }
          }}
          onMouseLeave={(e) => {
            if (!isMobile) {
              e.currentTarget.style.opacity = "0.85";
              e.currentTarget.style.boxShadow = "0 8px 32px rgba(244, 197, 66, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3)";
            }
          }}
        >

          {/* Piso 2 - Organizaciones */}
          <button
            className={!isMobile ? "floor-button" : ""}
            style={{
              width: isMobile ? "44px" : "60px",
              height: isMobile ? "44px" : "60px",
              borderRadius: isMobile ? "6px" : "6px",
              backgroundColor: pisoActual === 2 ? "#f4c542" : "#D4AF37",
              border: `2px solid transparent`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isMobile ? "16px" : "22px",
              fontWeight: "700",
              color: "#000000",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: pisoActual === 2 ? "not-allowed" : "pointer",
              pointerEvents: pisoActual === 2 ? "none" : "auto",
              boxShadow: pisoActual === 2 
                ? "0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.6)" 
                : "0 2px 6px rgba(0, 0, 0, 0.2)",
              position: "relative",
              background: pisoActual === 2 
                ? "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)" 
                : "linear-gradient(135deg, #D4AF37 0%, #C49F23 100%)",
            }}
            onClick={undefined}
            title="Piso 2"
            onMouseEnter={(e) => {
              if (pisoActual !== 2) {
                e.currentTarget.style.transform = "scale(1.08)";
              }
            }}
            onMouseLeave={(e) => {
              if (pisoActual !== 2) {
                e.currentTarget.style.transform = "scale(1)";
              }
            }}
          >
            2
          </button>

          {/* Línea Conectora - Mobile */}
          {isMobile && (
            <div
              style={{
                width: "2px",
                height: "1px",
                background: `linear-gradient(to bottom, rgba(244, 197, 66, 0.5), rgba(244, 197, 66, 0.2))`,
              }}
            />
          )}

          {/* Piso 1 - Plazoletas */}
          <button
            className={!isMobile ? "floor-button" : ""}
            style={{
              width: isMobile ? "44px" : "60px",
              height: isMobile ? "44px" : "60px",
              borderRadius: isMobile ? "6px" : "6px",
              backgroundColor: pisoActual === 1 ? "#f4c542" : "#D4AF37",
              border: `2px solid transparent`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isMobile ? "16px" : "22px",
              fontWeight: "700",
              color: "#000000",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: pisoActual === 1 ? "not-allowed" : "pointer",
              pointerEvents: pisoActual === 1 ? "none" : "auto",
              boxShadow: pisoActual === 1 
                ? "0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.6)" 
                : "0 2px 6px rgba(0, 0, 0, 0.2)",
              position: "relative",
              background: pisoActual === 1 
                ? "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)" 
                : "linear-gradient(135deg, #D4AF37 0%, #C49F23 100%)",
            }}
            onClick={undefined}
            title="Piso 1"
            onMouseEnter={(e) => {
              if (pisoActual !== 1) {
                e.currentTarget.style.transform = "scale(1.08)";
              }
            }}
            onMouseLeave={(e) => {
              if (pisoActual !== 1) {
                e.currentTarget.style.transform = "scale(1)";
              }
            }}
          >
            1
          </button>
        </div>

        {/* BARRA DE NAVEGACIÓN FIJA CON CSS MODULES */}
        <div className={styles.floorNavBar}>
          {/* Botón Bajar */}
          <button
            className={styles.floorNavBtn}
            onClick={handleNextClick}
            disabled={pisoActual === 2}
            title="Bajar a Piso 2"
          >
            <img
              src="/assets/brand-icons/bajar.png"
              alt="Bajar"
            />
          </button>

          {/* Botón Subir */}
          <button
            className={styles.floorNavBtn}
            onClick={handlePrevClick}
            disabled={pisoActual === 1}
            title="Subir a Piso 1"
          >
            <img
              src="/assets/brand-icons/subir.png"
              alt="Subir"
            />
          </button>
        </div>

        {/* Botones móviles (sin cambios) */}
        {isMobile && (
          <>
            {!showElevator && (
              <div
                style={{
                  position: "absolute",
                  bottom: "80px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 95,
                  display: "flex",
                  flexDirection: "row",
                  gap: "0",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "90px",
                  height: "90px",
                }}
              >
                {/* Botón Bajar - Mobile - Solo visible cuando pisoActual !== 1 */}
                <button
                  onClick={handlePrevClick}
                  disabled={pisoActual === 1}
                  style={{
                    position: "absolute",
                    background: "transparent",
                    border: "none",
                    padding: "0",
                    cursor: pisoActual === 1 ? "not-allowed" : "pointer",
                    width: "90px",
                    height: "90px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pisoActual === 1 ? 0 : 1,
                    visibility: pisoActual === 1 ? "hidden" : "visible",
                    transition: "all 0.4s ease",
                    pointerEvents: pisoActual === 1 ? "none" : "auto",
                    boxShadow: "none",
                  }}
                  onMouseEnter={(e) => {
                    if (pisoActual !== 1) {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.transform = "scale(1.12)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (pisoActual !== 1) {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.transform = "scale(1)";
                    }
                  }}
                  title="Bajar a Piso 1"
                >
                  <img
                    src="/assets/brand-icons/bajar.png"
                    alt="Bajar"
                    style={{ width: "80%", height: "80%", objectFit: "contain" }}
                  />
                </button>

                {/* Botón Subir - Mobile - Solo visible cuando pisoActual !== 2 */}
                <button
                  onClick={handleNextClick}
                  disabled={pisoActual === 2}
                  style={{
                    position: "absolute",
                    background: "transparent",
                    border: "none",
                    padding: "0",
                    cursor: pisoActual === 2 ? "not-allowed" : "pointer",
                    width: "90px",
                    height: "90px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pisoActual === 2 ? 0 : 1,
                    visibility: pisoActual === 2 ? "hidden" : "visible",
                    transition: "all 0.4s ease",
                    pointerEvents: pisoActual === 2 ? "none" : "auto",
                    boxShadow: "none",
                  }}
                  onMouseEnter={(e) => {
                    if (pisoActual !== 2) {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.transform = "scale(1.12)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (pisoActual !== 2) {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.transform = "scale(1)";
                    }
                  }}
                  title="Subir a Piso 2"
                >
                  <img
                    src="/assets/brand-icons/subir.png"
                    alt="Subir"
                    style={{ width: "80%", height: "80%", objectFit: "contain" }}
                  />
                </button>
              </div>
            )}
          </>
        )}

        <div
          style={{
            width: "100%",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: "20px",
            overflow: "auto",
            animation: isTransitioning 
              ? (moveDirection === 'down' ? "slideDown 0.3s ease-out forwards" : "slideUpOut 0.3s ease-out forwards")
              : (moveDirection === 'down' ? "slideUp 0.3s ease-out forwards" : "slideDownIn 0.3s ease-out forwards"),
            opacity: isTransitioning ? 0.5 : 1,
          }}
        >
          <PlazaGrid 
            ref={plazaGridRef} 
            plazas={currentFloorData}
            isOrganization={pisoActual === 2}
          />
        </div>
      </div>

      {/* Estilos locales solo para la home */}
      <style jsx>{`
        /* Eliminar todos los scrolls en el contenedor de la home */
        :global(body.home-page) {
          overflow: hidden !important;
        }

        /* Animación de transición hacia abajo - Cards saliendo (Piso 1 → Piso 2) */
        @keyframes slideDown {
          from {
            opacity: 1;
            transform: translateY(0);
          }
          to {
            opacity: 0;
            transform: translateY(80px);
          }
        }

        /* Animación de transición hacia arriba - Cards entrando (Piso 1 ← Piso 2) */
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(-80px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Animación de transición hacia arriba - Cards saliendo (Piso 2 → Piso 1) */
        @keyframes slideUpOut {
          from {
            opacity: 1;
            transform: translateY(0);
          }
          to {
            opacity: 0;
            transform: translateY(-80px);
          }
        }

        /* Animación de transición hacia abajo - Cards entrando (Piso 2 ← Piso 1) */
        @keyframes slideDownIn {
          from {
            opacity: 0;
            transform: translateY(80px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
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

        /* Animaciones del ascensor en vista intermedia (mobile) */
        @keyframes elevatorPulse {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 rgba(244, 197, 66, 0.0);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 16px rgba(244, 197, 66, 0.35);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 rgba(244, 197, 66, 0.0);
          }
        }

        @keyframes elevatorArrow {
          0% {
            transform: translateY(0);
            opacity: 0.9;
          }
          50% {
            transform: translateY(-4px);
            opacity: 1;
          }
          100% {
            transform: translateY(0);
            opacity: 0.9;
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
