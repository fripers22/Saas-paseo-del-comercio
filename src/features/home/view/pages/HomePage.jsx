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
  const [isIphoneSE, setIsIphoneSE] = useState(false);
  const [deviceType, setDeviceType] = useState('large'); // 'se' | 'small' | 'medium' | 'large'
  const [backgroundImage, setBackgroundImage] = useState("");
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
      const width = window.innerWidth;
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
    img.onload = () => {
      console.log("✅ Imagen de fondo cargada:", backgroundImage);
    };
    img.onerror = () => {
      console.warn("⚠️ Error cargando imagen de fondo:", backgroundImage);
    };
    
    img.src = backgroundImage;
  }, [backgroundImage]);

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
    overflow: "visible",
    backgroundColor: isDark ? "#0a0a0a" : "#f5f5f5",
    display: "flex",
    flexDirection: "column",
  };

  // Helper para obtener estilos según dispositivo
  const getDeviceStyles = () => {
    const width = window.innerWidth;
    
    // Escala proporcional según ancho de pantalla
    let styles = {
      padding: "20px",
      buttonSize: "50px",
      buttonBorder: "2px",
      buttonRadius: "6px",
      fontSize: "18px",
      elevatorBottom: "108px",
      elevatorGap: "16px",
      arrowSize: "80px",
      cardSize: "280px",
      cardPadding: "15px",
      indicatorSize: "8px",
      indicatorGap: "6px",
    };

    // Samsung S8+ (360px y menos)
    if (width <= 360) {
      styles.padding = "65px";
      styles.buttonSize = "48px";
      styles.buttonBorder = "1.5px";
      styles.buttonRadius = "5px";
      styles.fontSize = "12px";
      styles.elevatorBottom = "80px";
      styles.elevatorGap = "18px";
      styles.arrowSize = "55px";
      styles.cardSize = "180px";
      styles.cardPadding = "30px 18px";
      styles.indicatorSize = "9px";
      styles.indicatorGap = "6px";
    } 
    // iPhone SE (361-390px) - RANGO EXCLUSIVO
    else if (width > 360 && width <= 390) {
      styles.padding = "65px";
      styles.buttonSize = "24px";
      styles.buttonBorder = "1.5px";
      styles.buttonRadius = "5px";
      styles.fontSize = "12px";
      styles.elevatorBottom = "65px";;
      styles.elevatorGap = "18px";
      styles.arrowSize = "35px";
      styles.cardSize = "170px";
      styles.cardPadding = "30px 18px";
      styles.indicatorSize = "9px";
      styles.indicatorGap = "6px";
    } 
    // iPhone 12 Pro (391-411px) - RANGO EXCLUSIVO
    else if (width > 390 && width < 412) {
      styles.padding = "65px";
      styles.buttonSize = "48px";
      styles.buttonBorder = "1.5px";
      styles.buttonRadius = "5px";
      styles.fontSize = "12px";
      styles.elevatorBottom = "80px";
      styles.elevatorGap = "18px";
      styles.arrowSize = "66px";
      styles.cardSize = "290px";
      styles.cardPadding = "30px 18px";
      styles.indicatorSize = "9px";
      styles.indicatorGap = "6px";
    } 
    // Pixel 7, Samsung S20 (412-413px) - RANGO EXCLUSIVO
    else if (width >= 412 && width < 414) {
      styles.padding = "65px";
      styles.buttonSize = "48px";
      styles.buttonBorder = "1.5px";
      styles.buttonRadius = "5px";
      styles.fontSize = "12px";
      styles.elevatorBottom = "100px";
      styles.elevatorGap = "18px";
      styles.arrowSize = "66px";
      styles.cardSize = "240px";
      styles.cardPadding = "30px 18px";
      styles.indicatorSize = "9px";
      styles.indicatorGap = "6px";
    } 
    // iPhone XR y 14 Pro Max (414px y más)
    else if (width >= 414) {
      styles.padding = "65px";
      styles.buttonSize = "48px";
      styles.buttonBorder = "1.5px";
      styles.buttonRadius = "5px";
      styles.fontSize = "12px";
      styles.elevatorBottom = "105px";
      styles.elevatorGap = "18px";
      styles.arrowSize = "66px";
      styles.cardSize = "230px";
      styles.cardPadding = "30px 18px";
      styles.indicatorSize = "9px";
      styles.indicatorGap = "6px";
    }

    return styles;
  };

  const deviceStyles = getDeviceStyles();

  // Inyectar variables CSS dinámicas para que PlazaGrid las use
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const width = window.innerWidth;
    console.log("📱 [DEVICE] Ancho:", width, "Button:", deviceStyles.buttonSize, "Arrow:", deviceStyles.arrowSize, "ElevatorBottom:", deviceStyles.elevatorBottom, "CardSize:", deviceStyles.cardSize);
    
    const root = document.documentElement;
    root.style.setProperty("--device-card-size", deviceStyles.cardSize);
    root.style.setProperty("--device-card-padding", deviceStyles.cardPadding);
    root.style.setProperty("--device-indicator-size", deviceStyles.indicatorSize);
    root.style.setProperty("--device-indicator-gap", deviceStyles.indicatorGap);
  }, [deviceStyles]);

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
    paddingTop: isMobile ? deviceStyles.padding : "40px",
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
          bottom: "15px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 90,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: "6px",
          padding: "6px 10px",
          borderRadius: "6px",
          background: "rgba(240, 230, 215, 0.65)",
          border: "2px solid rgba(244, 197, 66, 1)",
          backdropFilter: "blur(8px)",
          boxShadow: "0 8px 32px rgba(244, 197, 66, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3)",
          opacity: 0.9,
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        };
      }
      // Otros móviles
      return {
        position: "absolute",
        bottom: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 90,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
        padding: "12px 16px",
        borderRadius: "12px",
        background: "rgba(240, 230, 215, 0.65)",
        border: "2px solid rgba(244, 197, 66, 1)",
        backdropFilter: "blur(8px)",
        boxShadow: "0 8px 32px rgba(244, 197, 66, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3)",
        opacity: 0.9,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      };
    }
    // Desktop - Usar clases CSS en lugar de estilos inline
    return {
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

  return (
    <div style={containerStyle} className="hero-fullscreen home-page">
      {/* Header global sincronizado con ThemeContext */}
      <Header />

      {/* Imagen de fondo o gradiente */}
      <div style={backgroundStyle} aria-hidden="true" />

      {/* Contenido principal con carrusel 3D */}
      <div style={contentStyle}>
        {/* Indicador de Ascensor - Desktop: Lado Izquierdo / Mobile: Bottom */}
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
          <div
            className={!isMobile ? "floor-button" : ""}
            style={{
              width: isMobile ? deviceStyles.buttonSize : "60px",
              height: isMobile ? deviceStyles.buttonSize : "60px",
              borderRadius: isMobile ? deviceStyles.buttonRadius : "6px",
              backgroundColor: pisoActual === 2 ? "#f4c542" : "rgba(244, 197, 66, 0.25)",
              border: `${isMobile ? deviceStyles.buttonBorder : "2px"} solid ${pisoActual === 2 ? "#ffd700" : "rgba(244, 197, 66, 0.7)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isMobile ? deviceStyles.fontSize : "22px",
              fontWeight: "600",
              color: pisoActual === 2 ? "#1a1a1a" : "rgba(244, 197, 66, 0.85)",
              transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: isMobile ? "default" : (pisoActual === 2 ? "not-allowed" : "pointer"),
              opacity: pisoActual === 2 ? 0.5 : 1,
              boxShadow: pisoActual === 2 ? "0 4px 12px rgba(244, 197, 66, 0.3)" : "none",
              position: "relative",
              pointerEvents: isMobile ? "none" : (pisoActual === 2 ? "none" : "auto"),
            }}
            onClick={undefined}
            title="Piso 2"
            onMouseEnter={(e) => {
              if (pisoActual !== 2) {
                e.currentTarget.style.transform = "scale(1.05)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            2
          </div>

          {/* Línea Conectora - Desktop Solo */}
          {!isMobile && (
            <div
              className="floor-connector-line"
              style={{
                width: "2px",
                height: "30px",
                background: `linear-gradient(to bottom, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))`,
              }}
            />
          )}

          {/* Piso 1 - Plazoletas */}
          <div
            className={!isMobile ? "floor-button" : ""}
            style={{
              width: isMobile ? deviceStyles.buttonSize : "60px",
              height: isMobile ? deviceStyles.buttonSize : "60px",
              borderRadius: isMobile ? deviceStyles.buttonRadius : "6px",
              backgroundColor: pisoActual === 1 ? "#f4c542" : "rgba(244, 197, 66, 0.25)",
              border: `${isMobile ? deviceStyles.buttonBorder : "2px"} solid ${pisoActual === 1 ? "#ffd700" : "rgba(244, 197, 66, 0.7)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isMobile ? deviceStyles.fontSize : "22px",
              fontWeight: "600",
              color: pisoActual === 1 ? "#1a1a1a" : "rgba(244, 197, 66, 0.85)",
              transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: isMobile ? "default" : (pisoActual === 1 ? "not-allowed" : "pointer"),
              opacity: pisoActual === 1 ? 0.5 : 1,
              boxShadow: pisoActual === 1 ? "0 4px 12px rgba(244, 197, 66, 0.3)" : "none",
              position: "relative",
              pointerEvents: isMobile ? "none" : (pisoActual === 1 ? "none" : "auto"),
            }}
            onClick={undefined}
            title="Piso 1"
            onMouseEnter={(e) => {
              if (pisoActual !== 1) {
                e.currentTarget.style.transform = "scale(1.05)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            1
          </div>
        </div>

        {/* Botones de Subir/Bajar - Responsive */}
        {!isMobile ? (
          <>
            {/* Botón izquierdo - Bajar (Desktop) */}
            <button
              className="elevator-button btn-left"
              onClick={handlePrevClick}
              disabled={pisoActual === 1}
              style={{
                position: "absolute",
                top: "calc(50% + 310px)",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: pisoActual === 1 ? "not-allowed" : "pointer",
                zIndex: 100,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: pisoActual === 1 ? 0.4 : 0.8,
                transition: "opacity 0.3s ease",
                pointerEvents: pisoActual === 1 ? "none" : "auto",
              }}
              onMouseEnter={(e) => {
                if (pisoActual !== 1) {
                  e.currentTarget.style.opacity = "1";
                }
              }}
              onMouseLeave={(e) => {
                if (pisoActual !== 1) {
                  e.currentTarget.style.opacity = "0.8";
                }
              }}
              title="Bajar"
            >
              <img
                src="/assets/brand-icons/bajar.png"
                alt="Bajar"
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </button>

            {/* Botón derecho - Subir (Desktop) */}
            <button
              className="elevator-button btn-right"
              onClick={handleNextClick}
              disabled={pisoActual === 2}
              style={{
                position: "absolute",
                top: "calc(50% + 310px)",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: pisoActual === 2 ? "not-allowed" : "pointer",
                zIndex: 100,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: pisoActual === 2 ? 0.4 : 0.8,
                transition: "opacity 0.3s ease",
                pointerEvents: pisoActual === 2 ? "none" : "auto",
              }}
              onMouseEnter={(e) => {
                if (pisoActual !== 2) {
                  e.currentTarget.style.opacity = "1";
                }
              }}
              onMouseLeave={(e) => {
                if (pisoActual !== 2) {
                  e.currentTarget.style.opacity = "0.8";
                }
              }}
              title="Subir"
            >
              <img
                src="/assets/brand-icons/subir.png"
                alt="Subir"
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </button>
          </>
        ) : (
          <>
            {/* Contenedor de Botones - Mobile (Horizontal, encima del ascensor) */}
            <div
              style={{
                position: "absolute",
                bottom: isMobile ? deviceStyles.elevatorBottom : "108px",
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 100,
                display: "flex",
                flexDirection: "row",
                gap: isMobile ? deviceStyles.elevatorGap : "16px",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Botón Bajar - Mobile (Izquierda) */}
              <button
                onClick={handlePrevClick}
                disabled={pisoActual === 1}
                style={{
                  background: "none",
                  border: "none",
                  cursor: pisoActual === 1 ? "not-allowed" : "pointer",
                  width: isMobile ? deviceStyles.arrowSize : "80px",
                  height: isMobile ? deviceStyles.arrowSize : "80px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pisoActual === 1 ? 0.4 : 0.8,
                  transition: "opacity 0.3s ease",
                  pointerEvents: pisoActual === 1 ? "none" : "auto",
                }}
                onMouseEnter={(e) => {
                  if (pisoActual !== 1) {
                    e.currentTarget.style.opacity = "1";
                  }
                }}
                onMouseLeave={(e) => {
                  if (pisoActual !== 1) {
                    e.currentTarget.style.opacity = "0.8";
                  }
                }}
                title="Bajar"
              >
                <img
                  src="/assets/brand-icons/bajar.png"
                  alt="Bajar"
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </button>

              {/* Botón Subir - Mobile (Derecha) */}
              <button
                onClick={handleNextClick}
                disabled={pisoActual === 2}
                style={{
                  background: "none",
                  border: "none",
                  cursor: pisoActual === 2 ? "not-allowed" : "pointer",
                  width: isMobile ? deviceStyles.arrowSize : "80px",
                  height: isMobile ? deviceStyles.arrowSize : "80px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pisoActual === 2 ? 0.4 : 0.8,
                  transition: "opacity 0.3s ease",
                  pointerEvents: pisoActual === 2 ? "none" : "auto",
                }}
                onMouseEnter={(e) => {
                  if (pisoActual !== 2) {
                    e.currentTarget.style.opacity = "1";
                  }
                }}
                onMouseLeave={(e) => {
                  if (pisoActual !== 2) {
                    e.currentTarget.style.opacity = "0.8";
                  }
                }}
                title="Subir"
              >
                <img
                  src="/assets/brand-icons/subir.png"
                  alt="Subir"
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </button>
            </div>
          </>
        )}

        <PlazaGrid ref={plazaGridRef} plazas={currentFloorData} cardSize={deviceStyles.cardSize} />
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
