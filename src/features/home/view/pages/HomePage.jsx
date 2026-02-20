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
import { IconStairsUp, IconStairsDown } from '@tabler/icons-react';
import IntroductionView from "../components/IntroductionView";
import WelcomeModal from "../components/WelcomeModal";
import styles from "./FloorNavButtons.module.css";

const HomePage = () => {
  const navigate = useNavigate();
  const { isDark } = useFlexibleTheme();
  const { user, isLoaded: isUserLoaded } = useUser();

  // Ref para controlar el PlazaGrid
  const plazaGridRef = useRef(null);
  const transitionTimersRef = useRef({ exit: null, elevator: null, enter: null });

  // Estados para manejo responsivo y fondo
  const [isMobile, setIsMobile] = useState(false);
  const [isIphoneSE, setIsIphoneSE] = useState(false);
  const [deviceType, setDeviceType] = useState('large'); // 'se' | 'small' | 'medium' | 'large'
  const [isCompactDesktop, setIsCompactDesktop] = useState(false);
  const [is375x667, setIs375x667] = useState(false); // Resolución específica 375x667
  const [is390x844, setIs390x844] = useState(false); // Resolución específica 390x844 (iPhone 12/13)
  const [is360x740, setIs360x740] = useState(false); // Resolución específica 360x740
  const [is412x915, setIs412x915] = useState(false); // Resolución específica 412x915
  const [backgroundImage, setBackgroundImage] = useState("");
  const [pisoActual, setPisoActual] = useState(() => {
    if (typeof window === 'undefined') return 1;
    const saved = localStorage.getItem('home_piso_actual');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [displayedFloor, setDisplayedFloor] = useState(() => {
    if (typeof window === 'undefined') return 1;
    const saved = localStorage.getItem('home_piso_actual');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [organizaciones, setOrganizaciones] = useState([]);
  const [isLoadingOrgs, setIsLoadingOrgs] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionPhase, setTransitionPhase] = useState('idle'); // 'idle' | 'exit' | 'enter'
  const [moveDirection, setMoveDirection] = useState('down'); // 'up' o 'down'
  const [showElevator, setShowElevator] = useState(false); // Visibilidad del ascensor
  const [showPulse, setShowPulse] = useState(true); // Palpito inicial en botones
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return true;
    return sessionStorage.getItem('intro_completed') !== 'true';
  }); // Vista de introducción (solo la primera vez por sesión)

  const handleIntroComplete = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('intro_completed', 'true');
    }
    setShowIntro(false);
  };

  // Usar context para cargar plazoletas
  const {
    plazoletas,
    isLoading: isLoadingPlazas,
    refetch,
    hasLoaded,
  } = usePlazoletas();

  // Duraciones de transición (ms)
  const EXIT_DURATION = 300;
  const ELEVATOR_DURATION = 1200;

  const startElevatorTransition = (targetFloor, direction) => {
    if (pisoActual === targetFloor && !showElevator) return;

    if (transitionTimersRef.current.exit) {
      clearTimeout(transitionTimersRef.current.exit);
    }
    if (transitionTimersRef.current.elevator) {
      clearTimeout(transitionTimersRef.current.elevator);
    }
    if (transitionTimersRef.current.enter) {
      clearTimeout(transitionTimersRef.current.enter);
    }

    setMoveDirection(direction);
    setIsTransitioning(true);
    setTransitionPhase('exit');
    setShowElevator(false);

    transitionTimersRef.current.exit = setTimeout(() => {
      setPisoActual(targetFloor);
      setDisplayedFloor(targetFloor);
      setTransitionPhase('enter');
      setShowElevator(true); // Mostrar ascensor intermedio

      transitionTimersRef.current.elevator = setTimeout(() => {
        setShowElevator(false); // Ocultar ascensor después de completar
      }, ELEVATOR_DURATION);

      transitionTimersRef.current.enter = setTimeout(() => {
        setTransitionPhase('idle');
        setIsTransitioning(false);
      }, EXIT_DURATION);
    }, EXIT_DURATION);
  };

  // Handlers para los botones de navegación
  const handlePrevClick = () => {
    if (pisoActual === 1 && !showElevator) return;
    startElevatorTransition(1, 'up');
  };

  const handleNextClick = () => {
    if (pisoActual === 2 && !showElevator) return;
    startElevatorTransition(2, 'down');
  };

  // ✅ Guardar piso actual en localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('home_piso_actual', pisoActual.toString());
    }
  }, [pisoActual]);

  // ✅ Resetear el carrusel cuando cambia de piso
  useEffect(() => {
    if (plazaGridRef.current && plazaGridRef.current.resetIndex) {
      plazaGridRef.current.resetIndex();
    }
  }, [pisoActual]);

  // ✅ Desactivar palpito inicial después de 3 segundos (duración total de la animación repetida)
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPulse(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // ✅ DESACTIVADO: Script de diagnóstico de textos (archivo no existe - causa 404)
  // useEffect(() => {
  //   if (typeof window === "undefined") return;

  //   const existing = document.querySelector('script[data-diagnose="card-text-overrides"]');
  //   if (existing) return;

  //   const script = document.createElement("script");
  //   script.src = "/diagnose-card-text-overrides.js";
  //   script.async = true;
  //   script.setAttribute("data-diagnose", "card-text-overrides");
  //   document.head.appendChild(script);
  // }, []);

  // ✅ DESACTIVADO: Script de diagnóstico de imágenes (interfería con renderizado)
  // useEffect(() => {
  //   if (typeof window === "undefined") return;

  //   const existing = document.querySelector('script[data-diagnose="home-images"]');
  //   if (existing) return;

  //   const script = document.createElement("script");
  //   script.src = "/diagnose-home-images.js";
  //   script.async = true;
  //   script.setAttribute("data-diagnose", "home-images");
    
  //   script.onload = () => {
  //     setTimeout(() => {
  //       console.log('%c🔍 Script de diagnóstico de imágenes cargado', 'color: #3584e4; font-weight: bold;');
  //       console.log('Las imágenes están siendo analizadas...');
  //     }, 2000);
  //   };
    
  //   document.head.appendChild(script);
  // }, [pisoActual]);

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
        console.error('[HOME_ERROR] Error fetching organizaciones:', error);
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

  // ✅ Sincronizar clase del body y altura real del header para layout en desktop
  useEffect(() => {
    if (typeof window === "undefined") return;

    const body = document.body;
    body.classList.add("home-page");

    const updateHeaderHeight = () => {
      const headerEl = document.querySelector(".site-header");
      const height = headerEl ? headerEl.getBoundingClientRect().height : 72;
      document.documentElement.style.setProperty(
        "--home-header-height",
        `${Math.round(height)}px`
      );
    };

    updateHeaderHeight();
    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      body.classList.remove("home-page");
      document.documentElement.style.removeProperty("--home-header-height");
      window.removeEventListener("resize", updateHeaderHeight);
    };
  }, []);


  // Detectar si es dispositivo móvil y manejar fondo
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkMobile = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      const mobile = width < 768;
      
      // Detectar 375x667 específicamente
      const isSpecific375x667 = (width === 375 && height === 667) || 
                                (width === 375 && height >= 666 && height <= 668);
      
      // Detectar 390x844 específicamente (iPhone 12/13)
      const isSpecific390x844 = (width === 390 && height === 844) ||
                                (width === 390 && height >= 843 && height <= 845);
      
      // Detectar 360x740 específicamente
      const isSpecific360x740 = (width === 360 && height === 740) ||
                                (width === 360 && height >= 739 && height <= 741);
      
      // Detectar 412x915 específicamente
      const isSpecific412x915 = (width === 412 && height === 915) ||
                                (width === 412 && height >= 914 && height <= 916);
      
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
      const compactDesktop = width >= 1024 && width <= 1280;
      setIsMobile(mobile);
      setIsIphoneSE(isIphoneSE);
      setDeviceType(device);
      setIsCompactDesktop(compactDesktop);
      setIs375x667(isSpecific375x667);
      setIs390x844(isSpecific390x844);
      setIs360x740(isSpecific360x740);
      setIs412x915(isSpecific412x915);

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
  const currentFloorData = displayedFloor === 1 ? plazasWithHandlers : organizacionesFinales;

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
    paddingTop: isMobile ? "clamp(12px, 2vh, 24px)" : "0px",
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
          opacity: showElevator ? 0 : 1,
          visibility: showElevator ? "hidden" : "visible",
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
        opacity: showElevator ? 0 : 1,
        visibility: showElevator ? "hidden" : "visible",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        minWidth: "70px",
        pointerEvents: showElevator ? "auto" : "none",
      };
    }
    // Desktop - Usar clases CSS en lugar de estilos inline
    // Scale 1.4 solo para 1920x1080, normal para otras resoluciones
    const isFullHD = window.innerWidth === 1920 && window.innerHeight === 1080;
    return {
      position: "absolute",
      left: "0px",
      top: "50%",
      transform: isFullHD ? "translateY(-50%) scale(1.4)" : "translateY(-50%)",
      zIndex: 260, // Por encima del carrusel para permitir clicks en desktop
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: isCompactDesktop ? "8px" : "14px",
      padding: isCompactDesktop ? "12px 14px" : "18px 22px",
      borderRadius: isCompactDesktop ? "12px" : "16px",
      background: isDark 
        ? "linear-gradient(180deg, rgba(20, 20, 20, 0.75) 0%, rgba(10, 10, 10, 0.85) 100%)"
        : "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(240, 240, 240, 0.95) 100%)",
      border: isDark 
        ? "1px solid rgba(244, 197, 66, 0.55)"
        : "1px solid rgba(244, 197, 66, 0.35)",
      backdropFilter: "blur(10px)",
      WebkitBackdropFilter: "blur(10px)",
      boxShadow: isDark
        ? "0 18px 40px rgba(0, 0, 0, 0.35)"
        : "0 18px 40px rgba(0, 0, 0, 0.12)",
      opacity: 1,
      visibility: "visible",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      minWidth: isCompactDesktop ? "70px" : "90px",
      pointerEvents: "auto",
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
    background: isDark 
      ? "linear-gradient(180deg, rgba(20, 20, 20, 0.75) 0%, rgba(10, 10, 10, 0.85) 100%)"
      : "linear-gradient(180deg, rgba(245, 245, 245, 0.95) 0%, rgba(235, 235, 235, 0.98) 100%)",
    border: isDark 
      ? "1px solid rgba(245, 158, 11, 0.55)"
      : "1px solid rgba(244, 197, 66, 0.35)",
    boxShadow: isDark
      ? "0 18px 40px rgba(0, 0, 0, 0.35)"
      : "0 18px 40px rgba(0, 0, 0, 0.1)",
    transform: showElevator && isMobile ? "scale(1)" : "scale(0)",
    transition: isMobile ? "none" : "transform 0.25s ease",
  };

  const elevatorOverlayButtonStyle = (isActive) => ({
    width: isIphoneSE ? "64px" : "76px",
    height: isIphoneSE ? "64px" : "76px",
    borderRadius: "10px",
    backgroundColor: isActive ? (isDark ? "#fbbf24" : "#f4c542") : (isDark ? "#b8860b" : "#B8941F"),
    border: isActive ? "2px solid rgba(255, 255, 255, 0.25)" : "2px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: isIphoneSE ? "22px" : "26px",
    fontWeight: "700",
    fontFamily: "'OptimaLocal', 'Optima', 'Times New Roman', serif",
    color: isActive ? "#000000" : "#2b2b2b",
    opacity: isActive ? 1 : 0.6,
    boxShadow: isMobile ? "none" : (isActive
      ? "0 6px 16px rgba(0, 0, 0, 0.35), inset 0 1px 2px rgba(255, 255, 255, 0.6)"
      : "0 2px 8px rgba(0, 0, 0, 0.2)"),
    background: isActive
      ? (isDark ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)" : "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)")
      : (isDark ? "linear-gradient(135deg, #b8860b 0%, #9a7210 100%)" : "linear-gradient(135deg, #b8941f 0%, #9f7f1b 100%)"),
  });

  return (
    <div style={containerStyle} className="hero-fullscreen home-page">
      {/* Vista de introducción - Aparece siempre al cargar */}
      {showIntro && (
        <IntroductionView onComplete={handleIntroComplete} />
      )}

      {/* Modal de bienvenida - Solo aparece después de cerrar la intro */}
      {!showIntro && <WelcomeModal onClose={() => {}} />}

      {/* Header global sincronizado con ThemeContext */}
      <Header />

      {/* Imagen de fondo o gradiente */}
      <div style={backgroundStyle} aria-hidden="true" />

      {/* Vista de transicion con fondo difuminado (solo movil) */}
      <div style={elevatorOverlayStyle} aria-hidden={!showElevator || !isMobile}>
        <div style={elevatorOverlayCardStyle}>
          <div style={elevatorOverlayButtonStyle(pisoActual === 2)}>2</div>
          <div
            style={{
              width: "2px",
              height: isIphoneSE ? "16px" : "20px",
              background: isDark 
                ? "linear-gradient(to top, rgba(245, 158, 11, 0.6), rgba(245, 158, 11, 0.2))"
                : "linear-gradient(to top, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
              borderRadius: "999px",
            }}
          />
          <div
            style={{
              width: isIphoneSE ? "40px" : "48px",
              height: isIphoneSE ? "40px" : "48px",
              borderRadius: "50%",
              background: "#ffffff",
              border: isDark 
                ? "1px solid rgba(245, 158, 11, 0.35)"
                : "1px solid rgba(244, 197, 66, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={moveDirection === "down" ? "/assets/brand-icons/abajo.png" : "/assets/brand-icons/arriba.png"}
              alt={moveDirection === "down" ? "Bajando" : "Subiendo"}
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
              background: isDark 
                ? "linear-gradient(to bottom, rgba(245, 158, 11, 0.6), rgba(245, 158, 11, 0.2))"
                : "linear-gradient(to bottom, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
              borderRadius: "999px",
            }}
          />
          <div style={elevatorOverlayButtonStyle(pisoActual === 1)}>1</div>
        </div>
      </div>

      {/* Contenido principal con carrusel 3D */}
      <div style={contentStyle}>
        {/* Indicador de Ascensor - SOLO DESKTOP */}
        {!isMobile && (
          <div
            className="elevator-container"
            style={getElevatorContainerStyle()}
          >

          {/* Piso 2 - Organizaciones */}
          <button
            className={!isMobile ? "floor-button" : ""}
            style={{
              width: isMobile ? "44px" : (isCompactDesktop ? "48px" : "60px"),
              height: isMobile ? "44px" : (isCompactDesktop ? "48px" : "60px"),
              borderRadius: isMobile ? "6px" : "6px",
              backgroundColor: pisoActual === 2 ? (isDark ? "#fbbf24" : "#f4c542") : (isDark ? "#b8860b" : "#B8941F"),
              border: `2px solid transparent`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isMobile ? "16px" : (isCompactDesktop ? "18px" : "22px"),
              fontWeight: "700",
              fontFamily: "'OptimaLocal', 'Optima', 'Times New Roman', serif",
              color: pisoActual === 2 ? "#000000" : "#2b2b2b",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: pisoActual === 2 ? "not-allowed" : "pointer",
              pointerEvents: pisoActual === 2 ? "none" : "auto",
              opacity: pisoActual === 2 ? 1 : 0.6,
              boxShadow: pisoActual === 2 
                ? "0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.6)" 
                : "0 2px 6px rgba(0, 0, 0, 0.2)",
              position: "relative",
              background: pisoActual === 2 
                ? (isDark ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)" : "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)") 
                : (isDark ? "linear-gradient(135deg, #b8860b 0%, #9a7210 100%)" : "linear-gradient(135deg, #b8941f 0%, #9f7f1b 100%)"),
            }}
            onClick={() => {
              if (pisoActual !== 2) {
                startElevatorTransition(2, "up");
              }
            }}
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

          {/* Línea Conectora - Mobile/Desktop */}
          {isMobile ? (
            <div
              style={{
                width: "2px",
                height: "1px",
                  background: isDark 
                    ? `linear-gradient(to top, rgba(245, 158, 11, 0.5), rgba(245, 158, 11, 0.2))`
                    : `linear-gradient(to top, rgba(244, 197, 66, 0.5), rgba(244, 197, 66, 0.2))`,
              }}
            />
          ) : showElevator ? (
            <>
              <div
                style={{
                  width: "2px",
                  height: isCompactDesktop ? "12px" : "16px",
                  background: isDark 
                    ? "linear-gradient(to bottom, rgba(245, 158, 11, 0.6), rgba(245, 158, 11, 0.2))"
                    : "linear-gradient(to bottom, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
                  borderRadius: "999px",
                }}
              />
              <div
                style={{
                  width: isCompactDesktop ? "32px" : "40px",
                  height: isCompactDesktop ? "32px" : "40px",
                  borderRadius: "50%",
                  background: "#ffffff",
                  border: isDark 
                    ? "1px solid rgba(245, 158, 11, 0.35)"
                    : "1px solid rgba(244, 197, 66, 0.35)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  animation: "elevatorPulse 0.9s ease-in-out infinite",
                }}
              >
                <img
                  src={moveDirection === "down" ? "/assets/brand-icons/abajo.png" : "/assets/brand-icons/arriba.png"}
                  alt={moveDirection === "down" ? "Bajando" : "Subiendo"}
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
                  height: isCompactDesktop ? "12px" : "16px",
                  background: isDark 
                    ? "linear-gradient(to top, rgba(245, 158, 11, 0.6), rgba(245, 158, 11, 0.2))"
                    : "linear-gradient(to top, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
                  borderRadius: "999px",
                }}
              />
            </>
          ) : (
            <div
              style={{
                width: "2px",
                height: "32px",
                background: isDark 
                  ? "linear-gradient(to top, rgba(245, 158, 11, 0.6), rgba(245, 158, 11, 0.2))"
                  : "linear-gradient(to top, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
                borderRadius: "999px",
              }}
            />
          )}

          {/* Piso 1 - Plazoletas */}
          <button
            className={!isMobile ? "floor-button" : ""}
            style={{
              width: isMobile ? "44px" : (isCompactDesktop ? "48px" : "60px"),
              height: isMobile ? "44px" : (isCompactDesktop ? "48px" : "60px"),
              borderRadius: isMobile ? "6px" : "6px",
              backgroundColor: pisoActual === 1 ? (isDark ? "#fbbf24" : "#f4c542") : (isDark ? "#b8860b" : "#B8941F"),
              border: `2px solid transparent`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isMobile ? "16px" : (isCompactDesktop ? "18px" : "22px"),
              fontWeight: "700",
              fontFamily: "'OptimaLocal', 'Optima', 'Times New Roman', serif",
              color: pisoActual === 1 ? "#000000" : "#2b2b2b",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: pisoActual === 1 ? "not-allowed" : "pointer",
              pointerEvents: pisoActual === 1 ? "none" : "auto",
              opacity: pisoActual === 1 ? 1 : 0.6,
              boxShadow: pisoActual === 1 
                ? "0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.6)" 
                : "0 2px 6px rgba(0, 0, 0, 0.2)",
              position: "relative",
              background: pisoActual === 1 
                ? (isDark ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)" : "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)") 
                : (isDark ? "linear-gradient(135deg, #b8860b 0%, #9a7210 100%)" : "linear-gradient(135deg, #b8941f 0%, #9f7f1b 100%)"),
            }}
            onClick={() => {
              if (pisoActual !== 1) {
                startElevatorTransition(1, "down");
              }
            }}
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
        )}

        {/* BARRA DE NAVEGACIÓN FIJA CON CSS MODULES */}
        <div className={styles.floorNavBar}>
          <button
            className={`${styles.floorNavBtn} ${showPulse ? styles.pulseOnce : ""}`}
            onClick={pisoActual === 1 ? handleNextClick : handlePrevClick}
            disabled={false}
            title={pisoActual === 1 ? "Bajar a Piso 2" : "Subir a Piso 1"}
          >
            {pisoActual === 1 ? (
              <IconStairsUp
                size={isCompactDesktop ? 82 : 96}
                stroke={2}
                color={isDark ? "#1a1a1a" : "#ffffff"}
                style={{ animation: showPulse ? "elevatorArrow 0.9s ease-in-out infinite" : "none" }}
              />
            ) : (
              <IconStairsDown
                size={isCompactDesktop ? 82 : 96}
                stroke={2}
                color={isDark ? "#1a1a1a" : "#ffffff"}
                style={{ animation: showPulse ? "elevatorArrow 0.9s ease-in-out infinite" : "none" }}
              />
            )}
          </button>
        </div>

        {/* Bandera de Colombia - Esquina inferior izquierda */}
        <div 
          style={{
            position: "fixed",
            bottom: "20px",
            left: "20px",
            width: "72px",
            height: "72px",
            borderRadius: "50%",
            overflow: "hidden",
            zIndex: 100,
            opacity: 0.75,
            transition: "opacity 0.3s ease, transform 0.3s ease",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3), inset 0 0 1px rgba(255, 255, 255, 0.5)",
            backgroundColor: "#ffffff",
            border: "2px solid rgba(255, 255, 255, 0.2)",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = "1";
            e.currentTarget.style.transform = "scale(1.1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = "0.75";
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          <img 
            src="/assets/brand-icons/colo.png" 
            alt="Bandera de Colombia" 
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
            }}
          />
        </div>

        {/* Botones móviles (sin cambios) */}
        {isMobile && (
          <>
            {!isTransitioning && (
              <div
                style={{
                  position: "absolute",
                  bottom: is412x915 ? "95px" : "80px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 95,
                  display: "flex",
                  flexDirection: "row",
                  gap: "0",
                  alignItems: "center",
                  justifyContent: "center",
                  width: is375x667 ? "63px" : (is390x844 ? "69px" : (is360x740 ? "72px" : (is412x915 ? "81px" : "90px"))),
                  height: is375x667 ? "63px" : (is390x844 ? "69px" : (is360x740 ? "72px" : (is412x915 ? "81px" : "90px"))),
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
                    width: is375x667 ? "63px" : (is390x844 ? "69px" : (is360x740 ? "72px" : (is412x915 ? "81px" : "90px"))),
                    height: is375x667 ? "63px" : (is390x844 ? "69px" : (is360x740 ? "72px" : (is412x915 ? "81px" : "90px"))),
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pisoActual === 1 ? 0 : 1,
                    visibility: pisoActual === 1 ? "hidden" : "visible",
                    transition: "all 0.4s ease",
                    pointerEvents: pisoActual === 1 ? "none" : "auto",
                    boxShadow: showPulse && pisoActual !== 1 ? (isDark ? "0 0 28px rgba(245, 158, 11, 0.6)" : "0 0 28px rgba(244, 197, 66, 0.6)") : "none",
                    animation: showPulse && pisoActual !== 1 ? "elevatorPulse 0.9s ease-in-out infinite" : "none",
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
                  <IconStairsDown size={is375x667 ? 63 : (is390x844 ? 69 : (is360x740 ? 72 : (is412x915 ? 81 : 90)))} stroke={2} color={isDark ? "#1a1a1a" : "#ffffff"} style={{animation: showPulse && pisoActual !== 1 ? "elevatorArrow 0.9s ease-in-out infinite" : "none"}} />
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
                    width: is375x667 ? "63px" : (is390x844 ? "69px" : (is360x740 ? "72px" : (is412x915 ? "81px" : "90px"))),
                    height: is375x667 ? "63px" : (is390x844 ? "69px" : (is360x740 ? "72px" : (is412x915 ? "81px" : "90px"))),
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pisoActual === 2 ? 0 : 1,
                    visibility: pisoActual === 2 ? "hidden" : "visible",
                    transition: "all 0.4s ease",
                    pointerEvents: pisoActual === 2 ? "none" : "auto",
                    boxShadow: showPulse && pisoActual !== 2 ? (isDark ? "0 0 28px rgba(245, 158, 11, 0.6)" : "0 0 28px rgba(244, 197, 66, 0.6)") : "none",
                    animation: showPulse && pisoActual !== 2 ? "elevatorPulse 0.9s ease-in-out infinite" : "none",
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
                  <IconStairsUp size={is375x667 ? 63 : (is390x844 ? 69 : (is360x740 ? 72 : (is412x915 ? 81 : 90)))} stroke={2} color={isDark ? "#1a1a1a" : "#ffffff"} style={{animation: showPulse && pisoActual !== 2 ? "elevatorArrow 0.9s ease-in-out infinite" : "none"}} />
                </button>
              </div>
            )}
          </>
        )}

        <div
          className="home-plaza-wrapper"
          style={{
            width: "100%",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: isMobile ? "20px" : "0px",
            overflow: isMobile ? "auto" : "hidden",
            boxSizing: "border-box",
            position: "relative",
            animation: isMobile && transitionPhase !== 'idle'
              ? (transitionPhase === 'exit'
                ? (moveDirection === 'down' ? "slideDown 0.3s ease-out" : "slideUpOut 0.3s ease-out")
                : (moveDirection === 'down' ? "slideDownIn 0.3s ease-out" : "slideUp 0.3s ease-out"))
              : "none",
            opacity: 1,
          }}
        >
          <PlazaGrid 
            ref={plazaGridRef} 
            plazas={currentFloorData}
            isOrganization={pisoActual === 2}
            isTransitioning={isTransitioning}
            moveDirection={moveDirection}
            transitionPhase={transitionPhase}
            emptyMessage={pisoActual === 2 ? "No se encuentran organizaciones registradas en el sistema" : ""}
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

        /* Animaciones del ascensor en vista de transicion (mobile) */
        @keyframes elevatorPulse {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 rgba(244, 197, 66, 0.0);
          }
          50% {
            transform: scale(1.18);
            box-shadow: 0 0 28px rgba(244, 197, 66, 0.6);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 rgba(244, 197, 66, 0.0);
          }
        }

        @keyframes elevatorArrow {
          0% {
            transform: translateY(0);
            opacity: 0.7;
          }
          50% {
            transform: translateY(-8px);
            opacity: 1;
          }
          100% {
            transform: translateY(0);
            opacity: 0.7;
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
