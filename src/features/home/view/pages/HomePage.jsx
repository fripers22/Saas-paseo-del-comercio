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
import IntroductionView from "../components/IntroductionView";
import WelcomeModal from "../components/WelcomeModal";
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
} from "./HomePage/utils";
import MobileElevatorOverlay from "../components/ElevatorSystem/MobileElevatorOverlay";
import DesktopElevatorIndicator from "../components/ElevatorSystem/DesktopElevatorIndicator";
import MobileFloorButtons from "../components/FloorNavigation/MobileFloorButtons";
import FloorNavigationBar from "../components/FloorNavigation/FloorNavigationBar";
import ColombiaBadge from "../components/Badges/ColombiaBadge";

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
      {isMobile && (
        <MobileElevatorOverlay
          pisoActual={pisoActual}
          moveDirection={moveDirection}
          isDark={isDark}
          isIphoneSE={isIphoneSE}
          showElevator={showElevator}
        />
      )}

      {/* Contenido principal con carrusel 3D */}
      <div style={contentStyle}>
        {/* Indicador de Ascensor - SOLO DESKTOP */}
        {!isMobile && (
          <DesktopElevatorIndicator
            pisoActual={pisoActual}
            startElevatorTransition={startElevatorTransition}
            isDark={isDark}
            isCompactDesktop={isCompactDesktop}
            showElevator={showElevator}
            moveDirection={moveDirection}
            isMobile={isMobile}
          />
        )}

        {/* BARRA DE NAVEGACIÓN FIJA CON CSS MODULES */}
        <FloorNavigationBar
          pisoActual={pisoActual}
          handlePrevClick={handlePrevClick}
          handleNextClick={handleNextClick}
          isDark={isDark}
          isCompactDesktop={isCompactDesktop}
          showPulse={showPulse}
        />

        {/* Bandera de Colombia - Esquina inferior izquierda */}
        <ColombiaBadge />

        {/* Botones móviles */}
        {isMobile && (
          <MobileFloorButtons
            pisoActual={pisoActual}
            handlePrevClick={handlePrevClick}
            handleNextClick={handleNextClick}
            isTransitioning={isTransitioning}
            isDark={isDark}
            showPulse={showPulse}
            is375x667={is375x667}
            is390x844={is390x844}
            is360x740={is360x740}
            is412x915={is412x915}
          />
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

      {/* Estilos globales */}
      <style global jsx>{`
        /* Scroll bloqueado en desktop para mantener layout de pantalla completa */
        :global(body.home-page) {
          overflow-x: hidden !important;
          overflow-y: hidden !important;
        }

        /* En móvil, permitir scroll vertical nativo */
        @media (max-width: 768px), (max-aspect-ratio: 1/1.5) {
          :global(body.home-page) {
            overflow-y: scroll !important;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: thin;
            scrollbar-color: rgba(255, 255, 255, 0.65) rgba(0, 0, 0, 0.2);
          }

          :global(body.home-page::-webkit-scrollbar) {
            width: 6px;
          }

          :global(body.home-page::-webkit-scrollbar-track) {
            background: rgba(0, 0, 0, 0.2);
          }

          :global(body.home-page::-webkit-scrollbar-thumb) {
            background: rgba(255, 255, 255, 0.65);
            border-radius: 999px;
          }

          :global(body.home-page::-webkit-scrollbar-thumb:hover) {
            background: rgba(255, 255, 255, 0.85);
          }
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