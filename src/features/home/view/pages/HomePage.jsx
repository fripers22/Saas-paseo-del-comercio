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
import {
  useResponsiveDetection,
  useElevatorTransition,
  useOrganizationsFetch,
  useViewportMeta,
  useHeaderHeightSync,
} from "./HomePage/hooks";
import { EXIT_DURATION, ELEVATOR_DURATION } from "./HomePage/constants";
import {
  mapOrganizationData,
  getContainerStyle,
  getBackgroundStyle,
  getContentStyle,
  getElevatorContainerStyle,
  getButtonsContainerStyle,
  getArrowButtonStyle,
  getElevatorOverlayStyle,
  getElevatorOverlayCardStyle,
  getElevatorOverlayButtonStyle,
} from "./HomePage/utils";

const HomePage = () => {
  const navigate = useNavigate();
  const { isDark } = useFlexibleTheme();
  const { user, isLoaded: isUserLoaded } = useUser();

  // Ref para controlar el PlazaGrid
  const plazaGridRef = useRef(null);
  const transitionTimersRef = useRef({ exit: null, elevator: null, enter: null });

  // Usar hooks para detección responsiva y transiciones del ascensor
  const {
    isMobile,
    isIphoneSE,
    deviceType,
    isCompactDesktop,
    is375x667,
    is390x844,
    is360x740,
    is412x915,
    backgroundImage,
  } = useResponsiveDetection();

  const {
    pisoActual,
    displayedFloor,
    isTransitioning,
    transitionPhase,
    moveDirection,
    showElevator,
    showPulse,
    setShowPulse,
    startElevatorTransition,
    handlePrevClick,
    handleNextClick,
  } = useElevatorTransition();

  // Hook para cargar organizaciones
  const { organizaciones, isLoadingOrgs } = useOrganizationsFetch(isUserLoaded, user);

  // Usar hooks para viewport y header sync
  useViewportMeta();
  useHeaderHeightSync();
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

  // ✅ Usar context para cargar plazoletas
  const {
    plazoletas,
    isLoading: isLoadingPlazas,
    refetch,
    hasLoaded,
  } = usePlazoletas();

  // ✅ Resetear el carrusel cuando cambia de piso
  useEffect(() => {
    if (plazaGridRef.current && plazaGridRef.current.resetIndex) {
      plazaGridRef.current.resetIndex();
    }
  }, [pisoActual]);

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

  // Precargar imagen de fondo
  useEffect(() => {
    if (!backgroundImage) return;
    const img = new Image();
    img.src = backgroundImage;
  }, [backgroundImage]);

  // Preparar datos de plazas con handlers usando datos del context
  const plazasWithHandlers = mapCategoriesToPlazas(plazoletas, navigate);

  // Preparar datos de organizaciones con handlers para navegación
  const organizacionesWithHandlers = mapOrganizationData(organizaciones, navigate);
  const organizacionesFinales = organizacionesWithHandlers;

  // Seleccionar qué datos mostrar según el piso actual
  const currentFloorData = displayedFloor === 1 ? plazasWithHandlers : organizacionesFinales;

  // Estilos dinámicos usando helpers
  const containerStyle = getContainerStyle(isDark);
  const backgroundStyle = getBackgroundStyle(isDark, backgroundImage);
  const contentStyle = getContentStyle(isMobile);

  // Estilos responsivos para el ascensor
  const elevatorContainerStyle = getElevatorContainerStyle(
    isMobile,
    isIphoneSE,
    isDark,
    isCompactDesktop,
    showElevator
  );

  // Estilos responsivos para los botones de subir/bajar
  const buttonsContainerStyle = getButtonsContainerStyle(isMobile);

  // Estilos de botones y overlay
  const arrowButtonLeftStyle = getArrowButtonStyle(handlePrevClick === null, isMobile, "left");
  const arrowButtonRightStyle = getArrowButtonStyle(handleNextClick === null, isMobile, "right");
  const elevatorOverlayStyleObj = getElevatorOverlayStyle(showElevator, isMobile);
  const elevatorOverlayCardStyleObj = getElevatorOverlayCardStyle(isDark, isIphoneSE, showElevator, isMobile);

  const elevatorOverlayButtonStyle = (isActive) =>
    getElevatorOverlayButtonStyle(isActive, isDark, isIphoneSE, isMobile);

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
      <div style={elevatorOverlayStyleObj} aria-hidden={!showElevator || !isMobile}>
        <div style={elevatorOverlayCardStyleObj}>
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
            style={elevatorContainerStyle}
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